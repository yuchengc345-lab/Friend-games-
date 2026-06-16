# Lobby Visual Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the waiting room into a mobile-friendly glass-view quiz lounge with clearer readiness status and richer 3D scenery.

**Architecture:** Keep the existing socket and room data model unchanged. Improve `LivingRoomLobby` for state presentation, improve `LivingRoomScene` with lightweight Three.js geometry helpers, and update CSS for mobile-safe HUD layout. Add React tests for derived lobby UI behavior; verify the 3D visual work with build and browser checks.

**Tech Stack:** React, TypeScript, Three.js, Vitest, Testing Library, CSS.

---

## File Structure

- `src/client/lobby/LivingRoomLobby.test.tsx`: new unit tests for lobby HUD state and actions. Mock `LivingRoomScene` so tests do not initialize WebGL.
- `src/client/lobby/LivingRoomLobby.tsx`: derive lobby readiness labels, seating progress, host ready state, player color chips, and camera hint text.
- `src/client/lobby/LivingRoomScene.tsx`: add code-built scenery, detailed sofas, quiz TV wall, rug, light strips, and dynamic seat markers.
- `src/client/styles.css`: refine HUD visual hierarchy, mobile panel placement, player rows, seat pills, camera hint, and lobby action area.

## Task 1: Add Lobby HUD Tests

**Files:**
- Create: `src/client/lobby/LivingRoomLobby.test.tsx`

- [ ] **Step 1: Write tests for lobby readiness UI**

Create `src/client/lobby/LivingRoomLobby.test.tsx` with:

```tsx
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import type { PublicRoom } from "../../shared/types";
import LivingRoomLobby from "./LivingRoomLobby";

vi.mock("./LivingRoomScene", () => ({
  default: () => <div data-testid="living-room-scene" />
}));

const baseRoom: PublicRoom = {
  code: "A1B2C3",
  hostId: "host",
  status: "lobby",
  lobbyMode: "living-room",
  questionCount: 5,
  questionDurationMs: 15000,
  currentQuestionIndex: 0,
  totalQuestions: 5,
  rankings: [],
  seats: [
    { index: 0, occupantId: "host" },
    { index: 1, occupantId: null },
    { index: 2, occupantId: null },
    { index: 3, occupantId: null }
  ],
  players: [
    {
      id: "host",
      nickname: "自己",
      score: 0,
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
      score: 0,
      connected: true,
      isHost: false,
      pose: { x: 1, z: 0, rotation: 0 },
      seated: false,
      seatIndex: null,
      avatarColor: "#3b82f6"
    },
    {
      id: "friend-2",
      nickname: "朋友二",
      score: 0,
      connected: false,
      isHost: false,
      pose: { x: 2, z: 0, rotation: 0 },
      seated: false,
      seatIndex: null,
      avatarColor: "#f59e0b"
    }
  ]
};

const noop = () => undefined;

function renderLobby(room: PublicRoom = baseRoom, overrides: Partial<ComponentProps<typeof LivingRoomLobby>> = {}) {
  return render(
    <LivingRoomLobby
      room={room}
      playerId="host"
      isHost
      shareLink="http://localhost:3001/?room=A1B2C3"
      nearbySeatIndex={null}
      onNearbySeatChange={noop}
      onPose={noop}
      onSit={noop}
      onStand={noop}
      onSetQuestionCount={noop}
      onStart={noop}
      onCopyLink={noop}
      {...overrides}
    />
  );
}

describe("LivingRoomLobby", () => {
  it("shows seating progress, camera hint, and player readiness states", () => {
    renderLobby();

    expect(screen.getByText("1 / 2 已就座")).toBeInTheDocument();
    expect(screen.getByText("拖曳右側轉鏡頭")).toBeInTheDocument();
    expect(screen.getByText("自己")).toBeInTheDocument();
    expect(screen.getByText(/房主 · 已就座/)).toBeInTheDocument();
    expect(screen.getByText("朋友一")).toBeInTheDocument();
    expect(screen.getByText("移動中")).toBeInTheDocument();
    expect(screen.getByText("朋友二")).toBeInTheDocument();
    expect(screen.getByText("離線")).toBeInTheDocument();
  });

  it("keeps the host start button disabled until all connected players are seated", () => {
    renderLobby();

    expect(screen.getByRole("button", { name: "開始遊戲" })).toBeDisabled();
    expect(screen.getByText("還需要坐下：朋友一")).toBeInTheDocument();
  });

  it("shows a ready host start state when every connected player is seated", () => {
    const readyRoom: PublicRoom = {
      ...baseRoom,
      seats: [
        { index: 0, occupantId: "host" },
        { index: 1, occupantId: "friend-1" },
        { index: 2, occupantId: null },
        { index: 3, occupantId: null }
      ],
      players: baseRoom.players.map((player) =>
        player.id === "friend-1" ? { ...player, seated: true, seatIndex: 1 } : player
      )
    };

    renderLobby(readyRoom);

    expect(screen.getByText("2 / 2 已就座")).toBeInTheDocument();
    expect(screen.getByText("全員就座，可以開始")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "開始遊戲" })).toBeEnabled();
  });

  it("shows the sit action when the current player is near an empty sofa", () => {
    const standingRoom: PublicRoom = {
      ...baseRoom,
      seats: baseRoom.seats.map((seat) => (seat.index === 0 ? { ...seat, occupantId: null } : seat)),
      players: baseRoom.players.map((player) =>
        player.id === "host" ? { ...player, seated: false, seatIndex: null } : player
      )
    };

    renderLobby(standingRoom, { nearbySeatIndex: 2 });

    expect(screen.getByText("沙發 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "坐下" })).toBeEnabled();
  });
});
```

- [ ] **Step 2: Run the new test and verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomLobby.test.tsx
```

Expected: FAIL because `LivingRoomLobby` does not yet render `1 / 2 已就座`, `拖曳右側轉鏡頭`, `移動中`, or `全員就座，可以開始`.

- [ ] **Step 3: Commit the failing test**

```bash
git add src/client/lobby/LivingRoomLobby.test.tsx
git commit -m "test: cover lobby readiness hud"
```

## Task 2: Upgrade Lobby HUD State

**Files:**
- Modify: `src/client/lobby/LivingRoomLobby.tsx`
- Modify: `src/client/styles.css`
- Test: `src/client/lobby/LivingRoomLobby.test.tsx`

- [ ] **Step 1: Add derived lobby labels and readiness state**

In `LivingRoomLobby.tsx`, after `unseatedPlayers`, add:

```tsx
  const seatedCount = connectedPlayers.filter((player) => player.seated).length;
  const seatingProgress = `${seatedCount} / ${connectedPlayers.length} 已就座`;
  const hostReadyText = allSeated ? "全員就座，可以開始" : "等待所有人坐下";
```

- [ ] **Step 2: Replace the top HUD content**

Change the top HUD to include seating progress:

```tsx
      <div className="lobby-hud lobby-hud-top">
        <div>
          <p className="eyebrow">玻璃景觀競賽休息室</p>
          <h2>房間 {room.code}</h2>
        </div>
        <div className="lobby-top-actions">
          <span className={allSeated ? "ready-badge ready" : "ready-badge"}>{seatingProgress}</span>
          <button onClick={onCopyLink}>複製連結</button>
        </div>
      </div>
```

- [ ] **Step 3: Replace each player row status text**

Inside the player list map, replace the current `<small>` contents with:

```tsx
              <span className="player-color-dot" style={{ background: player.avatarColor }} aria-hidden="true" />
              <span>{player.nickname}</span>
              <small>
                {player.isHost ? "房主 · " : ""}
                {player.connected ? (player.seated ? "已就座" : "移動中") : "離線"}
              </small>
```

The row should contain the color dot before the nickname. Keep `key={player.id}` unchanged.

- [ ] **Step 4: Add camera hint and host ready text**

Below the seat status block, add:

```tsx
        <div className="lobby-camera-hint">拖曳右側轉鏡頭</div>
```

Above the host start button, add:

```tsx
        {isHost ? <p className={allSeated ? "ready-message ready" : "ready-message"}>{hostReadyText}</p> : null}
```

- [ ] **Step 5: Add HUD CSS**

In `src/client/styles.css`, near existing lobby HUD styles, add:

```css
.lobby-top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ready-badge {
  border: 1px solid #d6dfec;
  border-radius: 999px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.82);
  color: #4c5d74;
  font-size: 0.86rem;
  font-weight: 900;
  white-space: nowrap;
}

.ready-badge.ready,
.ready-message.ready {
  border-color: #22a574;
  background: #e8fbf3;
  color: #147552;
}

.player-color-dot {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  box-shadow: 0 2px 5px rgba(24, 33, 47, 0.18);
}

.ready-message,
.lobby-camera-hint {
  border: 1px solid #dbe4ef;
  border-radius: 8px;
  padding: 8px 10px;
  background: rgba(248, 250, 253, 0.9);
  color: #526178;
  font-size: 0.86rem;
  font-weight: 800;
}
```

Update `.player-list.compact .player-row` to use a dot/name/status grid:

```css
.player-list.compact .player-row {
  grid-template-columns: auto minmax(0, 1fr);
  min-height: 42px;
  padding: 8px 10px;
  background: rgba(248, 250, 253, 0.84);
}

.player-list.compact .player-row small {
  grid-column: 2;
}
```

- [ ] **Step 6: Run the lobby test**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomLobby.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit HUD update**

```bash
git add src/client/lobby/LivingRoomLobby.tsx src/client/styles.css src/client/lobby/LivingRoomLobby.test.tsx
git commit -m "feat: improve lobby readiness hud"
```

## Task 3: Upgrade Three.js Lobby Scene

**Files:**
- Modify: `src/client/lobby/LivingRoomScene.tsx`

- [ ] **Step 1: Add visual materials and call new helpers**

In `buildRoom(scene)`, add or replace materials so the room has varied glass, floor, rug, sofa, wall, light, and scenery colors:

```ts
  const rugMaterial = new THREE.MeshStandardMaterial({ color: "#31446f", roughness: 0.72 });
  const sofaAccentMaterial = new THREE.MeshStandardMaterial({ color: "#6f8fd0", roughness: 0.65 });
  const lightMaterial = new THREE.MeshStandardMaterial({ color: "#65d4ff", emissive: "#1d8fd1", emissiveIntensity: 1.4 });
  const hillMaterial = new THREE.MeshStandardMaterial({ color: "#78a974", roughness: 0.9 });
  const cityMaterial = new THREE.MeshStandardMaterial({ color: "#9fb0c6", roughness: 0.7 });
```

After adding the floor, call:

```ts
  addOutdoorScenery(scene, hillMaterial, cityMaterial);
  addRug(scene, rugMaterial);
```

Replace the simple sofa loop body with:

```ts
  for (const seat of SEAT_TRANSFORMS) {
    addSofa(scene, seat, sofaMaterial, sofaAccentMaterial);
  }
```

Replace the simple TV and stand block with:

```ts
  addQuizDisplayWall(scene, tvMaterial, lightMaterial);
```

- [ ] **Step 2: Add scenery helper**

Add below `buildRoom`:

```ts
function addOutdoorScenery(
  scene: THREE.Scene,
  hillMaterial: THREE.Material,
  cityMaterial: THREE.Material
) {
  const hillBack = new THREE.Mesh(new THREE.BoxGeometry(11, 1.3, 0.18), hillMaterial);
  hillBack.position.set(0, 0.58, -4.45);
  scene.add(hillBack);

  const hillSide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 7.2), hillMaterial);
  hillSide.position.set(-6.1, 0.48, 0);
  scene.add(hillSide);

  for (let i = 0; i < 9; i += 1) {
    const height = 0.45 + (i % 4) * 0.18;
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.42, height, 0.32), cityMaterial);
    block.position.set(-3.9 + i * 0.95, height / 2, -4.02);
    scene.add(block);
  }
}
```

- [ ] **Step 3: Add rug and sofa helpers**

Add:

```ts
function addRug(scene: THREE.Scene, material: THREE.Material) {
  const rug = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.035, 1.65), material);
  rug.position.set(0, 0.01, 0.6);
  rug.receiveShadow = true;
  scene.add(rug);
}

function addSofa(
  scene: THREE.Scene,
  seat: { x: number; z: number },
  sofaMaterial: THREE.Material,
  accentMaterial: THREE.Material
) {
  const group = new THREE.Group();
  group.position.set(seat.x, 0, seat.z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 0.88), sofaMaterial);
  base.position.set(0, 0.2, 0);
  base.castShadow = true;
  group.add(base);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.82, 0.18), sofaMaterial);
  back.position.set(0, 0.62, -0.44);
  back.castShadow = true;
  group.add(back);

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.88), sofaMaterial);
    arm.position.set(side * 0.71, 0.42, 0);
    arm.castShadow = true;
    group.add(arm);
  }

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.62), accentMaterial);
  cushion.position.set(0, 0.42, 0.08);
  cushion.castShadow = true;
  group.add(cushion);

  scene.add(group);
}
```

- [ ] **Step 4: Add quiz display wall helper**

Add:

```ts
function addQuizDisplayWall(
  scene: THREE.Scene,
  tvMaterial: THREE.Material,
  lightMaterial: THREE.Material
) {
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.65, 0.14), tvMaterial);
  panel.position.set(0, 1.25, 2.34);
  panel.rotation.y = Math.PI;
  scene.add(panel);

  const header = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 0.08), lightMaterial);
  header.position.set(0, 1.92, 2.24);
  scene.add(header);

  for (const x of [-1.35, 1.35]) {
    const sideLight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.32, 0.08), lightMaterial);
    sideLight.position.set(x, 1.25, 2.23);
    scene.add(sideLight);
  }

  const stand = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.34, 0.5), new THREE.MeshStandardMaterial({ color: "#70583f" }));
  stand.position.set(0, 0.25, 2.58);
  scene.add(stand);
}
```

- [ ] **Step 5: Add dynamic seat markers in avatar sync loop**

Add an interface:

```ts
interface SeatMarkerObjects {
  mesh: THREE.Mesh;
}
```

Inside the effect, create a `seatMarkers` map after `avatars`:

```ts
    const seatMarkers = createSeatMarkers(scene);
```

In `animate`, after nearby seat detection, call:

```ts
        updateSeatMarkers(seatMarkers, currentRoom, currentNearbySeat);
```

In cleanup, dispose each marker:

```ts
      for (const marker of seatMarkers.values()) {
        scene.remove(marker.mesh);
        marker.mesh.geometry.dispose();
        const material = marker.mesh.material;
        if (Array.isArray(material)) {
          material.forEach((item) => item.dispose());
        } else {
          material.dispose();
        }
      }
```

Add helper functions:

```ts
function createSeatMarkers(scene: THREE.Scene) {
  const markers = new Map<number, SeatMarkerObjects>();
  for (const seat of SEAT_TRANSFORMS) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.025, 28),
      new THREE.MeshStandardMaterial({ color: "#f6d66f", emissive: "#000000", roughness: 0.45 })
    );
    mesh.position.set(seat.x, 0.035, seat.z + 0.62);
    scene.add(mesh);
    markers.set(seat.index, { mesh });
  }
  return markers;
}

function updateSeatMarkers(
  markers: Map<number, SeatMarkerObjects>,
  room: PublicRoom,
  nearbySeatIndex: number | null
) {
  for (const seat of room.seats) {
    const marker = markers.get(seat.index);
    if (!marker) continue;
    const material = marker.mesh.material as THREE.MeshStandardMaterial;
    if (seat.index === nearbySeatIndex) {
      material.color.set("#facc15");
      material.emissive.set("#f59e0b");
      material.emissiveIntensity = 0.7;
    } else if (seat.occupantId) {
      material.color.set("#34d399");
      material.emissive.set("#047857");
      material.emissiveIntensity = 0.35;
    } else {
      material.color.set("#e5e7eb");
      material.emissive.set("#000000");
      material.emissiveIntensity = 0;
    }
  }
}
```

- [ ] **Step 6: Run TypeScript build**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js run build
```

Expected: PASS. Fix any TypeScript errors before continuing.

- [ ] **Step 7: Commit scene upgrade**

```bash
git add src/client/lobby/LivingRoomScene.tsx
git commit -m "feat: upgrade lobby scene visuals"
```

## Task 4: Polish Mobile Lobby Layout

**Files:**
- Modify: `src/client/styles.css`
- Test: `src/client/lobby/LivingRoomLobby.test.tsx`

- [ ] **Step 1: Add mobile-safe top HUD CSS**

Inside the existing mobile media query, add:

```css
  .lobby-top-actions {
    gap: 6px;
  }

  .ready-badge {
    padding: 7px 8px;
    font-size: 0.78rem;
  }

  .lobby-camera-hint {
    display: inline-flex;
    justify-content: center;
    font-size: 0.78rem;
  }
```

- [ ] **Step 2: Refine side HUD and bottom HUD on mobile**

In the mobile media query, update existing blocks:

```css
  .lobby-hud-side {
    top: auto;
    right: 10px;
    bottom: 104px;
    width: min(292px, calc(100% - 112px));
    max-height: 34%;
    padding: 10px;
  }

  .lobby-hud-bottom {
    left: 10px;
    right: 10px;
    bottom: 10px;
    justify-content: flex-end;
    padding: 10px;
  }
```

Keep the joystick fixed on the lower-left so the player list does not fully cover it.

- [ ] **Step 3: Run all tests**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test
```

Expected: PASS.

- [ ] **Step 4: Commit CSS polish**

```bash
git add src/client/styles.css src/client/lobby/LivingRoomLobby.test.tsx
git commit -m "feat: polish mobile lobby layout"
```

## Task 5: Final Verification

**Files:**
- No new files.

- [ ] **Step 1: Run full tests**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test
```

Expected: PASS with all test files passing.

- [ ] **Step 2: Run production build**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js run build
```

Expected: PASS. Vite may warn about a chunk larger than 500 kB; that warning is acceptable if the command exits 0.

- [ ] **Step 3: Browser verification**

Start or reuse the local production server, then inspect:

- Desktop lobby: 3D scene is nonblank; glass walls, outdoor scenery, sofas, TV wall, seat markers, avatars, and HUD are visible.
- Mobile viewport: joystick, sit/stand button, room code, seating progress, and player readiness panel do not overlap incoherently.
- Interaction: moving near a sofa changes the action to `坐下`; sitting changes it to `站起來`; host start remains gated by all connected players being seated.

- [ ] **Step 4: Report completion**

Report:

- commits created
- tests and build commands run
- any remaining visual caveats, especially if browser verification could not be completed
