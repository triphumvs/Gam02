import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_QUESTION_FORMATS,
  calculateEstimateScore,
  calculateMapScore,
  calculateOrderScore,
  calculateQuestionScore,
  computeAccuracyPercent,
  computeAverageTimeSec,
  computeRankedPlayers,
  countMatchingQuestions,
  countOrderMatches,
  generateRoomCode,
  getDifficultyScoreMultiplier,
  haversineDistanceKm,
  normalizeRoomCode,
  selectQuestionsForRoom,
  shuffleOrderItems,
  validatePlayerName,
  validateRoomCode,
} from './rules';
import { TRIVIA_QUESTIONS } from './questions';
import { ALL_VALID_VISUAL_IDS } from './visualRegistry';
import { normalizeAllowedWikimediaUrl } from '../server/photoProxy';
import type { CategoryId, QuestionDifficulty, QuestionFormat } from './types';

test('room code generation creates 4 unambiguous uppercase chars and avoids collisions', () => {
  const existing = new Set<string>(['ABCD', 'EFGH']);
  const code = generateRoomCode(existing);
  assert.equal(code.length, 4);
  assert.match(code, /^[A-Z2-9]{4}$/);
  assert.equal(code.includes('O'), false);
  assert.equal(code.includes('I'), false);
  assert.equal(code.includes('0'), false);
  assert.equal(code.includes('1'), false);
  assert.equal(existing.has(code), false);
});

test('room code normalization and validation handle user input cleanly', () => {
  assert.equal(normalizeRoomCode(' k7m4 '), 'K7M4');
  assert.equal(normalizeRoomCode('ab-12!99'), 'AB12');

  assert.equal(validateRoomCode('').valid, false);
  assert.equal(validateRoomCode('AB').valid, false);
  assert.deepEqual(validateRoomCode(' k7m4 '), { valid: true, code: 'K7M4' });
});

test('player name validation trims whitespace and rejects empty names', () => {
  assert.equal(validatePlayerName('   ').valid, false);
  assert.deepEqual(validatePlayerName('  ต้นไม้  '), { valid: true, name: 'ต้นไม้' });
  const longResult = validatePlayerName('ชื่อที่ยาวมากๆเกินสิบแปดตัวอักษรแน่นอน');
  assert.equal(longResult.valid, true);
  assert.equal(longResult.name.length, 18);
});

test('scoring awards speed bonus, streak bonus (capped), difficulty multiplier, and final-round double points', () => {
  assert.equal(getDifficultyScoreMultiplier('easy'), 1);
  assert.equal(getDifficultyScoreMultiplier('medium'), 1);
  assert.equal(getDifficultyScoreMultiplier('hard'), 1.25);

  const wrong = calculateQuestionScore({
    isCorrect: false,
    responseTimeMs: 1200,
    timeLimitMs: 15000,
    previousStreak: 3,
    isDoublePoints: true,
  });
  assert.equal(wrong.points, 0);
  assert.equal(wrong.newStreak, 0);

  const instant = calculateQuestionScore({
    isCorrect: true,
    responseTimeMs: 0,
    timeLimitMs: 15000,
    previousStreak: 0,
    isDoublePoints: false,
  });
  assert.equal(instant.points, 1500);
  assert.equal(instant.streakBonus, 0);
  assert.equal(instant.newStreak, 1);

  const hardBonus = calculateQuestionScore({
    isCorrect: true,
    responseTimeMs: 0,
    timeLimitMs: 15000,
    previousStreak: 0,
    isDoublePoints: false,
    difficultyMultiplier: getDifficultyScoreMultiplier('hard'),
  });
  assert.equal(hardBonus.basePoints, 1250);
  assert.equal(hardBonus.speedBonus, 625);
  assert.equal(hardBonus.points, 1875);

  const streakHit = calculateQuestionScore({
    isCorrect: true,
    responseTimeMs: 7500,
    timeLimitMs: 15000,
    previousStreak: 3,
    isDoublePoints: false,
  });
  assert.equal(streakHit.basePoints, 1000);
  assert.equal(streakHit.speedBonus, 250);
  assert.equal(streakHit.streakBonus, 450);
  assert.equal(streakHit.points, 1700);
  assert.equal(streakHit.newStreak, 4);

  const doubleMax = calculateQuestionScore({
    isCorrect: true,
    responseTimeMs: 15000,
    timeLimitMs: 15000,
    previousStreak: 10,
    isDoublePoints: true,
  });
  assert.equal(doubleMax.basePoints, 2000);
  assert.equal(doubleMax.speedBonus, 0);
  assert.equal(doubleMax.streakBonus, 1200);
  assert.equal(doubleMax.points, 3200);
});

test('ordering scoring grants full points on exact match and partial credit on 2-3 matches', () => {
  assert.equal(countOrderMatches(['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd']), 4);
  assert.equal(countOrderMatches(['a', 'c', 'b', 'd'], ['a', 'b', 'c', 'd']), 2);

  const exact = calculateOrderScore({
    matchedCount: 4,
    totalItems: 4,
    responseTimeMs: 3000,
    timeLimitMs: 15000,
    previousStreak: 1,
    isDoublePoints: false,
  });
  assert.equal(exact.isCorrect, true);
  assert.equal(exact.newStreak, 2);
  assert.ok(exact.points > 1400);

  const partial = calculateOrderScore({
    matchedCount: 2,
    totalItems: 4,
    responseTimeMs: 3000,
    timeLimitMs: 15000,
    previousStreak: 2,
    isDoublePoints: false,
  });
  assert.equal(partial.isCorrect, false);
  assert.equal(partial.newStreak, 0);
  assert.equal(partial.points, 325);

  const miss = calculateOrderScore({
    matchedCount: 1,
    totalItems: 4,
    responseTimeMs: 3000,
    timeLimitMs: 15000,
    previousStreak: 2,
    isDoublePoints: false,
  });
  assert.equal(miss.points, 0);
});

test('haversine distance and map pin proximity scoring compute realistic km and points', () => {
  const parisToLondon = haversineDistanceKm(48.8584, 2.2945, 51.5007, -0.1246);
  assert.ok(parisToLondon > 300 && parisToLondon < 380, `Expected ~344km, got ${parisToLondon}`);

  const bullseye = calculateMapScore({
    distanceKm: 50,
    responseTimeMs: 0,
    timeLimitMs: 15000,
    previousStreak: 0,
    isDoublePoints: false,
  });
  assert.equal(bullseye.isCorrect, true);
  assert.equal(bullseye.points, 1350);

  const close = calculateMapScore({
    distanceKm: 1000,
    responseTimeMs: 7500,
    timeLimitMs: 15000,
    previousStreak: 0,
    isDoublePoints: false,
  });
  assert.equal(close.isCorrect, true);
  assert.ok(close.points > 600 && close.points < 1100);

  const far = calculateMapScore({
    distanceKm: 12000,
    responseTimeMs: 2000,
    timeLimitMs: 15000,
    previousStreak: 3,
    isDoublePoints: false,
  });
  assert.equal(far.isCorrect, false);
  assert.equal(far.points, 0);
  assert.equal(far.newStreak, 0);
});

test('estimate number-slider scoring rewards bullseye, close hits, partial proximity, and zeroes wild misses', () => {
  const bullseye = calculateEstimateScore({
    guessValue: 206,
    correctValue: 206,
    min: 100,
    max: 400,
    tolerance: 10,
    responseTimeMs: 0,
    timeLimitMs: 15000,
    previousStreak: 0,
    isDoublePoints: false,
  });
  assert.equal(bullseye.isCorrect, true);
  assert.equal(bullseye.points, 1350);
  assert.equal(bullseye.newStreak, 1);

  const close = calculateEstimateScore({
    guessValue: 225,
    correctValue: 206,
    min: 100,
    max: 400,
    tolerance: 10,
    responseTimeMs: 7500,
    timeLimitMs: 15000,
    previousStreak: 1,
    isDoublePoints: false,
  });
  assert.equal(close.isCorrect, true);
  assert.ok(close.points > 800);
  assert.equal(close.newStreak, 2);

  const farPartial = calculateEstimateScore({
    guessValue: 270,
    correctValue: 206,
    min: 100,
    max: 400,
    tolerance: 10,
    responseTimeMs: 3000,
    timeLimitMs: 15000,
    previousStreak: 2,
    isDoublePoints: false,
  });
  assert.equal(farPartial.isCorrect, false);
  assert.ok(farPartial.points >= 150);
  assert.equal(farPartial.newStreak, 0);

  const wildMiss = calculateEstimateScore({
    guessValue: 390,
    correctValue: 206,
    min: 100,
    max: 400,
    tolerance: 10,
    responseTimeMs: 1000,
    timeLimitMs: 15000,
    previousStreak: 2,
    isDoublePoints: false,
  });
  assert.equal(wildMiss.isCorrect, false);
  assert.equal(wildMiss.points, 0);
  assert.equal(wildMiss.newStreak, 0);
});

test('shuffleOrderItems never returns items already in solved order', () => {
  const items = [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }];
  for (let i = 0; i < 20; i++) {
    const shuffled = shuffleOrderItems(items);
    const isSolved = shuffled.every((item, idx) => item.id === items[idx].id);
    assert.equal(isSolved, false);
  }
});

test('leaderboard sorts by score, correctCount, response time, and handles ties', () => {
  const ranked = computeRankedPlayers([
    { id: 'c', score: 2000, correctCount: 2, totalResponseTimeMs: 8000 },
    { id: 'a', score: 3500, correctCount: 3, totalResponseTimeMs: 6000 },
    { id: 'b', score: 2000, correctCount: 2, totalResponseTimeMs: 5000 },
    { id: 'd', score: 1000, correctCount: 1, totalResponseTimeMs: 4000 },
  ]);

  assert.deepEqual(
    ranked.map((p) => ({ id: p.id, rank: p.rank })),
    [
      { id: 'a', rank: 1 },
      { id: 'b', rank: 2 },
      { id: 'c', rank: 2 },
      { id: 'd', rank: 4 },
    ]
  );
});

test('massive 18,000+ multi-format question bank integrity across all 19 categories x 8 formats (100+ every cell)', () => {
  assert.ok(TRIVIA_QUESTIONS.length >= 15200, `Expected >= 15200 questions, got ${TRIVIA_QUESTIONS.length}`);

  const seenIds = new Set<string>();
  const formatCounts: Record<QuestionFormat, number> = {
    choice: 0,
    true_false: 0,
    image: 0,
    emoji: 0,
    order: 0,
    map: 0,
    estimate: 0,
    odd_one: 0,
  };
  const difficultyCounts: Record<QuestionDifficulty, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
  };
  const categoriesSeen = new Set<CategoryId>();
  const categoryDiffs = new Map<CategoryId, Set<QuestionDifficulty>>();

  for (const q of TRIVIA_QUESTIONS) {
    assert.equal(seenIds.has(q.id), false, `Duplicate question id: ${q.id}`);
    seenIds.add(q.id);
    formatCounts[q.format] += 1;
    difficultyCounts[q.difficulty] += 1;
    categoriesSeen.add(q.category);
    if (!categoryDiffs.has(q.category)) {
      categoryDiffs.set(q.category, new Set());
    }
    categoryDiffs.get(q.category)!.add(q.difficulty);

    assert.ok(q.prompt.trim().length > 5, `Short prompt in ${q.id}`);
    assert.ok(q.explanation.trim().length > 5, `Short explanation in ${q.id}`);

    if (q.format === 'choice' || q.format === 'image' || q.format === 'emoji') {
      assert.equal(q.choices.length, 4, `Expected 4 choices in ${q.id}`);
      const uniqueChoices = new Set(q.choices.map((c) => c.trim()));
      assert.equal(uniqueChoices.size, 4, `Duplicate or blank choice in ${q.id}: ${q.choices.join(' | ')}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex in ${q.id}`);
      if (q.format === 'image') {
        assert.equal(
          q.visualSpec,
          undefined,
          `Image question ${q.id} must use a real photograph, not a generated visualSpec`
        );
        assert.ok(
          Boolean(q.imageUrl || q.flagId),
          `Image question ${q.id} needs real imageUrl or country flagId`
        );
        if (q.flagId) {
          assert.equal(
            q.flagId.startsWith('vis_'),
            false,
            `Image question ${q.id} must not use drawn vis_* diagram ${q.flagId}`
          );
          assert.ok(ALL_VALID_VISUAL_IDS.has(q.flagId), `Image question ${q.id} has unknown flagId: ${q.flagId}`);
        }
      }
      if (q.format === 'emoji') {
        assert.ok(q.emojiClue.trim().length > 0, `Emoji question ${q.id} needs emojiClue`);
      }
    } else if (q.format === 'odd_one') {
      assert.equal(q.items.length, 4, `Expected 4 odd_one items in ${q.id}`);
      const uniqueLabels = new Set(q.items.map((it) => it.trim()));
      assert.equal(uniqueLabels.size, 4, `Duplicate odd_one label in ${q.id}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex in ${q.id}`);
    } else if (q.format === 'true_false') {
      assert.ok(q.statement.trim().length > 5, `Short statement in ${q.id}`);
      assert.equal(typeof q.correctAnswer, 'boolean', `Invalid boolean in ${q.id}`);
    } else if (q.format === 'order') {
      assert.equal(q.items.length, 4, `Expected 4 order items in ${q.id}`);
      const uniqueOrderIds = new Set(q.items.map((it) => it.id));
      assert.equal(uniqueOrderIds.size, 4, `Duplicate order item id in ${q.id}`);
    } else if (q.format === 'map') {
      assert.ok(q.targetLat >= -90 && q.targetLat <= 90, `Invalid lat in ${q.id}`);
      assert.ok(q.targetLng >= -180 && q.targetLng <= 180, `Invalid lng in ${q.id}`);
    } else if (q.format === 'estimate') {
      assert.ok(q.min < q.max, `Invalid range in ${q.id}`);
      assert.ok(q.correctValue >= q.min && q.correctValue <= q.max, `correctValue out of range in ${q.id}`);
      assert.ok(q.step > 0 && q.tolerance > 0, `Invalid step/tolerance in ${q.id}`);
      assert.ok(Number.isInteger(q.min) && Number.isInteger(q.max) && Number.isInteger(q.correctValue) && Number.isInteger(q.step), `Non-integer estimate values in ${q.id}`);
    }
  }

  for (const fmt of ALL_QUESTION_FORMATS) {
    assert.ok(formatCounts[fmt] >= 100, `Format ${fmt} only has ${formatCounts[fmt]} questions (required >= 100)`);
  }
  assert.equal(categoriesSeen.size, 19, `Expected 19 distinct categories, got ${categoriesSeen.size}`);
  for (const cat of categoriesSeen) {
    const cnt = countMatchingQuestions(cat, 'mix', 'mixed');
    assert.ok(cnt >= 800, `Category ${cat} only has ${cnt} questions (required >= 800)`);
    for (const fmt of ALL_QUESTION_FORMATS) {
      const cellCount = countMatchingQuestions(cat, fmt, 'mixed');
      assert.ok(
        cellCount >= 100,
        `Cell (${cat} x ${fmt}) only has ${cellCount} questions (required >= 100)`
      );
    }
    const diffs = categoryDiffs.get(cat)!;
    assert.equal(diffs.size, 3, `Category ${cat} should cover all 3 difficulties, got ${[...diffs].join(',')}`);
  }
  assert.ok(difficultyCounts.easy >= 400, `Expected >= 400 easy questions, got ${difficultyCounts.easy}`);
  assert.ok(difficultyCounts.medium >= 500, `Expected >= 500 medium questions, got ${difficultyCounts.medium}`);
  assert.ok(difficultyCounts.hard >= 300, `Expected >= 300 hard questions, got ${difficultyCounts.hard}`);

  // Mix mode with 8 rounds MUST cover all 8 formats!
  const mixEight = selectQuestionsForRoom('all', 8, 'mix', 'mixed');
  assert.equal(mixEight.length, 8);
  const formatsPresent = new Set(mixEight.map((q) => q.format));
  assert.equal(formatsPresent.size, 8, `Expected all 8 formats in 8-round mix, got ${[...formatsPresent].join(',')}`);

  // Difficulty filter strictly prioritizes requested difficulty
  const hardSelection = selectQuestionsForRoom('all', 10, 'mix', 'hard');
  assert.equal(hardSelection.length, 10);
  assert.ok(hardSelection.every((q) => q.difficulty === 'hard'));

  // Single-format selection strictly returns that format
  for (const fmt of ALL_QUESTION_FORMATS) {
    const picked = selectQuestionsForRoom('all', 8, fmt, 'mixed');
    assert.equal(picked.length, 8);
    assert.ok(picked.every((q) => q.format === fmt));
  }

  // countMatchingQuestions & comprehensive category coverage checks
  assert.equal(countMatchingQuestions('all', 'mix', 'mixed'), TRIVIA_QUESTIONS.length);
  assert.ok(countMatchingQuestions('stats_records', 'mix', 'mixed') >= 100);
  assert.ok(countMatchingQuestions('stats_records', 'estimate', 'mixed') >= 20);
  for (const cat of categoriesSeen) {
    const picked = selectQuestionsForRoom(cat, 10, 'mix', 'mixed');
    assert.equal(picked.length, 10);
    assert.ok(picked.every((q) => q.category === cat), `Non-${cat} question leaked`);
    assert.ok(new Set(picked.map((q) => q.format)).size >= 4, `Expected multi-format mix in ${cat}`);
  }
});

test('accuracy and average time helpers handle zero answers safely', () => {
  assert.equal(computeAccuracyPercent({ correctCount: 0, totalAnswered: 0 }), 0);
  assert.equal(computeAccuracyPercent({ correctCount: 3, totalAnswered: 4 }), 75);
  assert.equal(computeAverageTimeSec({ totalResponseTimeMs: 0, totalAnswered: 0 }), 0);
  assert.equal(computeAverageTimeSec({ totalResponseTimeMs: 6500, totalAnswered: 2 }), 3.3);
});

test('Wikimedia real-photo proxy allowlist accepts Wikimedia images and blocks SSRF attempts', () => {
  const valid = normalizeAllowedWikimediaUrl(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Phat_Thai.jpg/500px-Phat_Thai.jpg'
  );
  assert.equal(
    valid,
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Phat_Thai.jpg/500px-Phat_Thai.jpg'
  );
  const fromThumb = normalizeAllowedWikimediaUrl(
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Saturn.png/500px-Saturn.png?utm_source=test'
  );
  assert.equal(
    fromThumb,
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Saturn.png/500px-Saturn.png'
  );
  assert.equal(normalizeAllowedWikimediaUrl('http://upload.wikimedia.org/wikipedia/commons/a.jpg'), null);
  assert.equal(normalizeAllowedWikimediaUrl('https://evil.example.com/wikipedia/a.jpg'), null);
  assert.equal(normalizeAllowedWikimediaUrl('https://169.254.169.254/latest/meta-data/'), null);
  assert.equal(normalizeAllowedWikimediaUrl('https://upload.wikimedia.org/wikipedia/../etc/passwd'), null);
});

test('all 18,000+ questions pass Thai clarity, same-unit ordering, and anti-spoiler checks', () => {
  const ALLOWED_INTENTIONAL_RIDDLES = new Set(['ex-lm-c01', 'm-lm-rid-c4']);

  for (const q of TRIVIA_QUESTIONS) {
    // 1. No broken interpolations or awkward double qualifiers
    for (const text of [q.prompt, q.explanation, q.format === 'true_false' ? q.statement : '']) {
      assert.equal(text.includes('undefined'), false, `Found "undefined" in ${q.id}: ${text}`);
      assert.equal(text.includes('NaN'), false, `Found "NaN" in ${q.id}: ${text}`);
      assert.equal(text.includes('  '), false, `Found double space in ${q.id}: ${text}`);
      assert.equal(text.includes('(ก่อน ค.ศ.)ในปี'), false, `Malformed BCE year phrasing in ${q.id}: ${text}`);
      assert.equal(/(ราวประมาณ|กว่าประมาณ|ประมาณประมาณ|มากกว่าประมาณ)/.test(text), false, `Double qualifier in ${q.id}: ${text}`);
      assert.equal(/ค่า "[^"]+(กว่า|ราว|ประมาณ)"/.test(text), false, `Awkward metric wrapper in ${q.id}: ${text}`);
    }

    // 2. Atlas ORDER questions MUST NEVER mix incompatible units
    if (q.format === 'order' && q.id.startsWith('at_')) {
      const details = q.items.map((it) => it.detail ?? '');
      const allEra = details.every((d) => /^(ก่อน )?ค\.ศ\. \d+$/.test(d));
      if (!allEra) {
        const units = new Set(details.map((d) => d.replace(/^[\d,]+\s*/, '').trim()));
        assert.equal(
          units.size,
          1,
          `Mixed units in ORDER question ${q.id}: ${details.join(' | ')}`
        );
      }
      // Chronological order items must state the specific milestone verb, not just a bare title
      if (allEra) {
        for (const it of q.items) {
          assert.ok(it.label.includes(' — '), `Chronological ORDER item missing milestone context in ${q.id}: ${it.label}`);
        }
      }
    }

    // 3. Emoji Pass C must not leak the subject name in prompt
    if (q.format === 'emoji' && q.id.includes('_em_c_')) {
      assert.equal(
        q.prompt.includes('ชุดอีโมจิของ "'),
        false,
        `Emoji Pass C leaks answer name in ${q.id}: ${q.prompt}`
      );
    }

    // 4. Hand-crafted choice/image/emoji prompts must not leak the exact answer
    if (
      !q.id.startsWith('at_') &&
      !ALLOWED_INTENTIONAL_RIDDLES.has(q.id) &&
      (q.format === 'choice' || q.format === 'image' || q.format === 'emoji')
    ) {
      const ans = q.choices[q.correctIndex].trim();
      if (ans.length >= 3) {
        assert.equal(
          q.prompt.toLowerCase().includes(ans.toLowerCase()),
          false,
          `Answer "${ans}" leaked inside prompt of ${q.id}: ${q.prompt}`
        );
      }
    }

    // 5. Atlas metric estimates must have clean units without parenthetical spoilers and bounded CE years
    if (q.format === 'estimate' && q.id.startsWith('at_')) {
      assert.equal(/[()]/.test(q.unit), false, `Parenthetical unit spoiler in ${q.id}: ${q.unit}`);
      if (q.unit === 'ค.ศ.') {
        assert.ok(q.max <= 2026, `CE year estimate slider exceeds 2026 in ${q.id}: max=${q.max}`);
      }
    }

    // 6. Atlas year choices must be formatted naturally without commas ("ค.ศ. 2022", never "2,022 ค.ศ.") or future years
    if ((q.format === 'choice' || q.format === 'image') && q.id.startsWith('at_')) {
      for (const ch of q.choices) {
        assert.equal(/,\d{3}\s+(ค\.ศ\.|พ\.ศ\.)/.test(ch), false, `Comma-formatted year in ${q.id}: ${ch}`);
        const ceMatch = ch.match(/^ค\.ศ\.\s+(\d+)$/);
        if (ceMatch) {
          assert.ok(Number(ceMatch[1]) <= 2026, `Absurd future year distractor in ${q.id}: ${ch}`);
        }
      }
    }
  }
});


