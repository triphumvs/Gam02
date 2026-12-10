import { useEffect, useState, type FormEvent } from 'react';
import { Dices, ArrowRight, Plus, Volume2, VolumeX, Bot, AlertCircle } from 'lucide-react';
import { AVATAR_IDS, SHOW_STYLES } from '../game/types';
import type { AvatarId } from '../game/types';
import {
  generateRandomThaiName,
  normalizeRoomCode,
  validatePlayerName,
  validateRoomCode,
} from '../game/rules';
import { TRIVIA_QUESTIONS } from '../game/questions';
import { AVATAR_LABELS, PlayerAvatar, TitleEmblem } from './Avatars';
import { soundEngine } from '../utils/sound';

interface TitleScreenProps {
  initialRoomCode?: string;
  initialName: string;
  initialAvatar: AvatarId;
  serverError: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onClearError: () => void;
  onCreateRoom: (name: string, avatar: AvatarId, quickSolo?: boolean) => void;
  onJoinRoom: (code: string, name: string, avatar: AvatarId) => void;
}

export function TitleScreen({
  initialRoomCode = '',
  initialName,
  initialAvatar,
  serverError,
  muted,
  onToggleMute,
  onClearError,
  onCreateRoom,
  onJoinRoom,
}: TitleScreenProps) {
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<AvatarId>(initialAvatar);
  const [roomCode, setRoomCode] = useState(normalizeRoomCode(initialRoomCode));
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError ?? serverError;

  const persistProfile = (nextName: string, nextAvatar: AvatarId) => {
    try {
      localStorage.setItem('pralong_panya_name', nextName);
      localStorage.setItem('pralong_panya_avatar', nextAvatar);
    } catch {
      // Ignore storage errors
    }
  };

  const handleCreate = (quickSolo = false) => {
    const check = validatePlayerName(name);
    if (!check.valid) {
      setLocalError(check.error ?? 'กรุณาตั้งชื่อเล่นก่อนเข้าเล่น');
      return;
    }
    setLocalError(null);
    onClearError();
    persistProfile(check.name, avatar);
    soundEngine.playLockIn();
    onCreateRoom(check.name, avatar, quickSolo);
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nameCheck = validatePlayerName(name);
    if (!nameCheck.valid) {
      setLocalError(nameCheck.error ?? 'กรุณาตั้งชื่อเล่นก่อนเข้าเล่น');
      return;
    }
    const codeCheck = validateRoomCode(roomCode);
    if (!codeCheck.valid) {
      setLocalError(codeCheck.error ?? 'กรุณาใส่รหัสห้อง 4 หลัก');
      return;
    }
    setLocalError(null);
    onClearError();
    persistProfile(nameCheck.name, avatar);
    soundEngine.playLockIn();
    onJoinRoom(codeCheck.code, nameCheck.name, avatar);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCreate(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleRollName = () => {
    const rolled = generateRandomThaiName();
    setName(rolled);
    setLocalError(null);
    soundEngine.playClick();
  };

  return (
    <main className="studio-canvas relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-between">
      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4 border-b border-[#262622]">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#9C998F]">
          <span className="text-[#EAE7DF] font-medium">เวทีตอบปัญหาสด</span>
          <span aria-hidden="true">·</span>
          <span>เล่นฟรี ไม่ต้องล็อกอิน</span>
        </div>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
          title={muted ? 'เปิดเสียง (M)' : 'ปิดเสียง (M)'}
          className="minimal-icon-btn inline-flex h-10 w-10 items-center justify-center rounded-lg cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Split Editorial Spread */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 py-6 lg:py-8 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Quiet Editorial Info */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <TitleEmblem />

            <p className="mt-5 max-w-lg text-sm sm:text-base text-[#A8A59B] leading-relaxed">
              ชวนเพื่อนเข้าห้องด้วยรหัส 4 หลัก แล้วดวลไหวพริบสดพร้อมกันผ่าน 5 กติการายการดัง
              ทายภาพจริง ปักหมุดแผนที่โลก เรียงลำดับ และวัดใจเดิมพัน
            </p>

            {/* Minimal Hairline Stat Row */}
            <dl className="mt-6 grid grid-cols-4 border-y border-[#262622] py-3.5">
              <div className="pr-2">
                <dt className="text-[11px] sm:text-xs text-[#9C998F] whitespace-nowrap">คลังคำถาม</dt>
                <dd className="mt-1 font-mono-nums text-base sm:text-xl font-semibold text-[#D9B668] whitespace-nowrap">
                  {TRIVIA_QUESTIONS.length.toLocaleString()}
                </dd>
              </div>
              <div className="border-l border-[#262622] px-2.5 sm:px-3.5">
                <dt className="text-[11px] sm:text-xs text-[#9C998F] whitespace-nowrap">รายการดัง</dt>
                <dd className="mt-1 font-mono-nums text-base sm:text-xl font-semibold text-[#EAE7DF] whitespace-nowrap">
                  5 โหมด
                </dd>
              </div>
              <div className="border-l border-[#262622] px-2.5 sm:px-3.5">
                <dt className="text-[11px] sm:text-xs text-[#9C998F] whitespace-nowrap">รูปแบบทาย</dt>
                <dd className="mt-1 font-mono-nums text-base sm:text-xl font-semibold text-[#EAE7DF] whitespace-nowrap">
                  8 แนว
                </dd>
              </div>
              <div className="border-l border-[#262622] pl-2.5 sm:pl-3.5">
                <dt className="text-[11px] sm:text-xs text-[#9C998F] whitespace-nowrap">หมวดความรู้</dt>
                <dd className="mt-1 font-mono-nums text-base sm:text-xl font-semibold text-[#EAE7DF] whitespace-nowrap">
                  19 หมวด
                </dd>
              </div>
            </dl>

            {/* Clean Show Format Index (Desktop) */}
            <div className="mt-6 hidden lg:block">
              <div className="font-mono-nums text-[11px] uppercase tracking-[0.16em] text-[#8A877E] mb-2">
                ผังรายการแข่งขัน · 5 FORMATS
              </div>
              <ol className="divide-y divide-[#232320] border-t border-b border-[#232320]">
                {SHOW_STYLES.map((show, idx) => (
                  <li
                    key={show.id}
                    className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono-nums text-xs text-[#8A877E] shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-[#EAE7DF] whitespace-nowrap">
                        {show.label}
                      </span>
                    </div>
                    <span className="text-xs text-[#9C998F] truncate text-right">
                      {show.tagline}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right Column: Quiet Matte Entry Panel */}
          <div className="lg:col-span-6 w-full max-w-[490px] lg:ml-auto">
            <section
              aria-label="ตั้งค่าโปรไฟล์และเข้าห้องแข่งขัน"
              className="minimal-panel p-6 sm:p-7"
            >
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[#2A2A26]">
                <h2 className="text-base sm:text-lg font-semibold text-[#EAE7DF]">
                  เข้าห้องแข่งขัน
                </h2>
                <span className="font-mono-nums text-[11px] tracking-[0.12em] text-[#9C998F]">
                  ไม่ต้องสมัครสมาชิก
                </span>
              </div>

              {/* Nickname Field */}
              <div className="mt-5">
                <label
                  htmlFor="player-nickname"
                  className="block text-xs sm:text-sm font-medium text-[#B8B5AC] mb-2"
                >
                  ชื่อเล่นของคุณ
                </label>
                <div className="flex gap-2">
                  <input
                    id="player-nickname"
                    type="text"
                    maxLength={18}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (localError) setLocalError(null);
                      if (serverError) onClearError();
                    }}
                    placeholder="พิมพ์ชื่อเล่น เช่น ต้นไม้"
                    className="flex-1 min-h-[46px] rounded-xl bg-[#141413] border border-[#2F2F2A] px-3.5 text-base font-medium text-[#EAE7DF] placeholder:text-[#6B6961] focus:border-[#D9B668] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleRollName}
                    aria-label="สุ่มชื่อเล่นสนุกๆ"
                    title="สุ่มชื่อเล่น"
                    className="minimal-icon-btn inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-4 w-4" />
                    <span className="hidden sm:inline">สุ่มชื่อ</span>
                  </button>
                </div>
              </div>

              {/* Avatar Selector */}
              <div className="mt-5">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xs sm:text-sm font-medium text-[#B8B5AC]">เลือกตัวละคร</span>
                  <span className="text-xs text-[#9C998F]">{AVATAR_LABELS[avatar]}</span>
                </div>
                <div
                  className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-1.5"
                  role="radiogroup"
                  aria-label="เลือกตัวละคร"
                >
                  {AVATAR_IDS.map((id) => {
                    const selected = avatar === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`เลือกตัวละคร ${AVATAR_LABELS[id]}`}
                        onClick={() => {
                          setAvatar(id);
                          soundEngine.playClick();
                        }}
                        className={`flex items-center justify-center rounded-xl p-1 min-h-[46px] border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#2A2A26] border-[#EAE7DF]'
                            : 'bg-[#141413] border-[#262622] opacity-70 hover:opacity-100 hover:border-[#3E3D37]'
                        }`}
                      >
                        <PlayerAvatar avatar={id} size={34} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Error Alert */}
              {displayedError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#2B1918] border border-[#6E3432] px-3.5 py-2.5 text-sm font-medium text-[#F5C6C5] animate-shake-light"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#E05236]" />
                  <span>{displayedError}</span>
                </div>
              )}

              {/* Join Room by 4-char Code */}
              <form onSubmit={handleJoinSubmit} className="mt-5 pt-5 border-t border-[#262622]">
                <label
                  htmlFor="room-code-input"
                  className="block text-xs sm:text-sm font-medium text-[#B8B5AC] mb-2"
                >
                  มีรหัสห้องจากเพื่อนแล้ว?
                </label>
                <div className="flex gap-2.5">
                  <input
                    id="room-code-input"
                    type="text"
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={4}
                    value={roomCode}
                    onChange={(e) => {
                      setRoomCode(normalizeRoomCode(e.target.value));
                      if (localError) setLocalError(null);
                      if (serverError) onClearError();
                    }}
                    placeholder="รหัส 4 หลัก"
                    className="w-36 sm:w-40 min-h-[48px] rounded-xl bg-[#141413] border border-[#2F2F2A] px-3 text-center font-mono-nums text-lg font-semibold tracking-[0.24em] uppercase text-[#D9B668] placeholder:text-[#6B6961] placeholder:tracking-normal placeholder:font-sans placeholder:text-sm focus:border-[#D9B668] focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#EAE7DF] hover:bg-[#F5F3EC] px-5 text-sm sm:text-base font-semibold text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>เข้าห้อง</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {/* Hairline Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#2A2A26]" />
                <span className="text-xs text-[#8A877E]">หรือสร้างห้องใหม่</span>
                <div className="h-px flex-1 bg-[#2A2A26]" />
              </div>

              {/* Primary CTA: Create Room (Single Signature Accent) */}
              <button
                type="button"
                data-start="true"
                onClick={() => handleCreate(false)}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-6 text-base font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-5 w-5 stroke-[2.2]" />
                <span>สร้างห้องเล่นกับเพื่อน</span>
              </button>

              {/* Quick Solo vs Bots secondary button */}
              <button
                type="button"
                onClick={() => handleCreate(true)}
                className="mt-2.5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#141413] border border-[#2C2C28] hover:border-[#46453E] hover:text-[#EAE7DF] px-4 text-sm font-medium text-[#B8B5AC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bot className="h-4 w-4 text-[#D9B668]" />
                <span>ซ้อมมือด่วนกับบอท 3 ตัว</span>
              </button>
            </section>
          </div>
        </div>
      </div>

      {/* Quiet Bottom Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pb-5 pt-3 border-t border-[#232320] flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A877E]">
        <p className="font-mono-nums">
          Enter สร้างห้อง · 1–4 ตอบไว · M เสียง · Esc เมนู
        </p>
        <p className="hidden sm:block">ภาพถ่ายจริงจากคลังภาพสาธารณะ · แข่งขันเรียลไทม์</p>
      </footer>
    </main>
  );
}
