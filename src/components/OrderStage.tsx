import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Check, X, ArrowLeftRight } from 'lucide-react';
import type { OrderItem } from '../game/types';
import { soundEngine } from '../utils/sound';

interface OrderStageProps {
  questionId: string;
  orderLabelStart: string;
  orderLabelEnd: string;
  shuffledItems: OrderItem[];
  isReveal: boolean;
  hasLocked: boolean;
  correctOrder: OrderItem[] | null;
  playerSubmittedIds: string[] | null;
  onSubmitOrder: (orderedIds: string[]) => void;
}

export function OrderStage({
  questionId,
  orderLabelStart,
  orderLabelEnd,
  shuffledItems,
  isReveal,
  hasLocked,
  correctOrder,
  playerSubmittedIds,
  onSubmitOrder,
}: OrderStageProps) {
  const [items, setItems] = useState<OrderItem[]>(shuffledItems);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setItems(shuffledItems);
    setSelectedIndex(null);
  }, [questionId, shuffledItems]);

  const swapIndices = (a: number, b: number) => {
    if (isReveal || hasLocked) return;
    if (a < 0 || b < 0 || a >= items.length || b >= items.length || a === b) return;
    setItems((prev) => {
      const next = [...prev];
      const tmp = next[a];
      next[a] = next[b];
      next[b] = tmp;
      return next;
    });
    soundEngine.playClick();
  };

  const handleCardTap = (idx: number) => {
    if (isReveal || hasLocked) return;
    if (selectedIndex === null) {
      setSelectedIndex(idx);
      soundEngine.playClick();
    } else if (selectedIndex === idx) {
      setSelectedIndex(null);
    } else {
      swapIndices(selectedIndex, idx);
      setSelectedIndex(null);
    }
  };

  const handleConfirm = () => {
    if (isReveal || hasLocked) return;
    soundEngine.playLockIn();
    onSubmitOrder(items.map((item) => item.id));
  };

  const displayList = isReveal && correctOrder ? correctOrder : items;

  return (
    <div data-testid="order-stage" className="mx-auto w-full max-w-2xl flex flex-col gap-3">
      {/* Direction Guide */}
      <div className="flex items-center justify-between px-1 text-xs sm:text-sm font-medium text-[#D9B668]">
        <span>1 · {orderLabelStart}</span>
        <span className="text-[#9C998F] font-normal hidden sm:inline">
          {isReveal ? 'เฉลยลำดับที่ถูกต้อง' : 'แตะ 2 รายการเพื่อสลับ หรือกดปุ่มขึ้น/ลง'}
        </span>
        <span>4 · {orderLabelEnd}</span>
      </div>

      {/* Orderable 1..4 List */}
      <ol className="space-y-2">
        {displayList.map((item, idx) => {
          const isPickedForSwap = !isReveal && selectedIndex === idx;
          const submittedIdAtSlot = playerSubmittedIds?.[idx] ?? null;
          const slotMatched = isReveal && submittedIdAtSlot === item.id;

          let rowStyle = 'bg-[#1C1C1A] border-[#2C2C28] text-[#EAE7DF]';
          if (isReveal) {
            rowStyle = slotMatched
              ? 'bg-[#162B22] border-[#2E6B4F] text-[#EAE7DF]'
              : 'bg-[#1C1C1A] border-[#2C2C28] text-[#B8B5AC]';
          } else if (isPickedForSwap) {
            rowStyle = 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413]';
          } else if (hasLocked) {
            rowStyle = 'bg-[#181816] border-[#282824] text-[#9C998F] opacity-80';
          }

          return (
            <li
              key={item.id}
              className={`rounded-xl border px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${rowStyle}`}
            >
              <button
                type="button"
                disabled={isReveal || hasLocked}
                onClick={() => handleCardTap(idx)}
                className={`flex flex-1 items-center gap-3.5 text-left min-w-0 min-h-[44px] ${
                  !isReveal && !hasLocked ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono-nums text-sm font-semibold ${
                    isReveal
                      ? slotMatched
                        ? 'bg-[#34A876] border-[#34A876] text-[#141413]'
                        : 'bg-[#252522] border-[#3A3A34] text-[#D9B668]'
                      : isPickedForSwap
                        ? 'bg-[#141413] border-[#141413] text-[#EAE7DF]'
                        : 'bg-[#141413] border-[#2E2E2A] text-[#D9B668]'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-base font-medium leading-snug">
                    {item.label}
                  </div>
                  {isReveal && item.detail && (
                    <div
                      className={`text-xs mt-0.5 ${
                        slotMatched ? 'text-[#5CD19C]' : 'text-[#9C998F]'
                      }`}
                    >
                      {item.detail}
                    </div>
                  )}
                </div>
              </button>

              {isReveal ? (
                <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium">
                  {slotMatched ? (
                    <span className="inline-flex items-center gap-1 text-[#5CD19C]">
                      <Check className="h-4 w-4 stroke-[2.6]" />
                      <span>ตรงตำแหน่ง</span>
                    </span>
                  ) : playerSubmittedIds ? (
                    <span className="inline-flex items-center gap-1 text-[#EA7768]">
                      <X className="h-4 w-4 stroke-[2.6]" />
                      <span>สลับที่</span>
                    </span>
                  ) : null}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  {isPickedForSwap && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#141413]/75 mr-1">
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      เลือกอีกอัน
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={hasLocked || idx === 0}
                    onClick={() => {
                      setSelectedIndex(null);
                      swapIndices(idx, idx - 1);
                    }}
                    aria-label={`เลื่อน ${item.label} ขึ้น`}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                      isPickedForSwap
                        ? 'bg-[#141413]/10 border-[#141413]/25 text-[#141413] hover:bg-[#141413] hover:text-[#EAE7DF]'
                        : 'bg-[#141413] border-[#2C2C28] text-[#B8B5AC] hover:border-[#4A4942] hover:text-[#EAE7DF]'
                    }`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={hasLocked || idx === items.length - 1}
                    onClick={() => {
                      setSelectedIndex(null);
                      swapIndices(idx, idx + 1);
                    }}
                    aria-label={`เลื่อน ${item.label} ลง`}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                      isPickedForSwap
                        ? 'bg-[#141413]/10 border-[#141413]/25 text-[#141413] hover:bg-[#141413] hover:text-[#EAE7DF]'
                        : 'bg-[#141413] border-[#2C2C28] text-[#B8B5AC] hover:border-[#4A4942] hover:text-[#EAE7DF]'
                    }`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Submit Order CTA */}
      {!isReveal && (
        <div className="pt-1">
          {hasLocked ? (
            <div className="rounded-xl bg-[#162B22] border border-[#2B5C45] px-4 py-3 text-center text-sm font-medium text-[#5CD19C]">
              ส่งลำดับของคุณเรียบร้อยแล้ว · รอเพื่อนๆ ส่งคำตอบให้ครบ
            </div>
          ) : (
            <button
              type="button"
              data-testid="submit-order-btn"
              onClick={handleConfirm}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-6 text-base font-semibold text-white transition-colors cursor-pointer"
            >
              <Check className="h-5 w-5 stroke-[2.2]" />
              <span>ยืนยันลำดับ 1–4</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
