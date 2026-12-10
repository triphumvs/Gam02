import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from './src/server/roomManager';
import { createPhotoProxyHandler } from './src/server/photoProxy';
import type { ClientMessage, ServerMessage } from './src/game/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  // Map playerId -> active WebSocket and reverse lookup
  const playerSockets = new Map<string, WebSocket>();
  const socketPlayers = new Map<WebSocket, string>();

  const sendRaw = (ws: WebSocket, msg: ServerMessage) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  const roomManager = new RoomManager({
    sendToPlayer: (playerId, msg) => {
      const ws = playerSockets.get(playerId);
      if (ws) sendRaw(ws, msg);
    },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: roomManager.getActiveRoomCount() });
  });

  app.get('/api/photo', createPhotoProxyHandler());

  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
    // Let other upgrade paths (if any) fall through cleanly
  });

  wss.on('connection', (ws) => {
    ws.on('message', (rawData) => {
      let msg: ClientMessage;
      try {
        const parsed = JSON.parse(String(rawData));
        if (!parsed || typeof parsed.type !== 'string') return;
        msg = parsed as ClientMessage;
      } catch {
        sendRaw(ws, { type: 'error', code: 'BAD_JSON', message: 'รูปแบบคำสั่งไม่ถูกต้อง' });
        return;
      }

      const currentPlayerId = socketPlayers.get(ws);

      switch (msg.type) {
        case 'ping': {
          sendRaw(ws, { type: 'pong', serverNow: Date.now() });
          break;
        }
        case 'room:create': {
          if (currentPlayerId) {
            roomManager.leaveRoom(currentPlayerId);
            playerSockets.delete(currentPlayerId);
            socketPlayers.delete(ws);
          }
          const result = roomManager.createRoom(msg.name, msg.avatar, {
            quickSolo: Boolean(msg.quickSolo),
          });
          if (!result.ok) {
            sendRaw(ws, { type: 'error', code: result.code, message: result.message });
            return;
          }
          playerSockets.set(result.playerId, ws);
          socketPlayers.set(ws, result.playerId);
          sendRaw(ws, {
            type: 'session:joined',
            playerId: result.playerId,
            room: result.room,
          });
          break;
        }
        case 'room:join': {
          if (currentPlayerId) {
            roomManager.leaveRoom(currentPlayerId);
            playerSockets.delete(currentPlayerId);
            socketPlayers.delete(ws);
          }
          const result = roomManager.joinRoom(msg.code, msg.name, msg.avatar);
          if (!result.ok) {
            sendRaw(ws, { type: 'error', code: result.code, message: result.message });
            return;
          }
          playerSockets.set(result.playerId, ws);
          socketPlayers.set(ws, result.playerId);
          sendRaw(ws, {
            type: 'session:joined',
            playerId: result.playerId,
            room: result.room,
          });
          break;
        }
        case 'room:rejoin': {
          const result = roomManager.rejoinRoom(msg.code, msg.playerId);
          if (!result.ok) {
            sendRaw(ws, { type: 'error', code: result.code, message: result.message });
            return;
          }
          playerSockets.set(result.playerId, ws);
          socketPlayers.set(ws, result.playerId);
          sendRaw(ws, {
            type: 'session:joined',
            playerId: result.playerId,
            room: result.room,
          });
          break;
        }
        case 'room:leave': {
          if (currentPlayerId) {
            roomManager.leaveRoom(currentPlayerId);
            playerSockets.delete(currentPlayerId);
            socketPlayers.delete(ws);
          }
          sendRaw(ws, { type: 'room:left' });
          break;
        }
        case 'room:update_settings': {
          if (!currentPlayerId) return;
          const res = roomManager.updateSettings(currentPlayerId, msg.settings ?? {});
          if (!res.ok && res.message) {
            sendRaw(ws, { type: 'error', code: 'SETTINGS_ERROR', message: res.message });
          }
          break;
        }
        case 'room:add_bot': {
          if (!currentPlayerId) return;
          const res = roomManager.addBot(currentPlayerId);
          if (!res.ok && res.message) {
            sendRaw(ws, { type: 'error', code: 'BOT_ERROR', message: res.message });
          }
          break;
        }
        case 'room:remove_bot': {
          if (!currentPlayerId) return;
          const res = roomManager.removeBot(currentPlayerId, msg.botId);
          if (!res.ok && res.message) {
            sendRaw(ws, { type: 'error', code: 'BOT_ERROR', message: res.message });
          }
          break;
        }
        case 'room:reaction': {
          if (!currentPlayerId) return;
          roomManager.sendReaction(currentPlayerId, msg.emoji);
          break;
        }
        case 'game:start': {
          if (!currentPlayerId) return;
          const res = roomManager.startGame(currentPlayerId);
          if (!res.ok && res.message) {
            sendRaw(ws, { type: 'error', code: 'START_ERROR', message: res.message });
          }
          break;
        }
        case 'game:answer': {
          if (!currentPlayerId || !msg.answer) return;
          roomManager.submitAnswer(currentPlayerId, msg.answer);
          break;
        }
        case 'game:use_lifeline': {
          if (!currentPlayerId || !msg.lifeline) return;
          const res = roomManager.useLifeline(currentPlayerId, msg.lifeline);
          if (!res.ok && res.message) {
            sendRaw(ws, { type: 'error', code: 'LIFELINE_ERROR', message: res.message });
          }
          break;
        }
        case 'game:set_wager': {
          if (!currentPlayerId || !msg.wagerPct) return;
          roomManager.setWager(currentPlayerId, msg.wagerPct);
          break;
        }
        case 'game:next': {
          if (!currentPlayerId) return;
          roomManager.advancePhase(currentPlayerId);
          break;
        }
        case 'game:play_again': {
          if (!currentPlayerId) return;
          roomManager.playAgain(currentPlayerId);
          break;
        }
      }
    });

    ws.on('close', () => {
      const playerId = socketPlayers.get(ws);
      socketPlayers.delete(ws);
      if (playerId && playerSockets.get(playerId) === ws) {
        playerSockets.delete(playerId);
        roomManager.handleDisconnect(playerId);
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.all('/api/*', (_req, res) => {
      res.status(404).json({ error: 'API route not found' });
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Quiz Showdown server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
