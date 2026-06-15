# Round Flow Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve game pacing by automatically resolving and advancing rounds when all connected players answer, and let the same room start another game after final rankings.

**Architecture:** Keep `GameStore` as the authoritative state machine. The Socket.IO server schedules result and next-question timers, while React only displays the current server state and exposes a host-only rematch command.

**Tech Stack:** TypeScript, React, Socket.IO, Vitest.

---

## Task 1: State Machine Tests

**Files:**
- Modify: `src/server/game.test.ts`
- Modify: `src/server/game.ts`

- [ ] Add tests that prove all connected players answering can be detected.
- [ ] Add tests that prove a finished room can restart with the same players and reset scores.
- [ ] Implement the minimal `allConnectedPlayersAnswered()` and `restartGame()` server logic.
- [ ] Run `npm test -- src/server/game.test.ts`.

## Task 2: Socket Flow

**Files:**
- Modify: `src/server/index.ts`

- [ ] After every accepted answer, finish the question immediately when all connected players answered.
- [ ] After non-final results, automatically start the next question after a short result delay.
- [ ] Add `game:restart` for host-only rematches in the same room.
- [ ] Keep the existing timer fallback for players who do not answer.

## Task 3: Client Flow

**Files:**
- Modify: `src/client/App.tsx`

- [ ] Remove the host-only next-question action from the results screen.
- [ ] Show that the next question advances automatically.
- [ ] Add a host-only `再玩一局` button on the final screen.
- [ ] Show waiting copy for non-host players on the final screen.

## Task 4: Verification

**Files:**
- Modify as needed based on verification.

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Start the production server and verify `http://127.0.0.1:3001` and `/socket.io` respond.
