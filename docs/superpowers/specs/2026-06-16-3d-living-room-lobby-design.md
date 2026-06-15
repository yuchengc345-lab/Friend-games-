# 3D Living Room Lobby Design

## Goal

Add a 3D living-room lobby before the existing quiz game. Players can join the same room, see simple controllable avatars with nicknames above them, move around a living room, sit on sofas, and start the existing 2D quiz once every connected player is seated.

## Confirmed Direction

- The lobby should feel like a playful shared 3D space, inspired by the idea of friends gathering before a game.
- It should not copy any existing game's branding, character designs, levels, art style, animations, or physics behavior.
- The first version does not need a complex physics engine.
- The quiz itself remains the existing 2D answer flow.
- The 3D lobby is a pre-game and between-games staging area.

## User Experience

1. A host creates a room.
2. The host enters a 3D living room as a simple avatar.
3. Other players join the room and appear in the same living room.
4. Each avatar has the player's nickname above their head.
5. The living room has 4 sofa seats arranged side by side, facing a TV.
6. Players can move their avatar with a virtual joystick or keyboard controls.
7. Players can rotate the camera by dragging on the screen or using pointer movement on desktop.
8. When a player is near an empty sofa seat and facing it, a `坐下` action appears.
9. A seated player snaps to that sofa position and is marked ready.
10. When all connected players are seated, the host can start the game.
11. Starting the game switches everyone to the current 2D quiz screen.
12. After the game ends, players can return to the same living room and start another round without rejoining.

## MVP Scope

### 3D Scene

- Use Three.js for the 3D scene.
- Use simple geometry for the room:
  - floor
  - back and side walls
  - 4 sofa seats
  - TV stand or wall-mounted TV
  - basic lighting
- Keep the scene full-bleed or primary-screen, not inside a decorative card.
- Avoid high-detail assets in the MVP.

### Avatars

- Use simple placeholder avatars:
  - capsule, cylinder, or low-poly block person
  - distinct color per player
  - nickname label above avatar
- No ragdoll physics.
- No grabbing, pushing, climbing, jumping, falling, or object manipulation in the MVP.
- Movement should feel responsive but simple.

### Controls

- Mobile:
  - virtual joystick for movement
  - drag gesture for camera rotation
  - `坐下` button when seat interaction is available
- Desktop:
  - WASD or arrow keys for movement
  - mouse/pointer drag for camera rotation
  - click button or keyboard action to sit

### Multiplayer Sync

The server remains authoritative for room state. Clients send intent and lightweight pose updates.

New server-tracked per-player fields:

- position: `x`, `z`
- rotation: yaw angle
- seated: boolean
- seatIndex: 0-3 or null
- avatarColor

New room fields:

- lobbyMode: `living-room`, `quiz`, or `finished`
- seats: 4 seat states with occupant player id or null

Socket events:

- `player:pose` for movement and facing updates
- `player:sit` to request sitting in a seat
- `player:stand` to leave a seat
- `lobby:update` to broadcast player poses and seat states
- `game:returnToLobby` after a finished quiz when the host chooses to return everyone to the living room

The server validates:

- seat index exists
- seat is empty or already occupied by the same player
- player is in the room
- player cannot occupy two seats
- game cannot start unless all connected players are seated

### Start Condition

The existing host start button moves from the simple lobby into the 3D living room UI.

The host can start only when:

- at least 2 connected players are in the room
- every connected player has `seated = true`
- the room is not already in quiz mode

If not ready, the UI shows which players still need to sit.

## Integration With Existing Quiz

The 3D lobby does not replace the quiz. It wraps the current flow:

- Home screen remains for create/join.
- After room creation or join, users enter `LivingRoomLobby`.
- `game:start` switches the client from 3D lobby to existing question/results/final screens.
- Final screen keeps `再玩一局`.
- `再玩一局` should return players to the 3D lobby first, reset seated state, then require everyone to sit again before starting.

## Client Architecture

Add focused client modules:

- `src/client/lobby/LivingRoomLobby.tsx`
  - owns the 3D lobby UI and high-level lobby interactions
- `src/client/lobby/LivingRoomScene.tsx`
  - owns Three.js scene setup, render loop, camera, room geometry, avatars, and seat markers
- `src/client/lobby/controls.ts`
  - pointer, keyboard, and virtual joystick input helpers
- `src/client/lobby/lobbyTypes.ts`
  - client-only types for scene pose, seat prompts, and control state

Keep the current 2D quiz screens in `App.tsx` initially. If `App.tsx` becomes too large, extract quiz screens after the lobby works.

## Server Architecture

Extend `GameStore` rather than creating a separate lobby store. Room, player, seating, and quiz state belong together.

Add methods:

- `updatePlayerPose(roomCode, playerId, pose)`
- `sitPlayer(roomCode, playerId, seatIndex)`
- `standPlayer(roomCode, playerId)`
- `allConnectedPlayersSeated(roomCode)`
- `returnToLobby(roomCode, hostId)`

Modify:

- `startGame()` to require seated players.
- `restartGame()` to return everyone to the living room, clear all seats, reset scores, and require players to sit again before the next quiz round.

## Visual Style For MVP

The MVP should be readable and simple:

- neutral living-room colors
- clear sofa positions
- clear player labels
- TV as an obvious focal object
- seats highlighted when available
- occupied seats visibly different

Final art style, character form, animations, and personality are deferred.

## Error Handling

- If a player disconnects while seated, their seat is released.
- If the host disconnects, host transfers to the next connected player as currently supported.
- If a player tries to sit in an occupied seat, the server rejects the action and returns a clear error.
- If the host tries to start before everyone is seated, the server rejects the action and identifies that not all players are seated.
- If a player joins while a quiz is already running, keep current behavior: joining active games is not allowed in the MVP.

## Testing And Verification

Automated tests:

- seating a player reserves a seat
- two players cannot occupy the same seat
- standing releases the seat
- disconnecting releases the seat
- game start fails until all connected players are seated
- game start succeeds once all connected players are seated
- restart returns players to the lobby and clears seating state

Manual verification:

- Create a room and enter the 3D living room.
- Join from a second browser session.
- Move both avatars and confirm positions update.
- Sit both avatars on different sofas.
- Confirm host start becomes available only after all connected players sit.
- Start the game and confirm it switches to the existing 2D quiz.
- Finish the game and confirm users can return to the 3D lobby without rejoining.

## Risks

- Three.js scene and React state can become tangled if not separated.
- Mobile controls can feel awkward if virtual joystick and camera drag compete for touch events.
- Network pose updates can be noisy; throttle client pose sends to a reasonable rate.
- Full 3D browser testing may require screenshot and canvas-pixel verification because a blank canvas can pass ordinary DOM checks.

## Deferred Ideas

- Better character art.
- Sitting animation.
- TV displaying quiz previews.
- Emotes.
- Room decorations.
- Avatar customization.
- More precise collision.
- Public remote sharing.
