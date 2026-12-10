import { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Link2,
  Play,
  LogOut,
  Volume2,
  VolumeX,
  Bot,
  X,
  Crown,
  Users,
  Layers,
  LayoutGrid,
  Image as ImageIcon,
  ListOrdered,
  MapPin,
  Scale,
  Smile,
  SlidersHorizontal,
  Search,
  Trophy,
  Award,
  Heart,
  Coins,
  Zap,
} from 'lucide-react';
import { CATEGORIES, DIFFICULTIES, QUIZ_MODES, SHOW_STYLES } from '../game/types';
import type {
  CategoryId,
  DifficultySetting,
  QuizMode,
  ReactionEvent,
  RoomSettings,
  RoomSnapshot,
  ShowStyle,
} from '../game/types';
import { MAX_PLAYERS_PER_ROOM, QUICK_REACTIONS, countMatchingQuestions } from '../game/rules';
import { TRIVIA_QUESTIONS } from '../game/questions';
import { PlayerAvatar, StudioCrest } from './Avatars';
import { soundEngine } from '../utils/sound';

interface LobbyViewProps {
  room: RoomSnapshot;
  playerId: string;
  reactions: ReactionEvent[];
  muted: boolean;
  onToggleMute: () => void;
  onLeave: () => void;
  onUpdateSettings: (settings: Partial<RoomSettings>) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onSendReaction: (emoji: string) => void;
  onStartGame: () => void;
}

export function LobbyView({
  room,
  playerId,
  reactions,
  muted,
  onToggleMute,
  onLeave,
  onUpdateSettings,
  onAddBot,
  onRemoveBot,
  onSendReaction,
  onStartGame,
}: LobbyViewProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);

  const matchingPoolCount = useMemo(
    () =>
      countMatchingQuestions(
        room.settings.category,
        room.settings.mode,
        room.settings.difficulty,
        TRIVIA_QUESTIONS,
        room.settings.showStyle
      ),
    [
      room.settings.category,
      room.settings.mode,
      room.settings.difficulty,
      room.settings.showStyle,
    ]
  );

  const selectedShowMeta =
    SHOW_STYLES.find((s) => s.id === room.settings.showStyle) ?? SHOW_STYLES[0];

  const allowedFormatSet = useMemo(
    () => new Set(selectedShowMeta.allowedFormats),
    [selectedShowMeta]
  );

  const visibleModes = useMemo(() => {
    if (selectedShowMeta.allowedFormats.length === 1) {
      return QUIZ_MODES.filter((m) => m.id === selectedShowMeta.allowedFormats[0]);
    }
    return QUIZ_MODES.filter((m) => m.id === 'mix' || allowedFormatSet.has(m.id));
  }, [selectedShowMeta, allowedFormatSet]);

  const isSingleLockedFormat = selectedShowMeta.allowedFormats.length === 1;
  const isClassicAllFormats = room.settings.showStyle === 'classic';

  const getShowIcon = (styleId: ShowStyle) => {
    switch (styleId) {
      case 'classic':
        return Zap;
      case 'millionaire':
        return Trophy;
      case 'fanpantae':
        return Award;
      case 'survivor':
        return Heart;
      case 'wager':
        return Coins;
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedCode(true);
      soundEngine.playClick();
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isPrivateDevPreview =
    typeof window !== 'undefined' && window.location.hostname.startsWith('ais-dev-');

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/?room=${room.code}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      soundEngine.playClick();
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const getModeIcon = (modeId: QuizMode) => {
    switch (modeId) {
      case 'mix':
        return Layers;
      case 'choice':
        return LayoutGrid;
      case 'true_false':
        return Scale;
      case 'image':
        return ImageIcon;
      case 'emoji':
        return Smile;
      case 'order':
        return ListOrdered;
      case 'map':
        return MapPin;
      case 'estimate':
        return SlidersHorizontal;
      case 'odd_one':
        return Search;
    }
  };

  return (
    <main className="studio-canvas relative min-h-dvh w-full flex flex-col overflow-x-hidden">
      {/* Floating Live Reactions */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-24 right-6 z-30 flex flex-col items-end gap-2"
      >
        {reactions.map((r) => (
          <div
            key={r.id}
            className="animate-reaction-rise minimal-panel flex items-center gap-2 px-3.5 py-2"
          >
            <span className="text-lg" aria-hidden="true">
              {r.emoji}
            </span>
            <span className="text-xs font-medium text-[#EAE7DF]">{r.playerName}</span>
          </div>
        ))}
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-3.5 pb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <StudioCrest size={28} />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-semibold text-[#EAE7DF] whitespace-nowrap">
              ประลองปัญญา
            </span>
            <span className="text-[#46453E]" aria-hidden="true">
              /
            </span>
            <span className="text-xs sm:text-sm text-[#9C998F] whitespace-nowrap">
              ห้องรอแข่งขัน
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            className="minimal-icon-btn inline-flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="minimal-icon-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span>ออกจากห้อง</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 py-1.5 flex-1 flex flex-col gap-3 pb-5">
        {/* Minimal Room Code Strip */}
        <section
          aria-label="รหัสห้องสำหรับชวนเพื่อน"
          className="minimal-panel px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span
              data-testid="room-code-display"
              className="font-mono-nums text-2xl sm:text-3xl font-semibold tracking-[0.24em] text-[#D9B668]"
            >
              {room.code}
            </span>
            <span className="text-xs sm:text-sm text-[#9C998F]">
              ส่งรหัสนี้ให้เพื่อนเข้าห้องทันที ·{' '}
              <span className="text-[#EAE7DF] tabular-nums">
                {room.players.length}/{MAX_PLAYERS_PER_ROOM} คน
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#F5F3EC] px-3 text-xs sm:text-sm font-semibold text-[#141413] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedCode ? (
                <Check className="h-3.5 w-3.5 text-[#227A54]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedCode ? 'คัดลอกรหัสแล้ว' : 'คัดลอกรหัส'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="minimal-icon-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-[#5CD19C]" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{copiedLink ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์เชิญ'}</span>
            </button>
          </div>
        </section>

        {isPrivateDevPreview && (
          <p className="px-1 text-xs text-[#9C998F]">
            หมายเหตุ: ตอนนี้กำลังเปิดผ่านลิงก์พรีวิวส่วนตัว หากต้องการส่งลิงก์ให้เพื่อนเข้าเล่นโดยไม่ขึ้น 404 กรุณากด <span className="text-[#EAE7DF] font-medium">Publish</span> แอปก่อนแล้วส่งลิงก์จากเว็บที่เผยแพร่จริง
          </p>
        )}

        {/* Two-Column Minimal Grid: Roster (5) + Settings (7) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch flex-1">
          {/* Left: Player Roster */}
          <section
            aria-label="รายชื่อผู้เล่นในห้อง"
            className="lg:col-span-5 minimal-panel p-4 sm:p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#282824]">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#9C998F]" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-[#EAE7DF]">
                    ผู้เข้าแข่งขันในห้อง
                  </h2>
                </div>
                {isHost && room.players.length < MAX_PLAYERS_PER_ROOM && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onAddBot();
                    }}
                    className="minimal-icon-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Bot className="h-3.5 w-3.5 text-[#D9B668]" />
                    <span>เพิ่มบอท</span>
                  </button>
                )}
              </div>

              <ul
                data-testid="lobby-player-list"
                className="mt-2 divide-y divide-[#252521] max-h-[360px] overflow-y-auto"
              >
                {room.players.map((p, idx) => {
                  const isMe = p.id === playerId;
                  return (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-lg transition-colors ${
                        isMe ? 'bg-[#232320]' : 'bg-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-nums text-xs text-[#76736A] w-5">
                          0{idx + 1}
                        </span>
                        <PlayerAvatar avatar={p.avatar} size={36} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-medium text-sm sm:text-base text-[#EAE7DF]">
                              {p.name}
                            </span>
                            {p.isHost && (
                              <Crown
                                className="h-3.5 w-3.5 shrink-0 text-[#D9B668]"
                                aria-label="หัวหน้าห้อง"
                              />
                            )}
                          </div>
                          <div className="text-xs text-[#9C998F]">
                            {p.isHost
                              ? 'หัวหน้าห้อง'
                              : p.isBot
                                ? 'บอทคู่แข่ง'
                                : 'ผู้เข้าแข่งขัน'}
                            {isMe ? ' · คุณ' : ''}
                            {!p.connected && !p.isBot ? ' · กำลังเชื่อมต่อใหม่' : ''}
                          </div>
                        </div>
                      </div>

                      {isHost && p.isBot && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onRemoveBot(p.id);
                          }}
                          aria-label={`ลบ ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8A877E] hover:bg-[#2B1918] hover:text-[#F5C6C5] transition-colors cursor-pointer shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>

              {room.players.length === 1 && (
                <p className="mt-3 rounded-lg border border-dashed border-[#34342F] bg-[#161614] px-3.5 py-2.5 text-xs text-[#9C998F] leading-relaxed">
                  แชร์รหัส{' '}
                  <span className="font-mono-nums font-semibold text-[#D9B668]">{room.code}</span>{' '}
                  ให้เพื่อนเข้าห้อง หรือกด &ldquo;เพิ่มบอท&rdquo; เพื่อเริ่มซ้อมมือได้ทันที
                </p>
              )}
            </div>

            {/* Active Show Summary + Quick Reactions */}
            <div className="mt-auto pt-4 space-y-3">
              <div className="rounded-xl bg-[#161614] border border-[#262622] px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#EAE7DF]">
                  <span>{selectedShowMeta.label}</span>
                  <span className="font-mono-nums text-[#D9B668]">
                    {room.settings.roundCount} ข้อ · {room.settings.timePerQuestionSec} วิ
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9C998F] leading-relaxed">
                  {selectedShowMeta.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#262622] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#9C998F]">ส่งอีโมจิทักทาย</span>
                <div className="flex items-center gap-1.5">
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`ส่งอีโมจิ ${emoji}`}
                      onClick={() => {
                        soundEngine.playReaction();
                        onSendReaction(emoji);
                      }}
                      className="minimal-icon-btn inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Right: Quiet, Ultra-Scannable Game Settings */}
          <section
            aria-label="ตั้งค่าการแข่งขัน"
            className="lg:col-span-7 minimal-panel p-4 sm:p-5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="pb-2.5 border-b border-[#282824] flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-[#EAE7DF]">
                  กติกาการแข่งขัน
                </h2>
                <span
                  data-testid="lobby-question-pool-count"
                  className="font-mono-nums text-xs text-[#9C998F]"
                >
                  ตรงเงื่อนไข{' '}
                  <span className="font-semibold text-[#EAE7DF]">
                    {matchingPoolCount.toLocaleString()}
                  </span>{' '}
                  ข้อ · คลังรวม {TRIVIA_QUESTIONS.length.toLocaleString()} ข้อ
                </span>
              </div>

              {/* 0. Show Style Selector */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs font-medium text-[#B8B5AC]">
                    รูปแบบรายการแข่งขัน (5 โหมด)
                  </span>
                  <span className="text-[11px] text-[#9C998F] truncate">
                    {selectedShowMeta.tagline}
                  </span>
                </div>
                <div
                  data-testid="show-style-selector"
                  className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
                >
                  {SHOW_STYLES.map((s) => {
                    const active = room.settings.showStyle === s.id;
                    const Icon = getShowIcon(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        data-testid={`show-style-${s.id}`}
                        disabled={!isHost}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateSettings({ showStyle: s.id });
                        }}
                        aria-pressed={active}
                        className={`min-h-[36px] rounded-lg px-2 py-1.5 text-center text-xs font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap border ${
                          active
                            ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                            : 'bg-[#161614] border-[#292925] text-[#B8B5AC]'
                        } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{s.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1. Quiz Format / Mode Selector */}
              <div className="pt-2 border-t border-[#252521]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs font-medium text-[#B8B5AC]">
                    {isClassicAllFormats
                      ? 'รูปแบบการทาย (8 แนว)'
                      : isSingleLockedFormat
                        ? 'รูปแบบคำถามประจำรายการ'
                        : `รูปแบบประจำรายการ${selectedShowMeta.shortLabel} (${selectedShowMeta.allowedFormats.length} แนว)`}
                  </span>
                  {!isClassicAllFormats && (
                    <span className="text-[11px] text-[#D9B668]">
                      {selectedShowMeta.formatSummary}
                    </span>
                  )}
                </div>

                {isSingleLockedFormat ? (
                  <div
                    data-testid="locked-show-format-bar"
                    className="rounded-lg bg-[#161614] border border-[#2F2F2A] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#EAE7DF]">
                      <LayoutGrid className="h-4 w-4 shrink-0 text-[#D9B668]" aria-hidden="true" />
                      <span>เปิดช้อย 4 ตัวเลือก (A–D)</span>
                    </div>
                    <span className="text-[11px] sm:text-xs text-[#9C998F]">
                      ล็อกเฉพาะรูปแบบประจำเกมเศรษฐี ไล่ระดับง่าย → ยาก รองรับ 3 ตัวช่วย
                    </span>
                  </div>
                ) : (
                  <div
                    data-testid="lobby-mode-grid"
                    className={
                      isClassicAllFormats
                        ? 'grid grid-cols-2 sm:grid-cols-4 gap-1.5'
                        : selectedShowMeta.allowedFormats.length === 2
                          ? 'grid grid-cols-2 gap-1.5'
                          : 'grid grid-cols-3 gap-1.5'
                    }
                  >
                    {visibleModes.map((m) => {
                      const active = room.settings.mode === m.id;
                      const Icon = getModeIcon(m.id);
                      const isMix = m.id === 'mix';
                      const mixSpanClass = isMix
                        ? isClassicAllFormats
                          ? 'col-span-2 sm:col-span-4 justify-center'
                          : selectedShowMeta.allowedFormats.length === 2
                            ? 'col-span-2 justify-center'
                            : 'col-span-3 justify-center'
                        : 'justify-center sm:justify-start';
                      const displayLabel = isMix
                        ? isClassicAllFormats
                          ? m.label
                          : `รวมแนว${selectedShowMeta.shortLabel} (สุ่มครบ ${selectedShowMeta.allowedFormats.length} แนว)`
                        : room.settings.showStyle === 'fanpantae' && m.id === 'image'
                          ? 'ทายภาพจิ๊กซอว์'
                          : m.shortLabel;

                      return (
                        <button
                          key={m.id}
                          type="button"
                          data-testid={`quiz-mode-${m.id}`}
                          disabled={!isHost}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateSettings({ mode: m.id as QuizMode });
                          }}
                          className={`min-h-[34px] rounded-lg px-2.5 py-1 text-left text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap border ${mixSpanClass} ${
                            active
                              ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                              : 'bg-[#161614] border-[#292925] text-[#B8B5AC]'
                          } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{displayLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Category Selection (20 options: 5 exact rows of 4) */}
              <div className="pt-2 border-t border-[#252521]">
                <div className="text-xs font-medium text-[#B8B5AC] mb-1.5">
                  หมวดหมู่คำถาม (19 หมวด)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = room.settings.category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        disabled={!isHost}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateSettings({ category: cat.id as CategoryId });
                        }}
                        className={`min-h-[31px] rounded-md px-2 py-0.5 text-center text-xs font-medium transition-colors whitespace-nowrap border ${
                          active
                            ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                            : 'bg-[#161614] border-[#262622] text-[#A8A59B]'
                        } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                      >
                        {cat.id === 'all' ? cat.label : cat.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Difficulty Level (4 options) */}
              <div className="pt-2 border-t border-[#252521]">
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs font-medium text-[#B8B5AC]">ระดับความยาก</span>
                  <span className="text-[11px] text-[#9C998F]">
                    {DIFFICULTIES.find((d) => d.id === room.settings.difficulty)?.description}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {DIFFICULTIES.map((d) => {
                    const active = room.settings.difficulty === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        disabled={!isHost}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateSettings({ difficulty: d.id as DifficultySetting });
                        }}
                        className={`min-h-[34px] rounded-lg px-2.5 py-1 text-center text-xs sm:text-sm font-medium transition-colors whitespace-nowrap border ${
                          active
                            ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                            : 'bg-[#161614] border-[#292925] text-[#B8B5AC]'
                        } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                      >
                        {d.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Round Count + Time Per Question */}
              <div className="pt-2 border-t border-[#252521] grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7">
                  <div className="text-xs font-medium text-[#B8B5AC] mb-1.5">จำนวนคำถาม</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {([5, 8, 10, 15, 20] as const).map((count) => {
                      const active = room.settings.roundCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          disabled={!isHost}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateSettings({ roundCount: count });
                          }}
                          className={`min-h-[34px] rounded-lg font-mono-nums text-xs sm:text-sm font-medium transition-colors whitespace-nowrap border ${
                            active
                              ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                              : 'bg-[#161614] border-[#292925] text-[#B8B5AC]'
                          } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                        >
                          {count} ข้อ
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <div className="text-xs font-medium text-[#B8B5AC] mb-1.5">เวลาตอบต่อข้อ</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([10, 15, 20] as const).map((sec) => {
                      const active = room.settings.timePerQuestionSec === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          disabled={!isHost}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateSettings({ timePerQuestionSec: sec });
                          }}
                          className={`min-h-[34px] rounded-lg font-mono-nums text-xs sm:text-sm font-medium transition-colors whitespace-nowrap border ${
                            active
                              ? 'bg-[#EAE7DF] border-[#EAE7DF] text-[#141413] font-semibold'
                              : 'bg-[#161614] border-[#292925] text-[#B8B5AC]'
                          } ${isHost ? 'cursor-pointer hover:border-[#46453E] hover:text-[#EAE7DF]' : 'cursor-default opacity-90'}`}
                        >
                          {sec} วิ
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Start Match CTA */}
            <div className="mt-4 pt-3 border-t border-[#282824]">
              {isHost ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => {
                    soundEngine.playQuestionStart();
                    onStartGame();
                  }}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-6 text-base font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>เริ่มรายการ {selectedShowMeta.label}!</span>
                </button>
              ) : (
                <div className="rounded-xl bg-[#161614] border border-[#292925] px-4 py-2.5 text-center text-sm text-[#9C998F]">
                  รอหัวหน้าห้องกดเริ่มการแข่งขัน ({selectedShowMeta.label})...
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
