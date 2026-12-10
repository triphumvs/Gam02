import type {
  ChoiceTriviaQuestion,
  EmojiTriviaQuestion,
  EstimateTriviaQuestion,
  ImageTriviaQuestion,
  MapTriviaQuestion,
  OddOneTriviaQuestion,
  OrderItem,
  OrderTriviaQuestion,
  QuestionDifficulty,
  TriviaQuestion,
  TrueFalseTriviaQuestion,
  VisualMotifId,
} from '../../types';
import type { CategoryAtlasDef, EntityTuple } from './atlasTypes';
import { WORLD_PLACES, type WorldPlaceKey } from './worldPlaces';
import { REAL_PHOTO_REGISTRY, toProxiedPhotoUrl } from './realPhotoRegistry';
import { ATLAS_PART_1 } from './atlasPart1';
import { ATLAS_PART_2 } from './atlasPart2';
import { ATLAS_PART_3 } from './atlasPart3';
import { ATLAS_PART_4 } from './atlasPart4';

interface ParsedEntity {
  key: string;
  name: string;
  trait: string;
  groupIndex: 0 | 1 | 2 | 3 | 4;
  emoji: string;
  placeKey: WorldPlaceKey;
  siteLabel: string;
  metricLabel: string;
  metricValue: number;
  metricUnit: string;
  year: number;
  yearVerb: string;
  isBCE: boolean;
  signedYear: number;
  motif: VisualMotifId;
  diff: QuestionDifficulty;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatNum(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

const METRIC_LABEL_EXACT_MAP: Record<string, string> = {
  'วางขายกว่า': 'จำนวนประเทศและดินแดนที่วางจำหน่าย',
  'สาขาในไทยมากกว่า': 'จำนวนสาขาในประเทศไทย',
  'แปลแล้วมากกว่า': 'จำนวนภาษาที่ได้รับการแปล',
  'ประเทศที่ให้บริการกว่า': 'จำนวนประเทศและภูมิภาคที่ให้บริการ',
  'ผู้ใช้รายเดือนกว่า': 'จำนวนผู้ใช้งานรายเดือน',
  'ผู้ใช้ทั่วโลกกว่า': 'จำนวนผู้ใช้งานทั่วโลก',
  'สมาชิกทั่วโลกกว่า': 'จำนวนสมาชิกทั่วโลก',
  'ผู้ติดตามทะลุ': 'จำนวนผู้ติดตาม',
  'ยอดวิวทะลุ': 'ยอดเข้าชมสะสม',
  'คลิปแรกทะลุพันล้านวิวปี': 'ปีที่ทำยอดวิวทะลุ 1 พันล้านครั้งเป็นคลิปแรก',
  'เริ่มลงทุนครั้งแรกอายุ': 'อายุที่เริ่มลงทุนครั้งแรก',
  'ร้านแรกเปิดในลอนดอน': 'ปีที่เปิดร้านแรกในกรุงลอนดอน',
  'เวลาทานยอดนิยม': 'ช่วงเวลาที่นิยมรับประทาน',
  'ผู้ติดตาม YouTube กว่า': 'จำนวนผู้ติดตามบน YouTube',
  'ยอดวิว MV บน YouTube กว่า': 'ยอดเข้าชมมิวสิกวิดีโอบน YouTube',
  'ยอดขาย Switch กว่า': 'ยอดขายเครื่อง Nintendo Switch',
  'ยอดขาย PS2 กว่า': 'ยอดขายเครื่อง PlayStation 2',
  'ยอดผลิตรุ่น Model T กว่า': 'ยอดผลิตรถยนต์รุ่น Model T',
  'ผู้ร่วมงานต่อปีราว': 'จำนวนผู้เข้าร่วมงานต่อปี',
  'ผู้เล่นออนไลน์พร้อมกันสูงสุด': 'จำนวนผู้เล่นออนไลน์พร้อมกันสูงสุด',
  'เงินรางวัลสูงสุดกว่า': 'มูลค่าเงินรางวัลรวมสูงสุด',
  'ยอดระดมทุนทั่วโลกกว่า': 'ยอดเงินระดมทุนทั่วโลก',
};

const YEAR_UNITS = new Set(['ค.ศ.', 'พ.ศ.', 'ก่อน ค.ศ.', 'ยุค ค.ศ.']);
const MONTH_UNITS = new Set(['มีนาคม', 'เมษายน', 'กรกฎาคม', 'พฤศจิกายน', 'ธันวาคม']);

function formatMetricChoice(value: number, unit: string): string {
  const rounded = Math.round(value);
  if (unit === 'ค.ศ.' || unit === 'พ.ศ.' || unit === 'ก่อน ค.ศ.') {
    return `${unit} ${rounded}`;
  }
  if (unit === 'ยุค ค.ศ.') {
    return `ทศวรรษ ค.ศ. ${rounded}`;
  }
  return `${formatNum(rounded)} ${unit}`.trim();
}

const NATURAL_NOUN_PREFIX =
  /^(จำนวน|ความ|ระยะ|น้ำหนัก|พื้นที่|อายุ|อุณหภูมิ|พลังงาน|ปริมาณ|อัตรา|สัดส่วน|ผลรวม|ยอด|มูลค่า|ขนาด|เวลา|ช่วงเวลา|อันดับ|ลำดับ|เกณฑ์|โอกาส|ค่า|เป้าหมาย|พจน์|ฉบับ|ศตวรรษ|คริสต์ศตวรรษ|ทศวรรษ|ปี|วันที่|เดือน|แชมป์|มุมฉาก|ชั้นหลัก|กฎไวยากรณ์|ประเทศและ|สมาชิก|ผู้ติดตาม|ผู้ใช้|ผู้เล่น|ผู้ร่วม|ผู้เขียน)/u;

function cleanMetricLabel(raw: string): string {
  const trimmed = raw.trim();
  if (METRIC_LABEL_EXACT_MAP[trimmed]) {
    return METRIC_LABEL_EXACT_MAP[trimmed];
  }
  return trimmed
    .replace(/\s*(มากกว่า|กว่า|ประมาณ|ราว|ทะลุ|เพียง)$/u, '')
    .trim();
}

function cleanYearVerb(raw: string): string {
  return raw
    .replace(/\s*\(ก่อน ค\.ศ\.\)\s*/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatEraYear(year: number, isBCE: boolean): string {
  return isBCE ? `ก่อน ค.ศ. ${year}` : `ค.ศ. ${year}`;
}

function formatEntityMetricPrompt(
  name: string,
  rawLabel: string,
  unit: string,
  isEstimate: boolean
): string {
  const label = cleanMetricLabel(rawLabel);
  const sep = label.endsWith(')') ? ' ' : '';

  if (YEAR_UNITS.has(unit)) {
    const approx = isEstimate ? 'โดยประมาณ' : '';
    if (unit === 'ยุค ค.ศ.') {
      return `${label}${sep}ของ "${name}" อยู่ในทศวรรษ ค.ศ. ใด${approx}?`;
    }
    if (label.startsWith('ปี')) {
      return `${label}${sep}ของ "${name}" ตรงกับปี ${unit} ใด${approx}?`;
    }
    return `"${name}" (${label}) ตรงกับปี ${unit} ใด${approx}?`;
  }

  if (MONTH_UNITS.has(unit)) {
    return `${label}${sep}ของ "${name}" ตรงกับวันที่เท่าใดของเดือน${unit}?`;
  }

  const unitHint = isEstimate && unit ? ` (หน่วย: ${unit})` : '';
  const approxWord = isEstimate ? 'ประมาณ' : '';

  if (NATURAL_NOUN_PREFIX.test(label)) {
    return `${label}${sep}ของ "${name}" อยู่ที่${approxWord}เท่าใด?${unitHint}`;
  }
  return `ข้อมูล "${label}" ของ "${name}" อยู่ที่${approxWord}เท่าใด?${unitHint}`;
}

function formatPhotoMetricPrompt(rawLabel: string, unit: string): string {
  const label = cleanMetricLabel(rawLabel);
  const sep = label.endsWith(')') ? ' ' : '';

  if (YEAR_UNITS.has(unit)) {
    if (unit === 'ยุค ค.ศ.') {
      return `จากภาพถ่ายจริงนี้ ${label}${sep}ของสิ่งที่เห็นอยู่ในทศวรรษ ค.ศ. ใด?`;
    }
    if (label.startsWith('ปี')) {
      return `จากภาพถ่ายจริงนี้ ${label}${sep}ของสิ่งที่เห็นตรงกับปี ${unit} ใด?`;
    }
    return `จากภาพถ่ายจริงนี้ เหตุการณ์ "${label}" ของสิ่งที่เห็นตรงกับปี ${unit} ใด?`;
  }

  if (MONTH_UNITS.has(unit)) {
    return `จากภาพถ่ายจริงนี้ ${label}${sep}ของสิ่งที่เห็นตรงกับวันที่เท่าใดของเดือน${unit}?`;
  }

  if (NATURAL_NOUN_PREFIX.test(label)) {
    return `จากภาพถ่ายจริงนี้ ${label}${sep}ของสิ่งที่ปรากฏในภาพอยู่ที่เท่าใด?`;
  }
  return `จากภาพถ่ายจริงนี้ ข้อมูล "${label}" ของสิ่งที่ปรากฏในภาพอยู่ที่เท่าใด?`;
}

function formatMetricStatementClause(rawLabel: string, value: number, unit: string): string {
  const label = cleanMetricLabel(rawLabel);
  if (YEAR_UNITS.has(unit)) {
    const valStr = unit === 'ยุค ค.ศ.' ? `ทศวรรษ ค.ศ. ${value}` : `${unit} ${value}`;
    return `มี${label}ตรงกับ ${valStr}`;
  }
  if (MONTH_UNITS.has(unit)) {
    return `มี${label}ตรงกับวันที่ ${formatNum(value)} ${unit}`;
  }
  return `มี${label}ประมาณ ${formatNum(value)} ${unit}`.trim();
}

const COMPARABLE_ORDER_UNITS = new Set([
  'เมตร',
  'กม.',
  'กม./ชม.',
  'เซนติเมตร',
  'โปรตอน',
  'ล้านคน',
  'พันที่นั่ง',
  'สมัย',
  'ปี',
  'วัน',
  'ชั่วโมง',
  'เปอร์เซ็นต์',
  'องศา',
  'กิโลกรัม',
  'ตัน',
  'ล้านดอลลาร์',
  'ล้านเครื่อง',
  'พันสาขา',
  'ประเทศ',
  'ชิ้น',
  'ช่อง',
]);

function parseEntity(tuple: EntityTuple): ParsedEntity {
  const [
    key,
    name,
    trait,
    groupIndex,
    emoji,
    placeKey,
    siteLabel,
    metricLabel,
    metricValue,
    metricUnit,
    year,
    yearVerb,
    motif,
    diff,
  ] = tuple;
  const isBCE = yearVerb.includes('ก่อน ค.ศ.');
  const intYear = Math.max(1, Math.round(Math.abs(year)));
  return {
    key,
    name: name.trim(),
    trait: trait.trim(),
    groupIndex,
    emoji: emoji.trim() || '✨',
    placeKey,
    siteLabel: siteLabel.trim(),
    metricLabel: metricLabel.trim(),
    metricValue: Math.round(metricValue),
    metricUnit: metricUnit.trim(),
    year: intYear,
    yearVerb: yearVerb.trim(),
    isBCE,
    signedYear: isBCE ? -intYear : intYear,
    motif,
    diff,
  };
}

function buildFourChoices(
  correct: string,
  candidates: readonly string[],
  rng: () => number
): { choices: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const correctTrim = correct.trim();
  const seen = new Set<string>([correctTrim]);
  const distractors: string[] = [];

  for (const raw of candidates) {
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    distractors.push(trimmed);
    if (distractors.length === 3) break;
  }

  let fallbackIdx = 1;
  while (distractors.length < 3) {
    const fallback = `${correctTrim} (รุ่น ${fallbackIdx++})`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      distractors.push(fallback);
    }
  }

  const tagged = [
    { text: correctTrim, isCorrect: true },
    { text: distractors[0], isCorrect: false },
    { text: distractors[1], isCorrect: false },
    { text: distractors[2], isCorrect: false },
  ];
  const shuffled = shuffleWithRng(tagged, rng);
  const correctIndex = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;

  return {
    choices: [shuffled[0].text, shuffled[1].text, shuffled[2].text, shuffled[3].text],
    correctIndex,
  };
}

function pickDistractorEntities(
  target: ParsedEntity,
  all: readonly ParsedEntity[],
  rng: () => number,
  filter?: (other: ParsedEntity) => boolean
): ParsedEntity[] {
  const sameGroup = shuffleWithRng(
    all.filter((other) => other.key !== target.key && other.groupIndex === target.groupIndex && (!filter || filter(other))),
    rng
  );
  const diffGroup = shuffleWithRng(
    all.filter((other) => other.key !== target.key && other.groupIndex !== target.groupIndex && (!filter || filter(other))),
    rng
  );
  const combined = [...sameGroup.slice(0, 2), ...diffGroup, ...sameGroup.slice(2)];
  const picked: ParsedEntity[] = [];
  const seenNames = new Set<string>([target.name]);
  for (const candidate of combined) {
    if (seenNames.has(candidate.name)) continue;
    seenNames.add(candidate.name);
    picked.push(candidate);
    if (picked.length === 3) break;
  }
  if (picked.length < 3) {
    for (const candidate of shuffleWithRng(all, rng)) {
      if (candidate.key === target.key || seenNames.has(candidate.name)) continue;
      seenNames.add(candidate.name);
      picked.push(candidate);
      if (picked.length === 3) break;
    }
  }
  return picked;
}

function buildNumericDistractors(val: number, unit: string, rng: () => number): string[] {
  const rounded = Math.round(val);
  const used = new Set<number>([rounded]);
  const out: string[] = [];

  if (YEAR_UNITS.has(unit)) {
    const maxCap = unit === 'พ.ศ.' ? 2568 : unit === 'ก่อน ค.ศ.' ? 5000 : 2025;
    let offsets: number[];
    if (unit === 'ยุค ค.ศ.') {
      offsets = [-30, -20, -10, 10, 20, -40];
    } else if (unit === 'พ.ศ.') {
      offsets = [-14, -8, -4, 4, 8, -20];
    } else if (unit === 'ก่อน ค.ศ.') {
      offsets = [-200, -110, -50, 50, 110, 200];
    } else if (rounded >= 1985) {
      offsets = [-12, -7, -4, -2, 2, 4, 7, -16];
    } else if (rounded >= 1900) {
      offsets = [-24, -14, -6, 6, 14, 24, -35];
    } else if (rounded >= 1500) {
      offsets = [-75, -35, -15, 15, 35, 75, -110];
    } else {
      offsets = [-180, -85, -35, 35, 85, 180];
    }

    for (const off of shuffleWithRng(offsets, rng)) {
      const candidate = rounded + off;
      if (candidate < 1 || candidate > maxCap || used.has(candidate)) continue;
      used.add(candidate);
      out.push(formatMetricChoice(candidate, unit));
      if (out.length === 3) break;
    }

    let stepBack = 3;
    while (out.length < 3) {
      const candidate = Math.max(1, rounded - stepBack);
      stepBack += 3;
      if (used.has(candidate)) continue;
      used.add(candidate);
      out.push(formatMetricChoice(candidate, unit));
    }
    return out;
  }

  if (MONTH_UNITS.has(unit)) {
    const offsets = [-8, -5, -3, -2, 2, 3, 5, 8, -10, 10];
    for (const off of shuffleWithRng(offsets, rng)) {
      const candidate = rounded + off;
      if (candidate < 1 || candidate > 28 || used.has(candidate)) continue;
      used.add(candidate);
      out.push(formatMetricChoice(candidate, unit));
      if (out.length === 3) break;
    }
    for (let d = 1; d <= 28 && out.length < 3; d++) {
      if (used.has(d)) continue;
      used.add(d);
      out.push(formatMetricChoice(d, unit));
    }
    return out;
  }

  const isPercentCap = unit === 'เปอร์เซ็นต์' && rounded <= 100;
  const factors = isPercentCap
    ? [
        Math.max(1, rounded - 25),
        Math.max(1, rounded - 12),
        Math.min(100, rounded + 12),
        Math.min(100, rounded + 24),
        Math.max(1, rounded - 38),
      ]
    : rounded <= 0
      ? [1, 2, 4, 6, 8]
      : rounded <= 5
        ? [rounded + 1, rounded + 2, rounded + 4, Math.max(0, rounded - 1), rounded + 6]
        : rounded <= 20
          ? [
              Math.max(1, rounded - 3),
              rounded + 3,
              rounded + 7,
              Math.max(1, rounded - 6),
              rounded + 11,
            ]
          : [
              Math.max(1, Math.round(rounded * 0.65)),
              Math.max(1, Math.round(rounded * 0.82)),
              Math.round(rounded * 1.24),
              Math.round(rounded * 1.52),
              Math.round(rounded * 1.85),
            ];

  // Snap larger numbers to clean readable steps
  const snapStep =
    rounded >= 100_000
      ? 1000
      : rounded >= 10_000
        ? 100
        : rounded >= 500
          ? 10
          : 1;

  for (const raw of shuffleWithRng(factors, rng)) {
    const candidate = snapStep > 1 ? Math.max(snapStep, Math.round(raw / snapStep) * snapStep) : Math.max(0, Math.round(raw));
    if (isPercentCap && candidate > 100) continue;
    if (used.has(candidate)) continue;
    used.add(candidate);
    out.push(formatMetricChoice(candidate, unit));
    if (out.length === 3) break;
  }

  let bump = Math.max(1, snapStep);
  while (out.length < 3) {
    const candidate = isPercentCap ? Math.max(1, rounded - bump) : rounded + bump;
    bump += Math.max(1, snapStep);
    if (used.has(candidate)) continue;
    used.add(candidate);
    out.push(formatMetricChoice(candidate, unit));
  }

  return out;
}

function niceStep(span: number): number {
  if (span <= 25) return 1;
  if (span <= 80) return 2;
  if (span <= 250) return 5;
  if (span <= 800) return 10;
  if (span <= 2500) return 25;
  if (span <= 8000) return 50;
  if (span <= 25_000) return 100;
  if (span <= 100_000) return 500;
  if (span <= 500_000) return 1000;
  if (span <= 5_000_000) return 10_000;
  if (span <= 50_000_000) return 100_000;
  return 1_000_000;
}

function buildEstimateRange(
  rawValue: number,
  kind: 'metric' | 'year' | 'gap',
  rng: () => number,
  options?: { maxCap?: number }
): { min: number; max: number; step: number; tolerance: number; correctValue: number } {
  const correctValue = Math.round(rawValue);

  if (kind === 'year') {
    const baseSpan = correctValue >= 1900 ? 60 : correctValue >= 1500 ? 150 : Math.max(120, Math.round(correctValue * 0.45));
    const leftRatio = 0.35 + rng() * 0.4;
    let rawMin = Math.max(1, Math.floor(correctValue - baseSpan * leftRatio));
    let rawMax = Math.ceil(correctValue + baseSpan * (1 - leftRatio));
    if (options?.maxCap && rawMax > options.maxCap) {
      const overflow = rawMax - options.maxCap;
      rawMax = Math.max(correctValue, options.maxCap);
      rawMin = Math.max(1, rawMin - overflow);
    }
    const min = Math.min(correctValue - 2, rawMin);
    const max = Math.max(correctValue, rawMax);
    const clampedMin = Math.max(0, min);
    const finalMax = Math.max(clampedMin + 10, max);
    const span = finalMax - clampedMin;
    const step = span <= 120 ? 1 : span <= 400 ? 5 : 10;
    const tolerance = Math.max(2, Math.round(span * 0.06));
    return {
      min: clampedMin,
      max: finalMax,
      step,
      tolerance,
      correctValue,
    };
  }

  // Metric or Timeline Gap
  let baseSpan: number;
  if (correctValue <= 3) {
    baseSpan = 12;
  } else if (correctValue <= 15) {
    baseSpan = 24;
  } else if (correctValue <= 100) {
    baseSpan = Math.max(40, Math.round(correctValue * 1.4));
  } else {
    baseSpan = Math.round(correctValue * (1.1 + rng() * 0.5));
  }

  const leftRatio = 0.25 + rng() * 0.48;
  let min = correctValue <= 5 ? 0 : Math.max(0, Math.floor(correctValue - baseSpan * leftRatio));
  let max = Math.ceil(correctValue + baseSpan * (1 - leftRatio));
  if (options?.maxCap && max > options.maxCap) {
    const overflow = max - options.maxCap;
    max = Math.max(correctValue, options.maxCap);
    min = Math.max(0, min - overflow);
  }

  if (min > correctValue) min = Math.max(0, correctValue - 1);
  if (max <= correctValue) max = options?.maxCap ? Math.min(options.maxCap, Math.max(correctValue, max)) : correctValue + Math.max(5, Math.round(baseSpan * 0.5));
  if (max - min < 6) {
    if (options?.maxCap && max >= options.maxCap) {
      min = Math.max(0, max - 10);
    } else {
      max = min + 10;
    }
  }

  const step = niceStep(max - min);
  // Align min/max softly outward so min <= correctValue <= max always holds as clean integers
  const alignedMin = Math.max(0, Math.floor(min / step) * step);
  let alignedMax = Math.ceil(max / step) * step;
  if (options?.maxCap && alignedMax > options.maxCap && options.maxCap >= correctValue) {
    alignedMax = Math.max(correctValue, Math.floor(options.maxCap / step) * step);
    if (alignedMax < correctValue) alignedMax = correctValue;
  }
  if (alignedMax <= alignedMin) alignedMax = alignedMin + step * 5;

  const span = alignedMax - alignedMin;
  const tolerance = Math.max(1, Math.round(span * 0.06));

  return {
    min: alignedMin,
    max: alignedMax,
    step,
    tolerance,
    correctValue,
  };
}

function elevateDifficulty(base: QuestionDifficulty, offset: number): QuestionDifficulty {
  const order: QuestionDifficulty[] = ['easy', 'medium', 'hard'];
  const idx = order.indexOf(base);
  return order[(idx + offset) % 3];
}

function compileCategoryAtlas(atlas: CategoryAtlasDef): TriviaQuestion[] {
  const rng = createRng(hashSeed(`atlas_${atlas.category}_v11`));
  const entities = atlas.entities.map(parseEntity);
  const out: TriviaQuestion[] = [];
  const cat = atlas.category;
  const catLabel = atlas.categoryLabel;

  // =========================================================================
  // 1. CHOICE (105 questions: 35 Trait->Entity + 35 Entity->Trait + 35 Entity->Metric)
  // =========================================================================
  entities.forEach((e, i) => {
    const groupName = atlas.groups[e.groupIndex];
    const distractorsA = pickDistractorEntities(e, entities, rng);
    const builtA = buildFourChoices(
      e.name,
      distractorsA.map((d) => d.name),
      rng
    );
    const qChoiceA: ChoiceTriviaQuestion = {
      id: `at_${cat}_ch_a_${i + 1}`,
      category: cat,
      format: 'choice',
      difficulty: e.diff,
      prompt: `ข้อใดในหมวด${catLabel}ตรงกับคำอธิบายนี้: "${e.trait}"?`,
      choices: builtA.choices,
      correctIndex: builtA.correctIndex,
      explanation: `คำตอบคือ "${e.name}" (กลุ่ม${groupName}) — ${e.trait}`,
    };
    out.push(qChoiceA);

    const distractorsB = pickDistractorEntities(e, entities, rng, (d) => d.trait !== e.trait);
    const builtB = buildFourChoices(
      e.trait,
      distractorsB.map((d) => d.trait),
      rng
    );
    const qChoiceB: ChoiceTriviaQuestion = {
      id: `at_${cat}_ch_b_${i + 1}`,
      category: cat,
      format: 'choice',
      difficulty: elevateDifficulty(e.diff, 1),
      prompt: `ข้อใดอธิบายจุดเด่นของ "${e.name}" ได้ถูกต้องที่สุด?`,
      choices: builtB.choices,
      correctIndex: builtB.correctIndex,
      explanation: `"${e.name}" คือ ${e.trait} (เกี่ยวข้องกับ${e.siteLabel})`,
    };
    out.push(qChoiceB);

    const correctMetricStr = formatMetricChoice(e.metricValue, e.metricUnit);
    const numericDistractors = buildNumericDistractors(e.metricValue, e.metricUnit, rng);
    const builtC = buildFourChoices(correctMetricStr, numericDistractors, rng);
    const cleanedLabel = cleanMetricLabel(e.metricLabel);
    const qChoiceC: ChoiceTriviaQuestion = {
      id: `at_${cat}_ch_c_${i + 1}`,
      category: cat,
      format: 'choice',
      difficulty: elevateDifficulty(e.diff, 2),
      prompt: formatEntityMetricPrompt(e.name, e.metricLabel, e.metricUnit, false),
      choices: builtC.choices,
      correctIndex: builtC.correctIndex,
      explanation: `"${e.name}" มี${cleanedLabel}อยู่ที่ ${correctMetricStr} (${e.trait})`,
    };
    out.push(qChoiceC);
  });

  // =========================================================================
  // 2. TRUE / FALSE (105 questions: 35 True + 35 False Swapped + 35 Group/Metric Mix)
  // =========================================================================
  entities.forEach((e, i) => {
    const groupName = atlas.groups[e.groupIndex];
    const place = WORLD_PLACES[e.placeKey];

    const qTfA: TrueFalseTriviaQuestion = {
      id: `at_${cat}_tf_a_${i + 1}`,
      category: cat,
      format: 'true_false',
      difficulty: e.diff,
      prompt: `ข้อความเกี่ยวกับ${catLabel}ต่อไปนี้ จริงหรือหลอก?`,
      statement: `"${e.name}" — ${e.trait}`,
      correctAnswer: true,
      explanation: `จริง! "${e.name}" จัดอยู่ในกลุ่ม${groupName} และมีความเกี่ยวข้องกับ${e.siteLabel} (${place.country})`,
    };
    out.push(qTfA);

    const swapPool = entities.filter((o) => o.key !== e.key && o.trait !== e.trait);
    const swapSame = swapPool.filter((o) => o.groupIndex === e.groupIndex);
    const wrongSource = (swapSame.length > 0 ? swapSame : swapPool)[i % (swapSame.length > 0 ? swapSame.length : swapPool.length)];
    const qTfB: TrueFalseTriviaQuestion = {
      id: `at_${cat}_tf_b_${i + 1}`,
      category: cat,
      format: 'true_false',
      difficulty: elevateDifficulty(e.diff, 1),
      prompt: `ตรวจสอบข้อมูล${catLabel}ต่อไปนี้ จริงหรือหลอก?`,
      statement: `"${e.name}" — ${wrongSource.trait}`,
      correctAnswer: false,
      explanation: `หลอก! คำอธิบายนั้นเป็นของ "${wrongSource.name}" ส่วน "${e.name}" คือ ${e.trait}`,
    };
    out.push(qTfB);

    if (i % 2 === 0) {
      const cleanedLabel = cleanMetricLabel(e.metricLabel);
      const qTfCTrue: TrueFalseTriviaQuestion = {
        id: `at_${cat}_tf_c_${i + 1}`,
        category: cat,
        format: 'true_false',
        difficulty: elevateDifficulty(e.diff, 2),
        prompt: `ข้อมูลตัวเลขและหมวดหมู่ต่อไปนี้ จริงหรือหลอก?`,
        statement: `"${e.name}" อยู่ในกลุ่ม "${groupName}" และ${formatMetricStatementClause(e.metricLabel, e.metricValue, e.metricUnit)}`,
        correctAnswer: true,
        explanation: `จริง! "${e.name}" อยู่ในกลุ่ม${groupName} โดยมี${cleanedLabel} ${formatMetricChoice(e.metricValue, e.metricUnit)}`.trim(),
      };
      out.push(qTfCTrue);
    } else {
      const wrongGroupIdx = ((e.groupIndex + 1 + (i % 4)) % 5) as 0 | 1 | 2 | 3 | 4;
      const wrongGroupName = atlas.groups[wrongGroupIdx];
      const qTfCFalse: TrueFalseTriviaQuestion = {
        id: `at_${cat}_tf_c_${i + 1}`,
        category: cat,
        format: 'true_false',
        difficulty: elevateDifficulty(e.diff, 2),
        prompt: `การจัดกลุ่มในหมวด${catLabel}ต่อไปนี้ จริงหรือหลอก?`,
        statement: `"${e.name}" จัดอยู่ในกลุ่ม "${wrongGroupName}"`,
        correctAnswer: false,
        explanation: `หลอก! "${e.name}" จัดอยู่ในกลุ่ม "${groupName}" ไม่ใช่ "${wrongGroupName}" (${e.trait})`,
      };
      out.push(qTfCFalse);
    }
  });

  // =========================================================================
  // 3. IMAGE (105 REAL-PHOTOGRAPH questions per category from Wikimedia Commons)
  // =========================================================================
  entities.forEach((e, i) => {
    const groupName = atlas.groups[e.groupIndex];
    const place = WORLD_PLACES[e.placeKey];
    const rawPhotoUrl = REAL_PHOTO_REGISTRY[`${cat}:${e.key}`];
    const proxiedPhotoUrl = rawPhotoUrl ? toProxiedPhotoUrl(rawPhotoUrl) : undefined;

    // Pass A: Identify real-world subject from real photograph
    const distractorsImgA = pickDistractorEntities(e, entities, rng);
    const builtImgA = buildFourChoices(
      e.name,
      distractorsImgA.map((d) => d.name),
      rng
    );
    const qImgA: ImageTriviaQuestion = {
      id: `at_${cat}_img_a_${i + 1}`,
      category: cat,
      format: 'image',
      difficulty: e.diff,
      imageUrl: proxiedPhotoUrl,
      imageAlt: `ภาพถ่ายจริงในหมวด${catLabel} กลุ่ม${groupName}`,
      prompt: `ภาพถ่ายจริงนี้คือสิ่งใดในหมวด${catLabel}? (กลุ่ม: ${groupName})`,
      choices: builtImgA.choices,
      correctIndex: builtImgA.correctIndex,
      explanation: `ภาพนี้คือ "${e.name}" (${e.siteLabel}, ${place.country}) — ${e.trait}`,
    };
    out.push(qImgA);

    // Pass B: Identify real-world trait / fact from real photograph
    const distractorsImgB = pickDistractorEntities(e, entities, rng, (d) => d.trait !== e.trait);
    const builtImgB = buildFourChoices(
      e.trait,
      distractorsImgB.map((d) => d.trait),
      rng
    );
    const qImgB: ImageTriviaQuestion = {
      id: `at_${cat}_img_b_${i + 1}`,
      category: cat,
      format: 'image',
      difficulty: elevateDifficulty(e.diff, 1),
      imageUrl: proxiedPhotoUrl,
      imageAlt: `ภาพถ่ายจริงจาก${e.siteLabel} ในหมวด${catLabel}`,
      prompt: `จากภาพถ่ายจริงนี้ (${e.siteLabel}) ข้อใดอธิบายข้อมูลของสิ่งที่เห็นได้ถูกต้องที่สุด?`,
      choices: builtImgB.choices,
      correctIndex: builtImgB.correctIndex,
      explanation: `ในภาพคือ "${e.name}" — ${e.trait}`,
    };
    out.push(qImgB);

    // Pass C: Identify real statistic / milestone value from real photograph
    const correctMetricStr = formatMetricChoice(e.metricValue, e.metricUnit);
    const numericDistractors = buildNumericDistractors(e.metricValue, e.metricUnit, rng);
    const builtImgC = buildFourChoices(correctMetricStr, numericDistractors, rng);
    const cleanedLabel = cleanMetricLabel(e.metricLabel);
    const qImgC: ImageTriviaQuestion = {
      id: `at_${cat}_img_c_${i + 1}`,
      category: cat,
      format: 'image',
      difficulty: elevateDifficulty(e.diff, 2),
      imageUrl: proxiedPhotoUrl,
      imageAlt: `ภาพถ่ายจริงสำหรับคำถามสถิติหมวด${catLabel}`,
      prompt: formatPhotoMetricPrompt(e.metricLabel, e.metricUnit),
      choices: builtImgC.choices,
      correctIndex: builtImgC.correctIndex,
      explanation: `ในภาพคือ "${e.name}" มี${cleanedLabel}อยู่ที่ ${correctMetricStr} (${e.trait})`,
    };
    out.push(qImgC);
  });

  // =========================================================================
  // 4. EMOJI (105 questions: 35 Core Emoji + 35 Flag+Emoji + 35 Emoji->Trait)
  // =========================================================================
  entities.forEach((e, i) => {
    const groupName = atlas.groups[e.groupIndex];
    const place = WORLD_PLACES[e.placeKey];
    const cleanedVerb = cleanYearVerb(e.yearVerb);
    const eraYearStr = formatEraYear(e.year, e.isBCE);

    const distractorsEmA = pickDistractorEntities(e, entities, rng);
    const builtEmA = buildFourChoices(
      e.name,
      distractorsEmA.map((d) => d.name),
      rng
    );
    const qEmA: EmojiTriviaQuestion = {
      id: `at_${cat}_em_a_${i + 1}`,
      category: cat,
      format: 'emoji',
      difficulty: e.diff,
      prompt: `ถอดรหัสชุดอีโมจิต่อไปนี้ให้ตรงกับหัวข้อในกลุ่ม "${groupName}"`,
      emojiClue: e.emoji,
      clueHint: `หมวด${catLabel} · ${groupName}`,
      choices: builtEmA.choices,
      correctIndex: builtEmA.correctIndex,
      explanation: `อีโมจิ ${e.emoji} แทน "${e.name}" — ${e.trait}`,
    };
    out.push(qEmA);

    const distractorsEmB = pickDistractorEntities(e, entities, rng);
    const builtEmB = buildFourChoices(
      e.name,
      distractorsEmB.map((d) => d.name),
      rng
    );
    const qEmB: EmojiTriviaQuestion = {
      id: `at_${cat}_em_b_${i + 1}`,
      category: cat,
      format: 'emoji',
      difficulty: elevateDifficulty(e.diff, 1),
      prompt: `ธงชาติและชุดอีโมจิใบ้นี้สื่อถึงข้อใดในหมวด${catLabel}?`,
      emojiClue: `${place.flagEmoji} ${e.emoji}`,
      clueHint: `${e.siteLabel} · ${cleanedVerb} (${eraYearStr})`,
      choices: builtEmB.choices,
      correctIndex: builtEmB.correctIndex,
      explanation: `${place.flagEmoji} ${e.emoji} คือ "${e.name}" (${e.siteLabel}, ${place.country}) — ${e.trait}`,
    };
    out.push(qEmB);

    const distractorsEmC = pickDistractorEntities(e, entities, rng, (d) => d.trait !== e.trait);
    const builtEmC = buildFourChoices(
      e.trait,
      distractorsEmC.map((d) => d.trait),
      rng
    );
    const qEmC: EmojiTriviaQuestion = {
      id: `at_${cat}_em_c_${i + 1}`,
      category: cat,
      format: 'emoji',
      difficulty: elevateDifficulty(e.diff, 2),
      prompt: `ชุดอีโมจิใบ้ในกลุ่ม "${groupName}" นี้ สื่อถึงสิ่งที่มีจุดเด่นตรงกับข้อใด?`,
      emojiClue: `${e.emoji} ✨`,
      clueHint: `ทายจุดเด่นจากอีโมจิ · ${groupName}`,
      choices: builtEmC.choices,
      correctIndex: builtEmC.correctIndex,
      explanation: `ชุดอีโมจิ ${e.emoji} คือ "${e.name}" มีจุดเด่นคือ ${e.trait}`,
    };
    out.push(qEmC);
  });

  // =========================================================================
  // 5. ORDER (105 strictly non-tied, strictly same-dimension 4-item puzzles)
  // =========================================================================
  const uniqueYearMap = new Map<number, ParsedEntity>();
  for (const e of entities) {
    if (!uniqueYearMap.has(e.signedYear)) {
      uniqueYearMap.set(e.signedYear, e);
    }
  }
  const uniqueYearEntities = [...uniqueYearMap.values()].sort((a, b) => a.signedYear - b.signedYear);

  // Group metric entities strictly by identical physical unit (NEVER mix incompatible units!)
  const unitBuckets = new Map<string, ParsedEntity[]>();
  for (const e of entities) {
    if (!COMPARABLE_ORDER_UNITS.has(e.metricUnit)) continue;
    const list = unitBuckets.get(e.metricUnit) ?? [];
    list.push(e);
    unitBuckets.set(e.metricUnit, list);
  }
  const comparableUnitPools: Array<{ unit: string; pool: ParsedEntity[] }> = [];
  for (const [unit, list] of unitBuckets.entries()) {
    const byVal = new Map<number, ParsedEntity>();
    for (const item of list) {
      if (!byVal.has(item.metricValue)) byVal.set(item.metricValue, item);
    }
    const distinct = [...byVal.values()].sort((a, b) => a.metricValue - b.metricValue);
    if (distinct.length >= 4) {
      comparableUnitPools.push({ unit, pool: distinct });
    }
  }

  const pickDistinctQuadruples = (
    pool: readonly ParsedEntity[],
    targetCount: number,
    seenKeys: Set<string>
  ): ParsedEntity[][] => {
    const picked: ParsedEntity[][] = [];
    const n = pool.length;
    if (n < 4 || targetCount <= 0) return picked;

    let attempts = 0;
    const maxAttempts = targetCount * 40;
    while (picked.length < targetCount && attempts < maxAttempts) {
      attempts++;
      const indices = new Set<number>();
      while (indices.size < 4) {
        indices.add(Math.floor(rng() * n));
      }
      const sortedIdx = [...indices].sort((a, b) => a - b);
      const comboKey = sortedIdx.join('-');
      if (seenKeys.has(comboKey)) continue;
      seenKeys.add(comboKey);
      picked.push(sortedIdx.map((idx) => pool[idx]));
    }
    return picked;
  };

  let orderCount = 0;
  const pushYearOrder = (quad: ParsedEntity[], descending: boolean) => {
    orderCount++;
    const ordered = descending ? [...quad].reverse() : quad;
    const qId = `at_${cat}_ord_${orderCount}`;
    const items = ordered.map((item, idx): OrderItem => ({
      id: `${qId}_i${idx}`,
      label: `${item.name} — ${cleanYearVerb(item.yearVerb)}`,
      detail: formatEraYear(item.year, item.isBCE),
    })) as [OrderItem, OrderItem, OrderItem, OrderItem];

    const summary = ordered
      .map((item) => `${item.name} (${formatEraYear(item.year, item.isBCE)})`)
      .join(' → ');
    const diff: QuestionDifficulty = orderCount % 3 === 0 ? 'hard' : orderCount % 3 === 1 ? 'easy' : 'medium';

    const qOrder: OrderTriviaQuestion = {
      id: qId,
      category: cat,
      format: 'order',
      difficulty: diff,
      prompt: descending
        ? `เรียงลำดับเหตุการณ์สำคัญในหมวด${catLabel}ตามลำดับเวลาจาก "ใหม่สุด → เก่าสุด"`
        : `เรียงลำดับเหตุการณ์สำคัญในหมวด${catLabel}ตามลำดับเวลาจาก "เก่าสุด → ใหม่สุด"`,
      orderLabelStart: descending ? 'เกิดใหม่ล่าสุด' : 'เกิดเก่าแก่ที่สุด',
      orderLabelEnd: descending ? 'เกิดเก่าแก่ที่สุด' : 'เกิดใหม่ล่าสุด',
      items,
      explanation: `ลำดับเวลาที่ถูกต้อง: ${summary}`,
    };
    out.push(qOrder);
  };

  const pushSameUnitMetricOrder = (quad: ParsedEntity[], unit: string, descending: boolean) => {
    orderCount++;
    const ordered = descending ? [...quad].reverse() : quad;
    const qId = `at_${cat}_ord_${orderCount}`;
    const items = ordered.map((item, idx): OrderItem => ({
      id: `${qId}_i${idx}`,
      label: `${item.name} (${cleanMetricLabel(item.metricLabel)})`,
      detail: `${formatNum(item.metricValue)} ${unit}`,
    })) as [OrderItem, OrderItem, OrderItem, OrderItem];

    const summary = ordered
      .map((item) => `${item.name} (${formatNum(item.metricValue)} ${unit})`)
      .join(' → ');
    const diff: QuestionDifficulty = orderCount % 3 === 0 ? 'hard' : orderCount % 3 === 1 ? 'easy' : 'medium';

    const qOrder: OrderTriviaQuestion = {
      id: qId,
      category: cat,
      format: 'order',
      difficulty: diff,
      prompt: descending
        ? `เรียงลำดับข้อมูลในหมวด${catLabel}ตามค่าในหน่วย "${unit}" จาก "มากสุด → น้อยสุด"`
        : `เรียงลำดับข้อมูลในหมวด${catLabel}ตามค่าในหน่วย "${unit}" จาก "น้อยสุด → มากสุด"`,
      orderLabelStart: descending ? `มากที่สุด (${unit})` : `น้อยที่สุด (${unit})`,
      orderLabelEnd: descending ? `น้อยที่สุด (${unit})` : `มากที่สุด (${unit})`,
      items,
      explanation: `ลำดับที่ถูกต้อง (หน่วย ${unit}): ${summary}`,
    };
    out.push(qOrder);
  };

  // First add strictly same-unit physical measurement order puzzles (up to 26 per category)
  const MAX_SAME_UNIT_ORDERS = 26;
  let sameUnitBudget = MAX_SAME_UNIT_ORDERS;
  for (const { unit, pool } of comparableUnitPools) {
    if (sameUnitBudget <= 0) break;
    const ascKeys = new Set<string>();
    const descKeys = new Set<string>();
    const maxCombos = Math.min(sameUnitBudget, Math.floor((pool.length * (pool.length - 1) * (pool.length - 2) * (pool.length - 3)) / 24));
    const ascQuota = Math.ceil(maxCombos / 2);
    const descQuota = Math.floor(maxCombos / 2);
    const ascQuads = pickDistinctQuadruples(pool, ascQuota, ascKeys);
    ascQuads.forEach((q) => pushSameUnitMetricOrder(q, unit, false));
    const descQuads = pickDistinctQuadruples(pool, descQuota, descKeys);
    descQuads.forEach((q) => pushSameUnitMetricOrder(q, unit, true));
    sameUnitBudget -= ascQuads.length + descQuads.length;
  }

  // Fill the remainder up to 105 with strictly distinct chronological year order puzzles
  const remainingOrders = Math.max(0, 105 - orderCount);
  const yearAscCount = Math.ceil(remainingOrders * 0.55);
  const yearDescCount = remainingOrders - yearAscCount;

  const yearAscQuads = pickDistinctQuadruples(uniqueYearEntities, yearAscCount, new Set<string>());
  yearAscQuads.forEach((q) => pushYearOrder(q, false));

  const yearDescQuads = pickDistinctQuadruples(uniqueYearEntities, yearDescCount, new Set<string>());
  yearDescQuads.forEach((q) => pushYearOrder(q, true));

  // =========================================================================
  // 6. MAP (105 entity-linked maps + extraMaps = ~109 verified maps/category)
  // =========================================================================
  entities.forEach((e, i) => {
    const place = WORLD_PLACES[e.placeKey];
    const groupName = atlas.groups[e.groupIndex];
    const cleanedVerb = cleanYearVerb(e.yearVerb);
    const eraYearStr = formatEraYear(e.year, e.isBCE);

    const qMapA: MapTriviaQuestion = {
      id: `at_${cat}_map_a_${i + 1}`,
      category: cat,
      format: 'map',
      difficulty: e.diff,
      prompt: `ปักหมุดบนแผนที่โลก: "${e.name}" มีแหล่งกำเนิดหรือสถานที่สำคัญอยู่ที่ใด?`,
      targetLat: place.lat,
      targetLng: place.lng,
      targetPlaceName: `${e.siteLabel}`,
      targetCountry: place.country,
      explanation: `"${e.name}" เชื่อมโยงกับ ${e.siteLabel} ประเทศ${place.country} (${e.trait})`,
    };
    out.push(qMapA);

    const qMapB: MapTriviaQuestion = {
      id: `at_${cat}_map_b_${i + 1}`,
      category: cat,
      format: 'map',
      difficulty: elevateDifficulty(e.diff, 1),
      prompt: `อ่านคำใบ้หมวด${catLabel}แล้วปักหมุดสถานที่: "${e.trait}"`,
      targetLat: place.lat,
      targetLng: place.lng,
      targetPlaceName: `${e.name} (${e.siteLabel})`,
      targetCountry: place.country,
      explanation: `คำใบ้นี้หมายถึง "${e.name}" ซึ่งอยู่ที่ ${e.siteLabel} (${place.country})`,
    };
    out.push(qMapB);

    const qMapC: MapTriviaQuestion = {
      id: `at_${cat}_map_c_${i + 1}`,
      category: cat,
      format: 'map',
      difficulty: elevateDifficulty(e.diff, 2),
      prompt: `ปักหมุดจุดบนแผนที่ที่เกี่ยวข้องกับ "${e.name}" (กลุ่ม${groupName} · ${cleanedVerb} ${eraYearStr})`,
      targetLat: place.lat,
      targetLng: place.lng,
      targetPlaceName: `${e.siteLabel} · ${e.name}`,
      targetCountry: place.country,
      explanation: `"${e.name}" (${cleanedVerb} ${eraYearStr}) มีศูนย์กลางสำคัญที่ ${e.siteLabel} ประเทศ${place.country}`,
    };
    out.push(qMapC);
  });

  atlas.extraMaps.forEach((spot, i) => {
    const [key, prompt, placeKey, placeName, explanation, diff] = spot;
    const place = WORLD_PLACES[placeKey];
    const qMapExtra: MapTriviaQuestion = {
      id: `at_${cat}_map_x_${i + 1}_${key}`,
      category: cat,
      format: 'map',
      difficulty: diff,
      prompt,
      targetLat: place.lat,
      targetLng: place.lng,
      targetPlaceName: placeName,
      targetCountry: place.country,
      explanation,
    };
    out.push(qMapExtra);
  });

  // =========================================================================
  // 7. ESTIMATE (105 integer slider puzzles: 35 Metric + 35 Year + 35 Timeline Gap)
  // =========================================================================
  entities.forEach((e, i) => {
    const cleanedLabel = cleanMetricLabel(e.metricLabel);
    const cleanedVerb = cleanYearVerb(e.yearVerb);
    const metricMaxCap =
      e.metricUnit === 'ค.ศ.' || e.metricUnit === 'ยุค ค.ศ.'
        ? 2026
        : e.metricUnit === 'พ.ศ.'
          ? 2569
          : MONTH_UNITS.has(e.metricUnit)
            ? 31
            : e.metricUnit === 'เปอร์เซ็นต์' && e.metricValue <= 100
              ? 100
              : undefined;
    const metricRange = buildEstimateRange(
      e.metricValue,
      YEAR_UNITS.has(e.metricUnit) ? 'year' : 'metric',
      rng,
      { maxCap: metricMaxCap }
    );
    const qEstA: EstimateTriviaQuestion = {
      id: `at_${cat}_est_a_${i + 1}`,
      category: cat,
      format: 'estimate',
      difficulty: e.diff,
      prompt: formatEntityMetricPrompt(e.name, e.metricLabel, e.metricUnit, true),
      min: metricRange.min,
      max: metricRange.max,
      step: metricRange.step,
      unit: e.metricUnit,
      correctValue: metricRange.correctValue,
      tolerance: metricRange.tolerance,
      explanation: `"${e.name}" มี${cleanedLabel}อยู่ที่ ${formatMetricChoice(metricRange.correctValue, e.metricUnit)} (${e.trait})`.trim(),
    };
    out.push(qEstA);

    const yearRange = buildEstimateRange(e.year, 'year', rng, {
      maxCap: e.isBCE ? undefined : 2026,
    });
    const yearUnit = e.isBCE ? 'ปีก่อน ค.ศ.' : 'ค.ศ.';
    const qEstB: EstimateTriviaQuestion = {
      id: `at_${cat}_est_b_${i + 1}`,
      category: cat,
      format: 'estimate',
      difficulty: elevateDifficulty(e.diff, 1),
      prompt: `เหตุการณ์สำคัญของ "${e.name}" (${cleanedVerb}) เกิดขึ้นในปี${e.isBCE ? 'ใด (ก่อน ค.ศ.)' : ' ค.ศ. ใด'}?`,
      min: yearRange.min,
      max: yearRange.max,
      step: yearRange.step,
      unit: yearUnit,
      correctValue: yearRange.correctValue,
      tolerance: yearRange.tolerance,
      explanation: `"${e.name}" (${cleanedVerb}) เกิดขึ้นใน${formatEraYear(e.year, e.isBCE)} — ${e.trait}`,
    };
    out.push(qEstB);
  });

  // Pass C: 35 distinct timeline-gap estimate questions between same-era entities
  const gapPairs: Array<[ParsedEntity, ParsedEntity]> = [];
  for (let i = 0; i < entities.length; i++) {
    for (let j = i + 1; j < entities.length; j++) {
      const a = entities[i];
      const b = entities[j];
      if (a.isBCE !== b.isBCE) continue;
      if (Math.abs(a.year - b.year) < 2) continue;
      gapPairs.push([a, b]);
    }
  }
  const chosenGapPairs = shuffleWithRng(gapPairs, rng).slice(0, 35);
  chosenGapPairs.forEach(([a, b], idx) => {
    const gap = Math.abs(a.year - b.year);
    const gapRange = buildEstimateRange(gap, 'gap', rng);
    const eraLabel = a.isBCE ? 'ก่อน ค.ศ.' : 'ค.ศ.';
    const qEstC: EstimateTriviaQuestion = {
      id: `at_${cat}_est_c_${idx + 1}`,
      category: cat,
      format: 'estimate',
      difficulty: idx % 3 === 0 ? 'hard' : idx % 3 === 1 ? 'medium' : 'easy',
      prompt: `เหตุการณ์ "${a.name} (${cleanYearVerb(a.yearVerb)})" กับ "${b.name} (${cleanYearVerb(b.yearVerb)})" เกิดห่างกันประมาณกี่ปี?`,
      min: gapRange.min,
      max: gapRange.max,
      step: gapRange.step,
      unit: 'ปี',
      correctValue: gapRange.correctValue,
      tolerance: gapRange.tolerance,
      explanation: `"${a.name}" (${eraLabel} ${a.year}) และ "${b.name}" (${eraLabel} ${b.year}) ห่างกัน ${formatNum(gap)} ปี`,
    };
    out.push(qEstC);
  });

  // Safety top-up if a category ever had fewer than 35 distinct same-era pairs
  for (let extra = chosenGapPairs.length; extra < 35; extra++) {
    const e = entities[extra % entities.length];
    const cleanedLabel = cleanMetricLabel(e.metricLabel);
    const doubleVal = Math.max(2, e.metricValue * 2);
    const r = buildEstimateRange(doubleVal, 'metric', rng);
    out.push({
      id: `at_${cat}_est_c_${extra + 1}`,
      category: cat,
      format: 'estimate',
      difficulty: 'medium',
      prompt: `สองเท่าของ${cleanedLabel}ของ "${e.name}" มีค่าประมาณเท่าใด? (หน่วย: ${e.metricUnit})`,
      min: r.min,
      max: r.max,
      step: r.step,
      unit: e.metricUnit,
      correctValue: r.correctValue,
      tolerance: r.tolerance,
      explanation: `${cleanedLabel}ของ "${e.name}" คือ ${formatNum(e.metricValue)} ${e.metricUnit} ดังนั้นสองเท่าคือ ${formatNum(doubleVal)} ${e.metricUnit}`,
    });
  }

  // =========================================================================
  // 8. ODD ONE OUT (105 questions: 5 disjoint groups x 21 unique combinations)
  // =========================================================================
  const byGroup: ParsedEntity[][] = [[], [], [], [], []];
  for (const e of entities) {
    byGroup[e.groupIndex].push(e);
  }

  let oddCount = 0;
  for (let g = 0; g < 5; g++) {
    const members = byGroup[g];
    const otherGroups = [0, 1, 2, 3, 4].filter((idx) => idx !== g);

    // Enumerate all C(7, 3) = 35 triples inside group g and shuffle deterministically
    const triples: Array<[ParsedEntity, ParsedEntity, ParsedEntity]> = [];
    for (let a = 0; a < members.length; a++) {
      for (let b = a + 1; b < members.length; b++) {
        for (let c = b + 1; c < members.length; c++) {
          triples.push([members[a], members[b], members[c]]);
        }
      }
    }
    const chosenTriples = shuffleWithRng(triples, rng).slice(0, 21);

    chosenTriples.forEach((triple, tIdx) => {
      oddCount++;
      const intruderGroupIdx = otherGroups[tIdx % otherGroups.length];
      const intruderPool = byGroup[intruderGroupIdx];
      const intruder = intruderPool[(g * 3 + tIdx) % intruderPool.length];

      const builtOdd = buildFourChoices(
        intruder.name,
        triple.map((m) => m.name),
        rng
      );
      const diff: QuestionDifficulty = oddCount % 3 === 0 ? 'hard' : oddCount % 3 === 1 ? 'easy' : 'medium';

      const qOdd: OddOneTriviaQuestion = {
        id: `at_${cat}_odd_${oddCount}`,
        category: cat,
        format: 'odd_one',
        difficulty: diff,
        prompt: `ข้อใดในหมวด${catLabel} "ไม่เข้าพวก" กับอีก 3 ข้อที่เหลือ?`,
        items: builtOdd.choices,
        correctIndex: builtOdd.correctIndex,
        explanation: `"${intruder.name}" อยู่ในกลุ่ม "${atlas.groups[intruder.groupIndex]}" ส่วนอีก 3 ข้ออยู่ในกลุ่ม "${atlas.groups[g]}" ทั้งหมด`,
      };
      out.push(qOdd);
    });
  }

  return out;
}

export const ALL_CATEGORY_ATLASES: readonly CategoryAtlasDef[] = [
  ...ATLAS_PART_1,
  ...ATLAS_PART_2,
  ...ATLAS_PART_3,
  ...ATLAS_PART_4,
];

export const ATLAS_COMPILED_QUESTIONS: readonly TriviaQuestion[] = ALL_CATEGORY_ATLASES.flatMap(compileCategoryAtlas);
