# C2 Night Tech Lounge Design

## Goal

Upgrade the 3D waiting lobby from a functional glass living room into a high-end night-view quiz lounge. The target feeling is "a knowledge competition show before the match starts": polished, social, game-like, and readable on phones.

The chosen direction is C2: programmatic scene polish first, with room for a small number of `.glb` assets later. The first implementation should not require custom modeling from the user.

## Visual Direction

The lobby should feel like a premium glass lounge at night:

- Dark blue and near-black base colors.
- Cyan neon as the primary accent.
- Small purple-pink highlights for energy, used sparingly.
- A city night view outside the glass walls.
- A quiz-show display wall opposite the sofas.
- Four sofas arranged as guest seats, with subtle illuminated edges.
- Floor light strips that guide players toward seats without distracting from controls.

The scene should stay more refined than chaotic. It can look like a game lobby, but it should not become a noisy sci-fi arena.

## Scene Composition

The core layout remains unchanged:

- Four sofas in a row for players.
- A large display/TV wall opposite the sofas.
- Player avatars can move freely in the lounge.
- Seat interaction remains tied to camera direction and proximity.
- Host can start only after all connected players are seated.

The visual upgrade should add:

- Night city skyline beyond the glass.
- Tinted glass panels with subtle reflection-like highlights.
- Dark glossy floor with embedded light strips.
- More dimensional sofas: base, back, arms, cushions, and trim lighting.
- Quiz display wall with emissive edge lighting.
- Seat markers that feel integrated into the stage lighting.
- Optional environmental props such as low tables, side lights, or abstract planters. These should be skipped if they add visual clutter or mobile performance risk.

## Asset Strategy

Phase one should use Three.js primitives and materials already available in the project. This keeps the work fast, small, and mobile-friendly. Phase one should not introduce required `.glb` loading.

The design should leave clear insertion points for later `.glb` assets:

- `sofa.glb`
- `coffee-table.glb`
- `display-wall.glb`
- `plant-or-light.glb`
- future avatar model

Custom modeling is optional. If user-provided models are added later, they should be low-poly, exported as `.glb`, and tested on mobile before becoming required.

## Mobile Constraints

The game is intended to be operated on phones. Visual improvements must preserve:

- Fixed lower-left joystick behavior.
- Right-side drag camera control.
- Clear top room/progress HUD.
- Side player/seat status panel that does not overlap the joystick.
- Bottom sit/stand action area.
- Readable avatars and seat markers even with neon lighting.

The scene must still work when WebGL is unavailable by showing the existing fallback instead of a blank page.

## Implementation Boundaries

This project should not change:

- Room creation or invite flow.
- Multiplayer socket protocol.
- Scoring or question UI.
- Seating rules.
- Player count limit.

It may change:

- `LivingRoomScene` visual construction.
- Scene helper functions and material creation.
- Lobby CSS only if needed to support the improved presentation.
- Tests that verify fallback behavior, layout safety, and key scene construction contracts.

## Testing And Verification

Required verification for implementation:

- Run the lobby-related tests.
- Run the full test suite.
- Run the production build.
- Verify the lobby in a browser at desktop and mobile viewport sizes.
- Confirm HUD panels do not overlap the joystick.
- Confirm the WebGL fallback still renders a useful message if renderer creation fails.

If the local headless browser cannot create a WebGL context, document that limitation and verify fallback behavior there. Normal 3D visuals should then be checked in a regular browser or phone browser.

## Success Criteria

The upgrade is successful when:

- The waiting room immediately reads as a night-view quiz lounge.
- The sofas and display wall feel more premium and game-show-like.
- The scene still runs smoothly enough for mobile play.
- Controls remain understandable and unobstructed.
- Existing lobby behavior continues to work.
- The code remains structured so future `.glb` assets can be added without rewriting the lobby.
