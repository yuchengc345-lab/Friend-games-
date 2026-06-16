# Lobby Visual Upgrade Design

## Goal

Upgrade the 3D waiting room into a glass-view quiz lounge that feels clearer, richer, and more game-ready on mobile. The lobby should keep the existing flow: players join a room, move their avatars, sit on one of four sofas, and the host starts only after everyone is seated.

## Selected Direction

Use a hybrid of:

- **Glass-view living room:** large transparent walls with simple outdoor scenery beyond the room.
- **Quiz lounge:** a stronger main TV wall, subtle light strips, seat status lighting, and a more energetic pre-game atmosphere.

The result should feel like friends gathering in a high-rise glass lounge before joining a knowledge competition.

## In Scope

- Improve the 3D room appearance without adding a heavy physics system.
- Replace the current simple sofas with more detailed sofas that include seats, backs, arms, and small cushion accents.
- Add stylized outdoor scenery visible through the glass, such as distant hills, sky, and simplified city silhouettes.
- Upgrade the TV area into a quiz-ready display wall.
- Add visible seat state indicators for empty, occupied, and nearby seats.
- Improve mobile HUD clarity for room code, seating progress, player readiness, joystick, camera hint, and sit/stand action.
- Preserve current multiplayer behavior and room rules.

## Out Of Scope

- Realistic character animation or ragdoll physics.
- Asset-heavy 3D models or downloaded texture packs.
- Voice chat, emotes, chat messages, or avatar customization.
- Changing the quiz scoring, question bank, or answer screen.
- Public deployment changes.

## 3D Scene Design

The existing `LivingRoomScene` remains the owner of Three.js room rendering. The room should still be lightweight geometry built in code.

The upgraded scene should include:

- A warmer floor material with a large rug between sofas and TV.
- Three glass walls with clearer framing and a view beyond them.
- A simple scenery layer outside the room, using low-poly hills, sky color, and optional city blocks.
- Four sofas aligned toward the TV, each built from multiple simple meshes: seat base, back, arms, and cushion highlights.
- A larger TV or display wall that reads like a quiz screen, not just a black rectangle.
- Light strips or panels around the TV wall to create a quiz-lounge mood.
- Seat markers near each sofa, using small colored disks or glows:
  - empty: neutral
  - occupied: green or player color
  - nearby/current target: bright accent

## Lobby HUD Design

Use the current overlay pattern, but make it more mobile-first and state-focused.

Top HUD:

- Room code remains visible.
- Copy link remains accessible.
- Seating progress is prominent, for example `3 / 4 已就座`.

Side HUD:

- Compact player readiness list.
- Each row shows player color, nickname, host marker, and state: seated, moving, or offline.
- On small screens this panel should stay scrollable and not block the sit button.

Bottom HUD:

- Left side remains the fixed virtual joystick.
- Bottom or lower-right action area shows the current action:
  - `坐下` when near an available sofa
  - `站起來` when seated
  - disabled state when not near a sofa
- Add a short camera hint such as `拖曳右側轉鏡頭` in the lobby overlay.

Host start state:

- If not everyone is seated, show who still needs to sit.
- If everyone is seated, make the host start button visually ready.
- The first implementation can show a ready state instead of adding a full countdown timer.

## Data And Behavior

No new server data is required for the first version. The visual states can be derived from existing room data:

- `room.players`
- `player.connected`
- `player.seated`
- `player.seatIndex`
- `room.seats`
- `nearbySeatIndex`
- `isHost`

The client should not change the rules for starting a game. It should only make the existing rule easier to understand.

## Mobile Constraints

The lobby must remain comfortable on phone screens:

- Controls must not overlap important player or seat information.
- Text should be short and scannable.
- HUD panels should use stable dimensions and scrolling where needed.
- The 3D scene should avoid expensive materials, large textures, or excessive mesh counts.
- Camera drag and joystick behavior should remain unchanged unless a bug appears during verification.

## Testing And Verification

Add or update tests where practical for React-rendered lobby UI:

- Seating progress is shown.
- Player readiness text reflects seated and unseated states.
- Host start button remains disabled until all connected players are seated.
- Nearby sofa action still renders correctly.

Manual browser verification should cover:

- Desktop lobby renders nonblank.
- Mobile viewport shows joystick, sit/stand action, room code, and seating progress without overlap.
- Avatars, sofas, TV wall, glass walls, and scenery are visible.
- Existing sit, stand, and start-game interactions still work.

## Implementation Notes

Keep the implementation scoped:

- Prefer adding small scene helper functions in `LivingRoomScene.tsx` rather than importing a 3D asset pipeline.
- Keep color choices varied but restrained: sky/glass tones, warm floor/rug, blue seating, and accent lights.
- Avoid decorative UI cards inside cards.
- Preserve current room and socket APIs.

