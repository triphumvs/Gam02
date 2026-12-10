import { useEffect } from 'react';
import { RotateCcw, Home, Trophy, Volume2, VolumeX } from 'lucide-react';
import { SHOW_STYLES } from '../game/types';
import type { RoomSnapshot } from '../game/types';
import { computeAccuracyPercent, computeAverageTimeSec } from '../game/rules';
import { formatShowScore } from '../game/showRules';
import { PlayerAvatar } from './Avatars';
import { soundEngine } from '../utils/sound';

interface PodiumViewProps {
  room: RoomSnapshot;
  playerId: string;
  muted: boolean;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onLeave: () => void;
  onCelebrationBurst: () => void;
}

export function PodiumView({
  room,
  playerId,
  muted,
  onToggleMute,
  onPlayAgain,
  onLeave,
  onCelebrationBurst,
}: PodiumViewProps) {
  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);
  const showStyle = room.settings.showStyle;
  const showStyleMeta = SHOW_STYLES.find((s) => s.id === showStyle) ?? SHOW_STYLES[0];
  const championPrefix =
    showStyle === 'millionaire'
      ? 'มหาเศรษฐีประจำห้อง'
      : showStyle === 'fanpantae'
        ? 'สุดยอดแฟนพันธุ์แท้'
        : showStyle === 'survivor'
          ? 'ผู้รอดชีวิตคนสุดท้าย'
          : showStyle === 'wager'
            ? 'เจ้าพ่อเดิมพัน'
            : 'แชมป์ประจำห้อง';

  const topThree = room.players.slice(0, 3);
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  useEffect(() => {
    soundEngine.playVictory();
    onCelebrationBurst();
  }, [onCelebrationBurst]);

  return (
    <main className="studio-canvas relative min-h-dvh w-full flex flex-col overflow-x-hidden">
      {/* Top Strip */}
      <header className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8 pt-5 pb-3 flex items-center justify-between border-b border-[#262622]">
        <div className="flex items-center gap-2.5 text-sm text-[#9C998F]">
          <Trophy className="h-4 w-4 text-[#D9B668]" aria-hidden="true" />
          <span className="font-semibold text-[#EAE7DF]">
            สรุปผลรายการ {showStyleMeta.label}
          </span>
          <span className="text-[#46453E]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-nums">ห้อง {room.code}</span>
        </div>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
          className="minimal-icon-btn inline-flex h-10 w-10 items-center justify-center rounded-lg cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </header>

      {/* Podium & Standings */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8 py-6 flex-1 flex flex-col items-center justify-center gap-7">
        <div className="text-center animate-pop-in">
          <p className="font-mono-nums text-xs uppercase tracking-[0.14em] text-[#D9B668]">
            {showStyleMeta.label} · แข่งขันครบ {room.currentRound} ข้อ
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-5xl font-semibold text-[#EAE7DF]">
            {first ? `${championPrefix}: ${first.name}` : 'จบการแข่งขัน'}
          </h1>
        </div>

        {/* Minimal Architectural 3-Step Podium */}
        <section
          aria-label="แท่นรับรางวัล 3 อันดับแรก"
          className="w-full max-w-2xl flex items-end justify-center gap-3 sm:gap-5 pt-4"
        >
          {/* 2nd Place */}
          {second && (
            <div className="flex-1 max-w-[190px] flex flex-col items-center animate-pop-in">
              <PlayerAvatar avatar={second.avatar} size={52} />
              <div className="mt-2 text-sm sm:text-base font-semibold text-[#EAE7DF] truncate max-w-full">
                {second.name}
              </div>
              <div className="font-mono-nums text-xs sm:text-sm text-[#9C998F]">
                {formatShowScore(second.score, showStyle)}
                {showStyle === 'classic' || showStyle === 'fanpantae' || showStyle === 'survivor'
                  ? ' คะแนน'
                  : ''}
              </div>
              <div className="mt-2.5 w-full h-24 rounded-t-xl bg-[#1F1F1D] border border-b-0 border-[#383833] flex items-center justify-center">
                <span className="font-display text-3xl font-semibold text-[#9C998F]">2</span>
              </div>
            </div>
          )}

          {/* 1st Place */}
          {first && (
            <div className="flex-1 max-w-[210px] flex flex-col items-center animate-pop-in">
              <div className="relative flex flex-col items-center">
                <svg
                  width="28"
                  height="20"
                  viewBox="0 0 32 24"
                  fill="none"
                  aria-hidden="true"
                  className="-mb-1 z-10"
                >
                  <path
                    d="M3 19L6 6L12.5 12L16 3L19.5 12L26 6L29 19H3Z"
                    fill="#D9B668"
                  />
                </svg>
                <PlayerAvatar avatar={first.avatar} size={64} />
              </div>
              <div className="mt-2 text-base sm:text-lg font-semibold text-[#D9B668] truncate max-w-full">
                {first.name}
              </div>
              <div className="font-mono-nums text-sm sm:text-base font-semibold text-[#EAE7DF]">
                {formatShowScore(first.score, showStyle)}
                {showStyle === 'classic' || showStyle === 'fanpantae' || showStyle === 'survivor'
                  ? ' คะแนน'
                  : ''}
              </div>
              <div className="mt-2.5 w-full h-32 rounded-t-xl bg-[#26231C] border border-b-0 border-[#D9B668]/50 flex items-center justify-center">
                <span className="font-display text-4xl font-semibold text-[#D9B668]">1</span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {third && (
            <div className="flex-1 max-w-[190px] flex flex-col items-center animate-pop-in">
              <PlayerAvatar avatar={third.avatar} size={48} />
              <div className="mt-2 text-sm sm:text-base font-semibold text-[#EAE7DF] truncate max-w-full">
                {third.name}
              </div>
              <div className="font-mono-nums text-xs sm:text-sm text-[#9C998F]">
                {formatShowScore(third.score, showStyle)}
                {showStyle === 'classic' || showStyle === 'fanpantae' || showStyle === 'survivor'
                  ? ' คะแนน'
                  : ''}
              </div>
              <div className="mt-2.5 w-full h-18 rounded-t-xl bg-[#1A1A18] border border-b-0 border-[#2F2F2A] flex items-center justify-center">
                <span className="font-display text-2xl font-semibold text-[#8A877E]">3</span>
              </div>
            </div>
          )}
        </section>

        {/* Personal Mastery Metrics + Full Standings */}
        <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-5">
          {me && (
            <section
              aria-label="สถิติส่วนตัวของคุณ"
              className="md:col-span-5 minimal-panel p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-[#EAE7DF] pb-3 border-b border-[#282824] truncate">
                  สถิติของคุณ ({me.name})
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs text-[#9C998F]">
                      {showStyle === 'millionaire'
                        ? 'เงินรางวัลสุทธิ'
                        : showStyle === 'wager'
                          ? 'เหรียญคงเหลือ'
                          : 'คะแนนรวม'}
                    </dt>
                    <dd className="mt-0.5 font-mono-nums text-2xl font-semibold text-[#D9B668]">
                      {formatShowScore(me.score, showStyle)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#9C998F]">ความแม่นยำ</dt>
                    <dd className="mt-0.5 font-mono-nums text-2xl font-semibold text-[#5CD19C]">
                      {computeAccuracyPercent(me)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#9C998F]">ตอบถูก</dt>
                    <dd className="mt-0.5 font-mono-nums text-lg font-semibold text-[#EAE7DF]">
                      {me.correctCount} / {room.currentRound} ข้อ
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#9C998F]">คอมโบสูงสุด</dt>
                    <dd className="mt-0.5 font-mono-nums text-lg font-semibold text-[#EAE7DF]">
                      x{me.maxStreak}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 pt-3 border-t border-[#262622] text-xs text-[#9C998F] tabular-nums">
                  เวลาตอบเฉลี่ย {computeAverageTimeSec(me)} วินาทีต่อข้อ
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                {isHost ? (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => {
                      soundEngine.playLockIn();
                      onPlayAgain();
                    }}
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-5 text-sm sm:text-base font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>เล่นอีกครั้ง (ห้องเดิม)</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#161614] border border-[#292925] px-3 py-2.5 text-center text-xs text-[#9C998F]">
                    รอหัวหน้าห้องกดเริ่มรอบใหม่...
                  </div>
                )}
                <button
                  type="button"
                  onClick={onLeave}
                  className="minimal-icon-btn w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <Home className="h-4 w-4" />
                  <span>กลับหน้าหลัก</span>
                </button>
              </div>
            </section>
          )}

          {/* Full Standings Table */}
          <section
            aria-label="อันดับผู้เล่นทั้งหมด"
            className="md:col-span-7 minimal-panel p-5"
          >
            <h2 className="text-base font-semibold text-[#EAE7DF] pb-3 border-b border-[#282824]">
              อันดับทั้งหมด ({room.players.length} คน)
            </h2>
            <ol className="mt-2 divide-y divide-[#252521] max-h-[300px] overflow-y-auto">
              {room.players.map((p) => (
                <li
                  key={p.id}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg ${
                    p.id === playerId ? 'bg-[#232320]' : 'bg-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 text-center font-mono-nums text-sm font-semibold ${
                        p.rank === 1 ? 'text-[#D9B668]' : 'text-[#9C998F]'
                      }`}
                    >
                      #{p.rank}
                    </span>
                    <PlayerAvatar avatar={p.avatar} size={34} />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#EAE7DF]">
                        {p.name}
                        {p.id === playerId ? ' (คุณ)' : ''}
                      </div>
                      <div className="text-xs text-[#9C998F] tabular-nums">
                        ถูก {p.correctCount}/{room.currentRound} · แม่นยำ{' '}
                        {computeAccuracyPercent(p)}%
                        {showStyle === 'survivor' &&
                          (p.isEliminated
                            ? ` · ตกรอบข้อ ${p.eliminatedRound ?? '-'}`
                            : ` · เหลือ ${p.lives} หัวใจ`)}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-nums text-base font-semibold text-[#EAE7DF] shrink-0">
                    {formatShowScore(p.score, showStyle)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
