import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SURVIVOR_STARTING_LIVES,
  WAGER_STARTING_BANKROLL,
  computeAudiencePoll,
  computeFiftyFiftyEliminations,
  computeGuruTip,
  computeShowRankedPlayers,
  computeWagerAmount,
  createJigsawRevealOrder,
  getFanPanTaeRank,
  getJigsawEarlyBuzzMultiplier,
  getJigsawOpenedTileCount,
  getMillionaireCheckpoints,
  getMillionaireLadder,
  resolveMillionaireOutcome,
  resolveSurvivorRound,
  resolveWagerOutcome,
  selectQuestionsForShowStyle,
  shouldEndSurvivorMatchEarly,
} from './showRules';
import { countMatchingQuestions, selectQuestionsForRoom } from './rules';
import { TRIVIA_QUESTIONS } from './questions';
import { RoomManager } from '../server/roomManager';

test('Millionaire ladder culminates at 1,000,000 THB and enforces safe checkpoints', () => {
  for (const rounds of [5, 8, 10, 15, 20]) {
    const ladder = getMillionaireLadder(rounds);
    assert.equal(ladder.length, rounds);
    assert.equal(ladder[ladder.length - 1], 1_000_000);
    for (let i = 1; i < ladder.length; i++) {
      assert.ok(ladder[i] > ladder[i - 1], `Ladder must strictly increase at step ${i}`);
    }
    const checkpoints = getMillionaireCheckpoints(rounds);
    assert.equal(checkpoints.length, 2);
  }

  // Climb 3 steps in 8-round game -> reaches ฿10,000 safe checkpoint
  let step = 0;
  let safe = 0;
  for (let r = 0; r < 3; r++) {
    const res = resolveMillionaireOutcome({
      isCorrect: true,
      currentStep: step,
      currentSafePrize: safe,
      totalRounds: 8,
    });
    step = res.newStep;
    safe = res.newSafePrize;
  }
  assert.equal(step, 3);
  assert.equal(safe, 10_000);

  // Climb to step 4 (฿25,000), then miss -> drops safely to ฿10,000 (not 0)
  const step4 = resolveMillionaireOutcome({
    isCorrect: true,
    currentStep: step,
    currentSafePrize: safe,
    totalRounds: 8,
  });
  assert.equal(step4.newPrize, 25_000);
  assert.equal(step4.newSafePrize, 10_000);

  const missed = resolveMillionaireOutcome({
    isCorrect: false,
    currentStep: step4.newStep,
    currentSafePrize: step4.newSafePrize,
    totalRounds: 8,
  });
  assert.equal(missed.newPrize, 10_000);
  assert.equal(missed.newStep, 3);
  assert.equal(missed.delta, -15_000);
});

test('Millionaire lifelines (50:50, Audience Poll, Guru) obey invariants', () => {
  const elim = computeFiftyFiftyEliminations(2, () => 0.3);
  assert.equal(elim.length, 2);
  assert.notEqual(elim[0], elim[1]);
  assert.ok(!elim.includes(2), '50:50 must never eliminate the correct index');

  const poll = computeAudiencePoll(2, 'medium', elim, () => 0.5);
  assert.equal(poll.reduce((a, b) => a + b, 0), 100);
  assert.equal(poll[elim[0]], 0, 'Eliminated choice must receive 0% poll votes');
  assert.equal(poll[elim[1]], 0, 'Eliminated choice must receive 0% poll votes');
  assert.ok(poll[2] >= 50);

  const guru = computeGuruTip(
    2,
    ['ก', 'ข', 'ค', 'ง'],
    'easy',
    elim,
    () => 0.1
  );
  assert.equal(guru.recommendedIndex, 2);
  assert.ok(guru.confidence >= 80);
  assert.ok(guru.message.includes('C'));
});

test('Fan Pan Tae 3x3 Jigsaw reveal count, early-buzz multiplier, and superfan rank progression', () => {
  const order = createJigsawRevealOrder(() => 0.42);
  assert.equal(order.length, 9);
  assert.equal(new Set(order).size, 9);

  assert.equal(getJigsawOpenedTileCount(0, 15_000), 2);
  assert.equal(getJigsawOpenedTileCount(15_000, 15_000), 9);

  assert.equal(getJigsawEarlyBuzzMultiplier(2), 2.0);
  assert.equal(getJigsawEarlyBuzzMultiplier(3), 2.0);
  assert.equal(getJigsawEarlyBuzzMultiplier(5), 1.5);
  assert.equal(getJigsawEarlyBuzzMultiplier(8), 1.0);

  assert.equal(getFanPanTaeRank(0).title, 'ผู้ท้าชิง');
  assert.equal(getFanPanTaeRank(3).title, 'กูรูประจำหมวด');
  assert.equal(getFanPanTaeRank(7).title, 'สุดยอดแฟนพันธุ์แท้');
});

test('Survivor 3-heart knockout, early match termination, and survivor-first ranking', () => {
  const hit1 = resolveSurvivorRound({
    lives: SURVIVOR_STARTING_LIVES,
    isEliminated: false,
    isCorrect: false,
    roundNumber: 1,
  });
  assert.equal(hit1.lives, 2);
  assert.equal(hit1.isEliminated, false);

  const hit3 = resolveSurvivorRound({
    lives: 1,
    isEliminated: false,
    isCorrect: false,
    roundNumber: 4,
  });
  assert.equal(hit3.lives, 0);
  assert.equal(hit3.isEliminated, true);
  assert.equal(hit3.eliminatedRound, 4);

  assert.equal(
    shouldEndSurvivorMatchEarly([
      { isEliminated: false, connected: true, isBot: false },
      { isEliminated: true, connected: true, isBot: true },
      { isEliminated: true, connected: true, isBot: true },
    ]),
    true
  );

  // Survivor ranks ahead of eliminated player even if eliminated player had higher score
  const ranked = computeShowRankedPlayers(
    [
      {
        id: 'elim-high',
        score: 9000,
        correctCount: 5,
        totalResponseTimeMs: 5000,
        lives: 0,
        isEliminated: true,
        eliminatedRound: 4,
      },
      {
        id: 'alive-low',
        score: 2500,
        correctCount: 3,
        totalResponseTimeMs: 7000,
        lives: 1,
        isEliminated: false,
        eliminatedRound: null,
      },
    ],
    'survivor'
  );
  assert.equal(ranked[0].id, 'alive-low');
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[1].id, 'elim-high');
  assert.equal(ranked[1].rank, 2);
});

test('Wager betting computes stakes cleanly and applies win/loss/partial payouts', () => {
  assert.equal(computeWagerAmount(WAGER_STARTING_BANKROLL, 20), 200);
  assert.equal(computeWagerAmount(WAGER_STARTING_BANKROLL, 50), 500);
  assert.equal(computeWagerAmount(WAGER_STARTING_BANKROLL, 100), 1000);

  const winAllIn = resolveWagerOutcome({
    bankroll: 1000,
    wagerPct: 100,
    isCorrect: true,
    hasPartialCredit: false,
    responseTimeMs: 0,
    timeLimitMs: 15_000,
    isDoublePoints: false,
  });
  assert.equal(winAllIn.delta, 1250);
  assert.equal(winAllIn.newBankroll, 2250);

  const loseAllIn = resolveWagerOutcome({
    bankroll: 1000,
    wagerPct: 100,
    isCorrect: false,
    hasPartialCredit: false,
    responseTimeMs: 5000,
    timeLimitMs: 15_000,
    isDoublePoints: false,
  });
  assert.equal(loseAllIn.delta, -1000);
  assert.equal(loseAllIn.newBankroll, 0);

  const partial = resolveWagerOutcome({
    bankroll: 1000,
    wagerPct: 50,
    isCorrect: false,
    hasPartialCredit: true,
    responseTimeMs: 5000,
    timeLimitMs: 15_000,
    isDoublePoints: false,
  });
  assert.ok(partial.delta > 0 && partial.newBankroll > 1000);
});

test('Show-aware question curation strictly enforces signature formats for every game show', () => {
  // 1. Millionaire -> strictly 'choice' (4-option A-D) with escalating easy -> hard curve
  const milQs = selectQuestionsForShowStyle({
    showStyle: 'millionaire',
    category: 'all',
    roundCount: 10,
    mode: 'map', // even if an incompatible mode is passed, Millionaire enforces 'choice'
    difficulty: 'mixed',
    pool: TRIVIA_QUESTIONS,
    fallbackSelect: selectQuestionsForRoom,
  });
  assert.equal(milQs.length, 10);
  assert.ok(milQs.every((q) => q.format === 'choice'), 'Millionaire must strictly select choice questions');
  assert.equal(milQs[0].difficulty, 'easy');
  assert.equal(milQs[milQs.length - 1].difficulty, 'hard');

  // 2. Fan Pan Tae -> strictly ['image', 'emoji', 'odd_one'], opening with Jigsaw image
  const fanQs = selectQuestionsForShowStyle({
    showStyle: 'fanpantae',
    category: 'all',
    roundCount: 8,
    mode: 'mix',
    difficulty: 'mixed',
    pool: TRIVIA_QUESTIONS,
    fallbackSelect: selectQuestionsForRoom,
  });
  assert.equal(fanQs.length, 8);
  assert.equal(fanQs[0].format, 'image', 'Fan Pan Tae should open with an iconic Jigsaw Picture round');
  assert.ok(
    fanQs.every((q) => q.format === 'image' || q.format === 'emoji' || q.format === 'odd_one'),
    'Fan Pan Tae must strictly use image, emoji, or odd_one formats'
  );
  const imgCount = fanQs.filter((q) => q.format === 'image').length;
  assert.ok(imgCount >= 3, `Expected >= 3 image rounds in Fan Pan Tae, got ${imgCount}`);

  // 3. Survivor -> strictly ['true_false', 'odd_one']
  const survQs = selectQuestionsForShowStyle({
    showStyle: 'survivor',
    category: 'all',
    roundCount: 10,
    mode: 'mix',
    difficulty: 'mixed',
    pool: TRIVIA_QUESTIONS,
    fallbackSelect: selectQuestionsForRoom,
  });
  assert.equal(survQs.length, 10);
  assert.ok(
    survQs.every((q) => q.format === 'true_false' || q.format === 'odd_one'),
    'Survivor must strictly use true_false or odd_one formats'
  );

  // 4. Wager -> strictly ['estimate', 'map', 'order']
  const wagerQs = selectQuestionsForShowStyle({
    showStyle: 'wager',
    category: 'all',
    roundCount: 10,
    mode: 'mix',
    difficulty: 'mixed',
    pool: TRIVIA_QUESTIONS,
    fallbackSelect: selectQuestionsForRoom,
  });
  assert.equal(wagerQs.length, 10);
  assert.ok(
    wagerQs.every((q) => q.format === 'estimate' || q.format === 'map' || q.format === 'order'),
    'Wager must strictly use estimate, map, or order formats'
  );

  // 5. countMatchingQuestions must strictly match each showStyle's signature formats
  const classicCount = countMatchingQuestions('all', 'mix', 'mixed', TRIVIA_QUESTIONS, 'classic');
  const milCount = countMatchingQuestions('all', 'mix', 'mixed', TRIVIA_QUESTIONS, 'millionaire');
  const fptCount = countMatchingQuestions('all', 'mix', 'mixed', TRIVIA_QUESTIONS, 'fanpantae');
  const survCount = countMatchingQuestions('all', 'mix', 'mixed', TRIVIA_QUESTIONS, 'survivor');
  const wagerCount = countMatchingQuestions('all', 'mix', 'mixed', TRIVIA_QUESTIONS, 'wager');
  assert.equal(classicCount, TRIVIA_QUESTIONS.length);
  assert.equal(milCount, TRIVIA_QUESTIONS.filter((q) => q.format === 'choice').length);
  assert.equal(
    fptCount,
    TRIVIA_QUESTIONS.filter((q) => ['image', 'emoji', 'odd_one'].includes(q.format)).length
  );
  assert.equal(
    survCount,
    TRIVIA_QUESTIONS.filter((q) => ['true_false', 'odd_one'].includes(q.format)).length
  );
  assert.equal(
    wagerCount,
    TRIVIA_QUESTIONS.filter((q) => ['estimate', 'map', 'order'].includes(q.format)).length
  );
});

test('RoomManager auto-normalizes mode per showStyle and enforces Millionaire & Wager mechanics', () => {
  const snapshotsByPlayer = new Map<string, unknown[]>();
  const mgr = new RoomManager({
    sendToPlayer: (pid, msg) => {
      const list = snapshotsByPlayer.get(pid) ?? [];
      list.push(msg);
      snapshotsByPlayer.set(pid, list);
    },
  });

  try {
    const created = mgr.createRoom('ผู้จัด', 'fox');
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const joined = mgr.joinRoom(created.room.code, 'เพื่อนรัก', 'cat');
    assert.equal(joined.ok, true);
    if (!joined.ok) return;

    // Switch to Millionaire mode -> mode automatically locks to 'choice'
    const updated = mgr.updateSettings(created.playerId, { showStyle: 'millionaire', roundCount: 5 });
    assert.equal(updated.ok, true);

    const snapMil = mgr.getRoomSnapshot(created.room.code, created.playerId);
    assert.equal(snapMil?.settings.showStyle, 'millionaire');
    assert.equal(snapMil?.settings.mode, 'choice');

    // Trying to set an invalid format ('map') during Millionaire stays locked to 'choice'
    mgr.updateSettings(created.playerId, { mode: 'map' });
    assert.equal(mgr.getRoomSnapshot(created.room.code, created.playerId)?.settings.mode, 'choice');

    // Switching to Survivor resets mode to 'mix', and allows 'true_false' but rejects 'map'
    mgr.updateSettings(created.playerId, { showStyle: 'survivor' });
    assert.equal(mgr.getRoomSnapshot(created.room.code, created.playerId)?.settings.mode, 'mix');
    mgr.updateSettings(created.playerId, { mode: 'true_false' });
    assert.equal(mgr.getRoomSnapshot(created.room.code, created.playerId)?.settings.mode, 'true_false');
    mgr.updateSettings(created.playerId, { mode: 'map' });
    assert.equal(mgr.getRoomSnapshot(created.room.code, created.playerId)?.settings.mode, 'mix');

    // Switch to Wager mode, start game, verify initial bankroll = 1000 and mode normalized to 'mix'
    mgr.updateSettings(created.playerId, { showStyle: 'wager' });
    assert.equal(mgr.getRoomSnapshot(created.room.code, created.playerId)?.settings.mode, 'mix');
    const started = mgr.startGame(created.playerId);
    assert.equal(started.ok, true);

    const snapStarted = mgr.getRoomSnapshot(created.room.code, created.playerId);
    assert.equal(snapStarted?.players[0].score, WAGER_STARTING_BANKROLL);
  } finally {
    mgr.disposeAll();
  }
});
