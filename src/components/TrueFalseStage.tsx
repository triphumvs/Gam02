import { Check, X } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface TrueFalseStageProps {
  statement: string;
  isReveal: boolean;
  hasLocked: boolean;
  selectedValue: boolean | null;
  correctAnswer: boolean | null;
  trueCount: number;
  falseCount: number;
  onSelect: (value: boolean) => void;
}

export function TrueFalseStage({
  statement,
  isReveal,
  hasLocked,
  selectedValue,
  correctAnswer,
  trueCount,
  falseCount,
  onSelect,
}: TrueFalseStageProps) {
  const totalVotes = trueCount + falseCount;

  const options: Array<{
    value: boolean;
    title: string;
    subtitle: string;
    keyLabel: string;
    votes: number;
    accentIcon: string;
  }> = [
    {
      value: true,
      title: 'จริง',
      subtitle: 'TRUE',
      keyLabel: '1 / T',
      votes: trueCount,
      accentIcon: 'bg-[#162B22] border-[#2B5C45] text-[#5CD19C]',
    },
    {
      value: false,
      title: 'หลอก',
      subtitle: 'FALSE',
      keyLabel: '2 / F',
      votes: falseCount,
      accentIcon: 'bg-[#2B1918] border-[#5B2B29] text-[#EA7768]',
    },
  ];

  return (
    <div data-testid="true-false-stage" className="mx-auto w-full max-w-4xl flex flex-col gap-4">
      {/* Quiet Statement Plaque */}
      <div className="minimal-panel px-6 py-7 sm:px-10 sm:py-9 text-center">
        <p className="text-xl sm:text-2xl font-semibold text-[#EAE7DF] leading-relaxed text-balance">
          &ldquo;{statement}&rdquo;
        </p>
        {!isReveal && hasLocked && (
          <p className="mt-3 text-sm font-medium text-[#5CD19C]">
            ล็อกคำตอบของคุณแล้ว ({selectedValue ? 'จริง' : 'หลอก'}) · รอเพื่อนๆ ตัดสินใจ
          </p>
        )}
      </div>

      {/* Twin Minimal Decision Keys */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {options.map((opt) => {
          const isSelected = selectedValue === opt.value;
          const isCorrect = isReveal && correctAnswer === opt.value;
          const votePct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;

          let cardClass =
            'bg-[#1C1C1A] border-[#2E2E2A] text-[#EAE7DF] hover:bg-[#232320] hover:border-[#4A4942]';
          let iconClass = opt.accentIcon;

          if (isReveal) {
            if (isCorrect) {
              cardClass = 'bg-[#162E23] border-[#34A876] text-[#EAE7DF]';
              iconClass = 'bg-[#34A876] border-[#34A876] text-[#141413]';
            } else if (isSelected) {
              cardClass = 'bg-[#2B1918] border-[#A8403D] text-[#F5C6C5]';
              iconClass = 'bg-[#D9534F] border-[#D9534F] text-white';
            } else {
              cardClass = 'bg-[#171715] border-[#242420] text-[#76736A] opacity-55';
              iconClass = 'bg-[#20201D] border-[#2C2C28] text-[#76736A]';
            }
          } else if (isSelected) {
            cardClass = 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413]';
            iconClass = 'bg-[#141413] border-[#141413] text-[#EAE7DF]';
          } else if (hasLocked) {
            cardClass = 'bg-[#1C1C1A] border-[#282824] text-[#9C998F] opacity-55';
          }

          return (
            <button
              key={String(opt.value)}
              type="button"
              disabled={isReveal || hasLocked}
              data-testid={`tf-btn-${opt.value ? 'true' : 'false'}`}
              onClick={() => {
                soundEngine.playLockIn();
                onSelect(opt.value);
              }}
              className={`relative overflow-hidden min-h-[96px] sm:min-h-[112px] rounded-xl border px-6 py-5 transition-colors flex items-center justify-between gap-4 ${cardClass} ${
                !isReveal && !hasLocked ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {isReveal && opt.votes > 0 && (
                <div
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 pointer-events-none ${
                    isCorrect ? 'bg-[#34A876]/18' : 'bg-white/5'
                  }`}
                  style={{ width: `${votePct}%` }}
                />
              )}

              <div className="relative z-10 flex items-center gap-4">
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${iconClass}`}
                >
                  {opt.value ? (
                    <Check className="h-6 w-6 stroke-[2.6]" />
                  ) : (
                    <X className="h-6 w-6 stroke-[2.6]" />
                  )}
                </span>
                <div className="text-left">
                  <div className="text-2xl sm:text-3xl font-semibold leading-none">
                    {opt.title}
                  </div>
                  <div className="mt-1 font-mono-nums text-xs tracking-widest opacity-65">
                    {opt.subtitle}
                  </div>
                </div>
              </div>

              <div className="relative z-10 shrink-0">
                {isReveal ? (
                  <span className="inline-flex items-center gap-1.5 font-mono-nums text-sm sm:text-base font-semibold">
                    <span>{opt.votes} คน</span>
                    {isCorrect && <Check className="h-5 w-5 text-[#5CD19C] stroke-[2.6]" />}
                    {!isCorrect && isSelected && <X className="h-5 w-5 text-[#EA7768] stroke-[2.6]" />}
                  </span>
                ) : (
                  <span
                    className={`hidden sm:inline-flex rounded-md border px-2 py-0.5 font-mono-nums text-xs ${
                      isSelected
                        ? 'bg-[#141413]/10 border-[#141413]/25 text-[#141413]'
                        : 'bg-[#141413] border-[#2C2C28] text-[#9C998F]'
                    }`}
                  >
                    {opt.keyLabel}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
