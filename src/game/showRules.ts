import { SHOW_STYLE_FORMATS } from './types';
import type {
  ActiveLifelineState,
  CategoryId,
  DifficultySetting,
  PlayerLifelines,
  QuestionDifficulty,
  QuestionFormat,
  QuizMode,
  ShowStyle,
  TriviaQuestion,
  WagerPercent,
} from './types';
import { shuffleArray } from './rules';

// ==================== Shared Constants ====================

export const SURVIVOR_STARTING_LIVES = 3;
export const WAGER_STARTING_BANKROLL = 1000;
export const WAGER_RESCUE_COINS = 200;

export const FOUR_OPTION_FORMATS: readonly QuestionFormat[] = [
  'choice',
  'image',
  'emoji',
  'odd_one',
];

export function isFourOptionFormat(format: QuestionFormat): boolean {
  return (
    format === 'choice' ||
    format === 'image' ||
    format === 'emoji' ||
    format === 'odd_one'
  );
}

export function getShowStyleAllowedFormats(showStyle: ShowStyle): readonly QuestionFormat[] {
  return SHOW_STYLE_FORMATS[showStyle];
}

export function isFormatAllowedForShowStyle(
  showStyle: ShowStyle,
  format: QuestionFormat
): boolean {
  return SHOW_STYLE_FORMATS[showStyle].includes(format);
}

export function isModeAllowedForShowStyle(showStyle: ShowStyle, mode: QuizMode): boolean {
  const allowed = SHOW_STYLE_FORMATS[showStyle];
  if (allowed.length === 1) {
    return mode === allowed[0];
  }
  return mode === 'mix' || allowed.includes(mode);
}

export function normalizeModeForShowStyle(showStyle: ShowStyle, mode: QuizMode): QuizMode {
  const allowed = SHOW_STYLE_FORMATS[showStyle];
  if (allowed.length === 1) {
    return allowed[0];
  }
  if (mode === 'mix' || allowed.includes(mode)) {
    return mode;
  }
  return 'mix';
}

export function createDefaultLifelines(): PlayerLifelines {
  return {
    fiftyFifty: true,
    audience: true,
    guru: true,
  };
}

export function createEmptyLifelineState(): ActiveLifelineState {
  return {
    eliminatedChoices: [],
    audiencePoll: null,
    guruTip: null,
  };
}

// ==================== 1. Millionaire (เกมเศรษฐี) ====================

const LADDER_BY_ROUNDS: Record<number, number[]> = {
  5: [10_000, 50_000, 150_000, 500_000, 1_000_000],
  8: [2_000, 5_000, 10_000, 25_000, 50_000, 100_000, 500_000, 1_000_000],
  10: [1_000, 2_000, 5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000],
  15: [
    500, 1_000, 2_000, 3_000, 5_000,
    10_000, 20_000, 30_000, 50_000, 100_000,
    150_000, 250_000, 400_000, 700_000, 1_000_000,
  ],
  20: [
    500, 1_000, 1_500, 2_000, 3_000,
    5_000, 7_500, 10_000, 15_000, 25_000,
    40_000, 60_000, 80_000, 100_000, 150_000,
    250_000, 400_000, 600_000, 800_000, 1_000_000,
  ],
};

/** Returns 1-indexed checkpoint step numbers where prize money becomes guaranteed safe */
export function getMillionaireCheckpoints(totalRounds: number): number[] {
  if (totalRounds <= 5) return [2, 4];
  if (totalRounds <= 8) return [3, 6];
  if (totalRounds <= 10) return [3, 7];
  if (totalRounds <= 15) return [5, 10];
  return [6, 13];
}

export function getMillionaireLadder(totalRounds: number): number[] {
  const preset = LADDER_BY_ROUNDS[totalRounds];
  if (preset) return [...preset];

  // Fallback interpolation for arbitrary round counts
  const steps = Math.max(1, totalRounds);
  const ladder: number[] = [];
  for (let i = 1; i <= steps; i++) {
    if (i === steps) {
      ladder.push(1_000_000);
    } else {
      const ratio = i / steps;
      const raw = Math.round((1000 * Math.pow(1000, ratio)) / 500) * 500;
      ladder.push(Math.max(1000, Math.min(900_000, raw)));
    }
  }
  return ladder;
}

export function resolveMillionaireOutcome(params: {
  isCorrect: boolean;
  currentStep: number;
  currentSafePrize: number;
  totalRounds: number;
}): {
  newStep: number;
  newPrize: number;
  newSafePrize: number;
  delta: number;
} {
  const ladder = getMillionaireLadder(params.totalRounds);
  const checkpoints = new Set(getMillionaireCheckpoints(params.totalRounds));
  const previousPrize = params.currentStep > 0 ? ladder[params.currentStep - 1] ?? 0 : 0;

  if (params.isCorrect) {
    const newStep = Math.min(ladder.length, params.currentStep + 1);
    const newPrize = ladder[newStep - 1] ?? previousPrize;
    const hitCheckpoint = checkpoints.has(newStep);
    const newSafePrize = hitCheckpoint
      ? Math.max(params.currentSafePrize, newPrize)
      : params.currentSafePrize;
    return {
      newStep,
      newPrize,
      newSafePrize,
      delta: newPrize - previousPrize,
    };
  }

  // Wrong answer drops player back to their highest reached safe checkpoint step
  const safeStep =
    params.currentSafePrize > 0
      ? Math.max(
          0,
          ladder.findIndex((amount) => amount === params.currentSafePrize) + 1
        )
      : 0;
  const droppedPrize = params.currentSafePrize;

  return {
    newStep: safeStep,
    newPrize: droppedPrize,
    newSafePrize: params.currentSafePrize,
    delta: droppedPrize - previousPrize,
  };
}

export function computeFiftyFiftyEliminations(
  correctIndex: 0 | 1 | 2 | 3,
  rng: () => number = Math.random
): [number, number] {
  const wrongs = ([0, 1, 2, 3] as number[]).filter((idx) => idx !== correctIndex);
  const shuffled = shuffleArray(wrongs, rng);
  return [shuffled[0], shuffled[1]].sort((a, b) => a - b) as [number, number];
}

export function computeAudiencePoll(
  correctIndex: 0 | 1 | 2 | 3,
  difficulty: QuestionDifficulty,
  eliminatedChoices: readonly number[] = [],
  rng: () => number = Math.random
): [number, number, number, number] {
  const eliminated = new Set(eliminatedChoices);
  const activeIndices = [0, 1, 2, 3].filter((i) => !eliminated.has(i));
  const activeWrongs = activeIndices.filter((i) => i !== correctIndex);

  const baseCorrectPct =
    difficulty === 'easy'
      ? 62 + Math.floor(rng() * 16)
      : difficulty === 'medium'
        ? 50 + Math.floor(rng() * 16)
        : 40 + Math.floor(rng() * 16);

  const correctPct =
    activeWrongs.length === 0
      ? 100
      : activeWrongs.length === 1
        ? Math.min(86, baseCorrectPct + 12)
        : Math.min(82, baseCorrectPct);

  const result: [number, number, number, number] = [0, 0, 0, 0];
  result[correctIndex] = correctPct;

  let remaining = 100 - correctPct;
  if (activeWrongs.length > 0) {
    const weights = activeWrongs.map(() => 0.35 + rng());
    const weightSum = weights.reduce((a, b) => a + b, 0);
    activeWrongs.forEach((choiceIdx, pos) => {
      if (pos === activeWrongs.length - 1) {
        result[choiceIdx] = Math.max(0, remaining);
      } else {
        const share = Math.max(1, Math.round((weights[pos] / weightSum) * remaining));
        const capped = Math.min(share, remaining);
        result[choiceIdx] = capped;
        remaining -= capped;
      }
    });
  }

  return result;
}

const GURU_NAMES = ['อ.กิตติ (กูรูห้องส่ง)', 'เซียนมินตรา', 'ดร.ภูผา', 'พี่ต้นผู้รอบรู้'];
const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function computeGuruTip(
  correctIndex: 0 | 1 | 2 | 3,
  choices: readonly [string, string, string, string],
  difficulty: QuestionDifficulty,
  eliminatedChoices: readonly number[] = [],
  rng: () => number = Math.random
): NonNullable<ActiveLifelineState['guruTip']> {
  const eliminated = new Set(eliminatedChoices);
  const activeWrongs = ([0, 1, 2, 3] as const).filter(
    (idx) => idx !== correctIndex && !eliminated.has(idx)
  );

  // High reliability so using the 1-per-game Guru lifeline feels genuinely helpful
  const accuracy = difficulty === 'easy' ? 0.96 : difficulty === 'medium' ? 0.9 : 0.84;
  const picksCorrect = activeWrongs.length === 0 || rng() < accuracy;
  const recommendedIndex: 0 | 1 | 2 | 3 = picksCorrect
    ? correctIndex
    : activeWrongs[Math.floor(rng() * activeWrongs.length)] ?? correctIndex;

  const confidence = picksCorrect
    ? difficulty === 'easy'
      ? 88 + Math.floor(rng() * 9)
      : difficulty === 'medium'
        ? 78 + Math.floor(rng() * 14)
        : 68 + Math.floor(rng() * 16)
    : 58 + Math.floor(rng() * 14);

  const guruName = GURU_NAMES[Math.floor(rng() * GURU_NAMES.length)] ?? GURU_NAMES[0];
  const letter = CHOICE_LETTERS[recommendedIndex];
  const choiceLabel = choices[recommendedIndex];

  return {
    recommendedIndex,
    confidence,
    message: `${guruName}: มั่นใจ ${confidence}% ว่าคำตอบคือข้อ ${letter} "${choiceLabel}"`,
  };
}

// ==================== 2. Fan Pan Tae (แฟนพันธุ์แท้) ====================

export interface FanRankInfo {
  title: string;
  tier: number;
  bonusPerCorrect: number;
}

export function getFanPanTaeRank(streak: number): FanRankInfo {
  if (streak >= 7) {
    return { title: 'สุดยอดแฟนพันธุ์แท้', tier: 4, bonusPerCorrect: 1200 };
  }
  if (streak >= 5) {
    return { title: 'เซียนตัวจริง', tier: 3, bonusPerCorrect: 800 };
  }
  if (streak >= 3) {
    return { title: 'กูรูประจำหมวด', tier: 2, bonusPerCorrect: 500 };
  }
  if (streak >= 2) {
    return { title: 'แฟนคลับเหนียวแน่น', tier: 1, bonusPerCorrect: 250 };
  }
  return { title: 'ผู้ท้าชิง', tier: 0, bonusPerCorrect: 0 };
}

export function createJigsawRevealOrder(rng: () => number = Math.random): number[] {
  // Always reveal the 9 tiles (0..8) in a fresh shuffled order
  return shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8], rng);
}

/**
 * Given elapsed response time vs total time limit, returns how many of the 9 jigsaw tiles
 * were already uncovered (starts at 2 tiles open at t=0, reaches all 9 tiles at 85% elapsed).
 */
export function getJigsawOpenedTileCount(elapsedMs: number, timeLimitMs: number): number {
  if (timeLimitMs <= 0) return 9;
  const clamped = Math.max(0, Math.min(elapsedMs, timeLimitMs));
  const progress = clamped / (timeLimitMs * 0.85);
  const opened = 2 + Math.floor(Math.min(1, progress) * 7);
  return Math.max(2, Math.min(9, opened));
}

export function getJigsawEarlyBuzzMultiplier(openedTiles: number): number {
  if (openedTiles <= 3) return 2.0;
  if (openedTiles <= 6) return 1.5;
  return 1.0;
}

// ==================== 3. Survivor Knockout (แพ้คัดออก) ====================

export function resolveSurvivorRound(params: {
  lives: number;
  isEliminated: boolean;
  isCorrect: boolean;
  roundNumber: number;
}): {
  lives: number;
  isEliminated: boolean;
  eliminatedRound: number | null;
  lostLife: boolean;
} {
  if (params.isEliminated) {
    return {
      lives: 0,
      isEliminated: true,
      eliminatedRound: null,
      lostLife: false,
    };
  }

  if (params.isCorrect) {
    return {
      lives: params.lives,
      isEliminated: false,
      eliminatedRound: null,
      lostLife: false,
    };
  }

  const nextLives = Math.max(0, params.lives - 1);
  const nowEliminated = nextLives === 0;
  return {
    lives: nextLives,
    isEliminated: nowEliminated,
    eliminatedRound: nowEliminated ? params.roundNumber : null,
    lostLife: true,
  };
}

export function shouldEndSurvivorMatchEarly(
  players: ReadonlyArray<{ isEliminated: boolean; connected: boolean; isBot: boolean }>
): boolean {
  if (players.length === 0) return true;
  const survivors = players.filter((p) => !p.isEliminated);
  // Solo mode: end only when the solo player loses all lives
  if (players.length === 1) {
    return survivors.length === 0;
  }
  // Multiplayer: end immediately once 1 or 0 survivors remain
  return survivors.length <= 1;
}

// ==================== 4. High-Stakes Wager (เดิมพันวัดใจ) ====================

export function computeWagerAmount(bankroll: number, wagerPct: WagerPercent): number {
  const safeBank = Math.max(0, Math.round(bankroll));
  if (safeBank === 0) return 0;
  const raw = Math.round((safeBank * wagerPct) / 100);
  // Round nicely to nearest 10 when bankroll is large enough, always at least 50 (or full bankroll if smaller)
  const rounded = safeBank >= 100 ? Math.max(50, Math.round(raw / 10) * 10) : safeBank;
  return Math.min(safeBank, Math.max(1, rounded));
}

export function resolveWagerOutcome(params: {
  bankroll: number;
  wagerPct: WagerPercent;
  isCorrect: boolean;
  hasPartialCredit: boolean;
  responseTimeMs: number;
  timeLimitMs: number;
  isDoublePoints: boolean;
}): {
  wagerAmount: number;
  delta: number;
  newBankroll: number;
} {
  const wagerAmount = computeWagerAmount(params.bankroll, params.wagerPct);

  if (params.isCorrect) {
    const clampedTime = Math.max(0, Math.min(params.responseTimeMs, params.timeLimitMs));
    const remainingRatio = params.timeLimitMs > 0 ? 1 - clampedTime / params.timeLimitMs : 0;
    const speedBonus = Math.round(remainingRatio * 250);
    const mult = params.isDoublePoints ? 1.5 : 1;
    const delta = Math.round((wagerAmount + speedBonus) * mult);
    return {
      wagerAmount,
      delta,
      newBankroll: params.bankroll + delta,
    };
  }

  if (params.hasPartialCredit) {
    // Close guess on order/map/estimate protects your wager with a small bonus
    const safeBonus = Math.round(wagerAmount * 0.25);
    return {
      wagerAmount,
      delta: safeBonus,
      newBankroll: params.bankroll + safeBonus,
    };
  }

  const delta = -wagerAmount;
  return {
    wagerAmount,
    delta,
    newBankroll: Math.max(0, params.bankroll + delta),
  };
}

// ==================== Show-Aware Ranking & Question Selection ====================

export interface ShowRankablePlayer {
  id: string;
  score: number;
  correctCount: number;
  totalResponseTimeMs: number;
  lives: number;
  isEliminated: boolean;
  eliminatedRound: number | null;
}

export function computeShowRankedPlayers<T extends ShowRankablePlayer>(
  players: readonly T[],
  showStyle: ShowStyle
): Array<T & { rank: number }> {
  const sorted = [...players].sort((a, b) => {
    if (showStyle === 'survivor') {
      // Survivors always rank ahead of eliminated players
      if (a.isEliminated !== b.isEliminated) {
        return a.isEliminated ? 1 : -1;
      }
      if (!a.isEliminated && b.lives !== a.lives) {
        return b.lives - a.lives;
      }
      if (a.isEliminated && b.isEliminated) {
        const roundA = a.eliminatedRound ?? 0;
        const roundB = b.eliminatedRound ?? 0;
        if (roundB !== roundA) return roundB - roundA;
      }
    }
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.totalResponseTimeMs - b.totalResponseTimeMs;
  });

  let currentRank = 1;
  return sorted.map((player, index) => {
    if (index > 0) {
      const prev = sorted[index - 1];
      const sameSurvivorTier =
        showStyle !== 'survivor' ||
        (prev.isEliminated === player.isEliminated &&
          prev.lives === player.lives &&
          prev.eliminatedRound === player.eliminatedRound);
      const isTied =
        sameSurvivorTier &&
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

const DIFFICULTY_RANK: Record<QuestionDifficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

/**
 * Selects questions tailored to the active Game Show style while respecting category,
 * format, and difficulty settings.
 */
export function selectQuestionsForShowStyle(params: {
  showStyle: ShowStyle;
  category: CategoryId;
  roundCount: number;
  mode: QuizMode;
  difficulty: DifficultySetting;
  pool: readonly TriviaQuestion[];
  fallbackSelect: (
    category: CategoryId,
    roundCount: number,
    mode: QuizMode,
    difficulty: DifficultySetting,
    rng: () => number,
    pool: readonly TriviaQuestion[]
  ) => TriviaQuestion[];
  rng?: () => number;
}): TriviaQuestion[] {
  const rng = params.rng ?? Math.random;
  const count = Math.max(1, params.roundCount);
  const allowedFormats = getShowStyleAllowedFormats(params.showStyle);
  const allowedSet = new Set<QuestionFormat>(allowedFormats);
  const showPool = params.pool.filter((q) => allowedSet.has(q.format));
  const effectiveMode = normalizeModeForShowStyle(params.showStyle, params.mode);

  if (params.showStyle === 'millionaire') {
    // Millionaire strictly uses classic 4-option choice questions scaling easy -> medium -> hard
    const catMatches = showPool.filter(
      (q) => params.category === 'all' || q.category === params.category
    );
    const source = catMatches.length >= count ? catMatches : showPool;

    if (params.difficulty !== 'mixed') {
      const diffMatches = source.filter((q) => q.difficulty === params.difficulty);
      const ordered = [
        ...shuffleArray(diffMatches, rng),
        ...shuffleArray(
          source.filter((q) => q.difficulty !== params.difficulty),
          rng
        ),
      ];
      return ordered.slice(0, Math.min(count, ordered.length));
    }

    // Classic Millionaire escalating curve: easy -> medium -> hard
    const easy = shuffleArray(source.filter((q) => q.difficulty === 'easy'), rng);
    const medium = shuffleArray(source.filter((q) => q.difficulty === 'medium'), rng);
    const hard = shuffleArray(source.filter((q) => q.difficulty === 'hard'), rng);

    const easyTarget = Math.max(1, Math.floor(count * 0.35));
    const medTarget = Math.max(1, Math.floor(count * 0.35));
    const hardTarget = Math.max(0, count - easyTarget - medTarget);

    const picked: TriviaQuestion[] = [];
    const used = new Set<string>();
    const takeFrom = (arr: TriviaQuestion[], n: number) => {
      for (const q of arr) {
        if (n <= 0) break;
        if (!used.has(q.id)) {
          picked.push(q);
          used.add(q.id);
          n--;
        }
      }
    };

    takeFrom(easy, easyTarget);
    takeFrom(medium, medTarget);
    takeFrom(hard, hardTarget);

    // Top up if any difficulty bucket had fewer questions than requested
    if (picked.length < count) {
      const remaining = shuffleArray(source.filter((q) => !used.has(q.id)), rng);
      for (const q of remaining) {
        if (picked.length >= count) break;
        picked.push(q);
        used.add(q.id);
      }
    }

    // Sort picked questions gently from easy -> medium -> hard
    picked.sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]);
    return picked.slice(0, count);
  }

  if (params.showStyle === 'fanpantae' && effectiveMode === 'mix') {
    // Fan Pan Tae mix strictly uses ['image', 'emoji', 'odd_one'], opening with a 3x3 Jigsaw Picture round (~50% image)
    const imagePool = showPool.filter(
      (q) =>
        q.format === 'image' &&
        (params.category === 'all' || q.category === params.category) &&
        (params.difficulty === 'mixed' || q.difficulty === params.difficulty)
    );
    const fallbackImagePool = showPool.filter(
      (q) => q.format === 'image' && (params.category === 'all' || q.category === params.category)
    );
    const allImagePool = showPool.filter((q) => q.format === 'image');

    const imgCandidates = [
      ...shuffleArray(imagePool, rng),
      ...shuffleArray(
        fallbackImagePool.filter((q) => !imagePool.some((p) => p.id === q.id)),
        rng
      ),
      ...shuffleArray(
        allImagePool.filter((q) => !fallbackImagePool.some((p) => p.id === q.id)),
        rng
      ),
    ];

    const desiredImageRounds = Math.min(
      imgCandidates.length,
      Math.max(2, Math.round(count * 0.5))
    );
    const pickedImages = imgCandidates.slice(0, desiredImageRounds);
    const usedIds = new Set(pickedImages.map((q) => q.id));

    const remainingNeeded = Math.max(0, count - pickedImages.length);
    const otherShowPool = showPool.filter((q) => q.format !== 'image' && !usedIds.has(q.id));
    const pickedOthers =
      remainingNeeded > 0
        ? params.fallbackSelect(
            params.category,
            remainingNeeded,
            'mix',
            params.difficulty,
            rng,
            otherShowPool
          )
        : [];

    // Interleave so the opening round of Fan Pan Tae starts with an iconic Jigsaw Picture round!
    const result: TriviaQuestion[] = [];
    let imgIdx = 0;
    let othIdx = 0;
    while (result.length < count && (imgIdx < pickedImages.length || othIdx < pickedOthers.length)) {
      if (imgIdx < pickedImages.length) result.push(pickedImages[imgIdx++]);
      if (result.length < count && othIdx < pickedOthers.length) result.push(pickedOthers[othIdx++]);
    }
    return result;
  }

  return params.fallbackSelect(
    params.category,
    count,
    effectiveMode,
    params.difficulty,
    rng,
    showPool
  );
}

export function formatShowScore(score: number, showStyle: ShowStyle): string {
  if (showStyle === 'millionaire') {
    return `฿${score.toLocaleString()}`;
  }
  if (showStyle === 'wager') {
    return `${score.toLocaleString()} เหรียญ`;
  }
  return score.toLocaleString();
}
