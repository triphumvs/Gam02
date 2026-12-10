import crypto from 'node:crypto';
import { CATEGORIES, DIFFICULTIES, QUIZ_MODES, SHOW_STYLES } from '../game/types';
import type {
  ActiveLifelineState,
  AnswerPayload,
  AvatarId,
  EstimatePlayerGuess,
  LifelineType,
  MapPlayerPin,
  OrderItem,
  PlayerPublic,
  PublicQuestion,
  ReactionEvent,
  RevealData,
  RoomPhase,
  RoomSettings,
  RoomSnapshot,
  ServerMessage,
  ShowStyle,
  TriviaQuestion,
  WagerPercent,
} from '../game/types';
import {
  BOT_ROSTER,
  MAX_PLAYERS_PER_ROOM,
  QUICK_REACTIONS,
  calculateEstimateScore,
  calculateMapScore,
  calculateOrderScore,
  calculateQuestionScore,
  countOrderMatches,
  generateRoomCode,
  getDifficultyScoreMultiplier,
  haversineDistanceKm,
  normalizeRoomCode,
  sanitizeAvatar,
  selectQuestionsForRoom,
  shuffleOrderItems,
  validatePlayerName,
  validateRoomCode,
  type ScoreResult,
} from '../game/rules';
import {
  SURVIVOR_STARTING_LIVES,
  WAGER_RESCUE_COINS,
  WAGER_STARTING_BANKROLL,
  computeAudiencePoll,
  computeFiftyFiftyEliminations,
  computeGuruTip,
  computeShowRankedPlayers,
  createDefaultLifelines,
  createEmptyLifelineState,
  createJigsawRevealOrder,
  getFanPanTaeRank,
  getJigsawEarlyBuzzMultiplier,
  getJigsawOpenedTileCount,
  isFourOptionFormat,
  normalizeModeForShowStyle,
  resolveMillionaireOutcome,
  resolveSurvivorRound,
  resolveWagerOutcome,
  selectQuestionsForShowStyle,
  shouldEndSurvivorMatchEarly,
} from '../game/showRules';
import { TRIVIA_QUESTIONS } from '../game/questions';

const GET_READY_MS = 2200;
const REVEAL_MS = 5200;
const LEADERBOARD_MS = 4000;
const DISCONNECT_GRACE_MS = 30000;

const VALID_SHOW_STYLES = new Set(SHOW_STYLES.map((s) => s.id));
const VALID_MODES = new Set(QUIZ_MODES.map((m) => m.id));
const VALID_CATEGORIES = new Set(CATEGORIES.map((c) => c.id));
const VALID_DIFFICULTIES = new Set(DIFFICULTIES.map((d) => d.id));
const VALID_WAGERS = new Set<WagerPercent>([20, 50, 100]);

interface InternalPlayer extends PlayerPublic {
  pendingAnswer: AnswerPayload | null;
  pendingResponseMs: number | null;
  roundLifelines: ActiveLifelineState;
  disconnectTimer: ReturnType<typeof setTimeout> | null;
  lastReactionAt: number;
}

interface InternalRoom {
  code: string;
  phase: RoomPhase;
  settings: RoomSettings;
  players: Map<string, InternalPlayer>;
  questions: TriviaQuestion[];
  currentShuffledOrderItems: OrderItem[] | null;
  currentJigsawOrder: number[] | null;
  currentRound: number;
  phaseStartedAt: number;
  phaseEndsAt: number | null;
  reveal: RevealData | null;
  phaseTimer: ReturnType<typeof setTimeout> | null;
  botTimers: Array<ReturnType<typeof setTimeout>>;
}

export interface RoomBroadcaster {
  sendToPlayer: (playerId: string, msg: ServerMessage) => void;
}

function createInitialPlayer(params: {
  id: string;
  name: string;
  avatar: AvatarId;
  isHost: boolean;
  isBot: boolean;
  rank: number;
}): InternalPlayer {
  return {
    id: params.id,
    name: params.name,
    avatar: params.avatar,
    isHost: params.isHost,
    isBot: params.isBot,
    connected: true,
    score: 0,
    previousRank: null,
    rank: params.rank,
    streak: 0,
    maxStreak: 0,
    correctCount: 0,
    totalAnswered: 0,
    totalResponseTimeMs: 0,
    hasAnsweredCurrent: false,
    lastPointsEarned: 0,
    lastAnswerCorrect: null,
    lastChoiceIndex: null,
    lastTrueFalseValue: null,
    lastOrderMatched: null,
    lastOrderedIds: null,
    lastDistanceKm: null,
    lastEstimateValue: null,
    lastEstimateDiff: null,
    prizeStep: 0,
    safePrize: 0,
    lifelines: createDefaultLifelines(),
    lives: SURVIVOR_STARTING_LIVES,
    isEliminated: false,
    eliminatedRound: null,
    currentWagerPct: 20,
    lastWagerDelta: null,
    lastJigsawMultiplier: null,
    pendingAnswer: null,
    pendingResponseMs: null,
    roundLifelines: createEmptyLifelineState(),
    disconnectTimer: null,
    lastReactionAt: 0,
  };
}

function resetRoundFields(p: InternalPlayer): void {
  p.hasAnsweredCurrent = false;
  p.pendingAnswer = null;
  p.pendingResponseMs = null;
  p.roundLifelines = createEmptyLifelineState();
  p.lastPointsEarned = 0;
  p.lastAnswerCorrect = null;
  p.lastChoiceIndex = null;
  p.lastTrueFalseValue = null;
  p.lastOrderMatched = null;
  p.lastOrderedIds = null;
  p.lastDistanceKm = null;
  p.lastEstimateValue = null;
  p.lastEstimateDiff = null;
  p.lastWagerDelta = null;
  p.lastJigsawMultiplier = null;
}

function resetMatchFields(p: InternalPlayer, showStyle: ShowStyle = 'classic'): void {
  p.score = showStyle === 'wager' ? WAGER_STARTING_BANKROLL : 0;
  p.previousRank = null;
  p.streak = 0;
  p.maxStreak = 0;
  p.correctCount = 0;
  p.totalAnswered = 0;
  p.totalResponseTimeMs = 0;
  p.prizeStep = 0;
  p.safePrize = 0;
  p.lifelines = createDefaultLifelines();
  p.lives = SURVIVOR_STARTING_LIVES;
  p.isEliminated = false;
  p.eliminatedRound = null;
  p.currentWagerPct = 20;
  resetRoundFields(p);
}

export class RoomManager {
  private rooms = new Map<string, InternalRoom>();
  private playerRoomMap = new Map<string, string>();
  private broadcaster: RoomBroadcaster;

  constructor(broadcaster: RoomBroadcaster) {
    this.broadcaster = broadcaster;
  }

  public getActiveRoomCount(): number {
    return this.rooms.size;
  }

  public getRoomSnapshot(code: string, viewerPlayerId?: string): RoomSnapshot | null {
    const room = this.rooms.get(code);
    return room ? this.buildSnapshot(room, viewerPlayerId) : null;
  }

  public createRoom(
    rawName: string,
    rawAvatar: AvatarId | string,
    options?: { quickSolo?: boolean }
  ): { ok: true; playerId: string; room: RoomSnapshot } | { ok: false; code: string; message: string } {
    const nameCheck = validatePlayerName(rawName);
    if (!nameCheck.valid) {
      return { ok: false, code: 'INVALID_NAME', message: nameCheck.error ?? 'ชื่อไม่ถูกต้อง' };
    }

    const code = generateRoomCode(new Set(this.rooms.keys()));
    const playerId = crypto.randomUUID();
    const avatar = sanitizeAvatar(rawAvatar);

    const host = createInitialPlayer({
      id: playerId,
      name: nameCheck.name,
      avatar,
      isHost: true,
      isBot: false,
      rank: 1,
    });

    const room: InternalRoom = {
      code,
      phase: 'LOBBY',
      settings: {
        showStyle: 'classic',
        mode: 'mix',
        category: 'all',
        difficulty: 'mixed',
        roundCount: options?.quickSolo ? 5 : 8,
        timePerQuestionSec: 15,
      },
      players: new Map([[playerId, host]]),
      questions: [],
      currentShuffledOrderItems: null,
      currentJigsawOrder: null,
      currentRound: 0,
      phaseStartedAt: Date.now(),
      phaseEndsAt: null,
      reveal: null,
      phaseTimer: null,
      botTimers: [],
    };

    this.rooms.set(code, room);
    this.playerRoomMap.set(playerId, code);

    if (options?.quickSolo) {
      for (let i = 0; i < 3; i++) {
        this.addBotInternal(room);
      }
      this.startMatchInternal(room);
    }

    return { ok: true, playerId, room: this.buildSnapshot(room) };
  }

  public joinRoom(
    rawCode: string,
    rawName: string,
    rawAvatar: AvatarId | string
  ): { ok: true; playerId: string; room: RoomSnapshot } | { ok: false; code: string; message: string } {
    const nameCheck = validatePlayerName(rawName);
    if (!nameCheck.valid) {
      return { ok: false, code: 'INVALID_NAME', message: nameCheck.error ?? 'ชื่อไม่ถูกต้อง' };
    }

    const codeCheck = validateRoomCode(rawCode);
    if (!codeCheck.valid) {
      return { ok: false, code: 'INVALID_CODE', message: codeCheck.error ?? 'รหัสห้องไม่ถูกต้อง' };
    }

    const room = this.rooms.get(codeCheck.code);
    if (!room) {
      return {
        ok: false,
        code: 'ROOM_NOT_FOUND',
        message: `ไม่พบห้องรหัส ${codeCheck.code} กรุณาตรวจสอบรหัสอีกครั้ง`,
      };
    }

    if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
      return {
        ok: false,
        code: 'ROOM_FULL',
        message: `ห้องนี้เต็มแล้ว (สูงสุด ${MAX_PLAYERS_PER_ROOM} คน)`,
      };
    }

    const playerId = crypto.randomUUID();
    const avatar = sanitizeAvatar(rawAvatar);

    let finalName = nameCheck.name;
    const existingNames = new Set(Array.from(room.players.values()).map((p) => p.name.toLowerCase()));
    if (existingNames.has(finalName.toLowerCase())) {
      let suffix = 2;
      while (existingNames.has(`${finalName} ${suffix}`.toLowerCase())) {
        suffix++;
      }
      finalName = `${finalName.slice(0, 15)} ${suffix}`;
    }

    const player = createInitialPlayer({
      id: playerId,
      name: finalName,
      avatar,
      isHost: false,
      isBot: false,
      rank: room.players.size + 1,
    });

    room.players.set(playerId, player);
    this.playerRoomMap.set(playerId, room.code);
    this.recomputeRanks(room, false);
    this.broadcastState(room, playerId);

    return { ok: true, playerId, room: this.buildSnapshot(room, playerId) };
  }

  public rejoinRoom(
    rawCode: string,
    playerId: string
  ): { ok: true; playerId: string; room: RoomSnapshot } | { ok: false; code: string; message: string } {
    const code = normalizeRoomCode(rawCode);
    const room = this.rooms.get(code);
    if (!room) {
      return { ok: false, code: 'ROOM_NOT_FOUND', message: 'ห้องนี้ปิดไปแล้ว' };
    }
    const player = room.players.get(playerId);
    if (!player || player.isBot) {
      return { ok: false, code: 'PLAYER_NOT_FOUND', message: 'ไม่พบข้อมูลผู้เล่นในห้องนี้' };
    }
    if (player.disconnectTimer) {
      clearTimeout(player.disconnectTimer);
      player.disconnectTimer = null;
    }
    player.connected = true;
    this.broadcastState(room, playerId);
    return { ok: true, playerId, room: this.buildSnapshot(room, playerId) };
  }

  public handleDisconnect(playerId: string): void {
    const code = this.playerRoomMap.get(playerId);
    if (!code) return;
    const room = this.rooms.get(code);
    if (!room) return;
    const player = room.players.get(playerId);
    if (!player || player.isBot) return;

    player.connected = false;
    if (player.disconnectTimer) {
      clearTimeout(player.disconnectTimer);
    }
    player.disconnectTimer = setTimeout(() => {
      this.removePlayerInternal(code, playerId);
    }, DISCONNECT_GRACE_MS);

    this.broadcastState(room);
    this.checkAllAnsweredAndReveal(room);
  }

  public leaveRoom(playerId: string): void {
    const code = this.playerRoomMap.get(playerId);
    if (!code) return;
    this.removePlayerInternal(code, playerId);
  }

  public updateSettings(
    playerId: string,
    partial: Partial<RoomSettings>
  ): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่เปลี่ยนตั้งค่าได้' };
    if (room.phase !== 'LOBBY') return { ok: false, message: 'ไม่สามารถเปลี่ยนตั้งค่าระหว่างเกมได้' };

    if (partial.showStyle && VALID_SHOW_STYLES.has(partial.showStyle)) {
      const changedShow = room.settings.showStyle !== partial.showStyle;
      room.settings.showStyle = partial.showStyle;
      if (changedShow && !partial.mode) {
        // When switching shows, default to that show's signature mode ('choice' for Millionaire, 'mix' for multi-format shows)
        room.settings.mode = normalizeModeForShowStyle(partial.showStyle, 'mix');
      }
    }
    if (partial.mode && VALID_MODES.has(partial.mode)) {
      room.settings.mode = normalizeModeForShowStyle(room.settings.showStyle, partial.mode);
    } else {
      room.settings.mode = normalizeModeForShowStyle(room.settings.showStyle, room.settings.mode);
    }
    if (partial.category && VALID_CATEGORIES.has(partial.category)) {
      room.settings.category = partial.category;
    }
    if (partial.difficulty && VALID_DIFFICULTIES.has(partial.difficulty)) {
      room.settings.difficulty = partial.difficulty;
    }
    if (partial.roundCount && [5, 8, 10, 15, 20].includes(partial.roundCount)) {
      room.settings.roundCount = partial.roundCount;
    }
    if (partial.timePerQuestionSec && [10, 15, 20].includes(partial.timePerQuestionSec)) {
      room.settings.timePerQuestionSec = partial.timePerQuestionSec;
    }

    this.broadcastState(room);
    return { ok: true };
  }

  public addBot(playerId: string): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่เพิ่มบอทได้' };
    if (room.phase !== 'LOBBY') return { ok: false, message: 'เพิ่มบอทได้เฉพาะในห้องรอเท่านั้น' };
    if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
      return { ok: false, message: 'ห้องเต็มแล้ว' };
    }

    this.addBotInternal(room);
    this.broadcastState(room);
    return { ok: true };
  }

  public removeBot(playerId: string, botId: string): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่ลบบอทได้' };
    const bot = room.players.get(botId);
    if (!bot || !bot.isBot) return { ok: false, message: 'ไม่พบบอทที่ต้องการลบ' };

    room.players.delete(botId);
    this.recomputeRanks(room, false);
    this.broadcastState(room);
    return { ok: true };
  }

  public sendReaction(playerId: string, emoji: string): void {
    if (!QUICK_REACTIONS.includes(emoji)) return;
    const room = this.getRoomForPlayer(playerId);
    if (!room) return;
    const player = room.players.get(playerId);
    if (!player) return;

    const now = Date.now();
    if (now - player.lastReactionAt < 250) return;
    player.lastReactionAt = now;

    const reaction: ReactionEvent = {
      id: crypto.randomUUID(),
      playerId: player.id,
      playerName: player.name,
      emoji,
      timestamp: now,
    };

    for (const member of room.players.values()) {
      if (!member.isBot && member.connected) {
        this.broadcaster.sendToPlayer(member.id, { type: 'room:reaction', reaction });
      }
    }
  }

  public startGame(playerId: string): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่เริ่มเกมได้' };
    if (room.phase !== 'LOBBY' && room.phase !== 'FINISHED') {
      return { ok: false, message: 'เกมกำลังดำเนินอยู่แล้ว' };
    }

    this.startMatchInternal(room);
    return { ok: true };
  }

  public submitAnswer(playerId: string, answer: AnswerPayload): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room || room.phase !== 'QUESTION') {
      return { ok: false, message: 'หมดเวลาตอบคำถามแล้ว' };
    }
    const question = room.questions[room.currentRound - 1];
    if (!question) {
      return { ok: false, message: 'ไม่พบคำถามปัจจุบัน' };
    }

    const player = room.players.get(playerId);
    if (!player || player.hasAnsweredCurrent) {
      return { ok: false, message: 'คุณส่งคำตอบข้อนี้ไปแล้ว' };
    }
    if (room.settings.showStyle === 'survivor' && player.isEliminated) {
      return { ok: false, message: 'คุณตกรอบไปแล้ว กำลังรับชมการแข่งขัน' };
    }

    let validated: AnswerPayload | null = null;

    if (
      (question.format === 'choice' ||
        question.format === 'image' ||
        question.format === 'emoji' ||
        question.format === 'odd_one') &&
      (answer.format === 'choice' ||
        answer.format === 'image' ||
        answer.format === 'emoji' ||
        answer.format === 'odd_one')
    ) {
      if (![0, 1, 2, 3].includes(answer.choiceIndex)) {
        return { ok: false, message: 'ตัวเลือกไม่ถูกต้อง' };
      }
      if (player.roundLifelines.eliminatedChoices.includes(answer.choiceIndex)) {
        return { ok: false, message: 'ตัวเลือกนี้ถูกตัดออกไปแล้วด้วย 50:50' };
      }
      validated = { format: question.format, choiceIndex: answer.choiceIndex };
      player.lastChoiceIndex = answer.choiceIndex;
    } else if (question.format === 'true_false' && answer.format === 'true_false') {
      if (typeof answer.value !== 'boolean') {
        return { ok: false, message: 'คำตอบไม่ถูกต้อง' };
      }
      validated = { format: 'true_false', value: answer.value };
      player.lastTrueFalseValue = answer.value;
    } else if (question.format === 'order' && answer.format === 'order') {
      const validIds = new Set(question.items.map((item) => item.id));
      if (
        !Array.isArray(answer.orderedIds) ||
        answer.orderedIds.length !== question.items.length ||
        new Set(answer.orderedIds).size !== question.items.length ||
        !answer.orderedIds.every((id) => validIds.has(id))
      ) {
        return { ok: false, message: 'ลำดับคำตอบไม่ถูกต้อง' };
      }
      validated = { format: 'order', orderedIds: [...answer.orderedIds] };
      player.lastOrderedIds = [...answer.orderedIds];
    } else if (question.format === 'map' && answer.format === 'map') {
      if (!Number.isFinite(answer.lat) || !Number.isFinite(answer.lng)) {
        return { ok: false, message: 'พิกัดแผนที่ไม่ถูกต้อง' };
      }
      const clampedLat = Math.max(-85, Math.min(85, answer.lat));
      const clampedLng = Math.max(-180, Math.min(180, answer.lng));
      validated = { format: 'map', lat: clampedLat, lng: clampedLng };
    } else if (question.format === 'estimate' && answer.format === 'estimate') {
      if (!Number.isFinite(answer.value)) {
        return { ok: false, message: 'ตัวเลขคำตอบไม่ถูกต้อง' };
      }
      const clampedVal = Math.max(question.min, Math.min(question.max, Math.round(answer.value)));
      validated = { format: 'estimate', value: clampedVal };
      player.lastEstimateValue = clampedVal;
    } else {
      return { ok: false, message: 'รูปแบบคำตอบไม่ตรงกับคำถาม' };
    }

    const elapsed = Math.max(0, Date.now() - room.phaseStartedAt);
    player.pendingAnswer = validated;
    player.pendingResponseMs = elapsed;
    player.hasAnsweredCurrent = true;

    this.broadcastState(room);
    this.checkAllAnsweredAndReveal(room);
    return { ok: true };
  }

  public useLifeline(
    playerId: string,
    lifeline: LifelineType
  ): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room || room.phase !== 'QUESTION') {
      return { ok: false, message: 'ใช้ตัวช่วยได้เฉพาะระหว่างตอบคำถาม' };
    }
    if (room.settings.showStyle !== 'millionaire') {
      return { ok: false, message: 'ตัวช่วยใช้ได้เฉพาะโหมดเกมเศรษฐีเท่านั้น' };
    }
    const player = room.players.get(playerId);
    if (!player || player.hasAnsweredCurrent) {
      return { ok: false, message: 'คุณล็อกคำตอบข้อนี้ไปแล้ว' };
    }
    if (!player.lifelines[lifeline]) {
      return { ok: false, message: 'คุณใช้ตัวช่วยนี้ไปแล้วในเกมนี้' };
    }

    const question = room.questions[room.currentRound - 1];
    if (!question || !isFourOptionFormat(question.format)) {
      return { ok: false, message: 'คำถามข้อนี้ไม่รองรับตัวช่วย 4 ตัวเลือก' };
    }

    const correctIndex =
      question.format === 'choice' ||
      question.format === 'image' ||
      question.format === 'emoji' ||
      question.format === 'odd_one'
        ? question.correctIndex
        : 0;
    const optionTexts: [string, string, string, string] =
      question.format === 'choice' ||
      question.format === 'image' ||
      question.format === 'emoji'
        ? question.choices
        : question.format === 'odd_one'
          ? question.items
          : ['', '', '', ''];

    player.lifelines = { ...player.lifelines, [lifeline]: false };

    if (lifeline === 'fiftyFifty') {
      player.roundLifelines = {
        ...player.roundLifelines,
        eliminatedChoices: computeFiftyFiftyEliminations(correctIndex),
      };
    } else if (lifeline === 'audience') {
      player.roundLifelines = {
        ...player.roundLifelines,
        audiencePoll: computeAudiencePoll(
          correctIndex,
          question.difficulty,
          player.roundLifelines.eliminatedChoices
        ),
      };
    } else if (lifeline === 'guru') {
      player.roundLifelines = {
        ...player.roundLifelines,
        guruTip: computeGuruTip(
          correctIndex,
          optionTexts,
          question.difficulty,
          player.roundLifelines.eliminatedChoices
        ),
      };
    }

    this.broadcastState(room);
    return { ok: true };
  }

  public setWager(
    playerId: string,
    wagerPct: WagerPercent
  ): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room || room.phase !== 'QUESTION') {
      return { ok: false, message: 'ปรับเงินเดิมพันได้ระหว่างรอตอบคำถามเท่านั้น' };
    }
    if (room.settings.showStyle !== 'wager') {
      return { ok: false, message: 'การเดิมพันใช้ได้เฉพาะโหมดเดิมพันวัดใจเท่านั้น' };
    }
    if (!VALID_WAGERS.has(wagerPct)) {
      return { ok: false, message: 'ระดับเดิมพันไม่ถูกต้อง' };
    }
    const player = room.players.get(playerId);
    if (!player || player.hasAnsweredCurrent) {
      return { ok: false, message: 'คุณส่งคำตอบไปแล้ว' };
    }
    player.currentWagerPct = wagerPct;
    this.broadcastState(room);
    return { ok: true };
  }

  public advancePhase(playerId: string): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่กดข้ามได้' };

    if (room.phase === 'REVEAL') {
      this.clearPhaseTimer(room);
      this.enterLeaderboardOrFinish(room);
      return { ok: true };
    }
    if (room.phase === 'LEADERBOARD') {
      this.clearPhaseTimer(room);
      this.enterGetReady(room, room.currentRound + 1);
      return { ok: true };
    }
    return { ok: false, message: 'ไม่สามารถข้ามช่วงนี้ได้' };
  }

  public playAgain(playerId: string): { ok: boolean; message?: string } {
    const room = this.getRoomForPlayer(playerId);
    if (!room) return { ok: false, message: 'ไม่พบห้อง' };
    const player = room.players.get(playerId);
    if (!player?.isHost) return { ok: false, message: 'เฉพาะหัวหน้าห้องเท่านั้นที่เริ่มใหม่ได้' };

    this.clearAllRoomTimers(room);
    room.phase = 'LOBBY';
    room.currentRound = 0;
    room.questions = [];
    room.currentShuffledOrderItems = null;
    room.currentJigsawOrder = null;
    room.reveal = null;
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = null;

    for (const p of room.players.values()) {
      resetMatchFields(p, 'classic');
    }

    this.recomputeRanks(room, false);
    this.broadcastState(room);
    return { ok: true };
  }

  public disposeAll(): void {
    for (const room of this.rooms.values()) {
      this.clearAllRoomTimers(room);
      for (const p of room.players.values()) {
        if (p.disconnectTimer) clearTimeout(p.disconnectTimer);
      }
    }
    this.rooms.clear();
    this.playerRoomMap.clear();
  }

  // ==================== Internal Helpers ====================

  private getRoomForPlayer(playerId: string): InternalRoom | null {
    const code = this.playerRoomMap.get(playerId);
    if (!code) return null;
    return this.rooms.get(code) ?? null;
  }

  private addBotInternal(room: InternalRoom): void {
    const existingNames = new Set(Array.from(room.players.values()).map((p) => p.name));
    const candidate =
      BOT_ROSTER.find((b) => !existingNames.has(b.name)) ?? {
        name: `บอท #${room.players.size + 1}`,
        avatar: 'owl' as AvatarId,
      };
    const botId = `bot-${crypto.randomUUID().slice(0, 8)}`;
    room.players.set(
      botId,
      createInitialPlayer({
        id: botId,
        name: candidate.name,
        avatar: candidate.avatar,
        isHost: false,
        isBot: true,
        rank: room.players.size + 1,
      })
    );
    this.recomputeRanks(room, false);
  }

  private removePlayerInternal(code: string, playerId: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    const player = room.players.get(playerId);
    if (!player) return;

    if (player.disconnectTimer) {
      clearTimeout(player.disconnectTimer);
      player.disconnectTimer = null;
    }

    const wasHost = player.isHost;
    room.players.delete(playerId);
    this.playerRoomMap.delete(playerId);

    const remainingHumans = Array.from(room.players.values()).filter((p) => !p.isBot);
    if (remainingHumans.length === 0) {
      this.clearAllRoomTimers(room);
      this.rooms.delete(code);
      return;
    }

    if (wasHost) {
      const nextHost = remainingHumans.find((p) => p.connected) ?? remainingHumans[0];
      if (nextHost) {
        nextHost.isHost = true;
      }
    }

    this.recomputeRanks(room, false);
    this.broadcastState(room);
    this.checkAllAnsweredAndReveal(room);
  }

  private startMatchInternal(room: InternalRoom): void {
    this.clearAllRoomTimers(room);
    room.questions = selectQuestionsForShowStyle({
      showStyle: room.settings.showStyle,
      category: room.settings.category,
      roundCount: room.settings.roundCount,
      mode: room.settings.mode,
      difficulty: room.settings.difficulty,
      pool: TRIVIA_QUESTIONS,
      fallbackSelect: selectQuestionsForRoom,
    });
    room.currentShuffledOrderItems = null;
    room.currentJigsawOrder = null;
    room.reveal = null;

    for (const p of room.players.values()) {
      resetMatchFields(p, room.settings.showStyle);
      p.rank = 1;
    }

    this.enterGetReady(room, 1);
  }

  private enterGetReady(room: InternalRoom, roundNumber: number): void {
    this.clearAllRoomTimers(room);
    room.currentRound = roundNumber;
    room.phase = 'GET_READY';
    room.currentShuffledOrderItems = null;
    room.currentJigsawOrder = null;
    room.reveal = null;
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = room.phaseStartedAt + GET_READY_MS;

    for (const p of room.players.values()) {
      resetRoundFields(p);
      if (room.settings.showStyle === 'wager') {
        if (p.score <= 0) {
          p.score = WAGER_RESCUE_COINS;
        }
        if (p.isBot) {
          const r = Math.random();
          p.currentWagerPct = r < 0.45 ? 20 : r < 0.8 ? 50 : 100;
        } else {
          p.currentWagerPct = 20;
        }
      }
    }

    this.broadcastState(room);
    room.phaseTimer = setTimeout(() => {
      this.enterQuestion(room);
    }, GET_READY_MS);
  }

  private enterQuestion(room: InternalRoom): void {
    this.clearAllRoomTimers(room);
    const question = room.questions[room.currentRound - 1];
    if (!question) {
      this.enterFinished(room);
      return;
    }

    const formatExtraSec =
      question.format === 'order' || question.format === 'map' || question.format === 'estimate'
        ? 5
        : 0;
    const difficultyExtraSec = room.settings.difficulty === 'easy' ? 3 : 0;
    const showExtraSec =
      room.settings.showStyle === 'millionaire' ||
      (room.settings.showStyle === 'fanpantae' && question.format === 'image')
        ? 3
        : 0;
    const durationMs =
      (room.settings.timePerQuestionSec + formatExtraSec + difficultyExtraSec + showExtraSec) * 1000;

    room.phase = 'QUESTION';
    room.reveal = null;
    room.currentShuffledOrderItems =
      question.format === 'order' ? shuffleOrderItems(question.items) : null;
    room.currentJigsawOrder =
      room.settings.showStyle === 'fanpantae' && question.format === 'image'
        ? createJigsawRevealOrder()
        : null;
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = room.phaseStartedAt + durationMs;

    this.broadcastState(room);

    // Schedule realistic bot responses across all 8 formats
    for (const p of room.players.values()) {
      if (!p.isBot) continue;
      if (room.settings.showStyle === 'survivor' && p.isEliminated) continue;
      const delayMs = Math.round(1800 + Math.random() * Math.max(1800, durationMs * 0.5));
      const timer = setTimeout(() => {
        if (room.phase !== 'QUESTION' || p.hasAnsweredCurrent || p.isEliminated) return;
        const botAnswer = this.generateBotAnswer(question, room.settings.difficulty);
        p.pendingAnswer = botAnswer;
        p.pendingResponseMs = Math.max(0, Date.now() - room.phaseStartedAt);
        p.hasAnsweredCurrent = true;
        if (
          botAnswer.format === 'choice' ||
          botAnswer.format === 'image' ||
          botAnswer.format === 'emoji' ||
          botAnswer.format === 'odd_one'
        ) {
          p.lastChoiceIndex = botAnswer.choiceIndex;
        } else if (botAnswer.format === 'true_false') {
          p.lastTrueFalseValue = botAnswer.value;
        } else if (botAnswer.format === 'order') {
          p.lastOrderedIds = botAnswer.orderedIds;
        } else if (botAnswer.format === 'estimate') {
          p.lastEstimateValue = botAnswer.value;
        }
        this.broadcastState(room);
        this.checkAllAnsweredAndReveal(room);
      }, delayMs);
      room.botTimers.push(timer);
    }

    room.phaseTimer = setTimeout(() => {
      this.enterReveal(room);
    }, durationMs);
  }

  private generateBotAnswer(
    question: TriviaQuestion,
    roomDifficulty: RoomSettings['difficulty']
  ): AnswerPayload {
    const accuracyBias = roomDifficulty === 'easy' ? 0.64 : roomDifficulty === 'hard' ? 0.74 : 0.7;

    if (
      question.format === 'choice' ||
      question.format === 'image' ||
      question.format === 'emoji' ||
      question.format === 'odd_one'
    ) {
      const willBeCorrect = Math.random() < accuracyBias;
      let choice: 0 | 1 | 2 | 3 = question.correctIndex;
      if (!willBeCorrect) {
        const wrongs = ([0, 1, 2, 3] as const).filter((idx) => idx !== question.correctIndex);
        choice = wrongs[Math.floor(Math.random() * wrongs.length)] ?? 0;
      }
      return { format: question.format, choiceIndex: choice };
    }

    if (question.format === 'true_false') {
      const willBeCorrect = Math.random() < accuracyBias;
      return {
        format: 'true_false',
        value: willBeCorrect ? question.correctAnswer : !question.correctAnswer,
      };
    }

    if (question.format === 'order') {
      const correctIds = question.items.map((item) => item.id);
      const roll = Math.random();
      if (roll < 0.45) {
        return { format: 'order', orderedIds: correctIds };
      }
      if (roll < 0.85) {
        const copy = [...correctIds];
        const idx = Math.floor(Math.random() * 3);
        const tmp = copy[idx];
        copy[idx] = copy[idx + 1];
        copy[idx + 1] = tmp;
        return { format: 'order', orderedIds: copy };
      }
      return {
        format: 'order',
        orderedIds: shuffleOrderItems(question.items).map((i) => i.id),
      };
    }

    if (question.format === 'estimate') {
      const span = Math.max(1, question.max - question.min);
      const spread = Math.random() < 0.65 ? Math.max(question.tolerance * 2, span * 0.08) : span * 0.25;
      const rawGuess = question.correctValue + (Math.random() - 0.5) * 2 * spread;
      const snapped =
        question.min + Math.round((rawGuess - question.min) / question.step) * question.step;
      const clamped = Math.max(question.min, Math.min(question.max, snapped));
      return { format: 'estimate', value: clamped };
    }

    // Map question: drop a pin within realistic geographic error
    const spreadDeg = Math.random() < 0.65 ? 9 : 26;
    const latOffset = (Math.random() - 0.5) * 2 * spreadDeg;
    const lngOffset = (Math.random() - 0.5) * 2 * spreadDeg * 1.4;
    const lat = Math.max(-80, Math.min(80, question.targetLat + latOffset));
    const lng = Math.max(-178, Math.min(178, question.targetLng + lngOffset));
    return { format: 'map', lat, lng };
  }

  private checkAllAnsweredAndReveal(room: InternalRoom): void {
    if (room.phase !== 'QUESTION') return;
    const activePlayers = Array.from(room.players.values()).filter(
      (p) => (p.connected || p.isBot) && !(room.settings.showStyle === 'survivor' && p.isEliminated)
    );
    if (activePlayers.length === 0) return;

    const allDone = activePlayers.every((p) => p.hasAnsweredCurrent);
    if (allDone) {
      this.clearAllRoomTimers(room);
      room.phaseTimer = setTimeout(() => {
        if (room.phase === 'QUESTION') {
          this.enterReveal(room);
        }
      }, 260);
    }
  }

  private applyShowStyleScoring(params: {
    room: InternalRoom;
    player: InternalPlayer;
    baseScore: ScoreResult;
    answered: boolean;
    responseMs: number;
    timeLimitMs: number;
    isDoublePoints: boolean;
    isJigsawImage: boolean;
  }): number {
    const { room, player: p, baseScore, answered, responseMs, timeLimitMs, isDoublePoints, isJigsawImage } =
      params;
    const style = room.settings.showStyle;

    // Eliminated players in Survivor mode spectate without modifying score or lives
    if (style === 'survivor' && p.isEliminated) {
      p.lastPointsEarned = 0;
      p.lastAnswerCorrect = null;
      return 0;
    }

    if (style === 'millionaire') {
      const outcome = resolveMillionaireOutcome({
        isCorrect: answered && baseScore.isCorrect,
        currentStep: p.prizeStep,
        currentSafePrize: p.safePrize,
        totalRounds: room.questions.length,
      });
      p.prizeStep = outcome.newStep;
      p.safePrize = outcome.newSafePrize;
      p.score = outcome.newPrize;
      p.streak = answered && baseScore.isCorrect ? p.streak + 1 : 0;
      if (p.streak > p.maxStreak) p.maxStreak = p.streak;
      p.lastPointsEarned = outcome.delta;
      p.lastAnswerCorrect = answered && baseScore.isCorrect;
      return outcome.delta;
    }

    if (style === 'fanpantae') {
      if (answered && baseScore.isCorrect) {
        const openedTiles = isJigsawImage
          ? getJigsawOpenedTileCount(responseMs, timeLimitMs)
          : 9;
        const jigsawMult = isJigsawImage ? getJigsawEarlyBuzzMultiplier(openedTiles) : 1.0;
        const nextStreak = p.streak + 1;
        const rankInfo = getFanPanTaeRank(nextStreak);
        const totalPoints = Math.round(baseScore.points * jigsawMult) + rankInfo.bonusPerCorrect;

        p.score += totalPoints;
        p.streak = nextStreak;
        if (p.streak > p.maxStreak) p.maxStreak = p.streak;
        p.lastPointsEarned = totalPoints;
        p.lastAnswerCorrect = true;
        p.lastJigsawMultiplier = isJigsawImage ? jigsawMult : null;
        return totalPoints;
      }

      const fallbackPts = answered ? baseScore.points : 0;
      p.score += fallbackPts;
      p.streak = 0;
      p.lastPointsEarned = fallbackPts;
      p.lastAnswerCorrect = false;
      p.lastJigsawMultiplier = null;
      return fallbackPts;
    }

    if (style === 'survivor') {
      const survivedRound = answered && (baseScore.isCorrect || baseScore.points > 0);
      const surv = resolveSurvivorRound({
        lives: p.lives,
        isEliminated: p.isEliminated,
        isCorrect: survivedRound,
        roundNumber: room.currentRound,
      });
      p.lives = surv.lives;
      p.isEliminated = surv.isEliminated;
      if (surv.eliminatedRound !== null) {
        p.eliminatedRound = surv.eliminatedRound;
      }
      const pts = answered ? baseScore.points : 0;
      p.score += pts;
      p.streak = answered && baseScore.isCorrect ? baseScore.newStreak : 0;
      if (p.streak > p.maxStreak) p.maxStreak = p.streak;
      p.lastPointsEarned = pts;
      p.lastAnswerCorrect = answered && baseScore.isCorrect;
      return pts;
    }

    if (style === 'wager') {
      const outcome = resolveWagerOutcome({
        bankroll: p.score,
        wagerPct: p.currentWagerPct,
        isCorrect: answered && baseScore.isCorrect,
        hasPartialCredit: answered && !baseScore.isCorrect && baseScore.points > 0,
        responseTimeMs: responseMs,
        timeLimitMs,
        isDoublePoints,
      });
      p.score = outcome.newBankroll;
      p.lastWagerDelta = outcome.delta;
      p.lastPointsEarned = outcome.delta;
      p.streak = answered && baseScore.isCorrect ? p.streak + 1 : 0;
      if (p.streak > p.maxStreak) p.maxStreak = p.streak;
      p.lastAnswerCorrect = answered && baseScore.isCorrect;
      return outcome.delta;
    }

    // Classic Arena default
    const pts = answered ? baseScore.points : 0;
    p.score += pts;
    p.streak = answered ? baseScore.newStreak : 0;
    if (p.streak > p.maxStreak) p.maxStreak = p.streak;
    p.lastPointsEarned = pts;
    p.lastAnswerCorrect = answered && baseScore.isCorrect;
    return pts;
  }

  private enterReveal(room: InternalRoom): void {
    this.clearAllRoomTimers(room);
    const question = room.questions[room.currentRound - 1];
    if (!question) {
      this.enterFinished(room);
      return;
    }

    const timeLimitMs = Math.max(1000, (room.phaseEndsAt ?? Date.now()) - room.phaseStartedAt);
    const isDoublePoints =
      room.settings.showStyle !== 'millionaire' &&
      room.currentRound === room.questions.length &&
      room.questions.length >= 3;
    const difficultyMultiplier = getDifficultyScoreMultiplier(question.difficulty);
    const isJigsawImage =
      room.settings.showStyle === 'fanpantae' && question.format === 'image';

    let fastestPlayerName: string | null = null;
    let fastestTimeMs: number | null = null;
    let revealData: RevealData;

    const zeroScore: ScoreResult = {
      points: 0,
      basePoints: 0,
      speedBonus: 0,
      streakBonus: 0,
      newStreak: 0,
      isCorrect: false,
    };

    if (
      question.format === 'choice' ||
      question.format === 'image' ||
      question.format === 'emoji' ||
      question.format === 'odd_one'
    ) {
      const choiceCounts: [number, number, number, number] = [0, 0, 0, 0];

      for (const p of room.players.values()) {
        p.previousRank = p.rank;
        const ans = p.pendingAnswer;
        if (
          ans &&
          (ans.format === 'choice' ||
            ans.format === 'image' ||
            ans.format === 'emoji' ||
            ans.format === 'odd_one')
        ) {
          choiceCounts[ans.choiceIndex] += 1;
          const isCorrect = ans.choiceIndex === question.correctIndex;
          const responseMs = p.pendingResponseMs ?? timeLimitMs;

          p.totalAnswered += 1;
          p.totalResponseTimeMs += responseMs;

          const scoreRes = calculateQuestionScore({
            isCorrect,
            responseTimeMs: responseMs,
            timeLimitMs,
            previousStreak: p.streak,
            isDoublePoints,
            difficultyMultiplier,
          });

          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: scoreRes,
            answered: true,
            responseMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage,
          });

          if (isCorrect) {
            p.correctCount += 1;
            if (fastestTimeMs === null || responseMs < fastestTimeMs) {
              fastestTimeMs = responseMs;
              fastestPlayerName = p.name;
            }
          }
        } else {
          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: zeroScore,
            answered: false,
            responseMs: timeLimitMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage,
          });
        }
      }

      revealData = {
        format: question.format,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
        choiceCounts,
        fastestPlayerName,
        fastestTimeMs,
      };
    } else if (question.format === 'true_false') {
      let trueCount = 0;
      let falseCount = 0;

      for (const p of room.players.values()) {
        p.previousRank = p.rank;
        const ans = p.pendingAnswer;
        if (ans && ans.format === 'true_false') {
          if (ans.value) trueCount += 1;
          else falseCount += 1;
          const isCorrect = ans.value === question.correctAnswer;
          const responseMs = p.pendingResponseMs ?? timeLimitMs;

          p.totalAnswered += 1;
          p.totalResponseTimeMs += responseMs;
          p.lastTrueFalseValue = ans.value;

          const scoreRes = calculateQuestionScore({
            isCorrect,
            responseTimeMs: responseMs,
            timeLimitMs,
            previousStreak: p.streak,
            isDoublePoints,
            difficultyMultiplier,
          });

          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: scoreRes,
            answered: true,
            responseMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });

          if (isCorrect) {
            p.correctCount += 1;
            if (fastestTimeMs === null || responseMs < fastestTimeMs) {
              fastestTimeMs = responseMs;
              fastestPlayerName = p.name;
            }
          }
        } else {
          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: zeroScore,
            answered: false,
            responseMs: timeLimitMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });
        }
      }

      revealData = {
        format: 'true_false',
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        trueCount,
        falseCount,
        fastestPlayerName,
        fastestTimeMs,
      };
    } else if (question.format === 'order') {
      const correctIds = question.items.map((item) => item.id);
      let exactMatchCount = 0;

      for (const p of room.players.values()) {
        p.previousRank = p.rank;
        const ans = p.pendingAnswer;
        if (ans && ans.format === 'order') {
          const matched = countOrderMatches(ans.orderedIds, correctIds);
          const responseMs = p.pendingResponseMs ?? timeLimitMs;

          p.totalAnswered += 1;
          p.totalResponseTimeMs += responseMs;
          p.lastOrderMatched = matched;
          p.lastOrderedIds = ans.orderedIds;

          const scoreRes = calculateOrderScore({
            matchedCount: matched,
            totalItems: correctIds.length,
            responseTimeMs: responseMs,
            timeLimitMs,
            previousStreak: p.streak,
            isDoublePoints,
            difficultyMultiplier,
          });

          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: scoreRes,
            answered: true,
            responseMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });

          if (scoreRes.isCorrect) {
            exactMatchCount += 1;
            p.correctCount += 1;
            if (fastestTimeMs === null || responseMs < fastestTimeMs) {
              fastestTimeMs = responseMs;
              fastestPlayerName = p.name;
            }
          }
        } else {
          p.lastOrderMatched = 0;
          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: zeroScore,
            answered: false,
            responseMs: timeLimitMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });
        }
      }

      revealData = {
        format: 'order',
        correctOrder: [...question.items],
        explanation: question.explanation,
        exactMatchCount,
        fastestPlayerName,
        fastestTimeMs,
      };
    } else if (question.format === 'estimate') {
      const playerGuesses: EstimatePlayerGuess[] = [];
      let closestPlayerName: string | null = null;
      let closestDiff: number | null = null;

      for (const p of room.players.values()) {
        p.previousRank = p.rank;
        const ans = p.pendingAnswer;
        if (ans && ans.format === 'estimate') {
          const diff = Math.abs(ans.value - question.correctValue);
          const responseMs = p.pendingResponseMs ?? timeLimitMs;

          p.totalAnswered += 1;
          p.totalResponseTimeMs += responseMs;
          p.lastEstimateValue = ans.value;
          p.lastEstimateDiff = diff;

          const scoreRes = calculateEstimateScore({
            guessValue: ans.value,
            correctValue: question.correctValue,
            min: question.min,
            max: question.max,
            tolerance: question.tolerance,
            responseTimeMs: responseMs,
            timeLimitMs,
            previousStreak: p.streak,
            isDoublePoints,
            difficultyMultiplier,
          });

          const appliedDelta = this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: scoreRes,
            answered: true,
            responseMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });

          if (scoreRes.isCorrect) {
            p.correctCount += 1;
            if (fastestTimeMs === null || responseMs < fastestTimeMs) {
              fastestTimeMs = responseMs;
              fastestPlayerName = p.name;
            }
          }

          if (closestDiff === null || diff < closestDiff) {
            closestDiff = diff;
            closestPlayerName = p.name;
          }

          playerGuesses.push({
            playerId: p.id,
            playerName: p.name,
            avatar: p.avatar,
            value: ans.value,
            diff,
            points: appliedDelta,
          });
        } else {
          p.lastEstimateValue = null;
          p.lastEstimateDiff = null;
          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: zeroScore,
            answered: false,
            responseMs: timeLimitMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });
        }
      }

      playerGuesses.sort((a, b) => a.diff - b.diff);

      revealData = {
        format: 'estimate',
        correctValue: question.correctValue,
        tolerance: question.tolerance,
        unit: question.unit,
        min: question.min,
        max: question.max,
        explanation: question.explanation,
        playerGuesses,
        closestPlayerName,
        closestDiff,
        fastestPlayerName,
        fastestTimeMs,
      };
    } else {
      // Map pin drop reveal
      const playerPins: MapPlayerPin[] = [];
      let closestPlayerName: string | null = null;
      let closestDistanceKm: number | null = null;

      for (const p of room.players.values()) {
        p.previousRank = p.rank;
        const ans = p.pendingAnswer;
        if (ans && ans.format === 'map') {
          const distanceKm = haversineDistanceKm(
            ans.lat,
            ans.lng,
            question.targetLat,
            question.targetLng
          );
          const responseMs = p.pendingResponseMs ?? timeLimitMs;

          p.totalAnswered += 1;
          p.totalResponseTimeMs += responseMs;
          p.lastDistanceKm = distanceKm;

          const scoreRes = calculateMapScore({
            distanceKm,
            responseTimeMs: responseMs,
            timeLimitMs,
            previousStreak: p.streak,
            isDoublePoints,
            difficultyMultiplier,
          });

          const appliedDelta = this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: scoreRes,
            answered: true,
            responseMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });

          if (scoreRes.isCorrect) {
            p.correctCount += 1;
            if (fastestTimeMs === null || responseMs < fastestTimeMs) {
              fastestTimeMs = responseMs;
              fastestPlayerName = p.name;
            }
          }

          if (closestDistanceKm === null || distanceKm < closestDistanceKm) {
            closestDistanceKm = distanceKm;
            closestPlayerName = p.name;
          }

          playerPins.push({
            playerId: p.id,
            playerName: p.name,
            avatar: p.avatar,
            lat: ans.lat,
            lng: ans.lng,
            distanceKm,
            points: appliedDelta,
          });
        } else {
          p.lastDistanceKm = null;
          this.applyShowStyleScoring({
            room,
            player: p,
            baseScore: zeroScore,
            answered: false,
            responseMs: timeLimitMs,
            timeLimitMs,
            isDoublePoints,
            isJigsawImage: false,
          });
        }
      }

      playerPins.sort((a, b) => a.distanceKm - b.distanceKm);

      revealData = {
        format: 'map',
        targetLat: question.targetLat,
        targetLng: question.targetLng,
        targetPlaceName: question.targetPlaceName,
        targetCountry: question.targetCountry,
        explanation: question.explanation,
        playerPins,
        closestPlayerName,
        closestDistanceKm,
        fastestPlayerName,
        fastestTimeMs,
      };
    }

    this.recomputeRanks(room, true);

    room.phase = 'REVEAL';
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = room.phaseStartedAt + REVEAL_MS;
    room.reveal = revealData;

    this.broadcastState(room);

    room.phaseTimer = setTimeout(() => {
      this.enterLeaderboardOrFinish(room);
    }, REVEAL_MS);
  }

  private enterLeaderboardOrFinish(room: InternalRoom): void {
    const survivorDone =
      room.settings.showStyle === 'survivor' &&
      shouldEndSurvivorMatchEarly(Array.from(room.players.values()));

    if (room.currentRound >= room.questions.length || survivorDone) {
      this.enterFinished(room);
      return;
    }

    this.clearAllRoomTimers(room);
    room.phase = 'LEADERBOARD';
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = room.phaseStartedAt + LEADERBOARD_MS;

    this.broadcastState(room);

    room.phaseTimer = setTimeout(() => {
      this.enterGetReady(room, room.currentRound + 1);
    }, LEADERBOARD_MS);
  }

  private enterFinished(room: InternalRoom): void {
    this.clearAllRoomTimers(room);
    room.phase = 'FINISHED';
    room.phaseStartedAt = Date.now();
    room.phaseEndsAt = null;
    this.broadcastState(room);
  }

  private recomputeRanks(room: InternalRoom, keepPreviousRank: boolean): void {
    const ranked = computeShowRankedPlayers(
      Array.from(room.players.values()),
      room.settings.showStyle
    );
    for (const item of ranked) {
      const target = room.players.get(item.id);
      if (!target) continue;
      if (!keepPreviousRank) {
        target.previousRank = target.rank;
      }
      target.rank = item.rank;
    }
  }

  private clearPhaseTimer(room: InternalRoom): void {
    if (room.phaseTimer) {
      clearTimeout(room.phaseTimer);
      room.phaseTimer = null;
    }
  }

  private clearAllRoomTimers(room: InternalRoom): void {
    this.clearPhaseTimer(room);
    for (const t of room.botTimers) {
      clearTimeout(t);
    }
    room.botTimers = [];
  }

  private toPublicQuestion(room: InternalRoom, q: TriviaQuestion): PublicQuestion {
    if (q.format === 'choice') {
      return {
        id: q.id,
        format: 'choice',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        choices: q.choices,
      };
    }
    if (q.format === 'true_false') {
      return {
        id: q.id,
        format: 'true_false',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        statement: q.statement,
      };
    }
    if (q.format === 'image') {
      return {
        id: q.id,
        format: 'image',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        flagId: q.flagId,
        visualSpec: q.visualSpec,
        imageAlt: q.imageAlt,
        choices: q.choices,
      };
    }
    if (q.format === 'emoji') {
      return {
        id: q.id,
        format: 'emoji',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        emojiClue: q.emojiClue,
        clueHint: q.clueHint,
        choices: q.choices,
      };
    }
    if (q.format === 'order') {
      const shuffled = room.currentShuffledOrderItems ?? shuffleOrderItems(q.items);
      return {
        id: q.id,
        format: 'order',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        orderLabelStart: q.orderLabelStart,
        orderLabelEnd: q.orderLabelEnd,
        shuffledItems: shuffled.map((item) => ({ id: item.id, label: item.label })),
      };
    }
    if (q.format === 'estimate') {
      return {
        id: q.id,
        format: 'estimate',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        min: q.min,
        max: q.max,
        step: q.step,
        unit: q.unit,
      };
    }
    if (q.format === 'odd_one') {
      return {
        id: q.id,
        format: 'odd_one',
        category: q.category,
        difficulty: q.difficulty,
        prompt: q.prompt,
        items: q.items,
      };
    }
    return {
      id: q.id,
      format: 'map',
      category: q.category,
      difficulty: q.difficulty,
      prompt: q.prompt,
    };
  }

  private buildSnapshot(room: InternalRoom, viewerPlayerId?: string): RoomSnapshot {
    const currentQ = room.questions[room.currentRound - 1] ?? null;
    const activeQ =
      (room.phase === 'QUESTION' || room.phase === 'REVEAL') && currentQ
        ? this.toPublicQuestion(room, currentQ)
        : null;

    const ranked = computeShowRankedPlayers(
      Array.from(room.players.values()),
      room.settings.showStyle
    );
    const players: PlayerPublic[] = ranked.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      isHost: p.isHost,
      isBot: p.isBot,
      connected: p.connected,
      score: p.score,
      previousRank: p.previousRank,
      rank: p.rank,
      streak: p.streak,
      maxStreak: p.maxStreak,
      correctCount: p.correctCount,
      totalAnswered: p.totalAnswered,
      totalResponseTimeMs: p.totalResponseTimeMs,
      hasAnsweredCurrent: p.hasAnsweredCurrent,
      lastPointsEarned: p.lastPointsEarned,
      lastAnswerCorrect: p.lastAnswerCorrect,
      lastChoiceIndex: room.phase === 'REVEAL' ? p.lastChoiceIndex : null,
      lastTrueFalseValue: room.phase === 'REVEAL' ? p.lastTrueFalseValue : null,
      lastOrderMatched: room.phase === 'REVEAL' ? p.lastOrderMatched : null,
      lastOrderedIds: room.phase === 'REVEAL' ? p.lastOrderedIds : null,
      lastDistanceKm: room.phase === 'REVEAL' ? p.lastDistanceKm : null,
      lastEstimateValue: room.phase === 'REVEAL' ? p.lastEstimateValue : null,
      lastEstimateDiff: room.phase === 'REVEAL' ? p.lastEstimateDiff : null,
      prizeStep: p.prizeStep,
      safePrize: p.safePrize,
      lifelines: { ...p.lifelines },
      lives: p.lives,
      isEliminated: p.isEliminated,
      eliminatedRound: p.eliminatedRound,
      currentWagerPct: p.currentWagerPct,
      lastWagerDelta: room.phase === 'REVEAL' ? p.lastWagerDelta : null,
      lastJigsawMultiplier: room.phase === 'REVEAL' ? p.lastJigsawMultiplier : null,
    }));

    const viewer = viewerPlayerId ? room.players.get(viewerPlayerId) : undefined;
    const myLifelineState: ActiveLifelineState | null =
      viewer &&
      room.settings.showStyle === 'millionaire' &&
      (room.phase === 'QUESTION' || room.phase === 'REVEAL')
        ? {
            eliminatedChoices: [...viewer.roundLifelines.eliminatedChoices],
            audiencePoll: viewer.roundLifelines.audiencePoll
              ? [...viewer.roundLifelines.audiencePoll] as [number, number, number, number]
              : null,
            guruTip: viewer.roundLifelines.guruTip ? { ...viewer.roundLifelines.guruTip } : null,
          }
        : null;

    return {
      code: room.code,
      phase: room.phase,
      settings: { ...room.settings },
      players,
      currentRound: room.currentRound,
      totalRounds: room.questions.length || room.settings.roundCount,
      isDoublePoints:
        room.settings.showStyle !== 'millionaire' &&
        room.currentRound > 0 &&
        room.currentRound === (room.questions.length || room.settings.roundCount) &&
        (room.questions.length || room.settings.roundCount) >= 3,
      phaseStartedAt: room.phaseStartedAt,
      phaseEndsAt: room.phaseEndsAt,
      serverNow: Date.now(),
      nextQuestionFormat: currentQ ? currentQ.format : null,
      nextQuestionDifficulty: currentQ ? currentQ.difficulty : null,
      question: activeQ,
      reveal: room.reveal,
      myLifelineState,
      jigsawRevealOrder:
        room.phase === 'QUESTION' && room.currentJigsawOrder
          ? [...room.currentJigsawOrder]
          : null,
    };
  }

  private broadcastState(room: InternalRoom, excludePlayerId?: string): void {
    for (const player of room.players.values()) {
      if (player.isBot || !player.connected) continue;
      if (excludePlayerId && player.id === excludePlayerId) continue;
      this.broadcaster.sendToPlayer(player.id, {
        type: 'room:state',
        room: this.buildSnapshot(room, player.id),
      });
    }
  }
}
