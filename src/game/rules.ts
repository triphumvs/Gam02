import { AVATAR_IDS, SHOW_STYLE_FORMATS } from './types';
import type {
  AvatarId,
  CategoryId,
  DifficultySetting,
  PlayerPublic,
  QuestionDifficulty,
  QuestionFormat,
  QuizMode,
  ShowStyle,
  TriviaQuestion,
} from './types';
import { TRIVIA_QUESTIONS } from './questions';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes 0, O, 1, I
export const ROOM_CODE_LENGTH = 4;
export const MAX_PLAYERS_PER_ROOM = 12;

export const ALL_QUESTION_FORMATS: QuestionFormat[] = [
  'choice',
  'true_false',
  'image',
  'emoji',
  'order',
  'map',
  'estimate',
  'odd_one',
];

export const FUN_THAI_NAMES = [
  'หมูกรอบเทอร์โบ',
  'กะเพราไข่ดาว',
  'แมวส้มสายฟ้า',
  'ชานมหวานน้อย',
  'เป็ดย่างติดปีก',
  'หมีพูห์ง่วงนอน',
  'จิ้งจอกเจ้าเล่ห์',
  'นกฮูกตาสว่าง',
  'ทุเรียนหมอนทอง',
  'โรตีกรอบนอก',
  'ข้าวเหนียวมะม่วง',
  'ปลาทูหน้างอ',
  'เต่าติดเทอร์โบ',
  'ชิบะยิ้มหวาน',
];

export const BOT_ROSTER: Array<{ name: string; avatar: AvatarId }> = [
  { name: 'บอทสายฟ้า', avatar: 'owl' },
  { name: 'บอทนักปราชญ์', avatar: 'fox' },
  { name: 'บอทเหมียวซิ่ง', avatar: 'cat' },
  { name: 'บอทมังกรทอง', avatar: 'dragon' },
  { name: 'บอทแพนด้า', avatar: 'panda' },
];

export const QUICK_REACTIONS = ['🔥', '🎉', '👏', '😂', '⚡', '🤯'];

export function generateRandomThaiName(rng: () => number = Math.random): string {
  const idx = Math.floor(rng() * FUN_THAI_NAMES.length);
  return FUN_THAI_NAMES[idx] ?? 'ผู้ท้าชิง';
}

export function normalizeRoomCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function validateRoomCode(input: string): { valid: boolean; code: string; error?: string } {
  const code = normalizeRoomCode(input);
  if (code.length === 0) {
    return { valid: false, code, error: 'กรุณาใส่รหัสห้อง 4 หลักก่อนเข้าร่วม' };
  }
  if (code.length < ROOM_CODE_LENGTH) {
    return { valid: false, code, error: 'รหัสห้องต้องมีครบ 4 ตัวอักษร' };
  }
  return { valid: true, code };
}

export function validatePlayerName(input: string): { valid: boolean; name: string; error?: string } {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0) {
    return { valid: false, name: '', error: 'กรุณาตั้งชื่อเล่นก่อนเข้าเล่น' };
  }
  if (trimmed.length > 18) {
    return { valid: true, name: trimmed.slice(0, 18) };
  }
  return { valid: true, name: trimmed };
}

export function sanitizeAvatar(avatar: string | undefined): AvatarId {
  if (avatar && (AVATAR_IDS as readonly string[]).includes(avatar)) {
    return avatar as AvatarId;
  }
  return 'fox';
}

export function generateRoomCode(
  existingCodes: ReadonlySet<string>,
  rng: () => number = Math.random
): string {
  for (let attempt = 0; attempt < 200; attempt++) {
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      const idx = Math.floor(rng() * ROOM_CODE_ALPHABET.length);
      code += ROOM_CODE_ALPHABET[idx];
    }
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  throw new Error('Unable to generate unique room code');
}

export function getDifficultyScoreMultiplier(difficulty: QuestionDifficulty): number {
  return difficulty === 'hard' ? 1.25 : 1;
}

export interface ScoreInput {
  isCorrect: boolean;
  responseTimeMs: number;
  timeLimitMs: number;
  previousStreak: number;
  isDoublePoints: boolean;
  difficultyMultiplier?: number;
}

export interface ScoreResult {
  points: number;
  basePoints: number;
  speedBonus: number;
  streakBonus: number;
  newStreak: number;
  isCorrect: boolean;
}

export function calculateQuestionScore(input: ScoreInput): ScoreResult {
  if (!input.isCorrect) {
    return {
      points: 0,
      basePoints: 0,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
      isCorrect: false,
    };
  }

  const clampedTime = Math.max(0, Math.min(input.responseTimeMs, input.timeLimitMs));
  const remainingRatio = input.timeLimitMs > 0 ? 1 - clampedTime / input.timeLimitMs : 0;

  const basePoints = 1000;
  const speedBonus = Math.round(remainingRatio * 500);
  const newStreak = input.previousStreak + 1;
  const streakBonus = newStreak >= 2 ? Math.min((newStreak - 1) * 150, 600) : 0;

  const diffMult = input.difficultyMultiplier ?? 1;
  const doubleMult = input.isDoublePoints ? 2 : 1;
  const totalMult = diffMult * doubleMult;

  const finalBase = Math.round(basePoints * totalMult);
  const finalSpeed = Math.round(speedBonus * totalMult);
  const finalStreak = Math.round(streakBonus * totalMult);

  return {
    points: finalBase + finalSpeed + finalStreak,
    basePoints: finalBase,
    speedBonus: finalSpeed,
    streakBonus: finalStreak,
    newStreak,
    isCorrect: true,
  };
}

export function countOrderMatches(submittedIds: readonly string[], correctIds: readonly string[]): number {
  let matched = 0;
  const len = Math.min(submittedIds.length, correctIds.length);
  for (let i = 0; i < len; i++) {
    if (submittedIds[i] === correctIds[i]) {
      matched += 1;
    }
  }
  return matched;
}

export function calculateOrderScore(input: {
  matchedCount: number;
  totalItems: number;
  responseTimeMs: number;
  timeLimitMs: number;
  previousStreak: number;
  isDoublePoints: boolean;
  difficultyMultiplier?: number;
}): ScoreResult {
  const isExact = input.matchedCount === input.totalItems && input.totalItems > 0;
  if (isExact) {
    return calculateQuestionScore({
      isCorrect: true,
      responseTimeMs: input.responseTimeMs,
      timeLimitMs: input.timeLimitMs,
      previousStreak: input.previousStreak,
      isDoublePoints: input.isDoublePoints,
      difficultyMultiplier: input.difficultyMultiplier,
    });
  }

  // Fair partial credit when at least half the slots match
  if (input.matchedCount >= 2 && input.totalItems > 0) {
    const totalMult = (input.isDoublePoints ? 2 : 1) * (input.difficultyMultiplier ?? 1);
    const partialBase = Math.round((input.matchedCount / input.totalItems) * 650 * totalMult);
    return {
      points: partialBase,
      basePoints: partialBase,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
      isCorrect: false,
    };
  }

  return {
    points: 0,
    basePoints: 0,
    speedBonus: 0,
    streakBonus: 0,
    newStreak: 0,
    isCorrect: false,
  };
}

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export const MAP_CORRECT_THRESHOLD_KM = 1800;

export function calculateMapScore(input: {
  distanceKm: number;
  responseTimeMs: number;
  timeLimitMs: number;
  previousStreak: number;
  isDoublePoints: boolean;
  difficultyMultiplier?: number;
}): ScoreResult {
  const d = Math.max(0, input.distanceKm);
  if (d > 6500) {
    return {
      points: 0,
      basePoints: 0,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
      isCorrect: false,
    };
  }

  const isCloseHit = d <= MAP_CORRECT_THRESHOLD_KM;
  const proximityBase =
    d <= 250 ? 1000 : Math.round(1000 * Math.exp(-(d - 250) / 1800));

  const clampedTime = Math.max(0, Math.min(input.responseTimeMs, input.timeLimitMs));
  const remainingRatio = input.timeLimitMs > 0 ? 1 - clampedTime / input.timeLimitMs : 0;
  const speedBonus = isCloseHit ? Math.round(remainingRatio * 350) : 0;
  const newStreak = isCloseHit ? input.previousStreak + 1 : 0;
  const streakBonus = isCloseHit && newStreak >= 2 ? Math.min((newStreak - 1) * 150, 600) : 0;

  const totalMult = (input.isDoublePoints ? 2 : 1) * (input.difficultyMultiplier ?? 1);
  const finalBase = Math.round(proximityBase * totalMult);
  const finalSpeed = Math.round(speedBonus * totalMult);
  const finalStreak = Math.round(streakBonus * totalMult);

  return {
    points: finalBase + finalSpeed + finalStreak,
    basePoints: finalBase,
    speedBonus: finalSpeed,
    streakBonus: finalStreak,
    newStreak,
    isCorrect: isCloseHit,
  };
}

export function calculateEstimateScore(input: {
  guessValue: number;
  correctValue: number;
  min: number;
  max: number;
  tolerance: number;
  responseTimeMs: number;
  timeLimitMs: number;
  previousStreak: number;
  isDoublePoints: boolean;
  difficultyMultiplier?: number;
}): ScoreResult {
  const diff = Math.abs(input.guessValue - input.correctValue);
  const span = Math.max(1, input.max - input.min);
  const tol = Math.max(1, input.tolerance);
  const maxCreditDiff = Math.max(tol * 5, span * 0.35);

  if (diff > maxCreditDiff) {
    return {
      points: 0,
      basePoints: 0,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
      isCorrect: false,
    };
  }

  const isBullseye = diff <= tol;
  const isCloseHit = diff <= Math.max(tol * 2.2, span * 0.12);
  let proximityBase: number;
  if (isBullseye) {
    proximityBase = 1000;
  } else {
    const ratio = (diff - tol) / Math.max(1, maxCreditDiff - tol);
    proximityBase = Math.max(150, Math.round(920 * Math.pow(1 - Math.min(1, ratio), 1.35)));
  }

  const clampedTime = Math.max(0, Math.min(input.responseTimeMs, input.timeLimitMs));
  const remainingRatio = input.timeLimitMs > 0 ? 1 - clampedTime / input.timeLimitMs : 0;
  const speedBonus = isCloseHit ? Math.round(remainingRatio * 350) : 0;
  const newStreak = isCloseHit ? input.previousStreak + 1 : 0;
  const streakBonus = isCloseHit && newStreak >= 2 ? Math.min((newStreak - 1) * 150, 600) : 0;

  const totalMult = (input.isDoublePoints ? 2 : 1) * (input.difficultyMultiplier ?? 1);
  const finalBase = Math.round(proximityBase * totalMult);
  const finalSpeed = Math.round(speedBonus * totalMult);
  const finalStreak = Math.round(streakBonus * totalMult);

  return {
    points: finalBase + finalSpeed + finalStreak,
    basePoints: finalBase,
    speedBonus: finalSpeed,
    streakBonus: finalStreak,
    newStreak,
    isCorrect: isCloseHit,
  };
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Ensures shuffled items for ordering questions don't accidentally start already solved */
export function shuffleOrderItems<T extends { id: string }>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  if (items.length <= 1) return [...items];
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = shuffleArray(items, rng);
    const sameAsOriginal = candidate.every((item, idx) => item.id === items[idx].id);
    if (!sameAsOriginal) return candidate;
  }
  // Fallback deterministic rotation
  return [...items.slice(1), items[0]];
}

export function countMatchingQuestions(
  category: CategoryId,
  mode: QuizMode,
  difficulty: DifficultySetting,
  pool: readonly TriviaQuestion[] = TRIVIA_QUESTIONS,
  showStyle: ShowStyle = 'classic'
): number {
  const allowedFormats = SHOW_STYLE_FORMATS[showStyle];
  const allowedSet = new Set<QuestionFormat>(allowedFormats);
  const effectiveMode: QuizMode =
    allowedFormats.length === 1
      ? allowedFormats[0]
      : mode === 'mix' || allowedSet.has(mode)
        ? mode
        : 'mix';

  return pool.filter((q) => {
    if (!allowedSet.has(q.format)) return false;
    const modeOk = effectiveMode === 'mix' || q.format === effectiveMode;
    const catOk = category === 'all' || q.category === category;
    const diffOk = difficulty === 'mixed' || q.difficulty === difficulty;
    return modeOk && catOk && diffOk;
  }).length;
}

function prioritizeCandidates(
  candidates: readonly TriviaQuestion[],
  category: CategoryId,
  difficulty: DifficultySetting,
  rng: () => number
): TriviaQuestion[] {
  const exact: TriviaQuestion[] = [];
  const catOnly: TriviaQuestion[] = [];
  const diffOnly: TriviaQuestion[] = [];
  const rest: TriviaQuestion[] = [];

  for (const q of candidates) {
    const catMatch = category === 'all' || q.category === category;
    const diffMatch = difficulty === 'mixed' || q.difficulty === difficulty;
    if (catMatch && diffMatch) exact.push(q);
    else if (catMatch) catOnly.push(q);
    else if (diffMatch) diffOnly.push(q);
    else rest.push(q);
  }

  return [
    ...shuffleArray(exact, rng),
    ...shuffleArray(catOnly, rng),
    ...shuffleArray(diffOnly, rng),
    ...shuffleArray(rest, rng),
  ];
}

export function selectQuestionsForRoom(
  category: CategoryId,
  roundCount: number,
  mode: QuizMode = 'mix',
  difficulty: DifficultySetting = 'mixed',
  rng: () => number = Math.random,
  pool: readonly TriviaQuestion[] = TRIVIA_QUESTIONS
): TriviaQuestion[] {
  const count = Math.max(1, roundCount);

  if (mode !== 'mix') {
    const byFormat = pool.filter((q) => q.format === mode);
    const ordered = prioritizeCandidates(byFormat, category, difficulty, rng);
    return ordered.slice(0, Math.min(count, byFormat.length));
  }

  // Mix mode: rotate across ALL 8 formats tier-by-tier so category & difficulty filters are strictly respected first!
  const tiers: Array<(q: TriviaQuestion) => boolean> = [
    (q) => (category === 'all' || q.category === category) && (difficulty === 'mixed' || q.difficulty === difficulty),
    (q) => category === 'all' || q.category === category,
    (q) => difficulty === 'mixed' || q.difficulty === difficulty,
    () => true,
  ];

  const cycleOrder = shuffleArray(ALL_QUESTION_FORMATS, rng);
  const selected: TriviaQuestion[] = [];
  const usedIds = new Set<string>();

  for (const matchesTier of tiers) {
    if (selected.length >= count) break;
    const tierBuckets = new Map<QuestionFormat, TriviaQuestion[]>();
    for (const fmt of ALL_QUESTION_FORMATS) {
      const inFmt = pool.filter((q) => q.format === fmt && !usedIds.has(q.id) && matchesTier(q));
      tierBuckets.set(fmt, shuffleArray(inFmt, rng));
    }

    let madeProgress = true;
    while (selected.length < count && madeProgress) {
      madeProgress = false;
      for (const fmt of cycleOrder) {
        if (selected.length >= count) break;
        const bucket = tierBuckets.get(fmt);
        if (!bucket) continue;
        while (bucket.length > 0) {
          const candidate = bucket.pop()!;
          if (!usedIds.has(candidate.id)) {
            selected.push(candidate);
            usedIds.add(candidate.id);
            madeProgress = true;
            break;
          }
        }
      }
    }
  }

  return shuffleArray(selected, rng);
}

export interface RankablePlayer {
  id: string;
  score: number;
  correctCount: number;
  totalResponseTimeMs: number;
}

export function computeRankedPlayers<T extends RankablePlayer>(
  players: readonly T[]
): Array<T & { rank: number }> {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.totalResponseTimeMs - b.totalResponseTimeMs;
  });

  let currentRank = 1;
  return sorted.map((player, index) => {
    if (index > 0) {
      const prev = sorted[index - 1];
      const isTied =
        prev.score === player.score &&
        prev.correctCount === player.correctCount;
      if (!isTied) {
        currentRank = index + 1;
      }
    }
    return {
      ...player,
      rank: currentRank,
    };
  });
}

export function computeAccuracyPercent(player: Pick<PlayerPublic, 'correctCount' | 'totalAnswered'>): number {
  if (player.totalAnswered <= 0) return 0;
  return Math.round((player.correctCount / player.totalAnswered) * 100);
}

export function computeAverageTimeSec(player: Pick<PlayerPublic, 'totalResponseTimeMs' | 'totalAnswered'>): number {
  if (player.totalAnswered <= 0) return 0;
  return Number((player.totalResponseTimeMs / player.totalAnswered / 1000).toFixed(1));
}
