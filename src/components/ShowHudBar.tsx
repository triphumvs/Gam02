import {
  Award,
  Coins,
  Heart,
  HelpCircle,
  PhoneCall,
  Puzzle,
  Scissors,
  ShieldCheck,
  Skull,
  Users,
} from 'lucide-react';
import type {
  LifelineType,
  PlayerPublic,
  RoomSnapshot,
  WagerPercent,
} from '../game/types';
import {
  SURVIVOR_STARTING_LIVES,
  computeWagerAmount,
  getFanPanTaeRank,
  getJigsawEarlyBuzzMultiplier,
  getMillionaireCheckpoints,
  getMillionaireLadder,
  isFourOptionFormat,
} from '../game/showRules';
import { soundEngine } from '../utils/sound';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ShowHudBarProps {
  room: RoomSnapshot;
  me: PlayerPublic | undefined;
  hasLockedAnswer: boolean;
  jigsawOpenedCount: number;
  onUseLifeline: (lifeline: LifelineType) => void;
  onSetWager: (wagerPct: WagerPercent) => void;
}

export function ShowHudBar({
  room,
  me,
  hasLockedAnswer,
  jigsawOpenedCount,
  onUseLifeline,
  onSetWager,
}: ShowHudBarProps) {
  const showStyle = room.settings.showStyle;
  if (!me || showStyle === 'classic') return null;

  // ==================== 1. MILLIONAIRE (เกมเศรษฐี) ====================
  if (showStyle === 'millionaire') {
    const ladder = getMillionaireLadder(room.totalRounds);
    const checkpoints = new Set(getMillionaireCheckpoints(room.totalRounds));
    const nextStepIndex = Math.min(ladder.length - 1, me.prizeStep);
    const nextTargetPrize = ladder[nextStepIndex] ?? 1_000_000;
    const canUseLifeline =
      room.phase === 'QUESTION' &&
      !hasLockedAnswer &&
      room.question !== null &&
      isFourOptionFormat(room.question.format);

    const lifelines: Array<{
      id: LifelineType;
      label: string;
      icon: typeof Scissors;
      available: boolean;
    }> = [
      { id: 'fiftyFifty', label: '50:50', icon: Scissors, available: me.lifelines.fiftyFifty },
      { id: 'audience', label: 'ถามห้องส่ง', icon: Users, available: me.lifelines.audience },
      { id: 'guru', label: 'คำใบ้กูรู', icon: PhoneCall, available: me.lifelines.guru },
    ];

    const poll = room.myLifelineState?.audiencePoll ?? null;
    const guruTip = room.myLifelineState?.guruTip ?? null;

    return (
      <section
        aria-label="แผงควบคุมเกมเศรษฐี"
        data-testid="millionaire-hud"
        className="minimal-panel px-4 py-3 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Prize status & checkpoints */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
            <span className="font-semibold text-[#D9B668] tabular-nums whitespace-nowrap">
              ข้อนี้ชิง ฿{nextTargetPrize.toLocaleString()}
            </span>
            <span className="text-[#3E3D37]" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#5CD19C] font-medium tabular-nums whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>จุดพัก ฿{me.safePrize.toLocaleString()}</span>
            </span>
            <span className="hidden sm:inline text-[#3E3D37]" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-[#9C998F] tabular-nums whitespace-nowrap">
              ขั้นที่ {me.prizeStep}/{ladder.length}
            </span>
          </div>

          {/* 3 Interactive Lifelines */}
          <div className="flex items-center gap-2">
            {lifelines.map((item) => {
              const Icon = item.icon;
              const disabled = !item.available || !canUseLifeline;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`lifeline-${item.id}`}
                  disabled={disabled}
                  onClick={() => {
                    soundEngine.playClick();
                    onUseLifeline(item.id);
                  }}
                  aria-label={`ใช้ตัวช่วย ${item.label}${item.available ? '' : ' (ใช้ไปแล้ว)'}`}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    !item.available
                      ? 'bg-[#141413] border-[#252521] text-[#615F58] line-through cursor-not-allowed'
                      : disabled
                        ? 'bg-[#161614] border-[#292925] text-[#7A7870] cursor-not-allowed'
                        : 'bg-[#232320] border-[#3E3D37] text-[#EAE7DF] hover:bg-[#EAE7DF] hover:text-[#141413] hover:border-[#EAE7DF] cursor-pointer'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Horizontal Prize Ladder */}
        <div
          aria-label="บันไดเงินรางวัลเกมเศรษฐี"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {ladder.map((amount, idx) => {
            const stepNum = idx + 1;
            const isReached = me.prizeStep >= stepNum;
            const isCurrentTarget = me.prizeStep + 1 === stepNum;
            const isCheckpoint = checkpoints.has(stepNum);
            const compactLabel =
              amount >= 1_000_000
                ? '1M'
                : amount >= 1_000
                  ? `${Math.round(amount / 1000)}K`
                  : `${amount}`;

            return (
              <div
                key={stepNum}
                title={`ขั้นที่ ${stepNum}: ฿${amount.toLocaleString()}${isCheckpoint ? ' (จุดพักเงินปลอดภัย)' : ''}`}
                className={`flex-1 min-w-[38px] rounded-md px-1.5 py-0.5 text-center font-mono-nums text-[11px] font-medium border transition-colors ${
                  isCurrentTarget
                    ? 'bg-[#EAE7DF] text-[#141413] border-[#EAE7DF] font-semibold'
                    : isReached
                      ? 'bg-[#162B22] text-[#5CD19C] border-[#2B5C45]'
                      : isCheckpoint
                        ? 'bg-[#24211A] text-[#D9B668] border-[#52472F]'
                        : 'bg-[#141413] text-[#76736A] border-[#242420]'
                }`}
              >
                {compactLabel}
              </div>
            );
          })}
        </div>

        {/* Side-by-side Audience Poll + Guru Tip when active */}
        {(poll || guruTip) && (
          <div
            className={`grid grid-cols-1 gap-2 ${
              poll && guruTip ? 'md:grid-cols-12' : ''
            }`}
          >
            {poll && (
              <div
                data-testid="audience-poll-result"
                className={`rounded-xl bg-[#141413] border border-[#2C2C28] px-3.5 py-2.5 animate-pop-in ${
                  guruTip ? 'md:col-span-7' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#B8B5AC] mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#D9B668]" aria-hidden="true" />
                    <span>ผลโหวตผู้ชมห้องส่ง</span>
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {poll.map((pct, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono-nums">
                        <span className="font-semibold text-[#EAE7DF]">{CHOICE_LETTERS[idx]}</span>
                        <span className="text-[#D9B668]">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#262622]">
                        <div
                          className="h-full rounded-full bg-[#D9B668] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {guruTip && (
              <div
                data-testid="guru-tip-result"
                className={`rounded-xl bg-[#221F18] border border-[#4D432D] px-3.5 py-2.5 text-xs sm:text-sm text-[#EAE7DF] flex items-center gap-2 animate-pop-in ${
                  poll ? 'md:col-span-5' : ''
                }`}
              >
                <HelpCircle className="h-4 w-4 text-[#D9B668] shrink-0" aria-hidden="true" />
                <span className="leading-snug">{guruTip.message}</span>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // ==================== 2. FAN PAN TAE (แฟนพันธุ์แท้) ====================
  if (showStyle === 'fanpantae') {
    const rankInfo = getFanPanTaeRank(me.streak);
    const isJigsawActive =
      room.phase === 'QUESTION' &&
      room.question?.format === 'image' &&
      room.jigsawRevealOrder !== null;
    const liveMultiplier = getJigsawEarlyBuzzMultiplier(jigsawOpenedCount);

    return (
      <section
        aria-label="สถานะแฟนพันธุ์แท้"
        data-testid="fanpantae-hud"
        className="minimal-panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#D9B668] whitespace-nowrap">
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ยศปัจจุบัน: {rankInfo.title}</span>
          </span>
          <span className="text-[#3E3D37]" aria-hidden="true">
            ·
          </span>
          <span className="text-[#B8B5AC] tabular-nums whitespace-nowrap">
            ตอบถูกติดกัน {me.streak} ข้อ
            {rankInfo.bonusPerCorrect > 0
              ? ` (โบนัสยศ +${rankInfo.bonusPerCorrect.toLocaleString()})`
              : ''}
          </span>
        </div>

        {isJigsawActive ? (
          <div
            data-testid="jigsaw-multiplier-indicator"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap"
          >
            <Puzzle className="h-4 w-4 text-[#D9B668] shrink-0" aria-hidden="true" />
            <span className="text-[#EAE7DF] tabular-nums">เปิดป้ายแล้ว {jigsawOpenedCount}/9</span>
            <span className="text-[#3E3D37]" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-mono-nums font-semibold ${
                liveMultiplier >= 2
                  ? 'text-[#5CD19C]'
                  : liveMultiplier >= 1.5
                    ? 'text-[#D9B668]'
                    : 'text-[#9C998F]'
              }`}
            >
              ตัวคูณตอบไว ×{liveMultiplier.toFixed(1)}
            </span>
          </div>
        ) : (
          <div className="text-xs text-[#9C998F] whitespace-nowrap">
            ตอบถูกต่อเนื่องเพื่อไต่ยศสู่ สุดยอดแฟนพันธุ์แท้
          </div>
        )}
      </section>
    );
  }

  // ==================== 3. SURVIVOR KNOCKOUT (แพ้คัดออก) ====================
  if (showStyle === 'survivor') {
    const survivorsCount = room.players.filter((p) => !p.isEliminated).length;

    return (
      <section
        aria-label="สถานะหัวใจโหมดแพ้คัดออก"
        data-testid="survivor-hud"
        className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
          me.isEliminated
            ? 'bg-[#2B1918] border-[#6E3432] text-[#F5C6C5]'
            : 'minimal-panel'
        }`}
      >
        <div className="flex items-center gap-3">
          {me.isEliminated ? (
            <div className="flex items-center gap-2 text-[#F5C6C5] text-xs sm:text-sm font-medium">
              <Skull className="h-4 w-4 text-[#E05236] shrink-0" aria-hidden="true" />
              <span>
                คุณตกรอบแล้ว (ข้อที่ {me.eliminatedRound ?? room.currentRound}) · กำลังรับชมแบบผู้ชม
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-medium text-[#B8B5AC] whitespace-nowrap">
                หัวใจคงเหลือ
              </span>
              <div
                className="flex items-center gap-1"
                aria-label={`เหลือ ${me.lives} จาก ${SURVIVOR_STARTING_LIVES} หัวใจ`}
              >
                {Array.from({ length: SURVIVOR_STARTING_LIVES }).map((_, idx) => {
                  const alive = idx < me.lives;
                  return (
                    <Heart
                      key={idx}
                      className={`h-4 w-4 transition-transform ${
                        alive
                          ? 'text-[#E05236] fill-[#E05236] scale-100'
                          : 'text-[#3A3A34] scale-90'
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
              <span className="font-mono-nums text-xs sm:text-sm font-semibold text-[#EAE7DF] whitespace-nowrap">
                {me.lives}/{SURVIVOR_STARTING_LIVES}
              </span>
            </div>
          )}
        </div>

        <div className="text-xs sm:text-sm text-[#B8B5AC] tabular-nums whitespace-nowrap">
          ผู้รอดชีวิต {survivorsCount} / {room.players.length} คน
        </div>
      </section>
    );
  }

  // ==================== 4. HIGH-STAKES WAGER (เดิมพันวัดใจ) ====================
  const wagerOptions: Array<{ pct: WagerPercent; label: string }> = [
    { pct: 20, label: 'ปลอดภัย 20%' },
    { pct: 50, label: 'วัดใจ 50%' },
    { pct: 100, label: 'ALL-IN 100%' },
  ];
  const currentStake = computeWagerAmount(me.score, me.currentWagerPct);
  const canAdjustWager = room.phase === 'QUESTION' && !hasLockedAnswer;

  return (
    <section
      aria-label="แผงเลือกเงินเดิมพัน"
      data-testid="wager-hud"
      className="minimal-panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#D9B668] whitespace-nowrap">
          <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>เดิมพันข้อนี้ ±{currentStake.toLocaleString()} เหรียญ</span>
        </span>
        <span className="text-[#3E3D37]" aria-hidden="true">
          ·
        </span>
        <span className="text-[#9C998F] tabular-nums whitespace-nowrap">
          ทุนทั้งหมด {me.score.toLocaleString()} เหรียญ
        </span>
      </div>

      <div className="flex items-center gap-2">
        {wagerOptions.map((opt) => {
          const active = me.currentWagerPct === opt.pct;
          return (
            <button
              key={opt.pct}
              type="button"
              data-testid={`wager-pct-${opt.pct}`}
              disabled={!canAdjustWager}
              onClick={() => {
                soundEngine.playClick();
                onSetWager(opt.pct);
              }}
              aria-pressed={active}
              className={`min-h-[32px] rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? opt.pct === 100
                    ? 'bg-[#E05236] border-[#E05236] text-white font-semibold'
                    : 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                  : 'bg-[#161614] border-[#2C2C28] text-[#B8B5AC] hover:border-[#46453E] hover:text-[#EAE7DF]'
              } ${canAdjustWager ? 'cursor-pointer' : 'cursor-default opacity-75'}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
