import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuizSocket } from './hooks/useQuizSocket';
import { TitleScreen } from './components/TitleScreen';
import { LobbyView } from './components/LobbyView';
import { QuizArena } from './components/QuizArena';
import { PodiumView } from './components/PodiumView';
import { PauseModal } from './components/PauseModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import {
  generateRandomThaiName,
  normalizeRoomCode,
  sanitizeAvatar,
} from './game/rules';
import type { AvatarId } from './game/types';
import { soundEngine } from './utils/sound';

function readInitialProfile(): { name: string; avatar: AvatarId } {
  try {
    const savedName = localStorage.getItem('pralong_panya_name');
    const savedAvatar = localStorage.getItem('pralong_panya_avatar');
    return {
      name: savedName && savedName.trim().length > 0 ? savedName.trim() : generateRandomThaiName(),
      avatar: sanitizeAvatar(savedAvatar ?? undefined),
    };
  } catch {
    return { name: generateRandomThaiName(), avatar: 'fox' };
  }
}

export default function App() {
  const [initialProfile] = useState(() => readInitialProfile());
  const [initialParams] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const pathMatch = window.location.pathname.match(/\/room\/([A-Za-z0-9]{4})/i);
    const rawCode = params.get('room') ?? pathMatch?.[1] ?? hashParams.get('room') ?? '';
    return {
      roomCode: normalizeRoomCode(rawCode),
      autostart: params.get('autostart') === '1',
    };
  });

  const [muted, setMuted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const autostartTriggeredRef = useRef(false);

  const {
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
  } = useQuizSocket();

  // Support ?autostart=1 directly into an active match
  useEffect(() => {
    if (initialParams.autostart && !autostartTriggeredRef.current && !room) {
      autostartTriggeredRef.current = true;
      createRoom(initialProfile.name, initialProfile.avatar, true);
    }
  }, [initialParams.autostart, room, createRoom, initialProfile.name, initialProfile.avatar]);

  // Keep document.body.dataset.state synced to the game state machine
  useEffect(() => {
    if (!room || !playerId) {
      document.body.dataset.state = 'title';
      return;
    }
    if (menuOpen) {
      document.body.dataset.state = 'paused';
      return;
    }
    if (room.phase === 'FINISHED') {
      document.body.dataset.state = 'gameover';
      return;
    }
    document.body.dataset.state = 'playing';
  }, [room, playerId, menuOpen]);

  const handleToggleMute = useCallback(() => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  }, []);

  const handleCelebrationBurst = useCallback(() => {
    setBurstKey((k) => k + 1);
  }, []);

  const handleLeaveRoom = useCallback(() => {
    setMenuOpen(false);
    leaveRoom();
  }, [leaveRoom]);

  // Global keyboard shortcuts: M for mute, Escape for Pause/Room Menu during active game
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key === 'Escape' && room && room.phase !== 'LOBBY' && room.phase !== 'FINISHED') {
        e.preventDefault();
        setMenuOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleMute, room]);

  return (
    <>
      <ConfettiBurst triggerKey={burstKey} />

      {!room || !playerId ? (
        <TitleScreen
          initialRoomCode={initialParams.roomCode}
          initialName={initialProfile.name}
          initialAvatar={initialProfile.avatar}
          serverError={errorMessage}
          muted={muted}
          onToggleMute={handleToggleMute}
          onClearError={clearError}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
        />
      ) : room.phase === 'LOBBY' ? (
        <LobbyView
          room={room}
          playerId={playerId}
          reactions={reactions}
          muted={muted}
          onToggleMute={handleToggleMute}
          onLeave={handleLeaveRoom}
          onUpdateSettings={updateSettings}
          onAddBot={addBot}
          onRemoveBot={removeBot}
          onSendReaction={sendReaction}
          onStartGame={startGame}
        />
      ) : room.phase === 'FINISHED' ? (
        <PodiumView
          room={room}
          playerId={playerId}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPlayAgain={playAgain}
          onLeave={handleLeaveRoom}
          onCelebrationBurst={handleCelebrationBurst}
        />
      ) : (
        <QuizArena
          room={room}
          playerId={playerId}
          serverOffsetMs={serverOffsetMs}
          reactions={reactions}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenMenu={() => setMenuOpen(true)}
          onSubmitAnswer={submitAnswer}
          onUseLifeline={useLifeline}
          onSetWager={setWager}
          onAdvancePhase={advancePhase}
          onSendReaction={sendReaction}
          onCelebrationBurst={handleCelebrationBurst}
        />
      )}

      {room && (
        <PauseModal
          open={menuOpen}
          roomCode={room.code}
          muted={muted}
          onToggleMute={handleToggleMute}
          onResume={() => setMenuOpen(false)}
          onLeave={handleLeaveRoom}
        />
      )}
    </>
  );
}
