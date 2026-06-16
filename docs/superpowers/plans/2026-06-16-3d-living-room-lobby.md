# 3D Living Room Lobby Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Three.js living-room lobby where multiplayer avatars can move, sit on sofas, and unlock the existing 2D quiz only after every connected player is seated.

**Architecture:** Extend the current `GameStore` room model with lobby pose and seat state, then add Socket.IO lobby events. Keep Three.js isolated in `src/client/lobby/*` so the existing quiz flow stays readable.

**Tech Stack:** TypeScript, React, Three.js, Socket.IO, Vitest, Vite.

---

## File Structure

- Modify `package.json`: add `three`.
- Modify `src/shared/types.ts`: add lobby pose, seat, and lobby event payload types.
- Modify `src/server/game.ts`: add pose, seating, lobby readiness, and return-to-lobby behavior.
- Modify `src/server/game.test.ts`: add TDD coverage for seating and game-start gating.
- Modify `src/server/index.ts`: add `player:pose`, `player:sit`, `player:stand`, and `game:returnToLobby`.
- Create `src/client/lobby/lobbyTypes.ts`: client-only scene constants and types.
- Create `src/client/lobby/controls.ts`: keyboard, pointer, and virtual joystick helpers.
- Create `src/client/lobby/LivingRoomScene.tsx`: Three.js scene, avatars, sofa seats, TV, camera, and input.
- Create `src/client/lobby/LivingRoomLobby.tsx`: lobby UI around the Three.js scene.
- Modify `src/client/App.tsx`: route room/lobby state into the new 3D lobby and return from final screen.
- Modify `src/client/styles.css`: full-screen 3D lobby layout and controls.

## Task 1: Server Lobby State

- [ ] Write failing tests for seating, occupied-seat rejection, standing, disconnect seat release, start-game gating, and return-to-lobby.
- [ ] Run `npm test -- src/server/game.test.ts` and confirm the new tests fail.
- [ ] Extend shared/server types and `GameStore` until tests pass.
- [ ] Run `npm test -- src/server/game.test.ts`.

## Task 2: Socket.IO Lobby Events

- [ ] Add socket handlers for `player:pose`, `player:sit`, `player:stand`, and `game:returnToLobby`.
- [ ] Broadcast `lobby:update` and `room:update` after pose/seating changes.
- [ ] Keep `game:restart` as a compatibility alias that returns everyone to the lobby.
- [ ] Run `npm test`.

## Task 3: Three.js Client Lobby

- [ ] Install `three`.
- [ ] Create `LivingRoomScene` with floor, walls, 4 sofas, TV, simple avatars, nickname labels, camera, and interaction marker.
- [ ] Create controls for keyboard movement, mobile joystick, and camera drag.
- [ ] Create `LivingRoomLobby` with readiness list, host start button, sit/stand controls, and room code.
- [ ] Integrate lobby into `App.tsx`, preserving existing 2D quiz screens.

## Task 4: Verification

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Start production server.
- [ ] Verify `http://127.0.0.1:3001` and `/socket.io` respond.
- [ ] If browser control is available, verify canvas is nonblank and the lobby UI is visible; otherwise report the browser-control limitation and provide the running local URL.
- [ ] Commit the completed implementation.
