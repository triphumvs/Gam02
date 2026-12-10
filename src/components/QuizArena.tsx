import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Menu,
  Check,
  X,
  Flame,
  Zap,
  ArrowRight,
  ChevronUp,
  MapPin,
  Search,
  SlidersHorizontal,
  Heart,
} from 'lucide-react';
import { CATEGORIES, SHOW_STYLES } from '../game/types';
import type {
  AnswerPayload,
  LifelineType,
  QuestionDifficulty,
  QuestionFormat,
  ReactionEvent,
  RoomSnapshot,
  WagerPercent,
} from '../game/types';
import { QUICK_REACTIONS } from '../game/rules';
import {
  formatShowScore,
  getFanPanTaeRank,
  getJigsawOpenedTileCount,
} from '../game/showRules';
import { PlayerAvatar } from './Avatars';
import { PictureVisual } from './PictureVisual';
import { ShowHudBar } from './ShowHudBar';
import { OrderStage } from './OrderStage';
import { WorldMapStage } from './WorldMapStage';
import { TrueFalseStage } from './TrueFalseStage';
import { EstimateStage } from './EstimateStage';
import { soundEngine } from '../utils/sound';

const FORMAT_LABELS: Record<QuestionFormat, string> = {
  choice: 'เปิดช้อย 4 ตัวเลือก',
  true_false: 'จริงหรือหลอก',
  image: 'ทายภาพปริศนา',
  emoji: 'ทายจากอีโมจิ',
  order: 'เรียงลำดับ 1–4',
  map: 'ปักหมุดแผนที่โลก',
  estimate: 'ทายตัวเลข',
  odd_one: 'จับผิด 1 ข้อ',
};

const DIFFICULTY_LABELS: Record<QuestionDifficulty, { text: string; className: string }> = {
  easy: { text: 'ง่าย', className: 'text-[#5CD19C]' },
  medium: { text: 'ปานกลาง', className: 'text-[#D9B668]' },
  hard: { text: 'ยาก x1.25', className: 'text-[#E88A87]' },
};

interface QuizArenaProps {
  room: RoomSnapshot;
  playerId: string;
  serverOffsetMs: number;
  reactions: ReactionEvent[];
  muted: boolean;
  onToggleMute: () => void;
  onOpenMenu: () => void;
  onSubmitAnswer: (answer: AnswerPayload) => void;
  onUseLifeline: (lifeline: LifelineType) => void;
  onSetWager: (wagerPct: WagerPercent) => void;
  onAdvancePhase: () => void;
  onSendReaction: (emoji: string) => void;
  onCelebrationBurst: () => void;
}

export function QuizArena({
  room,
  playerId,
  serverOffsetMs,
  reactions,
  muted,
  onToggleMute,
  onOpenMenu,
  onSubmitAnswer,
  onUseLifeline,
  onSetWager,
  onAdvancePhase,
  onSendReaction,
  onCelebrationBurst,
}: QuizArenaProps) {
  const [localSelectedChoice, setLocalSelectedChoice] = useState<0 | 1 | 2 | 3 | null>(null);
  const [localSelectedTf, setLocalSelectedTf] = useState<boolean | null>(null);
  const [localLockedOther, setLocalLockedOther] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(room.settings.timePerQuestionSec);
  const [jigsawOpenedCount, setJigsawOpenedCount] = useState<number>(2);

  const timerBarRef = useRef<HTMLDivElement | null>(null);
  const lastSoundPhaseRef = useRef<string>('');
  const lastBeepSecRef = useRef<number>(-1);

  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);
  const isSurvivorSpectator =
    room.settings.showStyle === 'survivor' && Boolean(me?.isEliminated);
  const eliminatedChoiceSet = new Set(room.myLifelineState?.eliminatedChoices ?? []);
  const effectiveSelected =
    me?.lastChoiceIndex !== null && me?.lastChoiceIndex !== undefined
      ? (me.lastChoiceIndex as 0 | 1 | 2 | 3)
      : localSelectedChoice;
  const effectiveSelectedTf =
    me?.lastTrueFalseValue !== null && me?.lastTrueFalseValue !== undefined
      ? me.lastTrueFalseValue
      : localSelectedTf;
  const hasLockedAnswer =
    isSurvivorSpectator ||
    Boolean(me?.hasAnsweredCurrent) ||
    localSelectedChoice !== null ||
    localSelectedTf !== null ||
    localLockedOther;

  useEffect(() => {
    if (room.phase === 'GET_READY' || room.phase === 'QUESTION') {
      if (!me?.hasAnsweredCurrent) {
        setLocalSelectedChoice(null);
        setLocalSelectedTf(null);
        setLocalLockedOther(false);
      }
    }
  }, [room.phase, room.currentRound, me?.hasAnsweredCurrent]);

  useEffect(() => {
    const key = `${room.currentRound}:${room.phase}`;
    if (lastSoundPhaseRef.current === key) return;
    lastSoundPhaseRef.current = key;

    if (room.phase === 'QUESTION') {
      soundEngine.playQuestionStart();
    } else if (room.phase === 'REVEAL' && me) {
      if (me.lastAnswerCorrect) {
        soundEngine.playCorrect(me.streak);
        onCelebrationBurst();
      } else if (me.lastPointsEarned > 0) {
        soundEngine.playLockIn();
      } else {
        soundEngine.playWrong();
      }
    }
  }, [room.currentRound, room.phase, me, onCelebrationBurst]);

  useEffect(() => {
    if (!room.phaseEndsAt) return;
    const totalMs = Math.max(100, room.phaseEndsAt - room.phaseStartedAt);
    lastBeepSecRef.current = -1;

    let rafId = 0;
    const update = () => {
      const approxServerNow = Date.now() + serverOffsetMs;
      const remainingMs = Math.max(0, (room.phaseEndsAt ?? approxServerNow) - approxServerNow);
      const ratio = Math.max(0, Math.min(1, remainingMs / totalMs));

      if (timerBarRef.current) {
        timerBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      const secInt = Math.ceil(remainingMs / 1000);
      setSecondsLeft((prev) => (prev !== secInt ? secInt : prev));

      if (room.phase === 'QUESTION' && room.jigsawRevealOrder) {
        const elapsedMs = Math.max(0, totalMs - remainingMs);
        const opened = getJigsawOpenedTileCount(elapsedMs, totalMs);
        setJigsawOpenedCount((prev) => (prev !== opened ? opened : prev));
      } else {
        setJigsawOpenedCount((prev) => (prev !== 9 ? 9 : prev));
      }

      if (
        room.phase === 'QUESTION' &&
        secInt > 0 &&
        secInt <= 5 &&
        secInt !== lastBeepSecRef.current &&
        !hasLockedAnswer
      ) {
        lastBeepSecRef.current = secInt;
        soundEngine.playCountdownTick(secInt <= 3);
      }

      if (remainingMs > 0) {
        rafId = requestAnimationFrame(update);
      }
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [
    room.phase,
    room.phaseStartedAt,
    room.phaseEndsAt,
    room.jigsawRevealOrder,
    serverOffsetMs,
    hasLockedAnswer,
  ]);

  // Keyboard shortcuts during QUESTION phase
  useEffect(() => {
    if (room.phase !== 'QUESTION' || hasLockedAnswer) return;
    const qFormat = room.question?.format;
    const eliminated = new Set(room.myLifelineState?.eliminatedChoices ?? []);

    if (qFormat === 'choice' || qFormat === 'image' || qFormat === 'emoji' || qFormat === 'odd_one') {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const map: Record<string, 0 | 1 | 2 | 3> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
          A: 0,
          B: 1,
          C: 2,
          D: 3,
        };
        const idx = map[e.key];
        if (idx !== undefined && !eliminated.has(idx)) {
          e.preventDefault();
          setLocalSelectedChoice(idx);
          soundEngine.playLockIn();
          onSubmitAnswer({ format: qFormat, choiceIndex: idx });
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }

    if (qFormat === 'true_false') {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.repeat) return;
        if (e.key === '1' || e.key === 't' || e.key === 'T') {
          e.preventDefault();
          setLocalSelectedTf(true);
          soundEngine.playLockIn();
          onSubmitAnswer({ format: 'true_false', value: true });
        } else if (e.key === '2' || e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          setLocalSelectedTf(false);
          soundEngine.playLockIn();
          onSubmitAnswer({ format: 'true_false', value: false });
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [
    room.phase,
    room.question?.format,
    room.myLifelineState?.eliminatedChoices,
    hasLockedAnswer,
    onSubmitAnswer,
  ]);

  const handleChoose = (idx: 0 | 1 | 2 | 3) => {
    const qFormat = room.question?.format;
    if (room.phase !== 'QUESTION' || hasLockedAnswer || eliminatedChoiceSet.has(idx)) return;
    if (qFormat !== 'choice' && qFormat !== 'image' && qFormat !== 'emoji' && qFormat !== 'odd_one') {
      return;
    }
    setLocalSelectedChoice(idx);
    soundEngine.playLockIn();
    onSubmitAnswer({ format: qFormat, choiceIndex: idx });
  };

  const handleSelectTrueFalse = (value: boolean) => {
    if (room.phase !== 'QUESTION' || hasLockedAnswer) return;
    setLocalSelectedTf(value);
    onSubmitAnswer({ format: 'true_false', value });
  };

  const handleSubmitOrder = (orderedIds: string[]) => {
    if (room.phase !== 'QUESTION' || hasLockedAnswer) return;
    setLocalLockedOther(true);
    onSubmitAnswer({ format: 'order', orderedIds });
  };

  const handleSubmitPin = (lat: number, lng: number) => {
    if (room.phase !== 'QUESTION' || hasLockedAnswer) return;
    setLocalLockedOther(true);
    onSubmitAnswer({ format: 'map', lat, lng });
  };

  const handleSubmitEstimate = (value: number) => {
    if (room.phase !== 'QUESTION' || hasLockedAnswer) return;
    setLocalLockedOther(true);
    onSubmitAnswer({ format: 'estimate', value });
  };

  const matchedCategory = CATEGORIES.find(
    (c) => c.id === (room.question?.category ?? room.settings.category)
  );
  const categoryLabel = matchedCategory?.label ?? 'ความรู้รอบตัว';
  const categoryShortLabel = matchedCategory?.shortLabel ?? 'ความรู้รอบตัว';
  const currentFormat = room.question?.format ?? room.nextQuestionFormat ?? 'choice';
  const currentDifficulty = room.question?.difficulty ?? room.nextQuestionDifficulty ?? 'medium';
  const diffMeta = DIFFICULTY_LABELS[currentDifficulty];

  const showStyleMeta =
    SHOW_STYLES.find((s) => s.id === room.settings.showStyle) ?? SHOW_STYLES[0];
  const activePlayers = room.players.filter(
    (p) => (p.connected || p.isBot) && !(room.settings.showStyle === 'survivor' && p.isEliminated)
  );
  const answeredCount = activePlayers.filter((p) => p.hasAnsweredCurrent).length;

  const choiceReveal =
    room.reveal &&
    (room.reveal.format === 'choice' ||
      room.reveal.format === 'image' ||
      room.reveal.format === 'emoji' ||
      room.reveal.format === 'odd_one')
      ? room.reveal
      : null;
  const tfReveal = room.reveal && room.reveal.format === 'true_false' ? room.reveal : null;
  const orderReveal = room.reveal && room.reveal.format === 'order' ? room.reveal : null;
  const mapReveal = room.reveal && room.reveal.format === 'map' ? room.reveal : null;
  const estReveal = room.reveal && room.reveal.format === 'estimate' ? room.reveal : null;

  const totalChoiceVotes = choiceReveal
    ? choiceReveal.choiceCounts.reduce((acc, n) => acc + n, 0)
    : 0;

  const isFourChoiceQuestion =
    room.question?.format === 'choice' ||
    room.question?.format === 'image' ||
    room.question?.format === 'emoji' ||
    room.question?.format === 'odd_one';

  const fourChoiceOptions: [string, string, string, string] | null =
    room.question?.format === 'choice' ||
    room.question?.format === 'image' ||
    room.question?.format === 'emoji'
      ? room.question.choices
      : room.question?.format === 'odd_one'
        ? room.question.items
        : null;

  const renderRevealHeadline = () => {
    if (!room.reveal || !me) return null;

    const showStyle = room.settings.showStyle;

    if (showStyle === 'survivor' && me.isEliminated && me.lastAnswerCorrect === null) {
      return (
        <>
          <X className="h-4 w-4 text-[#9C998F] stroke-[2.5]" />
          <span>คุณกำลังรับชมการแข่งขันแบบผู้ชม</span>
        </>
      );
    }

    if (showStyle === 'millionaire') {
      if (me.lastAnswerCorrect) {
        return (
          <>
            <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />
            <span>ถูกต้อง! คว้าเงินสะสม ฿{me.score.toLocaleString()}</span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>
            ตอบพลาด! ร่วงกลับจุดพักปลอดภัย ฿{me.safePrize.toLocaleString()}
          </span>
        </>
      );
    }

    if (showStyle === 'wager') {
      const delta = me.lastWagerDelta ?? me.lastPointsEarned;
      if (delta > 0) {
        return (
          <>
            <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />
            <span>
              เดิมพันเข้าเป้า! +{delta.toLocaleString()} เหรียญ (รวม {me.score.toLocaleString()})
            </span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>
            เสียเดิมพัน {delta.toLocaleString()} เหรียญ (เหลือ {me.score.toLocaleString()})
          </span>
        </>
      );
    }

    if (showStyle === 'survivor' && !me.lastAnswerCorrect && me.lastPointsEarned === 0) {
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>
            {me.isEliminated
              ? 'หัวใจหมดแล้ว! คุณตกรอบในข้อนี้'
              : `เสีย 1 หัวใจ! เหลือรอด ${me.lives} หัวใจ`}
          </span>
        </>
      );
    }

    if (room.reveal.format === 'order') {
      const matched = me.lastOrderMatched ?? 0;
      if (me.lastAnswerCorrect) {
        return (
          <>
            <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />
            <span>เรียงเป๊ะครบ 4 ตำแหน่ง! +{me.lastPointsEarned.toLocaleString()} คะแนน</span>
          </>
        );
      }
      if (me.lastPointsEarned > 0) {
        return (
          <>
            <Check className="h-4 w-4 text-[#D9B668] stroke-[2.5]" />
            <span>
              ตรง {matched}/4 ตำแหน่ง · ได้ +{me.lastPointsEarned.toLocaleString()} คะแนน
            </span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>{me.lastOrderedIds ? `ตรง ${matched}/4 ตำแหน่ง` : 'หมดเวลา!'}</span>
        </>
      );
    }

    if (room.reveal.format === 'map') {
      const dist = me.lastDistanceKm;
      if (dist !== null && me.lastAnswerCorrect) {
        return (
          <>
            <MapPin className="h-4 w-4 text-[#5CD19C]" />
            <span>
              แม่นยำ! ห่าง {dist.toLocaleString()} กม. · +{me.lastPointsEarned.toLocaleString()} คะแนน
            </span>
          </>
        );
      }
      if (dist !== null && me.lastPointsEarned > 0) {
        return (
          <>
            <MapPin className="h-4 w-4 text-[#D9B668]" />
            <span>
              ห่าง {dist.toLocaleString()} กม. · ได้ +{me.lastPointsEarned.toLocaleString()} คะแนน
            </span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>
            {dist !== null ? `ไกลเป้าหมาย (${dist.toLocaleString()} กม.)` : 'ไม่ได้ปักหมุดทันเวลา!'}
          </span>
        </>
      );
    }

    if (room.reveal.format === 'estimate') {
      const diff = me.lastEstimateDiff;
      if (diff !== null && me.lastAnswerCorrect) {
        return (
          <>
            <SlidersHorizontal className="h-4 w-4 text-[#5CD19C]" />
            <span>
              {diff === 0 ? 'ทายเป๊ะ 100%!' : `ใกล้เคียงมาก! คลาด ${diff.toLocaleString()}`} · +
              {me.lastPointsEarned.toLocaleString()} คะแนน
            </span>
          </>
        );
      }
      if (diff !== null && me.lastPointsEarned > 0) {
        return (
          <>
            <SlidersHorizontal className="h-4 w-4 text-[#D9B668]" />
            <span>
              คลาดไป {diff.toLocaleString()} · ได้ +{me.lastPointsEarned.toLocaleString()} คะแนน
            </span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>
            {diff !== null ? `ห่างจากคำตอบจริง (${diff.toLocaleString()})` : 'ไม่ได้ส่งตัวเลขทันเวลา!'}
          </span>
        </>
      );
    }

    if (room.reveal.format === 'true_false') {
      if (me.lastAnswerCorrect) {
        return (
          <>
            <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />
            <span>ตัดสินถูก! +{me.lastPointsEarned.toLocaleString()} คะแนน</span>
          </>
        );
      }
      return (
        <>
          <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
          <span>{me.lastTrueFalseValue === null ? 'หมดเวลา!' : 'โดนหลอกซะแล้ว!'}</span>
        </>
      );
    }

    if (me.lastAnswerCorrect) {
      const jigsawBonusTag =
        me.lastJigsawMultiplier && me.lastJigsawMultiplier > 1
          ? ` (จิ๊กซอว์ ×${me.lastJigsawMultiplier.toFixed(1)}!)`
          : '';
      return (
        <>
          <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />
          <span>
            ถูกต้อง!{jigsawBonusTag} +{me.lastPointsEarned.toLocaleString()} คะแนน
          </span>
        </>
      );
    }
    return (
      <>
        <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
        <span>{me.lastChoiceIndex === null ? 'หมดเวลา!' : 'ยังไม่ถูก!'}</span>
      </>
    );
  };

  return (
    <main className="studio-canvas relative min-h-dvh w-full flex flex-col overflow-x-hidden">
      {/* Floating Reactions */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-6 z-30 flex flex-col items-end gap-2"
      >
        {reactions.map((r) => (
          <div
            key={r.id}
            className="animate-reaction-rise minimal-panel flex items-center gap-2 px-3 py-1.5"
          >
            <span className="text-lg" aria-hidden="true">
              {r.emoji}
            </span>
            <span className="text-xs font-medium text-[#EAE7DF]">{r.playerName}</span>
          </div>
        ))}
      </div>

      {/* Quiet Minimal Perimeter HUD */}
      <header className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-4 pb-2">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Round, Format, Difficulty & Category */}
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm sm:text-base font-medium text-[#EAE7DF]">
              {room.settings.showStyle !== 'classic' && (
                <>
                  <span className="text-[#D9B668] whitespace-nowrap">{showStyleMeta.shortLabel}</span>
                  <span className="text-[#44443E]" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              <span className="tabular-nums whitespace-nowrap font-semibold">
                ข้อ {room.currentRound} / {room.totalRounds}
              </span>
              <span className="text-[#44443E]" aria-hidden="true">
                ·
              </span>
              <span className="truncate text-[#D9B668]">
                {FORMAT_LABELS[currentFormat]}
              </span>
              <span className="text-[#44443E]" aria-hidden="true">
                ·
              </span>
              <span className={`whitespace-nowrap text-xs sm:text-sm font-medium ${diffMeta.className}`}>
                {diffMeta.text}
              </span>
              <span className="hidden md:inline text-[#44443E]" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline truncate text-[#9C998F] text-sm">
                {categoryLabel}
              </span>
            </div>
            {room.isDoublePoints && (
              <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#D9B668]">
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>รอบสุดท้าย · คะแนนคูณสอง (x2)</span>
              </div>
            )}
          </div>

          {/* Right: Score, Streak & Utility Icons */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {me && (
              <div className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {me.streak >= 2 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#D9B668] tabular-nums">
                      <Flame className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>x{me.streak}</span>
                    </span>
                  )}
                  <span
                    data-testid="hud-player-score"
                    className="font-mono-nums text-lg sm:text-xl font-semibold text-[#EAE7DF]"
                  >
                    {formatShowScore(me.score, room.settings.showStyle)}
                  </span>
                </div>
                <div className="font-mono-nums text-[11px] text-[#9C998F]">
                  อันดับ #{me.rank} · ห้อง {room.code}
                </div>
              </div>
            )}

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="minimal-icon-btn inline-flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMenu();
              }}
              aria-label="เปิดเมนูห้อง"
              className="minimal-icon-btn inline-flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Minimal Thin Hairline Timer Bar */}
        {(room.phase === 'QUESTION' || room.phase === 'REVEAL' || room.phase === 'LEADERBOARD') && (
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#242421]">
              <div
                ref={timerBarRef}
                className={`h-full w-full origin-left rounded-full transition-colors duration-200 ${
                  room.phase === 'QUESTION' && secondsLeft <= 5
                    ? 'bg-[#E05236]'
                    : room.phase === 'REVEAL'
                      ? 'bg-[#34A876]'
                      : 'bg-[#D9B668]'
                }`}
              />
            </div>
            <span
              data-testid="hud-timer"
              className={`font-mono-nums text-sm sm:text-base font-semibold w-9 text-right ${
                room.phase === 'QUESTION' && secondsLeft <= 5
                  ? 'text-[#E05236]'
                  : room.phase === 'REVEAL'
                    ? 'text-[#5CD19C]'
                    : 'text-[#D9B668]'
              }`}
            >
              {secondsLeft}s
            </span>
          </div>
        )}
      </header>

      {/* Center Stage Content */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 py-3 flex-1 flex flex-col justify-center">
        {/* PHASE 1: GET_READY */}
        {room.phase === 'GET_READY' && (
          <div className="mx-auto max-w-xl text-center animate-pop-in py-10">
            <div className="mx-auto mb-4 h-px w-12 bg-[#D9B668]/60" aria-hidden="true" />
            <p className="font-mono-nums text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-[#D9B668]">
              {room.settings.showStyle !== 'classic' ? `${showStyleMeta.label} · ` : ''}
              {room.isDoublePoints
                ? `รอบชี้ชะตา (x2) · ${FORMAT_LABELS[currentFormat]}`
                : FORMAT_LABELS[currentFormat]}
            </p>
            <h2 className="mt-2 font-display text-5xl sm:text-6xl font-semibold text-[#EAE7DF] tabular-nums">
              ข้อที่ {room.currentRound}
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#9C998F]">
              หมวด {categoryShortLabel} · ระดับ{' '}
              <span className={diffMeta.className}>{diffMeta.text}</span>
            </p>
            <div className="mx-auto mt-5 h-px w-12 bg-[#3A3A34]" aria-hidden="true" />
          </div>
        )}

        {/* PHASE 2 & 3: QUESTION & REVEAL */}
        {(room.phase === 'QUESTION' || room.phase === 'REVEAL') && room.question && (
          <div className="flex flex-col gap-3.5 animate-pop-in pb-4">
            {/* Live Player Answer Status Strip */}
            <div className="flex items-center justify-between gap-3 px-0.5">
              <div className="flex items-center gap-2 overflow-x-auto py-0.5">
                {activePlayers.map((p) => (
                  <div
                    key={p.id}
                    title={`${p.name}${p.hasAnsweredCurrent ? ' (ตอบแล้ว)' : ''}`}
                    className={`relative rounded-lg transition-all duration-150 ${
                      p.hasAnsweredCurrent
                        ? 'ring-1 ring-[#D9B668] opacity-100'
                        : 'opacity-40'
                    }`}
                  >
                    <PlayerAvatar avatar={p.avatar} size={28} />
                  </div>
                ))}
              </div>
              <div className="font-mono-nums text-xs text-[#9C998F] whitespace-nowrap shrink-0">
                ตอบแล้ว {answeredCount} / {activePlayers.length} คน
              </div>
            </div>

            {/* Game-Show Specific Interactive HUD */}
            <ShowHudBar
              room={room}
              me={me}
              hasLockedAnswer={hasLockedAnswer}
              jigsawOpenedCount={jigsawOpenedCount}
              onUseLifeline={onUseLifeline}
              onSetWager={onSetWager}
            />

            {/* Calm Dark Minimal Question Card */}
            <section
              aria-label="คำถามประจำข้อ"
              className={`minimal-panel text-center ${
                room.question.format === 'choice' || room.question.format === 'odd_one'
                  ? 'px-6 py-6 sm:px-9 sm:py-8'
                  : 'px-5 py-4 sm:px-7 sm:py-5'
              }`}
            >
              {room.question.format === 'odd_one' && (
                <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#D9B668]">
                  <Search className="h-3.5 w-3.5" />
                  <span>ภารกิจจับผิด · หาข้อเดียวที่ไม่เข้าพวก</span>
                </div>
              )}
              <h2
                data-testid="question-prompt"
                className={`font-sans font-semibold text-[#EAE7DF] leading-relaxed text-balance ${
                  room.question.format === 'choice' || room.question.format === 'odd_one'
                    ? 'text-xl sm:text-2xl md:text-[26px]'
                    : 'text-lg sm:text-xl md:text-2xl'
                }`}
              >
                {room.question.prompt}
              </h2>

              {room.phase === 'QUESTION' && hasLockedAnswer && isFourChoiceQuestion && (
                <p className="mt-3 text-sm font-medium text-[#5CD19C]">
                  {isSurvivorSpectator
                    ? 'คุณตกรอบแล้ว · กำลังรับชมเพื่อนๆ แข่งขัน'
                    : 'ล็อกคำตอบของคุณเรียบร้อยแล้ว · รอเพื่อนๆ ส่งคำตอบให้ครบ'}
                </p>
              )}
            </section>

            {/* Calm Dark Reveal Outcome & Factoid Banner */}
            {room.phase === 'REVEAL' && room.reveal && (
              <section
                aria-live="polite"
                className={`rounded-[14px] border px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 animate-pop-in ${
                  me?.lastAnswerCorrect
                    ? 'bg-[#162B22] border-[#2B5C45] text-[#D7F5E6]'
                    : me && me.lastPointsEarned > 0
                      ? 'bg-[#24211A] border-[#52472F] text-[#EFE3C4]'
                      : 'bg-[#2B1918] border-[#6E3432] text-[#F5D2D0]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-sans text-sm sm:text-base font-semibold">
                    {renderRevealHeadline()}
                    {mapReveal?.closestPlayerName && mapReveal.closestDistanceKm !== null ? (
                      <span className="text-xs font-normal text-[#C8C4BA]">
                        · ใกล้สุด: {mapReveal.closestPlayerName} (
                        {mapReveal.closestDistanceKm.toLocaleString()} กม.)
                      </span>
                    ) : estReveal?.closestPlayerName && estReveal.closestDiff !== null ? (
                      <span className="text-xs font-normal text-[#C8C4BA]">
                        · แม่นสุด: {estReveal.closestPlayerName} (
                        {estReveal.closestDiff === 0
                          ? 'เป๊ะ 100%!'
                          : `คลาด ${estReveal.closestDiff.toLocaleString()}`}
                        )
                      </span>
                    ) : room.reveal.fastestPlayerName && room.reveal.fastestTimeMs !== null ? (
                      <span className="text-xs font-normal text-[#C8C4BA]">
                        · ตอบถูกเร็วสุด: {room.reveal.fastestPlayerName} (
                        {(room.reveal.fastestTimeMs / 1000).toFixed(1)} วิ)
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm text-[#D6D2C7] leading-relaxed">
                    เกร็ดความรู้: {room.reveal.explanation}
                  </p>
                </div>

                {isHost && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onAdvancePhase();
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#EAE7DF] hover:bg-white px-4 font-sans text-sm font-semibold text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {room.currentRound >= room.totalRounds ? 'ดูสรุปผลแชมป์' : 'ดูคะแนนรวม'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </section>
            )}

            {/* FORMAT-SPECIFIC INTERACTION BODY */}

            {/* 1. PICTURE VISUAL (Real Wikimedia Photos + Fan Pan Tae 3x3 Jigsaw Board) */}
            {room.question.format === 'image' && (
              <PictureVisual
                imageUrl={room.question.imageUrl}
                flagId={room.question.flagId}
                visualSpec={room.question.visualSpec}
                alt={room.question.imageAlt}
                jigsawRevealOrder={room.phase === 'QUESTION' ? room.jigsawRevealOrder : null}
                jigsawOpenedCount={room.phase === 'QUESTION' ? jigsawOpenedCount : 9}
                compact={
                  room.settings.showStyle === 'millionaire' &&
                  Boolean(
                    room.myLifelineState?.audiencePoll || room.myLifelineState?.guruTip
                  )
                }
              />
            )}

            {/* 2. EMOJI REBUS LIGHTBOX */}
            {room.question.format === 'emoji' && (
              <div
                data-testid="emoji-clue-frame"
                className="minimal-panel mx-auto w-full max-w-2xl px-6 py-6 text-center"
              >
                <div className="text-5xl sm:text-6xl tracking-[0.22em] select-none leading-tight">
                  {room.question.emojiClue}
                </div>
                <p className="mt-3.5 pt-3 border-t border-[#2C2C28] text-xs sm:text-sm text-[#9C998F]">
                  หมวดคำใบ้: <span className="font-medium text-[#EAE7DF]">{room.question.clueHint}</span>
                </p>
              </div>
            )}

            {/* 3. FOUR-OPTION MONOCHROME MINIMAL ANSWER BUTTONS */}
            {isFourChoiceQuestion && fourChoiceOptions && (
              <div
                data-testid="answer-choices-grid"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3"
              >
                {fourChoiceOptions.map((choiceText, idx) => {
                  const choiceIdx = idx as 0 | 1 | 2 | 3;
                  const keyLabel =
                    room.settings.showStyle === 'millionaire'
                      ? (['A', 'B', 'C', 'D'] as const)[choiceIdx]
                      : String(choiceIdx + 1);
                  const isSelected = effectiveSelected === choiceIdx;
                  const isEliminatedBy5050 =
                    room.phase === 'QUESTION' && eliminatedChoiceSet.has(choiceIdx);
                  const isReveal = room.phase === 'REVEAL' && choiceReveal !== null;
                  const isCorrectChoice = isReveal && choiceReveal?.correctIndex === choiceIdx;
                  const voteCount = isReveal ? choiceReveal?.choiceCounts[choiceIdx] ?? 0 : 0;
                  const votePercent =
                    totalChoiceVotes > 0 ? Math.round((voteCount / totalChoiceVotes) * 100) : 0;

                  let cardClass =
                    'bg-[#1C1C1A] border-[#2E2E2A] text-[#EAE7DF] hover:bg-[#242421] hover:border-[#4C4B44]';
                  let capClass =
                    'bg-[#141413] border-[#2F2F2A] text-[#D9B668]';

                  if (isReveal) {
                    if (isCorrectChoice) {
                      cardClass = 'bg-[#162E23] border-[#34A876] text-[#EAE7DF]';
                      capClass = 'bg-[#34A876] border-[#34A876] text-[#141413]';
                    } else if (isSelected) {
                      cardClass = 'bg-[#2B1918] border-[#A8403D] text-[#F5C6C5]';
                      capClass = 'bg-[#A8403D] border-[#A8403D] text-white';
                    } else {
                      cardClass = 'bg-[#181816] border-[#252522] text-[#7A776E] opacity-60';
                      capClass = 'bg-[#141413] border-[#252522] text-[#6E6C64]';
                    }
                  } else if (isEliminatedBy5050) {
                    cardClass =
                      'bg-[#161614] border-[#232320] text-[#5E5C55] opacity-40 line-through';
                    capClass = 'bg-[#141413] border-[#232320] text-[#5E5C55]';
                  } else if (isSelected) {
                    cardClass = 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413]';
                    capClass = 'bg-[#141413] border-[#141413] text-[#EAE7DF]';
                  } else if (hasLockedAnswer) {
                    cardClass = 'bg-[#1C1C1A] border-[#282824] text-[#9C998F] opacity-55';
                    capClass = 'bg-[#141413] border-[#282824] text-[#76736A]';
                  }

                  return (
                    <button
                      key={choiceIdx}
                      type="button"
                      data-eliminated={isEliminatedBy5050 ? 'true' : undefined}
                      disabled={room.phase !== 'QUESTION' || hasLockedAnswer || isEliminatedBy5050}
                      onClick={() => handleChoose(choiceIdx)}
                      aria-label={`ตัวเลือกที่ ${choiceIdx + 1}: ${choiceText}${isEliminatedBy5050 ? ' (ถูกตัดออกด้วย 50:50)' : ''}`}
                      className={`relative overflow-hidden min-h-[60px] sm:min-h-[68px] rounded-[14px] border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors duration-150 ${cardClass} ${
                        room.phase === 'QUESTION' && !hasLockedAnswer && !isEliminatedBy5050
                          ? 'cursor-pointer'
                          : 'cursor-default'
                      }`}
                    >
                      {isReveal && voteCount > 0 && (
                        <div
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 pointer-events-none ${
                            isCorrectChoice ? 'bg-[#34A876]/18' : 'bg-[#EAE7DF]/5'
                          }`}
                          style={{ width: `${votePercent}%` }}
                        />
                      )}

                      <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono-nums text-xs font-semibold ${capClass}`}
                        >
                          {keyLabel}
                        </span>
                        <span className="font-sans text-[15px] sm:text-base font-medium leading-snug">
                          {choiceText}
                        </span>
                      </div>

                      {isReveal && (
                        <div className="relative z-10 flex items-center gap-1.5 shrink-0 font-mono-nums text-xs sm:text-sm font-semibold">
                          <span>{voteCount} คน</span>
                          {isCorrectChoice && <Check className="h-4 w-4 text-[#5CD19C] stroke-[2.5]" />}
                          {!isCorrectChoice && isSelected && (
                            <X className="h-4 w-4 text-[#F08A88] stroke-[2.5]" />
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 4. TRUE / FALSE STAGE */}
            {room.question.format === 'true_false' && (
              <TrueFalseStage
                statement={room.question.statement}
                isReveal={room.phase === 'REVEAL'}
                hasLocked={hasLockedAnswer}
                selectedValue={effectiveSelectedTf}
                correctAnswer={tfReveal ? tfReveal.correctAnswer : null}
                trueCount={tfReveal?.trueCount ?? 0}
                falseCount={tfReveal?.falseCount ?? 0}
                onSelect={handleSelectTrueFalse}
              />
            )}

            {/* 5. ORDERING STAGE */}
            {room.question.format === 'order' && (
              <OrderStage
                questionId={room.question.id}
                orderLabelStart={room.question.orderLabelStart}
                orderLabelEnd={room.question.orderLabelEnd}
                shuffledItems={room.question.shuffledItems}
                isReveal={room.phase === 'REVEAL'}
                hasLocked={hasLockedAnswer}
                correctOrder={orderReveal?.correctOrder ?? null}
                playerSubmittedIds={me?.lastOrderedIds ?? null}
                onSubmitOrder={handleSubmitOrder}
              />
            )}

            {/* 6. WORLD MAP PIN DROP STAGE */}
            {room.question.format === 'map' && (
              <WorldMapStage
                questionId={room.question.id}
                playerId={playerId}
                isReveal={room.phase === 'REVEAL'}
                hasLocked={hasLockedAnswer}
                targetLat={mapReveal?.targetLat ?? null}
                targetLng={mapReveal?.targetLng ?? null}
                targetPlaceName={mapReveal?.targetPlaceName ?? null}
                targetCountry={mapReveal?.targetCountry ?? null}
                playerPins={mapReveal?.playerPins ?? []}
                onSubmitPin={handleSubmitPin}
              />
            )}

            {/* 7. NUMBER ESTIMATE SLIDER STAGE */}
            {room.question.format === 'estimate' && (
              <EstimateStage
                questionId={room.question.id}
                playerId={playerId}
                min={room.question.min}
                max={room.question.max}
                step={room.question.step}
                unit={room.question.unit}
                isReveal={room.phase === 'REVEAL'}
                hasLocked={hasLockedAnswer}
                correctValue={estReveal?.correctValue ?? null}
                tolerance={estReveal?.tolerance ?? null}
                playerGuesses={estReveal?.playerGuesses ?? []}
                onSubmitEstimate={handleSubmitEstimate}
              />
            )}
          </div>
        )}

        {/* PHASE 4: MINI LEADERBOARD */}
        {room.phase === 'LEADERBOARD' && (
          <section
            aria-label="ตารางคะแนนระหว่างแข่งขัน"
            className="minimal-panel mx-auto w-full max-w-2xl overflow-hidden animate-pop-in"
          >
            <div className="border-b border-[#2C2C28] bg-[#171715] px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#EAE7DF]">
                  ตารางคะแนนล่าสุด
                </h2>
                <p className="text-xs text-[#9C998F] mt-0.5 tabular-nums">
                  ผ่านไปแล้ว {room.currentRound} จาก {room.totalRounds} ข้อ
                </p>
              </div>
              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onAdvancePhase();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-4 font-sans text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>ข้อถัดไป</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="p-5">
              <ol className="divide-y divide-[#282824]">
                {room.players.slice(0, 8).map((p) => {
                  const isMe = p.id === playerId;
                  const climbed =
                    p.previousRank !== null && p.previousRank > p.rank
                      ? p.previousRank - p.rank
                      : 0;
                  return (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg ${
                        isMe ? 'bg-[#26231C]' : 'bg-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 text-center font-mono-nums text-sm font-semibold ${
                            p.rank === 1
                              ? 'text-[#D9B668]'
                              : p.rank === 2
                                ? 'text-[#EAE7DF]'
                                : p.rank === 3
                                  ? 'text-[#B89F6B]'
                                  : 'text-[#76736A]'
                          }`}
                        >
                          #{p.rank}
                        </span>
                        <PlayerAvatar avatar={p.avatar} size={36} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium text-base text-[#EAE7DF]">
                              {p.name}
                              {isMe ? ' (คุณ)' : ''}
                            </span>
                            {climbed > 0 && (
                              <span className="inline-flex items-center text-xs font-medium text-[#5CD19C]">
                                <ChevronUp className="h-3.5 w-3.5" />
                                {climbed}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#9C998F] tabular-nums flex flex-wrap items-center gap-1.5">
                            <span>ตอบถูก {p.correctCount} ข้อ</span>
                            {room.settings.showStyle === 'survivor' ? (
                              p.isEliminated ? (
                                <span className="text-[#F08A88] font-medium">· ตกรอบแล้ว</span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-[#E05236] font-medium">
                                  · <Heart className="h-3 w-3 fill-[#E05236] text-[#E05236]" />×
                                  {p.lives}
                                </span>
                              )
                            ) : room.settings.showStyle === 'fanpantae' ? (
                              <span className="text-[#D9B668]">
                                · {getFanPanTaeRank(p.streak).title}
                              </span>
                            ) : p.streak >= 2 ? (
                              <span className="text-[#EAE7DF]">
                                · คอมโบ x{p.streak}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono-nums text-base sm:text-lg font-semibold text-[#EAE7DF]">
                          {formatShowScore(p.score, room.settings.showStyle)}
                        </div>
                        {p.lastPointsEarned !== 0 && (
                          <div
                            className={`font-mono-nums text-xs font-medium ${
                              p.lastPointsEarned > 0 ? 'text-[#5CD19C]' : 'text-[#F08A88]'
                            }`}
                          >
                            {p.lastPointsEarned > 0 ? '+' : ''}
                            {room.settings.showStyle === 'millionaire'
                              ? `฿${p.lastPointsEarned.toLocaleString()}`
                              : p.lastPointsEarned.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Quick reactions between rounds */}
              <div className="mt-4 pt-3.5 border-t border-[#282824] flex items-center justify-center gap-2">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`ส่งอีโมจิ ${emoji}`}
                    onClick={() => {
                      soundEngine.playReaction();
                      onSendReaction(emoji);
                    }}
                    className="minimal-icon-btn inline-flex h-10 w-10 items-center justify-center rounded-xl text-lg cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
