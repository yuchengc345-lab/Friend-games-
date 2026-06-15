import { describe, expect, it } from "vitest";
import { GameStore } from "./game.js";
import { QUESTION_BANK } from "../shared/questions.js";

describe("GameStore", () => {
  it("creates a room with a host and a 6-character room code", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });

    const result = store.createRoom("socket-host", "Host");

    expect(result.room.code).toMatch(/^[A-Z0-9]{6}$/);
    expect(result.player.isHost).toBe(true);
    expect(result.room.players).toHaveLength(1);
    expect(result.room.players[0].nickname).toBe("Host");
  });

  it("accepts up to 4 players and rejects a fifth player", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");

    store.joinRoom(created.room.code, "socket-2", "Two");
    store.joinRoom(created.room.code, "socket-3", "Three");
    store.joinRoom(created.room.code, "socket-4", "Four");

    expect(() => store.joinRoom(created.room.code, "socket-5", "Five")).toThrow("房間已滿");
    expect(store.getPublicRoom(created.room.code).players).toHaveLength(4);
  });

  it("requires the host and at least 2 players to start a game", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");

    expect(() => store.startGame(created.room.code, "socket-host")).toThrow("至少需要 2 位玩家");

    store.joinRoom(created.room.code, "socket-2", "Two");
    expect(() => store.startGame(created.room.code, "socket-2")).toThrow("只有房主可以操作");

    const question = store.startGame(created.room.code, "socket-host");
    expect(question.question.options).toHaveLength(4);
    expect(question.room.status).toBe("question");
    expect(question.room.totalQuestions).toBe(8);
  });

  it("adds a speed-based score for a correct answer", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    const question = store.startGame(created.room.code, "socket-host");
    now = 3500;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    now = 11000;
    const results = store.finishQuestion(created.room.code);

    const hostResult = results.results.find((result) => result.playerId === "socket-host");
    expect(hostResult?.scoreEarned).toBe(75);
    expect(results.room.rankings[0].playerId).toBe("socket-host");
  });

  it("sorts final rankings by total score descending", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    const question = store.startGame(created.room.code, "socket-host");
    now = 1500;
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    now = 3000;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    now = 11000;
    const results = store.finishQuestion(created.room.code);

    expect(results.rankings[0].playerId).toBe("socket-2");
    expect(results.rankings[0].score).toBeGreaterThan(results.rankings[1].score);
  });
});
