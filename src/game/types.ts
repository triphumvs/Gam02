export type CategoryId =
  | 'all'
  | 'stats_records'
  | 'general'
  | 'science'
  | 'tech'
  | 'food_travel'
  | 'entertainment'
  | 'games_anime'
  | 'history_geo'
  | 'sports'
  | 'nature'
  | 'thai_culture'
  | 'health_body'
  | 'business_money'
  | 'art_literature'
  | 'myth_religion'
  | 'logic_math'
  | 'vehicles_engineering'
  | 'language_idioms'
  | 'pop_internet';

export type QuestionCategoryId = Exclude<CategoryId, 'all'>;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', label: 'รวมมิตรทุกหมวด', shortLabel: 'รวมมิตร' },
  { id: 'stats_records', label: 'สถิติและตัวเลขโลก', shortLabel: 'สถิติ & ตัวเลข' },
  { id: 'general', label: 'ความรู้รอบตัว', shortLabel: 'ความรู้รอบตัว' },
  { id: 'science', label: 'วิทยาศาสตร์และอวกาศ', shortLabel: 'วิทย์ & อวกาศ' },
  { id: 'tech', label: 'ไอทีและเทคโนโลยี', shortLabel: 'ไอที & เทค' },
  { id: 'food_travel', label: 'อาหารและท่องเที่ยว', shortLabel: 'อาหาร & เที่ยว' },
  { id: 'entertainment', label: 'หนัง ซีรีส์ และดนตรี', shortLabel: 'หนัง & ดนตรี' },
  { id: 'games_anime', label: 'เกมและอนิเมะ', shortLabel: 'เกม & อนิเมะ' },
  { id: 'history_geo', label: 'ประวัติศาสตร์และโลก', shortLabel: 'ประวัติ & โลก' },
  { id: 'sports', label: 'กีฬาและโอลิมปิก', shortLabel: 'กีฬา' },
  { id: 'nature', label: 'สัตว์โลกและธรรมชาติ', shortLabel: 'สัตว์ & ธรรมชาติ' },
  { id: 'thai_culture', label: 'เมืองไทยและวัฒนธรรม', shortLabel: 'เมืองไทย' },
  { id: 'health_body', label: 'ร่างกายและสุขภาพ', shortLabel: 'ร่างกาย & สุขภาพ' },
  { id: 'business_money', label: 'ธุรกิจ การเงิน และแบรนด์ดัง', shortLabel: 'ธุรกิจ & การเงิน' },
  { id: 'art_literature', label: 'ศิลปะ หนังสือ และสถาปัตยกรรม', shortLabel: 'ศิลปะ & วรรณกรรม' },
  { id: 'myth_religion', label: 'ตำนาน เทพปกรณัม และความเชื่อ', shortLabel: 'ตำนาน & เทพเจ้า' },
  { id: 'logic_math', label: 'ตรรกะ คณิตศาสตร์ และเชาว์ปัญญา', shortLabel: 'ตรรกะ & ปริศนา' },
  { id: 'vehicles_engineering', label: 'ยานยนต์ การบิน และวิศวกรรม', shortLabel: 'ยานยนต์ & การบิน' },
  { id: 'language_idioms', label: 'ภาษา คำศัพท์ และสำนวน', shortLabel: 'ภาษา & สำนวน' },
  { id: 'pop_internet', label: 'เทรนด์โลก โซเชียล และไวรัล', shortLabel: 'เทรนด์ & โซเชียล' },
];

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type DifficultySetting = 'mixed' | QuestionDifficulty;

export interface DifficultyMeta {
  id: DifficultySetting;
  label: string;
  shortLabel: string;
  description: string;
}

export const DIFFICULTIES: DifficultyMeta[] = [
  {
    id: 'mixed',
    label: 'ผสมทุกระดับ',
    shortLabel: 'ผสม',
    description: 'คละคำถามง่าย กลาง และยากในเกมเดียว',
  },
  {
    id: 'easy',
    label: 'ง่าย (ชิลๆ)',
    shortLabel: 'ง่าย',
    description: 'คำถามสนุกเข้าถึงง่าย + เพิ่มเวลาตอบ +3 วิ',
  },
  {
    id: 'medium',
    label: 'ปานกลาง',
    shortLabel: 'ปานกลาง',
    description: 'ระดับท้าทายมาตรฐานสำหรับเล่นกับเพื่อน',
  },
  {
    id: 'hard',
    label: 'ยาก (ระดับเซียน)',
    shortLabel: 'ยาก',
    description: 'คำถามเจาะลึกระดับเซียน + โบนัสคะแนน x1.25',
  },
];

export type QuestionFormat =
  | 'choice'
  | 'true_false'
  | 'image'
  | 'emoji'
  | 'order'
  | 'map'
  | 'estimate'
  | 'odd_one';

export type QuizMode = 'mix' | QuestionFormat;

export interface QuizModeMeta {
  id: QuizMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const QUIZ_MODES: QuizModeMeta[] = [
  {
    id: 'mix',
    label: 'รวมทุกรูปแบบ (สุ่มทั้ง 8 แนว)',
    shortLabel: 'รวมทุกรูปแบบ',
    description: 'สลับครบทั้ง 8 รูปแบบในเกมเดียว ไม่ซ้ำซาก',
  },
  {
    id: 'choice',
    label: 'เปิดช้อย 4 ตัวเลือก',
    shortLabel: 'เปิดช้อย',
    description: 'แข่งกดคำตอบ 4 ตัวเลือกสุดไว',
  },
  {
    id: 'true_false',
    label: 'จริงหรือหลอก',
    shortLabel: 'จริงหรือหลอก',
    description: 'ตัดสินไวๆ ข้อความนี้เรื่องจริงหรือเรื่องหลอก',
  },
  {
    id: 'image',
    label: 'ทายรูป / ทายภาพ',
    shortLabel: 'ทายภาพ',
    description: 'ดูภาพถ่ายสถานที่ สัตว์โลก และธงชาติแล้วทาย',
  },
  {
    id: 'emoji',
    label: 'ทายจากอีโมจิ',
    shortLabel: 'ทายอีโมจิ',
    description: 'ถอดรหัสปริศนาคำใบ้อีโมจิสุดปั่น',
  },
  {
    id: 'order',
    label: 'เรียงลำดับ 1–4',
    shortLabel: 'เรียงลำดับ',
    description: 'จัดเรียงเหตุการณ์ ขนาด หรือค่าให้ถูกต้อง',
  },
  {
    id: 'map',
    label: 'ปักหมุดแผนที่โลก',
    shortLabel: 'ปักหมุดแผนที่',
    description: 'ปักหมุดแลนด์มาร์กบนแผนที่โลกจริง ยิ่งใกล้ยิ่งได้แต้ม',
  },
  {
    id: 'estimate',
    label: 'ทายตัวเลข',
    shortLabel: 'ทายตัวเลข',
    description: 'เลื่อนสเกลทายตัวเลขหรือปี ค.ศ. ให้ใกล้เคียงที่สุด',
  },
  {
    id: 'odd_one',
    label: 'จับผิด 1 ข้อ',
    shortLabel: 'จับผิด 1 ข้อ',
    description: 'หาตัวเลือกเดียวที่ไม่เข้าพวกจาก 4 ข้อ',
  },
];

export type ShowStyle =
  | 'classic'
  | 'millionaire'
  | 'fanpantae'
  | 'survivor'
  | 'wager';

export interface ShowStyleMeta {
  id: ShowStyle;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  allowedFormats: readonly QuestionFormat[];
  formatSummary: string;
}

export const SHOW_STYLE_FORMATS: Record<ShowStyle, readonly QuestionFormat[]> = {
  classic: ['choice', 'true_false', 'image', 'emoji', 'order', 'map', 'estimate', 'odd_one'],
  millionaire: ['choice'],
  fanpantae: ['image', 'emoji', 'odd_one'],
  survivor: ['true_false', 'odd_one'],
  wager: ['estimate', 'map', 'order'],
};

export const SHOW_STYLES: ShowStyleMeta[] = [
  {
    id: 'classic',
    label: 'คลาสสิกประลองไว',
    shortLabel: 'คลาสสิก',
    tagline: 'ตอบไว + คอมโบ + รอบชี้ชะตา x2',
    description: 'แข่งความไวสะสมคอมโบ ตอบถูกต่อเนื่องได้โบนัสและรอบสุดท้ายคะแนนคูณสอง เล่นได้ครบทั้ง 8 รูปแบบ',
    allowedFormats: SHOW_STYLE_FORMATS.classic,
    formatSummary: 'ครบทั้ง 8 รูปแบบ (เลือกอิสระ)',
  },
  {
    id: 'millionaire',
    label: 'เกมเศรษฐี 1 ล้าน',
    shortLabel: 'เกมเศรษฐี',
    tagline: 'เปิดช้อย A–D ไต่เงินล้าน + 3 ตัวช่วย',
    description: 'เฉพาะคำถามเปิดช้อย 4 ตัวเลือก (A–D) ไล่ระดับความยาก พร้อมจุดพักเงินปลอดภัยและตัวช่วย 50:50, ถามห้องส่ง, คำใบ้กูรู',
    allowedFormats: SHOW_STYLE_FORMATS.millionaire,
    formatSummary: 'เฉพาะเปิดช้อย 4 ตัวเลือก (A–D)',
  },
  {
    id: 'fanpantae',
    label: 'แฟนพันธุ์แท้',
    shortLabel: 'แฟนพันธุ์แท้',
    tagline: 'เปิดป้ายจิ๊กซอว์ 3×3 · อีโมจิ · จับผิด + ไต่ยศ',
    description: 'เฉพาะแนวรายการแฟนพันธุ์แท้ (เปิดป้ายจิ๊กซอว์ทายภาพ, ถอดรหัสอีโมจิ, จับผิด 1 ข้อ) ตอบไวคูณคะแนนแรงและไต่ยศสุดยอดแฟนพันธุ์แท้',
    allowedFormats: SHOW_STYLE_FORMATS.fanpantae,
    formatSummary: 'เฉพาะทายภาพจิ๊กซอว์ · ทายอีโมจิ · จับผิด 1 ข้อ',
  },
  {
    id: 'survivor',
    label: 'แพ้คัดออก 3 หัวใจ',
    shortLabel: 'แพ้คัดออก',
    tagline: 'จริงหรือหลอก · จับผิด 1 ข้อ พลาดเสีย 1 หัวใจ',
    description: 'เฉพาะแนวตัดสินไวแพ้คัดออก (จริงหรือหลอก, จับผิด 1 ข้อ) พลาดเสีย 1 หัวใจ เหลือรอดคนสุดท้ายคว้าแชมป์',
    allowedFormats: SHOW_STYLE_FORMATS.survivor,
    formatSummary: 'เฉพาะจริงหรือหลอก · จับผิด 1 ข้อ',
  },
  {
    id: 'wager',
    label: 'เดิมพันวัดใจ',
    shortLabel: 'เดิมพันวัดใจ',
    tagline: 'ทายตัวเลข · ปักหมุดแผนที่ · เรียงลำดับ + ลงเดิมพัน',
    description: 'เฉพาะแนวกะระยะและคาดคะเน (ทายตัวเลข, ปักหมุดแผนที่, เรียงลำดับ) เลือกลงเดิมพัน 20% / 50% / ALL-IN ก่อนส่งคำตอบทุกข้อ',
    allowedFormats: SHOW_STYLE_FORMATS.wager,
    formatSummary: 'เฉพาะทายตัวเลข · ปักหมุดแผนที่ · เรียงลำดับ',
  },
];

export type LifelineType = 'fiftyFifty' | 'audience' | 'guru';
export type WagerPercent = 20 | 50 | 100;

export interface PlayerLifelines {
  fiftyFifty: boolean;
  audience: boolean;
  guru: boolean;
}

export interface ActiveLifelineState {
  eliminatedChoices: number[];
  audiencePoll: [number, number, number, number] | null;
  guruTip: {
    recommendedIndex: 0 | 1 | 2 | 3;
    confidence: number;
    message: string;
  } | null;
}

import type { FlagVisualId } from './visualRegistry';
export type { FlagVisualId };

export type VisualSceneTheme =
  | 'space'
  | 'science'
  | 'tech'
  | 'nature'
  | 'ocean'
  | 'culinary'
  | 'stage'
  | 'arcade'
  | 'history'
  | 'stadium'
  | 'thai'
  | 'medical'
  | 'finance'
  | 'gallery'
  | 'myth'
  | 'geometry'
  | 'engineering'
  | 'language'
  | 'viral';

export type VisualMotifId =
  | 'globe'
  | 'planet'
  | 'rocket'
  | 'atom'
  | 'dna'
  | 'flask'
  | 'bolt'
  | 'chip'
  | 'code'
  | 'satellite'
  | 'robot'
  | 'bowl'
  | 'coffee'
  | 'landmark'
  | 'compass'
  | 'mountain'
  | 'clapper'
  | 'music'
  | 'mask'
  | 'mic'
  | 'gamepad'
  | 'sword'
  | 'crown'
  | 'sparkle'
  | 'temple'
  | 'castle'
  | 'scroll'
  | 'pyramid'
  | 'column'
  | 'trophy'
  | 'ball'
  | 'medal'
  | 'paw'
  | 'leaf'
  | 'whale'
  | 'bird'
  | 'volcano'
  | 'lotus'
  | 'elephant'
  | 'pagoda'
  | 'heart'
  | 'brain'
  | 'capsule'
  | 'pulse'
  | 'coin'
  | 'chart_up'
  | 'diamond'
  | 'bank'
  | 'palette'
  | 'book'
  | 'quill'
  | 'arch'
  | 'trident'
  | 'sun'
  | 'moon'
  | 'wings'
  | 'prism'
  | 'cube'
  | 'pi'
  | 'scales'
  | 'clock'
  | 'plane'
  | 'car'
  | 'train'
  | 'ship'
  | 'gear'
  | 'bridge'
  | 'speech'
  | 'hashtag'
  | 'play_btn'
  | 'camera';

export interface StudioVisualSpec {
  kind: 'emblem' | 'chart' | 'gauge' | 'palette';
  theme: VisualSceneTheme;
  motif: VisualMotifId;
  colors: [string, string, string];
  bars?: {
    values: [number, number, number, number];
    highlightIndex: 0 | 1 | 2 | 3;
  };
  gauge?: {
    ratio: number;
    valueLabel: string;
  };
  pattern: 0 | 1 | 2 | 3;
}

export type AvatarId =
  | 'fox'
  | 'owl'
  | 'cat'
  | 'shiba'
  | 'panda'
  | 'frog'
  | 'rabbit'
  | 'dragon';

export const AVATAR_IDS: AvatarId[] = [
  'fox',
  'owl',
  'cat',
  'shiba',
  'panda',
  'frog',
  'rabbit',
  'dragon',
];

export interface OrderItem {
  id: string;
  label: string;
  detail?: string;
}

interface BaseQuestion {
  id: string;
  category: QuestionCategoryId;
  difficulty: QuestionDifficulty;
  prompt: string;
  explanation: string;
}

export interface ChoiceTriviaQuestion extends BaseQuestion {
  format: 'choice';
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface TrueFalseTriviaQuestion extends BaseQuestion {
  format: 'true_false';
  statement: string;
  correctAnswer: boolean;
}

export interface ImageTriviaQuestion extends BaseQuestion {
  format: 'image';
  imageUrl?: string;
  flagId?: FlagVisualId;
  visualSpec?: StudioVisualSpec;
  imageAlt: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface EmojiTriviaQuestion extends BaseQuestion {
  format: 'emoji';
  emojiClue: string;
  clueHint: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface OrderTriviaQuestion extends BaseQuestion {
  format: 'order';
  orderLabelStart: string;
  orderLabelEnd: string;
  /** Stored in exact correct order index 0 -> 3 */
  items: [OrderItem, OrderItem, OrderItem, OrderItem];
}

export interface MapTriviaQuestion extends BaseQuestion {
  format: 'map';
  targetLat: number;
  targetLng: number;
  targetPlaceName: string;
  targetCountry: string;
}

export interface EstimateTriviaQuestion extends BaseQuestion {
  format: 'estimate';
  min: number;
  max: number;
  step: number;
  unit: string;
  correctValue: number;
  /** Full bullseye score when within ±tolerance */
  tolerance: number;
}

export interface OddOneTriviaQuestion extends BaseQuestion {
  format: 'odd_one';
  items: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export type TriviaQuestion =
  | ChoiceTriviaQuestion
  | TrueFalseTriviaQuestion
  | ImageTriviaQuestion
  | EmojiTriviaQuestion
  | OrderTriviaQuestion
  | MapTriviaQuestion
  | EstimateTriviaQuestion
  | OddOneTriviaQuestion;

export type PublicQuestion =
  | {
      id: string;
      format: 'choice';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      choices: [string, string, string, string];
    }
  | {
      id: string;
      format: 'true_false';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      statement: string;
    }
  | {
      id: string;
      format: 'image';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      imageUrl?: string;
      flagId?: FlagVisualId;
      visualSpec?: StudioVisualSpec;
      imageAlt: string;
      choices: [string, string, string, string];
    }
  | {
      id: string;
      format: 'emoji';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      emojiClue: string;
      clueHint: string;
      choices: [string, string, string, string];
    }
  | {
      id: string;
      format: 'order';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      orderLabelStart: string;
      orderLabelEnd: string;
      shuffledItems: OrderItem[];
    }
  | {
      id: string;
      format: 'map';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
    }
  | {
      id: string;
      format: 'estimate';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      min: number;
      max: number;
      step: number;
      unit: string;
    }
  | {
      id: string;
      format: 'odd_one';
      category: QuestionCategoryId;
      difficulty: QuestionDifficulty;
      prompt: string;
      items: [string, string, string, string];
    };

export type AnswerPayload =
  | { format: 'choice' | 'image' | 'emoji' | 'odd_one'; choiceIndex: 0 | 1 | 2 | 3 }
  | { format: 'true_false'; value: boolean }
  | { format: 'order'; orderedIds: string[] }
  | { format: 'map'; lat: number; lng: number }
  | { format: 'estimate'; value: number };

export type RoomPhase =
  | 'LOBBY'
  | 'GET_READY'
  | 'QUESTION'
  | 'REVEAL'
  | 'LEADERBOARD'
  | 'FINISHED';

export interface RoomSettings {
  showStyle: ShowStyle;
  mode: QuizMode;
  category: CategoryId;
  difficulty: DifficultySetting;
  roundCount: 5 | 8 | 10 | 15 | 20;
  timePerQuestionSec: 10 | 15 | 20;
}

export interface PlayerPublic {
  id: string;
  name: string;
  avatar: AvatarId;
  isHost: boolean;
  isBot: boolean;
  connected: boolean;
  score: number;
  previousRank: number | null;
  rank: number;
  streak: number;
  maxStreak: number;
  correctCount: number;
  totalAnswered: number;
  totalResponseTimeMs: number;
  hasAnsweredCurrent: boolean;
  lastPointsEarned: number;
  lastAnswerCorrect: boolean | null;
  lastChoiceIndex: number | null;
  lastTrueFalseValue: boolean | null;
  lastOrderMatched: number | null;
  lastOrderedIds: string[] | null;
  lastDistanceKm: number | null;
  lastEstimateValue: number | null;
  lastEstimateDiff: number | null;
  /** Millionaire mode state */
  prizeStep: number;
  safePrize: number;
  lifelines: PlayerLifelines;
  /** Survivor knockout mode state */
  lives: number;
  isEliminated: boolean;
  eliminatedRound: number | null;
  /** Wager mode state */
  currentWagerPct: WagerPercent;
  lastWagerDelta: number | null;
  /** Fan Pan Tae early-buzz multiplier awarded on last round */
  lastJigsawMultiplier: number | null;
}

export interface MapPlayerPin {
  playerId: string;
  playerName: string;
  avatar: AvatarId;
  lat: number;
  lng: number;
  distanceKm: number;
  points: number;
}

export interface EstimatePlayerGuess {
  playerId: string;
  playerName: string;
  avatar: AvatarId;
  value: number;
  diff: number;
  points: number;
}

export type RevealData =
  | {
      format: 'choice' | 'image' | 'emoji' | 'odd_one';
      correctIndex: 0 | 1 | 2 | 3;
      explanation: string;
      choiceCounts: [number, number, number, number];
      fastestPlayerName: string | null;
      fastestTimeMs: number | null;
    }
  | {
      format: 'true_false';
      correctAnswer: boolean;
      explanation: string;
      trueCount: number;
      falseCount: number;
      fastestPlayerName: string | null;
      fastestTimeMs: number | null;
    }
  | {
      format: 'order';
      correctOrder: OrderItem[];
      explanation: string;
      exactMatchCount: number;
      fastestPlayerName: string | null;
      fastestTimeMs: number | null;
    }
  | {
      format: 'map';
      targetLat: number;
      targetLng: number;
      targetPlaceName: string;
      targetCountry: string;
      explanation: string;
      playerPins: MapPlayerPin[];
      closestPlayerName: string | null;
      closestDistanceKm: number | null;
      fastestPlayerName: string | null;
      fastestTimeMs: number | null;
    }
  | {
      format: 'estimate';
      correctValue: number;
      tolerance: number;
      unit: string;
      min: number;
      max: number;
      explanation: string;
      playerGuesses: EstimatePlayerGuess[];
      closestPlayerName: string | null;
      closestDiff: number | null;
      fastestPlayerName: string | null;
      fastestTimeMs: number | null;
    };

export interface ReactionEvent {
  id: string;
  playerId: string;
  playerName: string;
  emoji: string;
  timestamp: number;
}

export interface RoomSnapshot {
  code: string;
  phase: RoomPhase;
  settings: RoomSettings;
  players: PlayerPublic[];
  currentRound: number;
  totalRounds: number;
  isDoublePoints: boolean;
  phaseStartedAt: number;
  phaseEndsAt: number | null;
  serverNow: number;
  nextQuestionFormat: QuestionFormat | null;
  nextQuestionDifficulty: QuestionDifficulty | null;
  question: PublicQuestion | null;
  reveal: RevealData | null;
  /** Personalized lifeline results for the viewing player only (Millionaire mode) */
  myLifelineState: ActiveLifelineState | null;
  /** Shuffled 0..8 tile reveal order for 3x3 Jigsaw board on Fan Pan Tae image questions */
  jigsawRevealOrder: number[] | null;
}

export type ClientMessage =
  | {
      type: 'room:create';
      name: string;
      avatar: AvatarId;
      quickSolo?: boolean;
    }
  | {
      type: 'room:join';
      code: string;
      name: string;
      avatar: AvatarId;
    }
  | {
      type: 'room:rejoin';
      code: string;
      playerId: string;
    }
  | {
      type: 'room:leave';
    }
  | {
      type: 'room:update_settings';
      settings: Partial<RoomSettings>;
    }
  | {
      type: 'room:add_bot';
    }
  | {
      type: 'room:remove_bot';
      botId: string;
    }
  | {
      type: 'room:reaction';
      emoji: string;
    }
  | {
      type: 'game:start';
    }
  | {
      type: 'game:answer';
      answer: AnswerPayload;
    }
  | {
      type: 'game:use_lifeline';
      lifeline: LifelineType;
    }
  | {
      type: 'game:set_wager';
      wagerPct: WagerPercent;
    }
  | {
      type: 'game:next';
    }
  | {
      type: 'game:play_again';
    }
  | {
      type: 'ping';
    };

export type ServerMessage =
  | {
      type: 'session:joined';
      playerId: string;
      room: RoomSnapshot;
    }
  | {
      type: 'room:state';
      room: RoomSnapshot;
    }
  | {
      type: 'room:reaction';
      reaction: ReactionEvent;
    }
  | {
      type: 'room:left';
    }
  | {
      type: 'error';
      code: string;
      message: string;
    }
  | {
      type: 'pong';
      serverNow: number;
    };
