import { QUESTION_BANK, toPublicQuestion } from "../shared/questions.js";
import { calculateQuestionScore } from "../shared/scoring.js";
import { QUESTION_CATEGORY_FILTERS } from "../shared/types.js";
import type {
  ActiveQuestionPayload,
  FinishedPayload,
  LobbyMode,
  Player,
  PlayerPose,
  PublicRoom,
  Question,
  QuestionCategoryFilter,
  QuestionCount,
  RankingEntry,
  ResultsPayload,
  RoundPlayerResult,
  SeatState,
  SubmittedAnswer,
  TelevisionProjection
} from "../shared/types.js";

interface GameStoreOptions {
  now?: () => number;
  random?: () => number;
}

interface InternalRoom {
  code: string;
  hostId: string;
  players: Map<string, Player>;
  status: PublicRoom["status"];
  lobbyMode: LobbyMode;
  seats: SeatState[];
  questionCount: QuestionCount;
  questionCategory: QuestionCategoryFilter;
  questionDurationMs: number;
  questions: Question[];
  currentQuestionIndex: number;
  roundStartedAt: number;
  answers: Map<string, SubmittedAnswer>;
  correctStreaks: Map<string, number>;
  lastRoundScores: RoundPlayerResult[];
  televisionProjection: TelevisionProjection | null;
}

interface ActiveQuestionWithAnswer extends ActiveQuestionPayload {
  correctIndex: number;
}

const DEFAULT_QUESTION_COUNT: QuestionCount = 8;
const DEFAULT_QUESTION_DURATION_MS = 10000;
const MAX_PLAYERS = 4;
const LOBBY_ROOM_SCALE = 3;
const LOBBY_ROOM_BOUNDS = {
  minX: -12.6,
  maxX: 12.6,
  minZ: -7.2,
  maxZ: 7.8
};
const AVATAR_COLORS = ["#2f6fed", "#f06a3a", "#21a67a", "#a855f7"];
const MIDDLE_SOFA_SPAWN_POSE: PlayerPose = { x: 0, z: -3.75, rotation: 0 };
const SPAWN_POSES: PlayerPose[] = [
  MIDDLE_SOFA_SPAWN_POSE,
  MIDDLE_SOFA_SPAWN_POSE,
  MIDDLE_SOFA_SPAWN_POSE,
  MIDDLE_SOFA_SPAWN_POSE
];

export class GameStore {
  private readonly rooms = new Map<string, InternalRoom>();
  private readonly questionBank: Question[];
  private readonly now: () => number;
  private readonly random: () => number;

  constructor(questionBank: Question[] = QUESTION_BANK, options: GameStoreOptions = {}) {
    this.questionBank = questionBank;
    this.now = options.now ?? Date.now;
    this.random = options.random ?? Math.random;
  }

  createRoom(socketId: string, nickname: string): { room: PublicRoom; player: Player } {
    const player = this.createPlayer(socketId, nickname, true, 0);
    const room: InternalRoom = {
      code: this.generateRoomCode(),
      hostId: socketId,
      players: new Map([[socketId, player]]),
      status: "lobby",
      lobbyMode: "living-room",
      seats: this.createSeats(),
      questionCount: DEFAULT_QUESTION_COUNT,
      questionCategory: "全部",
      questionDurationMs: DEFAULT_QUESTION_DURATION_MS,
      questions: [],
      currentQuestionIndex: -1,
      roundStartedAt: 0,
      answers: new Map(),
      correctStreaks: new Map(),
      lastRoundScores: [],
      televisionProjection: null
    };

    this.rooms.set(room.code, room);
    return { room: this.toPublicRoom(room), player };
  }

  joinRoom(roomCode: string, socketId: string, nickname: string): { room: PublicRoom; player: Player } {
    const room = this.requireRoom(roomCode);
    if (room.status !== "lobby") {
      throw new Error("遊戲已開始");
    }
    if (room.players.size >= MAX_PLAYERS) {
      throw new Error("房間已滿");
    }
    if (room.players.has(socketId)) {
      throw new Error("玩家已在房間中");
    }

    const player = this.createPlayer(socketId, nickname, false, room.players.size);
    room.players.set(socketId, player);
    return { room: this.toPublicRoom(room), player };
  }

  setQuestionCount(roomCode: string, socketId: string, questionCount: QuestionCount): PublicRoom {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "lobby") {
      throw new Error("遊戲開始後不能更改題數");
    }
    if (![5, 8, 10].includes(questionCount)) {
      throw new Error("題數必須是 5、8 或 10");
    }

    room.questionCount = questionCount;
    return this.toPublicRoom(room);
  }

  setQuestionCategory(
    roomCode: string,
    socketId: string,
    questionCategory: QuestionCategoryFilter
  ): PublicRoom {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "lobby") {
      throw new Error("遊戲開始後不能更改分類");
    }
    if (!QUESTION_CATEGORY_FILTERS.includes(questionCategory)) {
      throw new Error("題目分類不正確");
    }

    room.questionCategory = questionCategory;
    return this.toPublicRoom(room);
  }

  startGame(roomCode: string, socketId: string): ActiveQuestionWithAnswer {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "lobby") {
      throw new Error("遊戲已經開始");
    }
    if (this.connectedPlayers(room).length < 2) {
      throw new Error("至少需要 2 位玩家");
    }
    if (!this.allConnectedPlayersSeated(roomCode)) {
      throw new Error("所有玩家坐下後才能開始");
    }

    return this.startRoomGame(room);
  }

  allConnectedPlayersAnswered(roomCode: string): boolean {
    const room = this.requireRoom(roomCode);
    if (room.status !== "question") {
      return false;
    }

    const connectedPlayers = this.connectedPlayers(room);
    return connectedPlayers.length > 0 && connectedPlayers.every((player) => room.answers.has(player.id));
  }

  updatePlayerPose(roomCode: string, socketId: string, pose: PlayerPose): PublicRoom {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, socketId);
    if (room.lobbyMode !== "living-room" || player.seated) {
      return this.toPublicRoom(room);
    }

    player.pose = {
      x: this.clamp(pose.x, LOBBY_ROOM_BOUNDS.minX, LOBBY_ROOM_BOUNDS.maxX),
      z: this.clamp(pose.z, LOBBY_ROOM_BOUNDS.minZ, LOBBY_ROOM_BOUNDS.maxZ),
      rotation: Number.isFinite(pose.rotation) ? pose.rotation : player.pose.rotation
    };
    return this.toPublicRoom(room);
  }

  sitPlayer(roomCode: string, socketId: string, seatIndex: number): PublicRoom {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, socketId);
    if (room.lobbyMode !== "living-room") {
      throw new Error("目前不能坐下");
    }
    const seat = this.requireSeat(room, seatIndex);
    if (seat.occupantId && seat.occupantId !== socketId) {
      throw new Error("座位已被使用");
    }

    this.releasePlayerSeat(room, socketId);
    seat.occupantId = socketId;
    player.seated = true;
    player.seatIndex = seatIndex;
    player.pose = this.poseForSeat(seatIndex);
    return this.toPublicRoom(room);
  }

  standPlayer(roomCode: string, socketId: string): PublicRoom {
    const room = this.requireRoom(roomCode);
    this.requirePlayer(room, socketId);
    this.releasePlayerSeat(room, socketId);
    return this.toPublicRoom(room);
  }

  allConnectedPlayersSeated(roomCode: string): boolean {
    const room = this.requireRoom(roomCode);
    const connectedPlayers = this.connectedPlayers(room);
    return connectedPlayers.length >= 2 && connectedPlayers.every((player) => player.seated);
  }

  returnToLobby(roomCode: string, socketId: string): PublicRoom {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "finished") {
      throw new Error("遊戲結束後才能回到客廳");
    }

    this.resetRoomToLivingRoom(room);
    return this.toPublicRoom(room);
  }

  returnFinishedGameToLivingRoomWithProjection(
    roomCode: string,
    rankings: RankingEntry[],
    expiresAt: number
  ): PublicRoom {
    const room = this.requireRoom(roomCode);
    if (room.status !== "finished") {
      throw new Error("遊戲結束後才能回到客廳");
    }

    this.resetRoomToLivingRoom(room);
    room.televisionProjection = {
      mode: "rankings",
      rankings: rankings.map((entry) => ({ ...entry })),
      expiresAt
    };
    return this.toPublicRoom(room);
  }

  restartGame(roomCode: string, socketId: string): PublicRoom {
    return this.returnToLobby(roomCode, socketId);
  }

  private startRoomGame(room: InternalRoom): ActiveQuestionWithAnswer {
    for (const player of room.players.values()) {
      player.score = 0;
    }

    const availableQuestions =
      room.questionCategory === "全部"
        ? this.questionBank
        : this.questionBank.filter((question) => question.category === room.questionCategory);
    if (availableQuestions.length < room.questionCount) {
      throw new Error("此分類題目不足");
    }

    room.questions = this.shuffleQuestions(availableQuestions).slice(0, room.questionCount);
    room.currentQuestionIndex = 0;
    room.status = "question";
    room.lobbyMode = "quiz";
    room.roundStartedAt = this.now();
    room.answers.clear();
    room.correctStreaks.clear();
    room.lastRoundScores = [];
    room.televisionProjection = null;
    return this.toActiveQuestion(room);
  }

  submitAnswer(roomCode: string, socketId: string, optionIndex: number): PublicRoom {
    const room = this.requireRoom(roomCode);
    if (room.status !== "question") {
      throw new Error("目前不能作答");
    }
    if (!room.players.has(socketId)) {
      throw new Error("玩家不在房間中");
    }
    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) {
      throw new Error("答案選項不正確");
    }
    if (!room.answers.has(socketId)) {
      room.answers.set(socketId, {
        playerId: socketId,
        optionIndex,
        submittedAt: this.now()
      });
    }

    return this.toPublicRoom(room);
  }

  finishQuestion(roomCode: string): ResultsPayload {
    const room = this.requireRoom(roomCode);
    if (room.status !== "question") {
      throw new Error("目前沒有進行中的題目");
    }

    const question = this.currentQuestion(room);
    const results = Array.from(room.players.values()).map((player) => {
      const answer = room.answers.get(player.id);
      const answeredInMs = answer ? answer.submittedAt - room.roundStartedAt : null;
      const isCorrect =
        answer !== undefined &&
        answer.optionIndex === question.correctIndex &&
        answeredInMs !== null &&
        answeredInMs >= 0 &&
        answeredInMs < room.questionDurationMs;
      const correctStreak = isCorrect ? (room.correctStreaks.get(player.id) ?? 0) + 1 : 0;
      const scoreEarned = calculateQuestionScore({
        isCorrect,
        elapsedMs: answeredInMs ?? room.questionDurationMs,
        durationMs: room.questionDurationMs,
        correctStreak
      });

      room.correctStreaks.set(player.id, correctStreak);
      player.score += scoreEarned;
      return {
        playerId: player.id,
        nickname: player.nickname,
        optionIndex: answer?.optionIndex ?? null,
        isCorrect,
        scoreEarned,
        totalScore: player.score,
        answeredInMs: answer ? Math.max(0, answeredInMs ?? 0) : null
      };
    });

    room.lastRoundScores = results;
    const isFinalQuestion = room.currentQuestionIndex >= room.questions.length - 1;
    room.status = isFinalQuestion ? "finished" : "results";
    room.lobbyMode = isFinalQuestion ? "finished" : "quiz";

    return {
      room: this.toPublicRoom(room),
      correctIndex: question.correctIndex,
      results,
      rankings: this.getRankings(room),
      isFinalQuestion
    };
  }

  nextQuestion(roomCode: string, socketId: string): ActiveQuestionWithAnswer | FinishedPayload {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status === "finished") {
      return { room: this.toPublicRoom(room), rankings: this.getRankings(room) };
    }
    if (room.status !== "results") {
      throw new Error("目前不能前往下一題");
    }
    if (room.currentQuestionIndex >= room.questions.length - 1) {
      room.status = "finished";
      return { room: this.toPublicRoom(room), rankings: this.getRankings(room) };
    }

    room.currentQuestionIndex += 1;
    room.status = "question";
    room.lobbyMode = "quiz";
    room.roundStartedAt = this.now();
    room.answers.clear();
    room.lastRoundScores = [];
    return this.toActiveQuestion(room);
  }

  disconnectPlayer(socketId: string): PublicRoom | null {
    for (const room of this.rooms.values()) {
      const player = room.players.get(socketId);
      if (!player) {
        continue;
      }

      player.connected = false;
      this.releasePlayerSeat(room, socketId);
      if (room.hostId === socketId) {
        const nextHost = this.connectedPlayers(room)[0];
        if (nextHost) {
          room.hostId = nextHost.id;
          for (const roomPlayer of room.players.values()) {
            roomPlayer.isHost = roomPlayer.id === nextHost.id;
          }
        }
      }
      return this.toPublicRoom(room);
    }

    return null;
  }

  getPublicRoom(roomCode: string): PublicRoom {
    return this.toPublicRoom(this.requireRoom(roomCode));
  }

  getRoomCodeForPlayer(socketId: string): string | null {
    for (const room of this.rooms.values()) {
      if (room.players.has(socketId)) {
        return room.code;
      }
    }
    return null;
  }

  private createPlayer(socketId: string, nickname: string, isHost: boolean, avatarIndex: number): Player {
    const cleanNickname = nickname.trim();
    if (!cleanNickname) {
      throw new Error("請輸入暱稱");
    }

    return {
      id: socketId,
      nickname: cleanNickname.slice(0, 20),
      score: 0,
      connected: true,
      isHost,
      pose: SPAWN_POSES[avatarIndex % SPAWN_POSES.length],
      seated: false,
      seatIndex: null,
      avatarColor: AVATAR_COLORS[avatarIndex % AVATAR_COLORS.length]
    };
  }

  private requireRoom(roomCode: string): InternalRoom {
    const room = this.rooms.get(roomCode.trim().toUpperCase());
    if (!room) {
      throw new Error("找不到房間");
    }
    return room;
  }

  private requireHost(room: InternalRoom, socketId: string): void {
    if (room.hostId !== socketId) {
      throw new Error("只有房主可以操作");
    }
  }

  private requirePlayer(room: InternalRoom, socketId: string): Player {
    const player = room.players.get(socketId);
    if (!player) {
      throw new Error("玩家不在房間中");
    }
    return player;
  }

  private requireSeat(room: InternalRoom, seatIndex: number): SeatState {
    if (!Number.isInteger(seatIndex) || seatIndex < 0 || seatIndex >= room.seats.length) {
      throw new Error("座位不存在");
    }
    return room.seats[seatIndex];
  }

  private connectedPlayers(room: InternalRoom): Player[] {
    return Array.from(room.players.values()).filter((player) => player.connected);
  }

  private currentQuestion(room: InternalRoom): Question {
    const question = room.questions[room.currentQuestionIndex];
    if (!question) {
      throw new Error("找不到目前題目");
    }
    return question;
  }

  private shuffleQuestions(questions: Question[]): Question[] {
    const shuffled = [...questions];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(this.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  private toActiveQuestion(room: InternalRoom): ActiveQuestionWithAnswer {
    const question = this.currentQuestion(room);
    return {
      room: this.toPublicRoom(room),
      question: toPublicQuestion(question),
      correctIndex: question.correctIndex,
      startedAt: room.roundStartedAt,
      serverNow: this.now(),
      durationMs: room.questionDurationMs
    };
  }

  private toPublicRoom(room: InternalRoom): PublicRoom {
    return {
      code: room.code,
      hostId: room.hostId,
      status: room.status,
      lobbyMode: room.lobbyMode,
      players: Array.from(room.players.values()),
      seats: room.seats,
      questionCount: room.questionCount,
      questionCategory: room.questionCategory,
      questionDurationMs: room.questionDurationMs,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: room.questions.length || room.questionCount,
      rankings: this.getRankings(room),
      televisionProjection: room.televisionProjection
    };
  }

  private getRankings(room: InternalRoom): RankingEntry[] {
    return Array.from(room.players.values())
      .map((player) => ({
        playerId: player.id,
        nickname: player.nickname,
        score: player.score,
        connected: player.connected
      }))
      .sort((left, right) => right.score - left.score || left.nickname.localeCompare(right.nickname));
  }

  private createSeats(): SeatState[] {
    return Array.from({ length: MAX_PLAYERS }, (_value, index) => ({
      index,
      occupantId: null
    }));
  }

  private releasePlayerSeat(room: InternalRoom, socketId: string): void {
    for (const seat of room.seats) {
      if (seat.occupantId === socketId) {
        seat.occupantId = null;
      }
    }
    const player = room.players.get(socketId);
    if (player) {
      player.seated = false;
      player.seatIndex = null;
    }
  }

  private resetRoomToLivingRoom(room: InternalRoom): void {
    room.status = "lobby";
    room.lobbyMode = "living-room";
    room.questions = [];
    room.currentQuestionIndex = -1;
    room.roundStartedAt = 0;
    room.answers.clear();
    room.correctStreaks.clear();
    room.lastRoundScores = [];
    room.televisionProjection = null;
    room.seats = this.createSeats();
    let connectedIndex = 0;
    for (const player of room.players.values()) {
      player.score = 0;
      player.seated = false;
      player.seatIndex = null;
      player.pose = SPAWN_POSES[connectedIndex % SPAWN_POSES.length];
      connectedIndex += 1;
    }
  }

  private poseForSeat(seatIndex: number): PlayerPose {
    return {
      x: -6.75 + seatIndex * 4.5,
      z: -3.75,
      rotation: Math.PI
    };
  }

  private clamp(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.min(max, Math.max(min, value));
  }

  private generateRoomCode(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";

    do {
      code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    } while (this.rooms.has(code));

    return code;
  }
}
