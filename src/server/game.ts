import { QUESTION_BANK, toPublicQuestion } from "../shared/questions.js";
import { calculateQuestionScore } from "../shared/scoring.js";
import type {
  ActiveQuestionPayload,
  FinishedPayload,
  Player,
  PublicRoom,
  Question,
  QuestionCount,
  RankingEntry,
  ResultsPayload,
  RoundPlayerResult,
  SubmittedAnswer
} from "../shared/types.js";

interface GameStoreOptions {
  now?: () => number;
}

interface InternalRoom {
  code: string;
  hostId: string;
  players: Map<string, Player>;
  status: PublicRoom["status"];
  questionCount: QuestionCount;
  questionDurationMs: number;
  questions: Question[];
  currentQuestionIndex: number;
  roundStartedAt: number;
  answers: Map<string, SubmittedAnswer>;
  lastRoundScores: RoundPlayerResult[];
}

interface ActiveQuestionWithAnswer extends ActiveQuestionPayload {
  correctIndex: number;
}

const DEFAULT_QUESTION_COUNT: QuestionCount = 8;
const DEFAULT_QUESTION_DURATION_MS = 10000;
const MAX_PLAYERS = 4;

export class GameStore {
  private readonly rooms = new Map<string, InternalRoom>();
  private readonly questionBank: Question[];
  private readonly now: () => number;

  constructor(questionBank: Question[] = QUESTION_BANK, options: GameStoreOptions = {}) {
    this.questionBank = questionBank;
    this.now = options.now ?? Date.now;
  }

  createRoom(socketId: string, nickname: string): { room: PublicRoom; player: Player } {
    const player = this.createPlayer(socketId, nickname, true);
    const room: InternalRoom = {
      code: this.generateRoomCode(),
      hostId: socketId,
      players: new Map([[socketId, player]]),
      status: "lobby",
      questionCount: DEFAULT_QUESTION_COUNT,
      questionDurationMs: DEFAULT_QUESTION_DURATION_MS,
      questions: [],
      currentQuestionIndex: -1,
      roundStartedAt: 0,
      answers: new Map(),
      lastRoundScores: []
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

    const player = this.createPlayer(socketId, nickname, false);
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

  startGame(roomCode: string, socketId: string): ActiveQuestionWithAnswer {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "lobby") {
      throw new Error("遊戲已經開始");
    }
    if (this.connectedPlayers(room).length < 2) {
      throw new Error("至少需要 2 位玩家");
    }

    return this.startRoomGame(room);
  }

  restartGame(roomCode: string, socketId: string): ActiveQuestionWithAnswer {
    const room = this.requireRoom(roomCode);
    this.requireHost(room, socketId);
    if (room.status !== "finished") {
      throw new Error("遊戲結束後才能再玩一局");
    }
    if (this.connectedPlayers(room).length < 2) {
      throw new Error("至少需要 2 位玩家");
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

  private startRoomGame(room: InternalRoom): ActiveQuestionWithAnswer {
    for (const player of room.players.values()) {
      player.score = 0;
    }

    room.questions = this.questionBank.slice(0, room.questionCount);
    room.currentQuestionIndex = 0;
    room.status = "question";
    room.roundStartedAt = this.now();
    room.answers.clear();
    room.lastRoundScores = [];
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
      const scoreEarned = calculateQuestionScore({
        isCorrect,
        elapsedMs: answeredInMs ?? room.questionDurationMs,
        durationMs: room.questionDurationMs
      });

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

  private createPlayer(socketId: string, nickname: string, isHost: boolean): Player {
    const cleanNickname = nickname.trim();
    if (!cleanNickname) {
      throw new Error("請輸入暱稱");
    }

    return {
      id: socketId,
      nickname: cleanNickname.slice(0, 20),
      score: 0,
      connected: true,
      isHost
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
      players: Array.from(room.players.values()),
      questionCount: room.questionCount,
      questionDurationMs: room.questionDurationMs,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: room.questions.length || room.questionCount,
      rankings: this.getRankings(room)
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

  private generateRoomCode(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";

    do {
      code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    } while (this.rooms.has(code));

    return code;
  }
}
