import { describe, expect, it } from "vitest";
import { GameStore } from "./game.js";
import { QUESTION_BANK } from "../shared/questions.js";
import type { Question } from "../shared/types.js";

describe("GameStore", () => {
  it("creates a room with a host and a 6-character room code", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });

    const result = store.createRoom("socket-host", "Host");

    expect(result.room.code).toMatch(/^[A-Z0-9]{6}$/);
    expect(result.player.isHost).toBe(true);
    expect(result.room.players).toHaveLength(1);
    expect(result.room.players[0].nickname).toBe("Host");
  });

  it("spawns lobby players at the midpoint between the two middle sofas", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");
    const joined = store.joinRoom(created.room.code, "socket-2", "Two");

    const spawnPose = { x: 0, z: -3.75, rotation: 0 };
    expect(created.player.pose).toEqual(spawnPose);
    expect(joined.player.pose).toEqual(spawnPose);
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
    expect(() => store.startGame(created.room.code, "socket-host")).toThrow("所有玩家坐下後才能開始");

    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    const question = store.startGame(created.room.code, "socket-host");
    expect(question.question.options).toHaveLength(4);
    expect(question.room.status).toBe("question");
    expect(question.room.totalQuestions).toBe(8);
  });

  it("adds a base score plus speed score for a correct answer", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    const question = store.startGame(created.room.code, "socket-host");
    now = 3500;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    now = 11000;
    const results = store.finishQuestion(created.room.code);

    const hostResult = results.results.find((result) => result.playerId === "socket-host");
    expect(hostResult?.scoreEarned).toBe(85);
    expect(results.room.rankings[0].playerId).toBe("socket-host");
  });

  it("adds a consecutive correct answer bonus and resets it after a wrong answer", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    let question = store.startGame(created.room.code, "socket-host");
    now = 4000;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    now = 11000;
    let results = store.finishQuestion(created.room.code);
    expect(results.results.find((result) => result.playerId === "socket-host")?.scoreEarned).toBe(82);

    now = 12000;
    const second = store.nextQuestion(created.room.code, "socket-host");
    if (!("question" in second)) throw new Error("Expected second question");
    question = second;
    now = 15000;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    now = 22000;
    results = store.finishQuestion(created.room.code);
    expect(results.results.find((result) => result.playerId === "socket-host")?.scoreEarned).toBe(87);

    now = 23000;
    const third = store.nextQuestion(created.room.code, "socket-host");
    if (!("question" in third)) throw new Error("Expected third question");
    question = third;
    now = 26000;
    store.submitAnswer(created.room.code, "socket-host", (question.correctIndex + 1) % 4);
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    now = 33000;
    results = store.finishQuestion(created.room.code);
    expect(results.results.find((result) => result.playerId === "socket-host")?.scoreEarned).toBe(0);

    now = 34000;
    const fourth = store.nextQuestion(created.room.code, "socket-host");
    if (!("question" in fourth)) throw new Error("Expected fourth question");
    question = fourth;
    now = 37000;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    now = 44000;
    results = store.finishQuestion(created.room.code);
    expect(results.results.find((result) => result.playerId === "socket-host")?.scoreEarned).toBe(82);
  });

  it("shuffles questions before starting a round", () => {
    const questions = QUESTION_BANK.slice(0, 8);
    const store = new GameStore(questions, { now: () => 1000, random: () => 0 });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    const question = store.startGame(created.room.code, "socket-host");

    expect(question.question.id).not.toBe(questions[0].id);
    expect(question.room.totalQuestions).toBe(5);
  });

  it("lets the host choose a question category and only draws questions from it", () => {
    const categoryQuestions: Question[] = [
      ...Array.from({ length: 6 }, (_value, index) => ({
        id: `science-${index}`,
        category: "科學" as const,
        prompt: `科學題目 ${index}`,
        options: ["正確", "錯誤一", "錯誤二", "錯誤三"] as [string, string, string, string],
        correctIndex: 0
      })),
      ...Array.from({ length: 6 }, (_value, index) => ({
        id: `literature-${index}`,
        category: "文學" as const,
        prompt: `文學題目 ${index}`,
        options: ["正確", "錯誤一", "錯誤二", "錯誤三"] as [string, string, string, string],
        correctIndex: 0
      }))
    ];
    const store = new GameStore(categoryQuestions, { now: () => 1000, random: () => 0 });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    const configured = store.setQuestionCategory(created.room.code, "socket-host", "科學");
    expect(configured.questionCategory).toBe("科學");

    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    let question = store.startGame(created.room.code, "socket-host");
    expect(question.question.category).toBe("科學");
    expect(question.room.questionCategory).toBe("科學");
    expect(question.room.totalQuestions).toBe(5);

    for (let index = 1; index < 5; index += 1) {
      store.finishQuestion(created.room.code);
      const next = store.nextQuestion(created.room.code, "socket-host");
      if (!("question" in next)) throw new Error("Expected another category question");
      question = next;
      expect(question.question.category).toBe("科學");
    }
  });

  it("sorts final rankings by total score descending", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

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

  it("detects when all connected players have answered", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.joinRoom(created.room.code, "socket-3", "Three");
    store.disconnectPlayer("socket-3");
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    const question = store.startGame(created.room.code, "socket-host");
    expect(store.allConnectedPlayersAnswered(created.room.code)).toBe(false);

    now = 1500;
    store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
    expect(store.allConnectedPlayersAnswered(created.room.code)).toBe(false);

    now = 2000;
    store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
    expect(store.allConnectedPlayersAnswered(created.room.code)).toBe(true);
  });

  it("reserves and releases sofa seats for lobby players", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    const seated = store.sitPlayer(created.room.code, "socket-host", 0);
    expect(seated.seats[0].occupantId).toBe("socket-host");
    expect(seated.players.find((player) => player.id === "socket-host")?.seated).toBe(true);

    expect(() => store.sitPlayer(created.room.code, "socket-2", 0)).toThrow("座位已被使用");

    const standing = store.standPlayer(created.room.code, "socket-host");
    expect(standing.seats[0].occupantId).toBeNull();
    expect(standing.players.find((player) => player.id === "socket-host")?.seated).toBe(false);
  });

  it("updates lobby player poses while keeping them inside room bounds", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");

    const moved = store.updatePlayerPose(created.room.code, "socket-host", { x: 99, z: -99, rotation: 1.25 });
    const movedHost = moved.players.find((player) => player.id === "socket-host");

    expect(movedHost?.pose).toEqual({ x: 12.6, z: -7.2, rotation: 1.25 });

    store.sitPlayer(created.room.code, "socket-host", 0);
    const seatedMove = store.updatePlayerPose(created.room.code, "socket-host", { x: 1.5, z: 1.5, rotation: 0 });
    const seatedHost = seatedMove.players.find((player) => player.id === "socket-host");

    expect(seatedHost?.pose).toEqual({ x: -6.75, z: -3.75, rotation: Math.PI });
  });

  it("releases a player's sofa seat when they disconnect", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    store.sitPlayer(created.room.code, "socket-2", 1);
    const room = store.disconnectPlayer("socket-2");

    expect(room?.seats[1].occupantId).toBeNull();
    expect(room?.players.find((player) => player.id === "socket-2")?.seated).toBe(false);
  });

  it("requires all connected players to be seated before starting the quiz", () => {
    const store = new GameStore(QUESTION_BANK, { now: () => 1000 });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");

    expect(store.allConnectedPlayersSeated(created.room.code)).toBe(false);
    expect(() => store.startGame(created.room.code, "socket-host")).toThrow("所有玩家坐下後才能開始");

    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    expect(store.allConnectedPlayersSeated(created.room.code)).toBe(true);
    const question = store.startGame(created.room.code, "socket-host");
    expect(question.room.status).toBe("question");
    expect(question.room.lobbyMode).toBe("quiz");
  });

  it("returns a finished game to the living room and clears seating before the next round", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    let question = store.startGame(created.room.code, "socket-host");
    for (let round = 0; round < 5; round += 1) {
      now += 500;
      store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
      now += 500;
      store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
      now += 10000;
      store.finishQuestion(created.room.code);
      if (round < 4) {
        now += 1000;
        const next = store.nextQuestion(created.room.code, "socket-host");
        if (!("question" in next)) {
          throw new Error("Expected another question");
        }
        question = next;
      }
    }

    const lobby = store.returnToLobby(created.room.code, "socket-host");
    expect(lobby.status).toBe("lobby");
    expect(lobby.lobbyMode).toBe("living-room");
    expect(lobby.players.every((player) => player.score === 0 && !player.seated)).toBe(true);
    expect(lobby.seats.every((seat) => seat.occupantId === null)).toBe(true);
    expect(lobby.players.map((player) => player.pose)).toEqual([
      { x: 0, z: -3.75, rotation: 0 },
      { x: 0, z: -3.75, rotation: 0 }
    ]);
  });

  it("returns a finished game to the living room with a temporary television ranking projection", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    let question = store.startGame(created.room.code, "socket-host");
    let finalRankings = question.room.rankings;
    for (let round = 0; round < 5; round += 1) {
      now += 500;
      store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
      now += 500;
      store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
      now += 10000;
      const results = store.finishQuestion(created.room.code);
      finalRankings = results.rankings;
      if (round < 4) {
        now += 1000;
        const next = store.nextQuestion(created.room.code, "socket-host");
        if (!("question" in next)) {
          throw new Error("Expected another question");
        }
        question = next;
      }
    }

    expect(finalRankings[0].score).toBeGreaterThan(0);
    const lobby = store.returnFinishedGameToLivingRoomWithProjection(created.room.code, finalRankings, 43000);

    expect(lobby.status).toBe("lobby");
    expect(lobby.lobbyMode).toBe("living-room");
    expect(lobby.players.every((player) => player.score === 0 && !player.seated)).toBe(true);
    expect(lobby.televisionProjection).toEqual({
      mode: "rankings",
      rankings: finalRankings,
      expiresAt: 43000
    });
    expect(lobby.televisionProjection?.rankings[0].score).toBeGreaterThan(0);
  });

  it("restarts a finished game in the same room with the same players and reset scores", () => {
    let now = 1000;
    const store = new GameStore(QUESTION_BANK, { now: () => now });
    const created = store.createRoom("socket-host", "Host");
    store.joinRoom(created.room.code, "socket-2", "Two");
    store.setQuestionCount(created.room.code, "socket-host", 5);
    store.sitPlayer(created.room.code, "socket-host", 0);
    store.sitPlayer(created.room.code, "socket-2", 1);

    let question = store.startGame(created.room.code, "socket-host");
    for (let round = 0; round < 5; round += 1) {
      now += 500;
      store.submitAnswer(created.room.code, "socket-host", question.correctIndex);
      now += 500;
      store.submitAnswer(created.room.code, "socket-2", question.correctIndex);
      now += 10000;
      store.finishQuestion(created.room.code);
      if (round < 4) {
        now += 1000;
        const next = store.nextQuestion(created.room.code, "socket-host");
        if (!("question" in next)) {
          throw new Error("Expected another question");
        }
        question = next;
      }
    }

    expect(store.getPublicRoom(created.room.code).status).toBe("finished");
    expect(store.getPublicRoom(created.room.code).rankings[0].score).toBeGreaterThan(0);

    now += 1000;
    const restarted = store.restartGame(created.room.code, "socket-host");
    expect(restarted.code).toBe(created.room.code);
    expect(restarted.players).toHaveLength(2);
    expect(restarted.players.every((player) => player.score === 0 && !player.seated)).toBe(true);
    expect(restarted.status).toBe("lobby");
    expect(restarted.lobbyMode).toBe("living-room");
  });
});
