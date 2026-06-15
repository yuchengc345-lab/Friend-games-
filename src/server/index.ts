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
  SetQuestionCountPayload,
  StartGamePayload,
  SubmitAnswerPayload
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
const roundTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emitError(socketId: string, message: string) {
  io.to(socketId).emit("error:message", message);
}

function emitRoomUpdate(roomCode: string) {
  const room = gameStore.getPublicRoom(roomCode);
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

function finishRound(roomCode: string) {
  clearRoundTimer(roomCode);
  try {
    const results = gameStore.finishQuestion(roomCode);
    io.to(results.room.code).emit("game:results", results);
    io.to(results.room.code).emit("room:update", results.room);
    if (results.isFinalQuestion) {
      io.to(results.room.code).emit("game:finished", {
        room: results.room,
        rankings: results.rankings
      });
    }
  } catch {
    // The round may already be finished by a host action or disconnect cleanup.
  }
}

function scheduleRoundFinish(roomCode: string, durationMs: number) {
  clearRoundTimer(roomCode);
  roundTimers.set(roomCode, setTimeout(() => finishRound(roomCode), durationMs + 250));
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

  socket.on("game:start", (payload: StartGamePayload) => {
    try {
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
    } catch (error) {
      handleSocketError(socket.id, error);
    }
  });

  socket.on("game:nextQuestion", (payload: NextQuestionPayload) => {
    try {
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
  app.use((_request, response) => {
    response.sendFile(path.join(clientDist, "index.html"));
  });
}

httpServer.listen(PORT, () => {
  console.log(`Quiz battle server listening on http://127.0.0.1:${PORT}`);
});
