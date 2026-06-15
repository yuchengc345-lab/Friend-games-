# Realtime Quiz Battle Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable remote multiplayer quiz web MVP with 2-4 player rooms, timed 4-option questions, score-by-speed answers worth up to 100 points, and final rankings after 5-10 questions.

**Architecture:** Use one TypeScript project with a React/Vite client and Node/Express/Socket.IO server. Keep game rules in a small shared module so tests can verify scoring and room behavior without a browser.

**Tech Stack:** TypeScript, React, Vite, Node.js, Express, Socket.IO, Vitest, Testing Library, CSS.

---

## File Structure

- `package.json`: scripts and dependencies for client, server, tests, and build.
- `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`: TypeScript and Vite setup.
- `index.html`: client entry document.
- `src/shared/types.ts`: shared question, player, room, event, and result types.
- `src/shared/scoring.ts`: pure scoring helpers.
- `src/shared/questions.ts`: built-in question bank.
- `src/server/game.ts`: in-memory room/game state machine.
- `src/server/index.ts`: Express and Socket.IO server.
- `src/client/main.tsx`: React entrypoint.
- `src/client/App.tsx`: app shell and socket-driven screens.
- `src/client/styles.css`: responsive visual layout.
- `src/shared/scoring.test.ts`: unit tests for score calculation.
- `src/server/game.test.ts`: unit tests for room creation, joining, answering, and ranking.

## Task 1: Project Scaffold And Dependencies

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`

- [ ] **Step 1: Add package metadata and scripts**

Create `package.json` with:

```json
{
  "name": "realtime-quiz-battle-web",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "concurrently \"npm:dev:server\" \"npm:dev:client\"",
    "dev:client": "vite --host 127.0.0.1 --port 5174",
    "dev:server": "tsx watch src/server/index.ts",
    "build": "tsc -p tsconfig.node.json && vite build",
    "start": "node dist/server/index.js",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "concurrently": "latest",
    "express": "latest",
    "socket.io": "latest",
    "socket.io-client": "latest",
    "tsx": "latest",
    "vite": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@types/express": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Add TypeScript config**

Create `tsconfig.json` with:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src/client", "src/shared", "vite.config.ts"]
}
```

Create `tsconfig.node.json` with:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "src",
    "types": ["node"]
  },
  "include": ["src/server", "src/shared"]
}
```

- [ ] **Step 3: Add Vite config and HTML entry**

Create `vite.config.ts` with:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/socket.io": {
        target: "http://127.0.0.1:3001",
        ws: true
      }
    }
  },
  test: {
    environment: "jsdom",
    globals: true
  }
});
```

Create `index.html` with:

```html
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>生活智慧對戰</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/client/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and dependencies install successfully.

## Task 2: Shared Types, Questions, And Scoring

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/shared/questions.ts`
- Create: `src/shared/scoring.ts`
- Create: `src/shared/scoring.test.ts`

- [ ] **Step 1: Write scoring tests**

Create `src/shared/scoring.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { calculateQuestionScore } from "./scoring";

describe("calculateQuestionScore", () => {
  it("returns 100 for an immediate correct answer", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 0, durationMs: 10000 })).toBe(100);
  });

  it("returns a lower score for slower correct answers", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 2500, durationMs: 10000 })).toBe(75);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9000, durationMs: 10000 })).toBe(10);
  });

  it("returns at least 1 for a correct answer before time ends", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9999, durationMs: 10000 })).toBe(1);
  });

  it("returns 0 for wrong, late, or invalid answers", () => {
    expect(calculateQuestionScore({ isCorrect: false, elapsedMs: 1000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 10000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 1000, durationMs: 0 })).toBe(0);
  });
});
```

- [ ] **Step 2: Run scoring test and verify it fails**

Run: `npm test -- src/shared/scoring.test.ts`

Expected: FAIL because `src/shared/scoring.ts` does not exist.

- [ ] **Step 3: Add shared types, questions, and scoring implementation**

Create `src/shared/types.ts` with exported room, player, question, answer, and Socket.IO payload types. Create `src/shared/questions.ts` with at least 16 original general-knowledge and life-knowledge multiple-choice questions. Create `src/shared/scoring.ts` with `calculateQuestionScore()` using `Math.ceil(100 * remainingMs / durationMs)` and clamping correct in-time answers to `1..100`.

- [ ] **Step 4: Run scoring test and verify it passes**

Run: `npm test -- src/shared/scoring.test.ts`

Expected: PASS.

## Task 3: Server Game State

**Files:**
- Create: `src/server/game.ts`
- Create: `src/server/game.test.ts`

- [ ] **Step 1: Write game state tests**

Create tests that assert:

- creating a room creates a host and 6-character room code;
- joining accepts players 2-4 and rejects the fifth player;
- starting a game requires the host and at least 2 players;
- submitting a correct answer adds a speed-based score;
- final ranking sorts by total score descending.

- [ ] **Step 2: Run game tests and verify they fail**

Run: `npm test -- src/server/game.test.ts`

Expected: FAIL because `src/server/game.ts` does not exist.

- [ ] **Step 3: Implement game state**

Create `src/server/game.ts` with a `GameStore` class exposing `createRoom()`, `joinRoom()`, `setQuestionCount()`, `startGame()`, `submitAnswer()`, `finishQuestion()`, `nextQuestion()`, `disconnectPlayer()`, and `getPublicRoom()`. Keep all state in memory and make server time authoritative.

- [ ] **Step 4: Run game tests and verify they pass**

Run: `npm test -- src/server/game.test.ts`

Expected: PASS.

## Task 4: Socket.IO Server

**Files:**
- Create: `src/server/index.ts`

- [ ] **Step 1: Implement Express and Socket.IO server**

Create a server on `PORT` or `3001`. Wire Socket.IO events:

- `room:create`
- `room:join`
- `room:setQuestionCount`
- `game:start`
- `answer:submit`
- `game:nextQuestion`

Broadcast authoritative room snapshots and game events from `GameStore`.

- [ ] **Step 2: Add production static serving**

In production mode, serve `dist/client` and fall back to `index.html` for browser routes.

- [ ] **Step 3: Run server type build**

Run: `npm run build`

Expected: TypeScript server build and Vite client build complete.

## Task 5: React Client

**Files:**
- Create: `src/client/main.tsx`
- Create: `src/client/App.tsx`
- Create: `src/client/styles.css`

- [ ] **Step 1: Build client app shell**

Create React state for nickname, room code, local player id, room snapshot, active question, round results, final rankings, and error messages.

- [ ] **Step 2: Build Home and Lobby screens**

Home supports creating a room or joining a room by code. Lobby shows room code, share link, players, question count selector for the host, and start button.

- [ ] **Step 3: Build Question screen**

Question screen shows countdown, prompt, 4 fixed-size answer buttons, submitted state, and current scores. After submitting, buttons lock.

- [ ] **Step 4: Build Results and Final screens**

Results screen shows correct answer, player answers, round scores, current ranking, and host-only next button. Final screen shows total-score ranking.

- [ ] **Step 5: Add responsive styling**

Use CSS that works on desktop and mobile, with stable button sizes and no overlapping text.

## Task 6: Verification

**Files:**
- Modify as needed based on test and browser findings.

- [ ] **Step 1: Run all automated tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: client and server build successfully.

- [ ] **Step 3: Run local dev server**

Run: `npm run dev`

Expected: client available at `http://127.0.0.1:5174`, server at `http://127.0.0.1:3001`.

- [ ] **Step 4: Browser smoke test**

Open two browser contexts, create a room as host, join as second player, start an 8-question game, answer at least one question from both players, advance to results, and verify rankings update.

- [ ] **Step 5: Commit implementation**

Run:

```bash
git add package.json package-lock.json tsconfig.json tsconfig.node.json vite.config.ts index.html src docs
git commit -m "feat: build realtime quiz battle MVP"
```
