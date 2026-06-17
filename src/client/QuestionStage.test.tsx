import "@testing-library/jest-dom/vitest";
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import QuestionStage from "./QuestionStage";
import type { ActiveQuestionPayload, PublicRoom, ResultsPayload } from "../shared/types";

const room: PublicRoom = {
  code: "ROOM12",
  hostId: "host",
  status: "question",
  lobbyMode: "quiz",
  players: [
    {
      id: "host",
      nickname: "自己",
      score: 40,
      connected: true,
      isHost: true,
      pose: { x: 0, z: 0, rotation: 0 },
      seated: true,
      seatIndex: 0,
      avatarColor: "#ef4444"
    },
    {
      id: "friend-1",
      nickname: "朋友一",
      score: 20,
      connected: true,
      isHost: false,
      pose: { x: 0, z: 0, rotation: 0 },
      seated: true,
      seatIndex: 1,
      avatarColor: "#3b82f6"
    }
  ],
  seats: [],
  questionCount: 5,
  questionDurationMs: 15000,
  currentQuestionIndex: 0,
  totalQuestions: 5,
  rankings: [
    { playerId: "host", nickname: "自己", score: 40, connected: true },
    { playerId: "friend-1", nickname: "朋友一", score: 20, connected: true }
  ]
};

const question: ActiveQuestionPayload = {
  room,
  question: {
    id: "q1",
    category: "生活",
    prompt: "哪一個方式最能減少冰箱耗電？",
    options: ["熱食直接放入", "保持適當空隙", "門一直開著", "塞滿到無縫"]
  },
  startedAt: 1000,
  serverNow: 1000,
  durationMs: 15000
};

function resultPayload(correctIndex: number, selfOption: number): ResultsPayload {
  return {
    room: { ...room, status: "results" },
    correctIndex,
    isFinalQuestion: false,
    rankings: room.rankings,
    results: [
      {
        playerId: "host",
        nickname: "自己",
        optionIndex: selfOption,
        isCorrect: selfOption === correctIndex,
        scoreEarned: selfOption === correctIndex ? 80 : 0,
        totalScore: selfOption === correctIndex ? 120 : 40,
        answeredInMs: 2400
      },
      {
        playerId: "friend-1",
        nickname: "朋友一",
        optionIndex: 0,
        isCorrect: correctIndex === 0,
        scoreEarned: correctIndex === 0 ? 70 : 0,
        totalScore: correctIndex === 0 ? 90 : 20,
        answeredInMs: 3000
      }
    ]
  };
}

describe("QuestionStage", () => {
  it("centers the prompt with vertical A-D choices and side player panels", () => {
    render(
      <QuestionStage
        room={room}
        playerId="host"
        question={question}
        remainingMs={11000}
        selectedOption={null}
        onSubmitAnswer={() => undefined}
      />
    );

    expect(screen.getByRole("heading", { name: "哪一個方式最能減少冰箱耗電？" })).toBeInTheDocument();
    const options = screen.getAllByRole("button", { name: /選項/ });
    expect(options.map((option) => option.textContent)).toEqual([
      "A熱食直接放入",
      "B保持適當空隙",
      "C門一直開著",
      "D塞滿到無縫"
    ]);
    expect(screen.getByTestId("self-player-panel")).toHaveTextContent("自己");
    expect(screen.getByTestId("opponent-slots")).toHaveTextContent("朋友一");
    expect(screen.getByTestId("opponent-slots")).toHaveTextContent("空位");
  });

  it("marks a correct selected answer green and animates the self avatar", () => {
    render(
      <QuestionStage
        room={room}
        playerId="host"
        question={question}
        remainingMs={0}
        selectedOption={1}
        results={resultPayload(1, 1)}
        onSubmitAnswer={() => undefined}
      />
    );

    expect(screen.getByTestId("self-avatar")).toHaveClass("avatar-correct");
    expect(screen.getByRole("button", { name: "選項 B 保持適當空隙" })).toHaveClass("option-correct");
  });

  it("marks a wrong selected answer red before revealing the correct answer after one second", () => {
    vi.useFakeTimers();
    render(
      <QuestionStage
        room={room}
        playerId="host"
        question={question}
        remainingMs={0}
        selectedOption={0}
        results={resultPayload(1, 0)}
        onSubmitAnswer={() => undefined}
      />
    );

    expect(screen.getByTestId("self-avatar")).toHaveClass("avatar-wrong");
    expect(screen.getByRole("button", { name: "選項 A 熱食直接放入" })).toHaveClass("option-wrong");
    expect(screen.getByRole("button", { name: "選項 B 保持適當空隙" })).not.toHaveClass("option-correct");

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole("button", { name: "選項 B 保持適當空隙" })).toHaveClass("option-correct");
    vi.useRealTimers();
  });

  it("shows explicit mobile avatar result states for self and opponents", () => {
    render(
      <QuestionStage
        room={room}
        playerId="host"
        question={question}
        remainingMs={0}
        selectedOption={1}
        results={resultPayload(0, 1)}
        onSubmitAnswer={() => undefined}
      />
    );

    expect(screen.getByTestId("self-avatar")).toHaveAttribute("aria-label", "自己的回答狀態：答錯");
    expect(screen.getByTestId("self-avatar-state")).toHaveTextContent("答錯");
    expect(screen.getByTestId("opponent-avatar-friend-1")).toHaveClass("mini-avatar-correct");
    expect(screen.getByTestId("opponent-avatar-friend-1")).toHaveAttribute("aria-label", "朋友一：答對");
  });
});
