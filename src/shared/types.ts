export type RoomStatus = "lobby" | "question" | "results" | "finished";
export type QuestionCount = 5 | 8 | 10;
export type LobbyMode = "living-room" | "quiz" | "finished";
export type QuestionCategory = "文學" | "地理" | "生活" | "科學" | "生物" | "歷史" | "藝術" | "常識";

export interface PlayerPose {
  x: number;
  z: number;
  rotation: number;
}

export interface SeatState {
  index: number;
  occupantId: string | null;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface PublicQuestion {
  id: string;
  category: QuestionCategory;
  prompt: string;
  options: [string, string, string, string];
}

export interface Player {
  id: string;
  nickname: string;
  score: number;
  connected: boolean;
  isHost: boolean;
  pose: PlayerPose;
  seated: boolean;
  seatIndex: number | null;
  avatarColor: string;
}

export interface SubmittedAnswer {
  playerId: string;
  optionIndex: number;
  submittedAt: number;
}

export interface RoundPlayerResult {
  playerId: string;
  nickname: string;
  optionIndex: number | null;
  isCorrect: boolean;
  scoreEarned: number;
  totalScore: number;
  answeredInMs: number | null;
}

export interface RankingEntry {
  playerId: string;
  nickname: string;
  score: number;
  connected: boolean;
}

export interface PublicRoom {
  code: string;
  hostId: string;
  status: RoomStatus;
  lobbyMode: LobbyMode;
  players: Player[];
  seats: SeatState[];
  questionCount: QuestionCount;
  questionDurationMs: number;
  currentQuestionIndex: number;
  totalQuestions: number;
  rankings: RankingEntry[];
}

export interface ActiveQuestionPayload {
  room: PublicRoom;
  question: PublicQuestion;
  startedAt: number;
  serverNow: number;
  durationMs: number;
}

export interface ResultsPayload {
  room: PublicRoom;
  correctIndex: number;
  results: RoundPlayerResult[];
  rankings: RankingEntry[];
  isFinalQuestion: boolean;
}

export interface FinishedPayload {
  room: PublicRoom;
  rankings: RankingEntry[];
}

export interface CreateRoomPayload {
  nickname: string;
}

export interface JoinRoomPayload {
  roomCode: string;
  nickname: string;
}

export interface SetQuestionCountPayload {
  roomCode: string;
  questionCount: QuestionCount;
}

export interface StartGamePayload {
  roomCode: string;
}

export interface SubmitAnswerPayload {
  roomCode: string;
  optionIndex: number;
}

export interface NextQuestionPayload {
  roomCode: string;
}

export interface RestartGamePayload {
  roomCode: string;
}

export interface UpdatePlayerPosePayload {
  roomCode: string;
  pose: PlayerPose;
}

export interface SitPlayerPayload {
  roomCode: string;
  seatIndex: number;
}

export interface StandPlayerPayload {
  roomCode: string;
}

export interface ReturnToLobbyPayload {
  roomCode: string;
}
