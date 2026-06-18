import express from "express";
import { createServer } from "http";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { GameStore } from "./game.js";
import type {
  ActiveQuestionPayload,
  CreateRoomPayload,
  JoinRoomPayload,
  NextQuestionPayload,
  ReturnToLobbyPayload,
  RestartGamePayload,
  SetQuestionCategoryPayload,
  SetQuestionCountPayload,
  SitPlayerPayload,
  StartGamePayload,
  StandPlayerPayload,
  SubmitAnswerPayload,
  UpdatePlayerPosePayload
} from "../shared/types.js";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: true
  }
});
const gameStore = new GameStore();
const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST ?? "0.0.0.0";
const roundTimers = new Map<string, ReturnType<typeof setTimeout>>();
const nextQuestionTimers = new Map<string, ReturnType<typeof setTimeout>>();
const finalLobbyTimers = new Map<string, ReturnType<typeof setTimeout>>();
const RESULT_DELAY_MS = 3000;
const TELEVISION_RANKING_HOLD_MS = 30000;

app.set("trust proxy", 1);

app.get("/health", (_request, response) => {
  response.status(200).json({
    ok: true,
    service: "realtime-quiz-battle-web",
    uptime: process.uptime()
  });
});

function emitError(socketId: string, message: string) {
  io.to(socketId).emit("error:message", message);
}

function emitRoomUpdate(roomCode: string) {
  const room = gameStore.getPublicRoom(roomCode);
  io.to(roomCode).emit("room:update", room);
}

function emitLobbyUpdate(roomCode: string) {
  const room = gameStore.getPublicRoom(roomCode);
  io.to(roomCode).emit("lobby:update", room);
  io.to(roomCode).emit("room:update", room);
}

function handleSocketError(socketId: string, error: unknown) {
  const message = error instanceof Error ? error.message : "發生未知錯誤";
  emitError(socketId, message);
}

function clearRoundTimer(roomCode: string) {
  const timer = roundTimers.get(roomCode);
  if (timer) {
    clearTimeout(timer);
    roundTimers.delete(roomCode);
  }
}

function clearNextQuestionTimer(roomCode: string) {
  const timer = nextQuestionTimers.get(roomCode);
  if (timer) {
    clearTimeout(timer);
    nextQuestionTimers.delete(roomCode);
  }
}

function clearFinalLobbyTimer(roomCode: string) {
  const timer = finalLobbyTimers.get(roomCode);
  if (timer) {
    clearTimeout(timer);
    finalLobbyTimers.delete(roomCode);
  }
}

function finishRound(roomCode: string) {
  clearRoundTimer(roomCode);
  try {
    const results = gameStore.finishQuestion(roomCode);
    io.to(results.room.code).emit("game:results", results);
    io.to(results.room.code).emit("room:update", results.room);
    if (results.isFinalQuestion) {
      scheduleFinalLobbyReturn(results.room.code, results.rankings);
    } else {
      scheduleNextQuestion(results.room.code);
    }
  } catch {
    // The round may already be finished by a host action or disconnect cleanup.
  }
}

function scheduleFinalLobbyReturn(roomCode: string, rankings: ReturnType<GameStore["getPublicRoom"]>["rankings"]) {
  clearFinalLobbyTimer(roomCode);
  finalLobbyTimers.set(
    roomCode,
    setTimeout(() => {
      clearFinalLobbyTimer(roomCode);
      try {
        const projectionExpiresAt = Date.now() + TELEVISION_RANKING_HOLD_MS;
        const room = gameStore.returnFinishedGameToLivingRoomWithProjection(roomCode, rankings, projectionExpiresAt);
        io.to(room.code).emit("game:returnedToLobby", room);
        emitLobbyUpdate(room.code);
      } catch {
        // The room may have been restarted or removed before the final projection delay elapsed.
      }
    }, RESULT_DELAY_MS)
  );
}

function scheduleRoundFinish(roomCode: string, durationMs: number) {
  clearRoundTimer(roomCode);
  roundTimers.set(roomCode, setTimeout(() => finishRound(roomCode), durationMs + 250));
}

function scheduleNextQuestion(roomCode: string) {
  clearNextQuestionTimer(roomCode);
  nextQuestionTimers.set(
    roomCode,
    setTimeout(() => {
      clearNextQuestionTimer(roomCode);
      try {
        const room = gameStore.getPublicRoom(roomCode);
        const next = gameStore.nextQuestion(roomCode, room.hostId);
        if ("question" in next) {
          io.to(next.room.code).emit("game:question", toClientQuestionPayload(next));
          io.to(next.room.code).emit("room:update", next.room);
          scheduleRoundFinish(next.room.code, next.durationMs);
        } else {
          io.to(next.room.code).emit("game:finished", next);
          io.to(next.room.code).emit("room:update", next.room);
        }
      } catch {
        // The room may have been restarted or changed while the result delay elapsed.
      }
    }, RESULT_DELAY_MS)
  );
}

function toClientQuestionPayload(question: ActiveQuestionPayload & { correctIndex?: number }): ActiveQuestionPayload {
  const { correctIndex: _correctIndex, ...clientPayload } = question;
  return clientPayload;
}

io.on("connection", (socket) => {
  socket.on("room:create", (payload: CreateRoomPayload) => {
    try {
      const { room, player } = gameStore.createRoom(socket.id, payload.nickname);
      socket.join(room.code);
      socket.emit("room:created", { room, playerId: player.id });
      emitRoomUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("room:join", (payload: JoinRoomPayload) => {
    try {
      const { room, player } = gameStore.joinRoom(payload.roomCode, socket.id, payload.nickname);
      socket.join(room.code);
      socket.emit("room:joined", { room, playerId: player.id });
      emitRoomUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("room:setQuestionCount", (payload: SetQuestionCountPayload) => {
    try {
      const room = gameStore.setQuestionCount(payload.roomCode, socket.id, payload.questionCount);
      io.to(room.code).emit("room:update", room);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("room:setQuestionCategory", (payload: SetQuestionCategoryPayload) => {
    try {
      const room = gameStore.setQuestionCategory(payload.roomCode, socket.id, payload.questionCategory);
      io.to(room.code).emit("room:update", room);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("player:pose", (payload: UpdatePlayerPosePayload) => {
    try {
      const room = gameStore.updatePlayerPose(payload.roomCode, socket.id, payload.pose);
      socket.to(room.code).emit("lobby:update", room);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("player:sit", (payload: SitPlayerPayload) => {
    try {
      const room = gameStore.sitPlayer(payload.roomCode, socket.id, payload.seatIndex);
      emitLobbyUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("player:stand", (payload: StandPlayerPayload) => {
    try {
      const room = gameStore.standPlayer(payload.roomCode, socket.id);
      emitLobbyUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("game:start", (payload: StartGamePayload) => {
    try {
      clearNextQuestionTimer(payload.roomCode);
      clearFinalLobbyTimer(payload.roomCode);
      const question = gameStore.startGame(payload.roomCode, socket.id);
      io.to(question.room.code).emit("game:question", toClientQuestionPayload(question));
      emitRoomUpdate(question.room.code);
      scheduleRoundFinish(question.room.code, question.durationMs);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("answer:submit", (payload: SubmitAnswerPayload) => {
    try {
      const room = gameStore.submitAnswer(payload.roomCode, socket.id, payload.optionIndex);
      io.to(room.code).emit("room:update", room);
      if (gameStore.allConnectedPlayersAnswered(room.code)) {
        finishRound(room.code);
      }
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("game:nextQuestion", (payload: NextQuestionPayload) => {
    try {
      clearNextQuestionTimer(payload.roomCode);
      const next = gameStore.nextQuestion(payload.roomCode, socket.id);
      if ("question" in next) {
        io.to(next.room.code).emit("game:question", toClientQuestionPayload(next));
        io.to(next.room.code).emit("room:update", next.room);
        scheduleRoundFinish(next.room.code, next.durationMs);
      } else {
        io.to(next.room.code).emit("game:finished", next);
        io.to(next.room.code).emit("room:update", next.room);
      }
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("game:restart", (payload: RestartGamePayload) => {
    try {
      clearRoundTimer(payload.roomCode);
      clearNextQuestionTimer(payload.roomCode);
      clearFinalLobbyTimer(payload.roomCode);
      const room = gameStore.restartGame(payload.roomCode, socket.id);
      io.to(room.code).emit("game:returnedToLobby", room);
      emitLobbyUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("game:returnToLobby", (payload: ReturnToLobbyPayload) => {
    try {
      clearRoundTimer(payload.roomCode);
      clearNextQuestionTimer(payload.roomCode);
      clearFinalLobbyTimer(payload.roomCode);
      const room = gameStore.returnToLobby(payload.roomCode, socket.id);
      io.to(room.code).emit("game:returnedToLobby", room);
      emitLobbyUpdate(room.code);
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("disconnect", () => {
    const roomCode = gameStore.getRoomCodeForPlayer(socket.id);
    const room = gameStore.disconnectPlayer(socket.id);
    if (roomCode && room) {
      io.to(roomCode).emit("room:update", room);
    }
  });
});

if (process.env.NODE_ENV === "production") {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const clientDist = path.resolve(__dirname, "../../client");
  app.use(express.static(clientDist));
  app.get("/favicon.ico", (_request, response) => {
    response.status(204).end();
  });
  app.use((_request, response) => {
    response.sendFile(path.join(clientDist, "index.html"));
  });
}

httpServer.listen(PORT, HOST, () => {
  console.log(`Quiz battle server listening on ${HOST}:${PORT}`);
});
