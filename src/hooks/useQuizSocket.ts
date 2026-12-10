import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AnswerPayload,
  AvatarId,
  ClientMessage,
  LifelineType,
  ReactionEvent,
  RoomSettings,
  RoomSnapshot,
  ServerMessage,
  WagerPercent,
} from '../game/types';

const SESSION_KEY = 'pralong_panya_session_v1';

interface StoredSession {
  code: string;
  playerId: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting';

export function useQuizSocket() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);

  const wsRef = useRef<WebSocket | null>(null);
  const pendingQueueRef = useRef<ClientMessage[]>([]);
  const reconnectAttemptRef = useRef<number>(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountedRef = useRef<boolean>(false);

  const saveSession = (session: StoredSession | null) => {
    try {
      if (!session) {
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch {
      // Ignore storage errors in restricted iframes
    }
  };

  const loadSession = (): StoredSession | null => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (typeof parsed.code === 'string' && typeof parsed.playerId === 'string') {
        return { code: parsed.code, playerId: parsed.playerId };
      }
    } catch {
      // Ignore parse errors
    }
    return null;
  };

  const sendMessage = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    } else {
      pendingQueueRef.current.push(msg);
    }
  }, []);

  const connect = useCallback(() => {
    if (unmountedRef.current) return;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (unmountedRef.current) {
        ws.close();
        return;
      }
      reconnectAttemptRef.current = 0;
      setStatus('connected');

      // Attempt automatic rejoin if we had an active room session and nothing else queued
      const saved = loadSession();
      const hasExplicitRoomAction = pendingQueueRef.current.some(
        (m) => m.type === 'room:create' || m.type === 'room:join'
      );
      if (saved && !hasExplicitRoomAction) {
        ws.send(
          JSON.stringify({
            type: 'room:rejoin',
            code: saved.code,
            playerId: saved.playerId,
          } satisfies ClientMessage)
        );
      }

      if (pendingQueueRef.current.length > 0) {
        const queued = [...pendingQueueRef.current];
        pendingQueueRef.current = [];
        for (const item of queued) {
          ws.send(JSON.stringify(item));
        }
      }
    };

    ws.onmessage = (event) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerMessage;
      } catch {
        return;
      }

      if (msg.type === 'session:joined') {
        setPlayerId(msg.playerId);
        setRoom(msg.room);
        setErrorMessage(null);
        setServerOffsetMs(msg.room.serverNow - Date.now());
        saveSession({ code: msg.room.code, playerId: msg.playerId });
      } else if (msg.type === 'room:state') {
        setRoom(msg.room);
        setServerOffsetMs(msg.room.serverNow - Date.now());
      } else if (msg.type === 'room:reaction') {
        setReactions((prev) => {
          const next = [...prev.slice(-14), msg.reaction];
          return next;
        });
        setTimeout(() => {
          setReactions((prev) => prev.filter((r) => r.id !== msg.reaction.id));
        }, 1700);
      } else if (msg.type === 'room:left') {
        setRoom(null);
        setPlayerId(null);
        saveSession(null);
      } else if (msg.type === 'error') {
        // Ignore stale rejoin errors silently
        if (msg.code === 'PLAYER_NOT_FOUND' || (msg.code === 'ROOM_NOT_FOUND' && loadSession())) {
          const hadSession = loadSession();
          if (hadSession && !room) {
            saveSession(null);
            return;
          }
        }
        setErrorMessage(msg.message);
      }
    };

    ws.onclose = () => {
      if (unmountedRef.current) return;
      wsRef.current = null;
      setStatus('reconnecting');
      const delay = Math.min(1000 * Math.pow(1.5, reconnectAttemptRef.current), 5000);
      reconnectAttemptRef.current += 1;
      reconnectTimerRef.current = setTimeout(connect, delay);
    };

    ws.onerror = () => {
      // onclose handles reconnect
    };
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    connect();
    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const clearError = useCallback(() => setErrorMessage(null), []);

  const createRoom = useCallback(
    (name: string, avatar: AvatarId, quickSolo = false) => {
      setErrorMessage(null);
      saveSession(null);
      sendMessage({ type: 'room:create', name, avatar, quickSolo });
    },
    [sendMessage]
  );

  const joinRoom = useCallback(
    (code: string, name: string, avatar: AvatarId) => {
      setErrorMessage(null);
      saveSession(null);
      sendMessage({ type: 'room:join', code, name, avatar });
    },
    [sendMessage]
  );

  const leaveRoom = useCallback(() => {
    saveSession(null);
    setRoom(null);
    setPlayerId(null);
    setErrorMessage(null);
    sendMessage({ type: 'room:leave' });
  }, [sendMessage]);

  const updateSettings = useCallback(
    (settings: Partial<RoomSettings>) => {
      sendMessage({ type: 'room:update_settings', settings });
    },
    [sendMessage]
  );

  const addBot = useCallback(() => {
    sendMessage({ type: 'room:add_bot' });
  }, [sendMessage]);

  const removeBot = useCallback(
    (botId: string) => {
      sendMessage({ type: 'room:remove_bot', botId });
    },
    [sendMessage]
  );

  const sendReaction = useCallback(
    (emoji: string) => {
      sendMessage({ type: 'room:reaction', emoji });
    },
    [sendMessage]
  );

  const startGame = useCallback(() => {
    sendMessage({ type: 'game:start' });
  }, [sendMessage]);

  const submitAnswer = useCallback(
    (answer: AnswerPayload) => {
      sendMessage({ type: 'game:answer', answer });
    },
    [sendMessage]
  );

  const useLifeline = useCallback(
    (lifeline: LifelineType) => {
      sendMessage({ type: 'game:use_lifeline', lifeline });
    },
    [sendMessage]
  );

  const setWager = useCallback(
    (wagerPct: WagerPercent) => {
      sendMessage({ type: 'game:set_wager', wagerPct });
    },
    [sendMessage]
  );

  const advancePhase = useCallback(() => {
    sendMessage({ type: 'game:next' });
  }, [sendMessage]);

  const playAgain = useCallback(() => {
    sendMessage({ type: 'game:play_again' });
  }, [sendMessage]);

  return {
    status,
    room,
    playerId,
    errorMessage,
    reactions,
    serverOffsetMs,
    clearError,
    createRoom,
    joinRoom,
    leaveRoom,
    updateSettings,
    addBot,
    removeBot,
    sendReaction,
    startGame,
    submitAnswer,
    useLifeline,
    setWager,
    advancePhase,
    playAgain,
  };
}
