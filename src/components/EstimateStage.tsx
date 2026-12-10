import { useEffect, useState } from 'react';
import { Check, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import type { EstimatePlayerGuess } from '../game/types';
import { soundEngine } from '../utils/sound';

interface EstimateStageProps {
  questionId: string;
  playerId: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  isReveal: boolean;
  hasLocked: boolean;
  correctValue: number | null;
  tolerance: number | null;
  playerGuesses: EstimatePlayerGuess[];
  onSubmitEstimate: (value: number) => void;
}

export function EstimateStage({
  questionId,
  playerId,
  min,
  max,
  step,
  unit,
  isReveal,
  hasLocked,
  correctValue,
  tolerance,
  playerGuesses,
  onSubmitEstimate,
}: EstimateStageProps) {
  const midpoint = min + Math.round(((max - min) / 2) / step) * step;
  const [value, setValue] = useState<number>(midpoint);

  useEffect(() => {
    setValue(min + Math.round(((max - min) / 2) / step) * step);
  }, [questionId, min, max, step]);

  const span = Math.max(1, max - min);
  const toPct = (v: number) => Math.max(0, Math.min(100, ((v - min) / span) * 100));

  const handleStep = (delta: number) => {
    if (isReveal || hasLocked) return;
    soundEngine.playClick();
    setValue((prev) => Math.max(min, Math.min(max, prev + delta * step)));
  };

  const handleConfirm = () => {
    if (isReveal || hasLocked) return;
    soundEngine.playLockIn();
    onSubmitEstimate(value);
  };

  const formatNumber = (v: number) => {
    if (unit === 'ค.ศ.' || unit === 'พ.ศ.') {
      return `${unit} ${v}`;
    }
    return `${v.toLocaleString()} ${unit}`;
  };

  const formatCompact = (v: number) =>
    unit === 'ค.ศ.' || unit === 'พ.ศ.' ? String(v) : v.toLocaleString();

  const correctPct = correctValue !== null ? toPct(correctValue) : 50;
  const tolStartPct =
    correctValue !== null && tolerance !== null ? toPct(correctValue - tolerance) : 0;
  const tolEndPct =
    correctValue !== null && tolerance !== null ? toPct(correctValue + tolerance) : 0;

  return (
    <div data-testid="estimate-stage" className="mx-auto w-full max-w-3xl flex flex-col gap-3.5">
      <div className="minimal-panel px-6 py-6 sm:px-8 sm:py-7">
        {/* Precision Readout */}
        <div className="text-center">
          <div className="text-xs font-medium tracking-wider uppercase text-[#9C998F]">
            {isReveal ? 'คำตอบที่ถูกต้อง' : 'ตัวเลขที่คุณกำลังทาย'}
          </div>
          <div
            data-testid="estimate-readout"
            className={`mt-1.5 font-mono-nums text-4xl sm:text-5xl font-semibold tracking-tight ${
              isReveal ? 'text-[#5CD19C]' : 'text-[#EAE7DF]'
            }`}
          >
            {isReveal && correctValue !== null ? formatNumber(correctValue) : formatNumber(value)}
          </div>
          {isReveal && tolerance !== null && (
            <div className="mt-2 text-xs font-medium text-[#5CD19C] tabular-nums">
              ระยะเป๊ะรับคะแนนเต็ม: ±{formatCompact(tolerance)}{' '}
              {unit === 'ค.ศ.' || unit === 'พ.ศ.' ? 'ปี' : unit}
            </div>
          )}
        </div>

        {/* Interactive Slider (Question Phase) OR Visual Number Line (Reveal Phase) */}
        {!isReveal ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="ลดตัวเลข"
                disabled={hasLocked || value <= min}
                onClick={() => handleStep(-1)}
                className="minimal-icon-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>

              <div className="flex-1">
                <input
                  type="range"
                  aria-label="เลื่อนสเกลทายตัวเลข"
                  data-testid="estimate-slider"
                  min={min}
                  max={max}
                  step={step}
                  disabled={hasLocked}
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  className="studio-range w-full cursor-pointer disabled:opacity-50"
                />
                <div className="mt-2.5 flex items-center justify-between font-mono-nums text-xs text-[#9C998F]">
                  <span>{formatCompact(min)}</span>
                  <span>{formatCompact(midpoint)}</span>
                  <span>{formatCompact(max)}</span>
                </div>
              </div>

              <button
                type="button"
                aria-label="เพิ่มตัวเลข"
                disabled={hasLocked || value >= max}
                onClick={() => handleStep(1)}
                className="minimal-icon-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Reveal Dark Minimal Number Line */
          <div data-testid="estimate-reveal-line" className="mt-8 pt-6 pb-2">
            <div className="relative h-2.5 rounded-full bg-[#272723] border border-[#3A3A34]">
              {/* Bullseye Tolerance Band */}
              {correctValue !== null && tolerance !== null && (
                <div
                  className="absolute inset-y-0 rounded-full bg-[#34A876]/40"
                  style={{
                    left: `${tolStartPct}%`,
                    width: `${Math.max(2, tolEndPct - tolStartPct)}%`,
                  }}
                />
              )}

              {/* Player Guess Pins */}
              {playerGuesses.map((g, idx) => {
                const pct = toPct(g.value);
                const isMe = g.playerId === playerId;
                const staggerTop = idx % 2 === 0;
                return (
                  <div
                    key={g.playerId}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${pct}%` }}
                  >
                    <div
                      className={`h-3.5 w-3.5 rounded-full border-2 border-[#141413] ${
                        isMe ? 'bg-[#E05236] scale-125 z-20 relative' : 'bg-[#D9B668] z-10 relative'
                      }`}
                    />
                    <div
                      className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        isMe
                          ? 'bg-[#26231C] border-[#D9B668]/50 text-[#EAE7DF]'
                          : 'bg-[#171715] border-[#2E2E2A] text-[#C8C4BA]'
                      } ${staggerTop ? '-top-8' : 'top-5'}`}
                    >
                      {g.playerName}: {formatCompact(g.value)}
                    </div>
                  </div>
                );
              })}

              {/* True Answer Sage Diamond Marker */}
              {correctValue !== null && (
                <div
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
                  style={{ left: `${correctPct}%` }}
                >
                  <div className="h-4 w-4 rotate-45 rounded-[2px] bg-[#34A876] border-2 border-[#141413]" />
                </div>
              )}
            </div>

            <div className="mt-9 flex items-center justify-between font-mono-nums text-xs text-[#9C998F]">
              <span>{formatCompact(min)}</span>
              <span>{formatCompact(midpoint)}</span>
              <span>{formatCompact(max)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Submit CTA or Reveal Closest Strip */}
      {!isReveal ? (
        hasLocked ? (
          <div className="rounded-xl bg-[#162B22] border border-[#2B5C45] px-4 py-3 text-center text-sm font-medium text-[#8CE0B8]">
            ส่งคำตอบ ({formatNumber(value)}) เรียบร้อยแล้ว · รอเพื่อนๆ ส่งครบ
          </div>
        ) : (
          <button
            type="button"
            data-testid="submit-estimate-btn"
            onClick={handleConfirm}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-6 font-sans text-sm sm:text-base font-semibold text-white transition-colors cursor-pointer"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>ยืนยันคำตอบ {formatNumber(value)}</span>
          </button>
        )
      ) : (
        playerGuesses.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {playerGuesses.slice(0, 3).map((g, idx) => (
              <div
                key={g.playerId}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between text-xs sm:text-sm ${
                  g.playerId === playerId
                    ? 'bg-[#26231C] border-[#D9B668]/40 text-[#EAE7DF]'
                    : 'bg-[#1C1C1A] border-[#2C2C28] text-[#C8C4BA]'
                }`}
              >
                <span className="truncate font-medium">
                  #{idx + 1} {g.playerName}
                </span>
                <span className="font-mono-nums text-[#5CD19C] font-semibold shrink-0 ml-2">
                  {g.diff === 0 ? 'เป๊ะ 100%!' : `คลาด ${formatCompact(g.diff)}`}
                </span>
              </div>
            ))}
          </div>
        )
      )}

      {!isReveal && !hasLocked && (
        <p className="text-center text-xs text-[#9C998F] flex items-center justify-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#D9B668]" />
          <span>ยิ่งใกล้คำตอบจริงยิ่งได้คะแนนสูง · อยู่ในช่วงเป๊ะรับคะแนนเต็ม</span>
        </p>
      )}
    </div>
  );
}
