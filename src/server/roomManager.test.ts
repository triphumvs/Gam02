import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomManager } from './roomManager';
import type { ServerMessage } from '../game/types';

test('RoomManager creates room, allows 2nd player join by code, and migrates host on leave', () => {
  const sent: Array<{ playerId: string; msg: ServerMessage }> = [];
  const manager = new RoomManager({
    sendToPlayer: (playerId, msg) => sent.push({ playerId, msg }),
  });

  const created = manager.createRoom('ต้นไม้', 'fox');
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const code = created.room.code;
  assert.equal(code.length, 4);
  assert.equal(created.room.players.length, 1);
  assert.equal(created.room.players[0].isHost, true);

  // Invalid code should fail gracefully
  const badJoin = manager.joinRoom('ZZZZ', 'ปลายฟ้า', 'cat');
  assert.equal(badJoin.ok, false);

  // Valid code join should broadcast state to host
  const joined = manager.joinRoom(code.toLowerCase(), 'ปลายฟ้า', 'cat');
  assert.equal(joined.ok, true);
  if (!joined.ok) return;

  assert.equal(joined.room.players.length, 2);
  assert.ok(sent.some((e) => e.playerId === created.playerId && e.msg.type === 'room:state'));

  // Host leaves -> Player 2 becomes Host
  manager.leaveRoom(created.playerId);
  const afterLeave = manager.getRoomSnapshot(code);
  assert.ok(afterLeave);
  assert.equal(afterLeave.players.length, 1);
  assert.equal(afterLeave.players[0].id, joined.playerId);
  assert.equal(afterLeave.players[0].isHost, true);

  // Last player leaves -> room cleaned up
  manager.leaveRoom(joined.playerId);
  assert.equal(manager.getRoomSnapshot(code), null);
  assert.equal(manager.getActiveRoomCount(), 0);

  manager.disposeAll();
});

test('RoomManager enforces host-only settings and supports bots and reactions', () => {
  const sent: Array<{ playerId: string; msg: ServerMessage }> = [];
  const manager = new RoomManager({
    sendToPlayer: (playerId, msg) => sent.push({ playerId, msg }),
  });

  const created = manager.createRoom('หัวหน้า', 'dragon');
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const joined = manager.joinRoom(created.room.code, 'เพื่อน', 'owl');
  assert.equal(joined.ok, true);
  if (!joined.ok) return;

  // Non-host cannot update settings
  const denied = manager.updateSettings(joined.playerId, { roundCount: 5 });
  assert.equal(denied.ok, false);

  // Host can update settings including QuizMode, CategoryId, DifficultySetting, and roundCount up to 20
  const updated = manager.updateSettings(created.playerId, {
    mode: 'estimate',
    category: 'games_anime',
    difficulty: 'hard',
    roundCount: 15,
    timePerQuestionSec: 10,
  });
  assert.equal(updated.ok, true);

  const botAdded = manager.addBot(created.playerId);
  assert.equal(botAdded.ok, true);

  const snap = manager.getRoomSnapshot(created.room.code);
  assert.ok(snap);
  assert.equal(snap.settings.mode, 'estimate');
  assert.equal(snap.settings.category, 'games_anime');
  assert.equal(snap.settings.difficulty, 'hard');
  assert.equal(snap.settings.roundCount, 15);
  assert.equal(snap.players.length, 3);
  assert.equal(snap.players.filter((p) => p.isBot).length, 1);

  // Reactions broadcast to connected human players
  sent.length = 0;
  manager.sendReaction(joined.playerId, '🔥');
  const reactions = sent.filter((e) => e.msg.type === 'room:reaction');
  assert.equal(reactions.length, 2);

  manager.disposeAll();
});

test('RoomManager executes true_false and estimate rounds and reveals results cleanly', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const sent: Array<{ playerId: string; msg: ServerMessage }> = [];
  const manager = new RoomManager({
    sendToPlayer: (playerId, msg) => sent.push({ playerId, msg }),
  });

  // Test true_false round
  const c1 = manager.createRoom('ผู้เล่นหนึ่ง', 'fox');
  assert.equal(c1.ok, true);
  if (!c1.ok) return;
  manager.updateSettings(c1.playerId, { mode: 'true_false', category: 'all', difficulty: 'easy', roundCount: 5 });
  const started1 = manager.startGame(c1.playerId);
  assert.equal(started1.ok, true);
  assert.equal(manager.getRoomSnapshot(c1.room.code)?.phase, 'GET_READY');
  t.mock.timers.tick(2300);

  const q1Snap = manager.getRoomSnapshot(c1.room.code);
  assert.ok(q1Snap && q1Snap.phase === 'QUESTION' && q1Snap.question?.format === 'true_false');
  const ans1 = manager.submitAnswer(c1.playerId, { format: 'true_false', value: true });
  assert.equal(ans1.ok, true);
  t.mock.timers.tick(700);
  const r1Snap = manager.getRoomSnapshot(c1.room.code);
  assert.ok(r1Snap && r1Snap.phase === 'REVEAL' && r1Snap.reveal?.format === 'true_false');
  assert.equal(typeof r1Snap.reveal.correctAnswer, 'boolean');

  // Test estimate round
  const c2 = manager.createRoom('ผู้เล่นสอง', 'cat');
  assert.equal(c2.ok, true);
  if (!c2.ok) return;
  manager.updateSettings(c2.playerId, { mode: 'estimate', category: 'all', difficulty: 'medium', roundCount: 5 });
  const started2 = manager.startGame(c2.playerId);
  assert.equal(started2.ok, true);
  t.mock.timers.tick(2300);

  const q2Snap = manager.getRoomSnapshot(c2.room.code);
  assert.ok(q2Snap && q2Snap.phase === 'QUESTION' && q2Snap.question?.format === 'estimate');
  const midGuess = Math.round((q2Snap.question.min + q2Snap.question.max) / 2);
  const ans2 = manager.submitAnswer(c2.playerId, { format: 'estimate', value: midGuess });
  assert.equal(ans2.ok, true);
  t.mock.timers.tick(700);
  const r2Snap = manager.getRoomSnapshot(c2.room.code);
  assert.ok(r2Snap && r2Snap.phase === 'REVEAL' && r2Snap.reveal?.format === 'estimate');
  assert.equal(r2Snap.reveal.playerGuesses.length, 1);

  manager.disposeAll();
});
