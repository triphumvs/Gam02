import { Volume2, VolumeX, LogOut, Play, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface PauseModalProps {
  open: boolean;
  roomCode: string;
  muted: boolean;
  onToggleMute: () => void;
  onResume: () => void;
  onLeave: () => void;
}

export function PauseModal({
  open,
  roomCode,
  muted,
  onToggleMute,
  onResume,
  onLeave,
}: PauseModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0C0B]/80 p-4"
    >
      <div className="minimal-panel w-full max-w-md p-6 animate-pop-in">
        <h2
          id="pause-modal-title"
          className="text-xl font-semibold text-[#EAE7DF]"
        >
          เมนูห้องแข่งขัน
        </h2>
        <p className="mt-1 text-sm text-[#9C998F]">
          เกมยังดำเนินต่อแบบเรียลไทม์สำหรับผู้เล่นคนอื่นในห้อง
        </p>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-[#141413] border border-[#2C2C28] px-4 py-3">
          <div>
            <div className="text-xs text-[#9C998F]">รหัสห้องปัจจุบัน</div>
            <div className="font-mono-nums text-2xl font-semibold tracking-[0.22em] text-[#D9B668]">
              {roomCode}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#F5F3EC] px-3.5 py-2 text-sm font-semibold text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-4 w-4 text-[#227A54]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกรหัส'}</span>
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            className="minimal-icon-btn flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#8A877E]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#D9B668]" />
              )}
              <span>เสียงเอฟเฟกต์ในเกม</span>
            </span>
            <span className="text-xs text-[#9C998F]">
              {muted ? 'ปิดเสียงอยู่' : 'เปิดเสียง'}
            </span>
          </button>

          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-5 py-3 text-sm sm:text-base font-semibold text-white transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>กลับเข้าสู่เกม</span>
          </button>

          <button
            type="button"
            onClick={onLeave}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B1918] border border-[#5B2B29] hover:border-[#8C3B38] px-5 py-3 text-sm font-medium text-[#F5C6C5] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>ออกจากห้องกลับหน้าหลัก</span>
          </button>
        </div>
      </div>
    </div>
  );
}
