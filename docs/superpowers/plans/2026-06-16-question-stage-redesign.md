# Question Stage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a centered 2D answer stage with self avatar feedback, opponent slots, vertical A-D choices, and delayed correct-answer reveal.

**Architecture:** Extract the question/result UI into a focused `QuestionStage` component. `App.tsx` keeps the last active question so the result event can reuse the same stage instead of switching to a separate result card. Styling lives in the existing `src/client/styles.css`.

**Tech Stack:** React, TypeScript, Vitest, Testing Library, Socket.IO client, CSS animations.

---

### Task 1: Add Failing QuestionStage Tests

**Files:**
- Create: `src/client/QuestionStage.test.tsx`
- Later create: `src/client/QuestionStage.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
import "@testing-library/jest-dom/vitest";
import { render, screen, within, act } from "@testing-library/react";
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/QuestionStage.test.tsx`

Expected: FAIL because `src/client/QuestionStage.tsx` does not exist.

### Task 2: Implement QuestionStage

**Files:**
- Create: `src/client/QuestionStage.tsx`
- Modify: `src/client/styles.css`

- [ ] **Step 1: Add the component**

Implement `QuestionStage` with props for `room`, `playerId`, `question`, `remainingMs`, `selectedOption`, optional `results`, and `onSubmitAnswer`.

- [ ] **Step 2: Add stage styles**

Add CSS for `question-stage`, `self-player-panel`, `answer-stage-center`, `opponent-slots`, vertical option buttons, `option-correct`, `option-wrong`, `avatar-correct`, and `avatar-wrong`.

- [ ] **Step 3: Run test to verify it passes**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/QuestionStage.test.tsx`

Expected: PASS.

### Task 3: Wire QuestionStage Into App

**Files:**
- Modify: `src/client/App.tsx`

- [ ] **Step 1: Preserve the last active question**

Add `lastQuestion` state. Set it on `game:question`. Do not clear it on `game:results` until the next question, lobby return, finish, or local reset.

- [ ] **Step 2: Replace question and result screens**

Use `QuestionStage` for both active questions and result display. The result screen should pass `results` and `question={lastQuestion}`.

- [ ] **Step 3: Keep final ranking unchanged**

Leave the existing finished screen and lobby flows intact.

- [ ] **Step 4: Run full tests**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test`

Expected: all tests pass.

### Task 4: Build and Browser Verify

**Files:**
- No additional source files unless verification finds a defect.

- [ ] **Step 1: Build production bundle**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js run build`

Expected: build succeeds.

- [ ] **Step 2: Verify in browser**

Start or reuse the local production server and inspect the question stage at a desktop and phone-sized viewport. Confirm no overlapping UI, vertical answer layout, self avatar panel, opponent slots, and result color timing.

- [ ] **Step 3: Commit implementation**

```bash
git add src/client/QuestionStage.tsx src/client/QuestionStage.test.tsx src/client/App.tsx src/client/styles.css docs/superpowers/plans/2026-06-16-question-stage-redesign.md
git commit -m "feat: redesign question stage"
```
