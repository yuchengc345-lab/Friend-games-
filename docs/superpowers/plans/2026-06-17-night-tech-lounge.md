# Night Tech Lounge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the 3D waiting lobby into the C2 night-view quiz competition lounge approved in `docs/superpowers/specs/2026-06-17-night-tech-lounge-design.md`.

**Architecture:** Keep the current React lobby and socket state unchanged. Improve the Three.js scene by refactoring visual construction into named helpers inside `LivingRoomScene.tsx`, adding testable constants for the C2 palette, and verifying CSS/mobile safety through existing lobby tests. Phase one uses primitives and materials only; no required `.glb` loading.

**Tech Stack:** React, TypeScript, Three.js, Vitest, Testing Library, Vite.

---

## File Structure

- Modify `src/client/lobby/LivingRoomScene.tsx`
  - Owns Three.js scene creation, camera controls, avatars, seating markers, visual helper functions, and WebGL fallback.
  - Add exported `NIGHT_TECH_LOUNGE_PALETTE` and `NIGHT_TECH_LOUNGE_OBJECT_NAMES` constants so tests can verify theme contracts without rendering WebGL.
  - Keep helper functions local to this file; do not split unless the implementation grows beyond visual construction.
- Modify `src/client/lobby/LivingRoomScene.test.tsx`
  - Keep the existing WebGL fallback test.
  - Add static contract tests for palette and object names.
- Modify `src/client/lobby/LivingRoomLobby.test.tsx`
  - Add or adjust CSS contract coverage only if HUD style changes are required.
- Modify `src/client/styles.css`
  - Only adjust HUD styling if scene contrast requires it.
- Do not modify server, multiplayer protocol, question scoring, room creation, or answer UI.

---

### Task 1: Add Testable C2 Theme Contracts

**Files:**
- Modify: `src/client/lobby/LivingRoomScene.tsx`
- Modify: `src/client/lobby/LivingRoomScene.test.tsx`

- [ ] **Step 1: Write the failing palette/object-name tests**

Add these imports near the top of `src/client/lobby/LivingRoomScene.test.tsx`:

```ts
import LivingRoomScene, {
  NIGHT_TECH_LOUNGE_OBJECT_NAMES,
  NIGHT_TECH_LOUNGE_PALETTE
} from "./LivingRoomScene";
```

Replace the existing default import:

```ts
import LivingRoomScene from "./LivingRoomScene";
```

with the combined import shown at the start of this step.

Add these tests inside `describe("LivingRoomScene", () => { ... })`:

```ts
  it("defines the approved C2 night tech lounge palette", () => {
    expect(NIGHT_TECH_LOUNGE_PALETTE.background).toBe("#050b16");
    expect(NIGHT_TECH_LOUNGE_PALETTE.floor).toBe("#0f172a");
    expect(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon).toBe("#22d3ee");
    expect(NIGHT_TECH_LOUNGE_PALETTE.secondaryNeon).toBe("#d946ef");
    expect(NIGHT_TECH_LOUNGE_PALETTE.sofa).toBe("#263b63");
    expect(NIGHT_TECH_LOUNGE_PALETTE.display).toBe("#020617");
    expect(NIGHT_TECH_LOUNGE_PALETTE.glass).toBe("#7dd3fc");
  });

  it("names major lounge scene groups for visual verification and future asset replacement", () => {
    expect(NIGHT_TECH_LOUNGE_OBJECT_NAMES).toEqual({
      root: "night-tech-lounge-root",
      skyline: "night-city-skyline",
      glass: "tinted-glass-shell",
      floorLights: "floor-light-guides",
      sofas: "competition-sofas",
      displayWall: "quiz-display-wall",
      seatMarkers: "integrated-seat-markers"
    });
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: FAIL because `NIGHT_TECH_LOUNGE_PALETTE` and `NIGHT_TECH_LOUNGE_OBJECT_NAMES` are not exported.

- [ ] **Step 3: Add minimal exported constants**

Add this near the top of `src/client/lobby/LivingRoomScene.tsx`, after the joystick constants:

```ts
export const NIGHT_TECH_LOUNGE_PALETTE = {
  background: "#050b16",
  floor: "#0f172a",
  floorTrim: "#1e3a5f",
  primaryNeon: "#22d3ee",
  secondaryNeon: "#d946ef",
  sofa: "#263b63",
  sofaTrim: "#5b7fb8",
  display: "#020617",
  glass: "#7dd3fc",
  skylineNear: "#13233c",
  skylineFar: "#0b1220"
} as const;

export const NIGHT_TECH_LOUNGE_OBJECT_NAMES = {
  root: "night-tech-lounge-root",
  skyline: "night-city-skyline",
  glass: "tinted-glass-shell",
  floorLights: "floor-light-guides",
  sofas: "competition-sofas",
  displayWall: "quiz-display-wall",
  seatMarkers: "integrated-seat-markers"
} as const;
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: PASS with 3 tests in `LivingRoomScene.test.tsx`.

- [ ] **Step 5: Commit**

```bash
git add src/client/lobby/LivingRoomScene.tsx src/client/lobby/LivingRoomScene.test.tsx
git commit -m "test: define night tech lounge theme contracts"
```

---

### Task 2: Refactor Room Construction Around Named Scene Groups

**Files:**
- Modify: `src/client/lobby/LivingRoomScene.tsx`
- Modify: `src/client/lobby/LivingRoomScene.test.tsx`

- [ ] **Step 1: Write failing test for named groups**

Extend `src/client/lobby/LivingRoomScene.test.tsx` with this test:

```ts
  it("keeps scene group names aligned with the night lounge contract", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    Object.values(NIGHT_TECH_LOUNGE_OBJECT_NAMES).forEach((name) => {
      expect(source).toContain(`name = NIGHT_TECH_LOUNGE_OBJECT_NAMES`);
      expect(source).toContain(name);
    });
  });
```

Add this import if it is not already present:

```ts
import { readFileSync } from "node:fs";
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: FAIL because helper groups are not named through `NIGHT_TECH_LOUNGE_OBJECT_NAMES`.

- [ ] **Step 3: Refactor `buildRoom` and helper groups**

In `src/client/lobby/LivingRoomScene.tsx`, update `buildRoom(scene)` so the root group is named:

```ts
function buildRoom(scene: THREE.Scene) {
  const roomGroup = new THREE.Group();
  roomGroup.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.root;
  scene.add(roomGroup);
```

Change helper signatures so each helper owns a named group and adds it to the target:

```ts
function addOutdoorScenery(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.skyline;
  target.add(group);
  // existing scenery meshes should be added to group instead of target
}
```

Use the same structure for:

```ts
function addGlassShell(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.glass;
  target.add(group);
}

function addFloorLightGuides(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.floorLights;
  target.add(group);
}

function addCompetitionSofas(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.sofas;
  target.add(group);
}

function addQuizDisplayWall(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.displayWall;
  target.add(group);
}
```

Introduce this local material interface before `buildRoom`:

```ts
interface LoungeMaterials {
  floor: THREE.Material;
  floorTrim: THREE.Material;
  glass: THREE.Material;
  frame: THREE.Material;
  sofa: THREE.Material;
  sofaAccent: THREE.Material;
  display: THREE.Material;
  neon: THREE.Material;
  neonPink: THREE.Material;
  skylineNear: THREE.Material;
  skylineFar: THREE.Material;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/client/lobby/LivingRoomScene.tsx src/client/lobby/LivingRoomScene.test.tsx
git commit -m "refactor: name night lounge scene groups"
```

---

### Task 3: Apply Night Materials, Glass Shell, Skyline, And Floor Light Guides

**Files:**
- Modify: `src/client/lobby/LivingRoomScene.tsx`
- Modify: `src/client/lobby/LivingRoomScene.test.tsx`

- [ ] **Step 1: Write failing static scene-material test**

Add this test to `src/client/lobby/LivingRoomScene.test.tsx`:

```ts
  it("uses emissive night lounge materials and skyline geometry", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("new THREE.MeshPhysicalMaterial");
    expect(source).toContain("transmission: 0.42");
    expect(source).toContain("emissiveIntensity: 1.8");
    expect(source).toContain("addFloorLightGuides(roomGroup, materials)");
    expect(source).toContain("for (let i = 0; i < 18; i += 1)");
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: FAIL because current materials are bright daytime colors and skyline has 9 blocks.

- [ ] **Step 3: Add material factory and night scene base**

Add this helper before `buildRoom`:

```ts
function createLoungeMaterials(): LoungeMaterials {
  const palette = NIGHT_TECH_LOUNGE_PALETTE;
  return {
    floor: new THREE.MeshStandardMaterial({
      color: palette.floor,
      roughness: 0.38,
      metalness: 0.18
    }),
    floorTrim: new THREE.MeshStandardMaterial({
      color: palette.floorTrim,
      emissive: palette.primaryNeon,
      emissiveIntensity: 0.65,
      roughness: 0.3
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: palette.glass,
      metalness: 0,
      opacity: 0.2,
      roughness: 0.04,
      side: THREE.DoubleSide,
      transparent: true,
      transmission: 0.42
    }),
    frame: new THREE.MeshStandardMaterial({
      color: "#1e293b",
      roughness: 0.32,
      metalness: 0.35
    }),
    sofa: new THREE.MeshStandardMaterial({
      color: palette.sofa,
      roughness: 0.58,
      metalness: 0.08
    }),
    sofaAccent: new THREE.MeshStandardMaterial({
      color: palette.sofaTrim,
      roughness: 0.48,
      metalness: 0.08
    }),
    display: new THREE.MeshStandardMaterial({
      color: palette.display,
      emissive: "#0f172a",
      emissiveIntensity: 0.6,
      roughness: 0.35
    }),
    neon: new THREE.MeshStandardMaterial({
      color: palette.primaryNeon,
      emissive: palette.primaryNeon,
      emissiveIntensity: 1.8,
      roughness: 0.25
    }),
    neonPink: new THREE.MeshStandardMaterial({
      color: palette.secondaryNeon,
      emissive: palette.secondaryNeon,
      emissiveIntensity: 1.05,
      roughness: 0.28
    }),
    skylineNear: new THREE.MeshStandardMaterial({
      color: palette.skylineNear,
      emissive: "#07111f",
      emissiveIntensity: 0.25,
      roughness: 0.72
    }),
    skylineFar: new THREE.MeshStandardMaterial({
      color: palette.skylineFar,
      roughness: 0.84
    })
  };
}
```

In the effect setup, change:

```ts
scene.background = new THREE.Color("#e9eef6");
```

to:

```ts
scene.background = new THREE.Color(NIGHT_TECH_LOUNGE_PALETTE.background);
```

Replace the current bright lights with:

```ts
const ambient = new THREE.HemisphereLight("#9bdcff", "#030712", 1.25);
scene.add(ambient);
const key = new THREE.DirectionalLight("#dff7ff", 2.0);
key.position.set(2.2, 5.2, 3.6);
key.castShadow = true;
scene.add(key);
const rim = new THREE.PointLight(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon, 1.4, 7);
rim.position.set(0, 2.5, 2.1);
scene.add(rim);
```

- [ ] **Step 4: Replace floor/scenery construction**

Inside `buildRoom(scene)`, replace inline material creation with:

```ts
const materials = createLoungeMaterials();
```

Use:

```ts
const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.12, 6.2), materials.floor);
floor.position.set(0, -0.06, 0);
floor.receiveShadow = true;
roomGroup.add(floor);

addOutdoorScenery(roomGroup, materials);
addGlassShell(roomGroup, materials);
addFloorLightGuides(roomGroup, materials);
addRug(roomGroup, materials.floorTrim);
addCompetitionSofas(roomGroup, materials);
addQuizDisplayWall(roomGroup, materials);
```

Update `addOutdoorScenery` so the skyline has 18 varied blocks:

```ts
function addOutdoorScenery(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.skyline;
  target.add(group);

  const horizon = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 0.08), materials.neon);
  horizon.position.set(0, 1.05, -4.6);
  group.add(horizon);

  for (let i = 0; i < 18; i += 1) {
    const height = 0.35 + (i % 5) * 0.22;
    const width = 0.28 + (i % 3) * 0.08;
    const material = i % 2 === 0 ? materials.skylineNear : materials.skylineFar;
    const block = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.26), material);
    block.position.set(-4.4 + i * 0.52, height / 2, -4.16);
    group.add(block);
  }
}
```

Add `addFloorLightGuides`:

```ts
function addFloorLightGuides(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.floorLights;
  target.add(group);

  for (const x of [-2.55, -0.85, 0.85, 2.55]) {
    const guide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 3.6), materials.neon);
    guide.position.set(x, 0.035, -0.2);
    group.add(guide);
  }

  const stageLine = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.018, 0.05), materials.neonPink);
  stageLine.position.set(0, 0.04, 1.72);
  group.add(stageLine);
}
```

Rename current `addGlassWall` calls into `addGlassShell`:

```ts
function addGlassShell(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.glass;
  target.add(group);

  addGlassWall(group, new THREE.Vector3(0, 1.55, -3.05), new THREE.Vector3(9.5, 3.1, 0.08), materials.glass, materials.frame);
  addGlassWall(group, new THREE.Vector3(-4.75, 1.55, 0), new THREE.Vector3(0.08, 3.1, 6.2), materials.glass, materials.frame);
  addGlassWall(group, new THREE.Vector3(4.75, 1.55, 0), new THREE.Vector3(0.08, 3.1, 6.2), materials.glass, materials.frame);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/client/lobby/LivingRoomScene.tsx src/client/lobby/LivingRoomScene.test.tsx
git commit -m "feat: add night skyline and lounge lighting"
```

---

### Task 4: Upgrade Sofas, Display Wall, And Seat Markers

**Files:**
- Modify: `src/client/lobby/LivingRoomScene.tsx`
- Modify: `src/client/lobby/LivingRoomScene.test.tsx`

- [ ] **Step 1: Write failing scene-detail test**

Add this test:

```ts
  it("adds competition sofa trims, display glow, and integrated seat markers", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("addCompetitionSofas(roomGroup, materials)");
    expect(source).toContain("trimLight");
    expect(source).toContain("screenGlow");
    expect(source).toContain("NIGHT_TECH_LOUNGE_OBJECT_NAMES.seatMarkers");
    expect(source).toContain("emissiveIntensity = 1.05");
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: FAIL until sofa trims, display glow, and marker names are implemented.

- [ ] **Step 3: Replace sofa helper with competition sofas**

Add this helper:

```ts
function addCompetitionSofas(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.sofas;
  target.add(group);

  for (const seat of SEAT_TRANSFORMS) {
    addSofa(group, seat, materials);
  }
}
```

Update `addSofa` signature:

```ts
function addSofa(target: THREE.Object3D, seat: { x: number; z: number }, materials: LoungeMaterials) {
```

Inside `addSofa`, use `materials.sofa` and `materials.sofaAccent` for base/back/arms/cushion. Add this trim light:

```ts
const trimLight = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.05), materials.neon);
trimLight.position.set(0, 0.5, 0.44);
group.add(trimLight);
```

Add two small feet or side trims:

```ts
for (const side of [-1, 1]) {
  const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.68), materials.neonPink);
  sideTrim.position.set(side * 0.78, 0.36, 0.04);
  group.add(sideTrim);
}
```

- [ ] **Step 4: Upgrade display wall**

Update `addQuizDisplayWall` signature:

```ts
function addQuizDisplayWall(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.displayWall;
  target.add(group);
```

Use `group.add(...)` for all display meshes. Replace the old panel/header/sidebar/stand materials with `materials.display`, `materials.neon`, `materials.neonPink`, and `materials.floorTrim`.

Add a larger glow backing:

```ts
const screenGlow = new THREE.Mesh(new THREE.BoxGeometry(3.35, 1.92, 0.05), materials.neon);
screenGlow.position.set(0, 1.25, 2.28);
screenGlow.rotation.y = Math.PI;
group.add(screenGlow);
```

Keep the main dark panel slightly in front of the glow:

```ts
const panel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.65, 0.14), materials.display);
panel.position.set(0, 1.25, 2.22);
panel.rotation.y = Math.PI;
group.add(panel);
```

- [ ] **Step 5: Integrate seat marker style and naming**

In `createSeatMarkers(scene)`, add a named group:

```ts
const group = new THREE.Group();
group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.seatMarkers;
scene.add(group);
```

Add marker meshes to `group` instead of `scene`:

```ts
group.add(mesh);
```

Keep returning `Map<number, SeatMarkerObjects>`. Update cleanup if needed by continuing to remove/dispose individual marker meshes; removing individual meshes remains fine.

Set the default marker material to a darker integrated ring:

```ts
new THREE.MeshStandardMaterial({
  color: "#102033",
  emissive: NIGHT_TECH_LOUNGE_PALETTE.primaryNeon,
  emissiveIntensity: 0.25,
  roughness: 0.35
})
```

In `updateSeatMarkers`, use:

```ts
material.emissiveIntensity = 1.05;
```

for nearby seats, `0.55` for occupied seats, and `0.25` for empty seats.

- [ ] **Step 6: Run test to verify it passes**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/client/lobby/LivingRoomScene.tsx src/client/lobby/LivingRoomScene.test.tsx
git commit -m "feat: upgrade lounge sofas and display wall"
```

---

### Task 5: Tune HUD Contrast For The Night Lounge

**Files:**
- Modify: `src/client/styles.css`
- Modify: `src/client/lobby/LivingRoomLobby.test.tsx`

- [ ] **Step 1: Write failing CSS contract test**

In `src/client/lobby/LivingRoomLobby.test.tsx`, add this test near the other CSS tests:

```ts
  it("uses translucent night-lounge HUD panels without hiding controls", () => {
    const css = normalizeCss(readFileSync("src/client/styles.css", "utf8"));

    expectCssRule(css, ".lobby-hud", [
      "background: rgba(7, 14, 27, 0.68);",
      "border: 1px solid rgba(125, 211, 252, 0.28);",
      "box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);"
    ]);
    expectCssRule(css, ".lobby-hud .eyebrow", [
      "color: #8ee8ff;"
    ]);
    expectCssRule(css, ".ready-badge", [
      "background: rgba(15, 23, 42, 0.78);",
      "color: #d8f6ff;"
    ]);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomLobby.test.tsx
```

Expected: FAIL because current HUD panels are light.

- [ ] **Step 3: Apply night HUD styling**

In `src/client/styles.css`, update `.lobby-hud` to include:

```css
.lobby-hud {
  position: absolute;
  z-index: 2;
  border: 1px solid rgba(125, 211, 252, 0.28);
  border-radius: 8px;
  background: rgba(7, 14, 27, 0.68);
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);
  color: #eef8ff;
  backdrop-filter: blur(12px);
}
```

Add:

```css
.lobby-hud .eyebrow {
  color: #8ee8ff;
}
```

Update `.ready-badge`:

```css
.ready-badge {
  border: 1px solid rgba(125, 211, 252, 0.34);
  border-radius: 999px;
  padding: 8px 10px;
  background: rgba(15, 23, 42, 0.78);
  color: #d8f6ff;
  font-size: 0.86rem;
  font-weight: 900;
  white-space: nowrap;
}
```

Keep all existing mobile `@media (max-width: 760px)` positioning rules unchanged.

- [ ] **Step 4: Run lobby CSS tests**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomLobby.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/client/styles.css src/client/lobby/LivingRoomLobby.test.tsx
git commit -m "style: tune lobby hud for night lounge"
```

---

### Task 6: Full Verification And Browser Check

**Files:**
- No required code edits.
- May update this plan checklist as tasks complete.

- [ ] **Step 1: Run lobby tests**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test -- src/client/lobby/LivingRoomScene.test.tsx src/client/lobby/LivingRoomLobby.test.tsx
```

Expected: PASS.

- [ ] **Step 2: Run full test suite**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js test
```

Expected: PASS for all test files.

- [ ] **Step 3: Run production build**

Run:

```bash
PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH node /private/tmp/npm-package/bin/npm-cli.js run build
```

Expected: PASS. A Vite chunk-size warning is acceptable if there are no TypeScript or build errors.

- [ ] **Step 4: Start production server for visual check**

Run on an available port:

```bash
NODE_ENV=production PORT=3006 PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node dist/server/server/index.js
```

Expected: server listens on `http://127.0.0.1:3006`.

- [ ] **Step 5: Browser verification**

Open `http://127.0.0.1:3006` in the in-app browser or a regular browser. Create or join a room.

Desktop viewport checks:

- The waiting room reads as a night-view quiz lounge.
- The glass walls show a night city skyline.
- The display wall has cyan glow but does not obscure avatars.
- Sofas are visible and feel like competition seats.
- Seat markers update between empty, occupied, and nearby states.

Mobile viewport checks:

- Joystick remains fixed lower-left.
- Dragging the right side rotates the camera.
- Side HUD does not overlap the joystick.
- Bottom sit/stand action remains reachable.
- Avatar labels are readable.

Fallback check:

- If the browser cannot create WebGL, the fallback message appears instead of a blank screen.
- Document WebGL limitation if the local headless browser cannot render canvas pixels.

- [ ] **Step 6: Commit completed plan checklist if updated**

If implementation updates checklist boxes in this file:

```bash
git add docs/superpowers/plans/2026-06-17-night-tech-lounge.md
git commit -m "docs: complete night tech lounge plan"
```
