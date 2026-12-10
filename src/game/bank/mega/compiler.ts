import type {
  ChoiceTriviaQuestion,
  EstimateTriviaQuestion,
  OddOneTriviaQuestion,
  OrderItem,
  OrderTriviaQuestion,
  QuestionCategoryId,
  QuestionDifficulty,
  TriviaQuestion,
  TrueFalseTriviaQuestion,
} from '../../types';

/** Simple deterministic hash so distractors and choice positions are stable across runs */
function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicPick<T>(pool: readonly T[], count: number, seedKey: string): T[] {
  const indexed = pool.map((item, idx) => ({
    item,
    score: stableHash(`${seedKey}#${idx}`),
  }));
  indexed.sort((a, b) => a.score - b.score);
  return indexed.slice(0, count).map((x) => x.item);
}

export interface FactPair {
  subject: string;
  answer: string;
  difficulty: QuestionDifficulty;
  detail?: string;
  /** Optional bespoke 3 distractors when answers in a table have heterogeneous units/types */
  distractors?: [string, string, string];
}

export interface PairTableConfig {
  prefix: string;
  category: QuestionCategoryId;
  /** Prompt asking for `answer` given `subject` */
  choicePrompt: (subject: string) => string;
  /** Optional reverse prompt asking for `subject` given `answer` (only when answers are unique) */
  reverseChoicePrompt?: (answer: string) => string;
  /** True/False statement pairing `subject` with `candidateAnswer` */
  tfStatement?: (subject: string, candidateAnswer: string) => string;
  /** Explanation template */
  explain: (pair: FactPair) => string;
  /** Extra distractor answers in the same domain if unique answers < 4 */
  extraDistractors?: string[];
  /** Include reverse choices? (default false) */
  includeReverse?: boolean;
  /** Include True/False questions? (default true) */
  includeTrueFalse?: boolean;
  pairs: FactPair[];
}

export function compilePairTable(cfg: PairTableConfig): TriviaQuestion[] {
  const out: TriviaQuestion[] = [];
  const allUniqueAnswers = Array.from(
    new Set([...cfg.pairs.map((p) => p.answer), ...(cfg.extraDistractors ?? [])])
  );
  const allUniqueSubjects = Array.from(new Set(cfg.pairs.map((p) => p.subject)));

  // 1. Forward 4-choice questions (1 per pair)
  cfg.pairs.forEach((pair, idx) => {
    let wrong3: string[];
    if (pair.distractors && pair.distractors.length === 3) {
      wrong3 = [...pair.distractors];
    } else {
      const distractorsPool = allUniqueAnswers.filter((a) => a !== pair.answer);
      if (distractorsPool.length < 3) return;
      wrong3 = deterministicPick(distractorsPool, 3, `${cfg.prefix}-c-${idx}`);
    }
    const correctIndex = (stableHash(`${cfg.prefix}-pos-${idx}`) % 4) as 0 | 1 | 2 | 3;
    const choicesArr = [...wrong3];
    choicesArr.splice(correctIndex, 0, pair.answer);

    const q: ChoiceTriviaQuestion = {
      id: `${cfg.prefix}-c${idx + 1}`,
      format: 'choice',
      category: cfg.category,
      difficulty: pair.difficulty,
      prompt: cfg.choicePrompt(pair.subject),
      choices: choicesArr as [string, string, string, string],
      correctIndex,
      explanation: cfg.explain(pair),
    };
    out.push(q);
  });

  // 2. Optional reverse 4-choice questions (when answers are 1-to-1 unique)
  if (cfg.includeReverse && cfg.reverseChoicePrompt) {
    const answerFreq = new Map<string, number>();
    for (const p of cfg.pairs) {
      answerFreq.set(p.answer, (answerFreq.get(p.answer) ?? 0) + 1);
    }
    cfg.pairs.forEach((pair, idx) => {
      if ((answerFreq.get(pair.answer) ?? 0) !== 1) return;
      const distractorsPool = allUniqueSubjects.filter((s) => s !== pair.subject);
      if (distractorsPool.length < 3) return;
      const wrong3 = deterministicPick(distractorsPool, 3, `${cfg.prefix}-rc-${idx}`);
      const correctIndex = (stableHash(`${cfg.prefix}-rpos-${idx}`) % 4) as 0 | 1 | 2 | 3;
      const choicesArr = [...wrong3];
      choicesArr.splice(correctIndex, 0, pair.subject);

      const q: ChoiceTriviaQuestion = {
        id: `${cfg.prefix}-rc${idx + 1}`,
        format: 'choice',
        category: cfg.category,
        difficulty: pair.difficulty,
        prompt: cfg.reverseChoicePrompt!(pair.answer),
        choices: choicesArr as [string, string, string, string],
        correctIndex,
        explanation: cfg.explain(pair),
      };
      out.push(q);
    });
  }

  // 3. True/False questions (alternating true and plausible false swaps)
  if (cfg.includeTrueFalse !== false && cfg.tfStatement) {
    cfg.pairs.forEach((pair, idx) => {
      const isTrue = idx % 2 === 0;
      let shownAnswer = pair.answer;
      if (!isTrue) {
        const altPool =
          pair.distractors && pair.distractors.length > 0
            ? pair.distractors
            : allUniqueAnswers.filter((a) => a !== pair.answer);
        if (altPool.length === 0) return;
        shownAnswer = deterministicPick(altPool, 1, `${cfg.prefix}-tf-${idx}`)[0];
      }
      const q: TrueFalseTriviaQuestion = {
        id: `${cfg.prefix}-tf${idx + 1}`,
        format: 'true_false',
        category: cfg.category,
        difficulty: pair.difficulty,
        prompt: 'จริงหรือหลอก? ตัดสินข้อความนี้ให้ไว!',
        statement: cfg.tfStatement!(pair.subject, shownAnswer),
        correctAnswer: isTrue,
        explanation: cfg.explain(pair),
      };
      out.push(q);
    });
  }

  return out;
}

export interface MetricEntry {
  idKey: string;
  label: string;
  value: number;
  unit: string;
  difficulty: QuestionDifficulty;
  min: number;
  max: number;
  step: number;
  tolerance: number;
  detail: string;
}

export interface MetricTableConfig {
  prefix: string;
  category: QuestionCategoryId;
  estimatePrompt: (entry: MetricEntry) => string;
  orderPromptAsc?: string;
  orderPromptDesc?: string;
  orderLabelStart?: string;
  orderLabelEnd?: string;
  /** Whether to also generate 1-4 ranking Order questions from chunks of 4 distinct values */
  includeOrder?: boolean;
  /** Descending order for rankings? default true (largest to smallest) */
  orderDescending?: boolean;
  entries: MetricEntry[];
}

export function compileMetricTable(cfg: MetricTableConfig): TriviaQuestion[] {
  const out: TriviaQuestion[] = [];

  // 1. Estimate number-slider questions
  cfg.entries.forEach((entry, idx) => {
    const q: EstimateTriviaQuestion = {
      id: `${cfg.prefix}-est${idx + 1}`,
      format: 'estimate',
      category: cfg.category,
      difficulty: entry.difficulty,
      prompt: cfg.estimatePrompt(entry),
      min: entry.min,
      max: entry.max,
      step: entry.step,
      unit: entry.unit,
      correctValue: entry.value,
      tolerance: entry.tolerance,
      explanation: entry.detail,
    };
    out.push(q);
  });

  // 2. Order 1-4 ranking puzzles from non-overlapping groups of 4 entries with distinct values
  if (cfg.includeOrder && cfg.entries.length >= 4) {
    const desc = cfg.orderDescending !== false;
    const chunksCount = Math.floor(cfg.entries.length / 4);
    for (let c = 0; c < chunksCount; c++) {
      const slice = cfg.entries.slice(c * 4, c * 4 + 4);
      const uniqueVals = new Set(slice.map((s) => s.value));
      if (uniqueVals.size < 4) continue;

      const sorted = [...slice].sort((a, b) => (desc ? b.value - a.value : a.value - b.value));
      const items = sorted.map((e) => ({
        id: e.idKey,
        label: e.label,
        detail: `${e.value.toLocaleString()} ${e.unit}`.trim(),
      })) as [OrderItem, OrderItem, OrderItem, OrderItem];

      const sep = desc ? ' > ' : ' < ';
      const explain = sorted
        .map((e) => `${e.label} (${e.value.toLocaleString()}${e.unit ? ` ${e.unit}` : ''})`)
        .join(sep);

      const q: OrderTriviaQuestion = {
        id: `${cfg.prefix}-ord${c + 1}`,
        format: 'order',
        category: cfg.category,
        difficulty: sorted[1].difficulty,
        prompt: desc
          ? cfg.orderPromptDesc ?? 'เรียงลำดับจากค่า "มากที่สุด" ไป "น้อยที่สุด"'
          : cfg.orderPromptAsc ?? 'เรียงลำดับจากค่า "น้อยที่สุด" ไป "มากที่สุด"',
        orderLabelStart: cfg.orderLabelStart ?? (desc ? 'มากที่สุด' : 'น้อยที่สุด'),
        orderLabelEnd: cfg.orderLabelEnd ?? (desc ? 'น้อยที่สุด' : 'มากที่สุด'),
        items,
        explanation: explain,
      };
      out.push(q);
    }
  }

  return out;
}

export interface SemanticGroup {
  groupName: string;
  items: string[];
  difficulty: QuestionDifficulty;
}

export interface OddOneTableConfig {
  prefix: string;
  category: QuestionCategoryId;
  prompt: (groupName: string) => string;
  explain: (outlier: string, outlierGroup: string, mainGroup: string) => string;
  groups: SemanticGroup[];
  /** Number of odd-one puzzles to generate per group (default 2) */
  perGroup?: number;
}

export function compileGroupOddOnes(cfg: OddOneTableConfig): OddOneTriviaQuestion[] {
  const out: OddOneTriviaQuestion[] = [];
  const perGroup = cfg.perGroup ?? 2;
  let seq = 1;

  cfg.groups.forEach((grp, gIdx) => {
    if (grp.items.length < 3) return;
    const otherGroups = cfg.groups.filter((_, idx) => idx !== gIdx && cfg.groups[idx].items.length > 0);
    if (otherGroups.length === 0) return;

    for (let k = 0; k < perGroup; k++) {
      const three = deterministicPick(grp.items, 3, `${cfg.prefix}-g${gIdx}-k${k}`);
      const otherGrp = otherGroups[(gIdx + k) % otherGroups.length];
      const outlierCandidates = otherGrp.items.filter((item) => !three.includes(item));
      if (outlierCandidates.length === 0) continue;
      const outlier = deterministicPick(outlierCandidates, 1, `${cfg.prefix}-out-${gIdx}-${k}`)[0];

      const correctIndex = (stableHash(`${cfg.prefix}-opos-${gIdx}-${k}`) % 4) as 0 | 1 | 2 | 3;
      const itemsArr = [...three];
      itemsArr.splice(correctIndex, 0, outlier);

      out.push({
        id: `${cfg.prefix}-odd${seq++}`,
        format: 'odd_one',
        category: cfg.category,
        difficulty: grp.difficulty,
        prompt: cfg.prompt(grp.groupName),
        items: itemsArr as [string, string, string, string],
        correctIndex,
        explanation: cfg.explain(outlier, otherGrp.groupName, grp.groupName),
      });
    }
  });

  return out;
}
