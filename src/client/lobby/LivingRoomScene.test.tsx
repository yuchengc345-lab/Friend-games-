import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { PublicRoom } from "../../shared/types";
import LivingRoomScene, {
  FIRST_PERSON_CAMERA_SETTINGS,
  NIGHT_TECH_LOUNGE_OBJECT_NAMES,
  NIGHT_TECH_LOUNGE_PALETTE,
  WALLPAPER_TEXTURE_PATHS
} from "./LivingRoomScene";

vi.mock("three", async () => {
  const actual = await vi.importActual<typeof import("three")>("three");
  function FailingWebGLRenderer() {
    throw new Error("Error creating WebGL context.");
  }
  return {
    ...actual,
    WebGLRenderer: vi.fn(FailingWebGLRenderer)
  };
});

const room: PublicRoom = {
  code: "WEBGL0",
  hostId: "host",
  status: "lobby",
  lobbyMode: "living-room",
  players: [
    {
      id: "host",
      nickname: "自己",
      score: 0,
      connected: true,
      isHost: true,
      pose: { x: 0, z: 0, rotation: 0 },
      seated: false,
      seatIndex: null,
      avatarColor: "#ef4444"
    }
  ],
  seats: [
    { index: 0, occupantId: null },
    { index: 1, occupantId: null },
    { index: 2, occupantId: null },
    { index: 3, occupantId: null }
  ],
  questionCount: 5,
  questionDurationMs: 15000,
  currentQuestionIndex: 0,
  totalQuestions: 5,
  rankings: []
};

describe("LivingRoomScene", () => {
  it("shows a fallback instead of crashing when WebGL is unavailable", async () => {
    render(
      <LivingRoomScene
        room={room}
        playerId="host"
        onPose={() => undefined}
        onNearbySeatChange={() => undefined}
      />
    );

    expect(await screen.findByRole("status")).toHaveTextContent("3D 客廳無法啟動");
  });

  it("defines the approved light tech lounge palette", () => {
    expect(NIGHT_TECH_LOUNGE_PALETTE.background).toBe("#eaf3fb");
    expect(NIGHT_TECH_LOUNGE_PALETTE.floor).toBe("#d9e4ed");
    expect(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon).toBe("#38bdf8");
    expect(NIGHT_TECH_LOUNGE_PALETTE.secondaryNeon).toBe("#a78bfa");
    expect(NIGHT_TECH_LOUNGE_PALETTE.sofa).toBe("#c8d8e8");
    expect(NIGHT_TECH_LOUNGE_PALETTE.display).toBe("#f7fbff");
    expect(NIGHT_TECH_LOUNGE_PALETTE.glass).toBe("#bae6fd");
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

  it("maps user-provided wallpaper textures to front, back, left, and right walls in order", () => {
    expect(WALLPAPER_TEXTURE_PATHS).toEqual({
      front: "/lounge-wallpapers/wallpaper-front.jpg",
      back: "/lounge-wallpapers/wallpaper-back.jpg",
      left: "/lounge-wallpapers/wallpaper-left.jpg",
      right: "/lounge-wallpapers/wallpaper-right.jpg"
    });
  });

  it("keeps scene group names aligned with the light lounge contract", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    Object.values(NIGHT_TECH_LOUNGE_OBJECT_NAMES).forEach((name) => {
      expect(source).toContain("name = NIGHT_TECH_LOUNGE_OBJECT_NAMES");
      expect(source).toContain(name);
    });
  });

  it("uses softened light lounge materials and skyline geometry", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("new THREE.MeshPhysicalMaterial");
    expect(source).toContain("transmission: 0.32");
    expect(source).toContain("emissiveIntensity: 0.95");
    expect(source).toContain("addFloorLightGuides(roomGroup, materials)");
    expect(source).toContain("for (let i = 0; i < 18; i += 1)");
  });

  it("adds competition sofa trims, a non-lit TV shape, and integrated seat markers", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("addCompetitionSofas(roomGroup, materials)");
    expect(source).toContain("trimLight");
    expect(source).toContain("screenFrame");
    expect(source).not.toContain("screenGlow");
    expect(source).not.toContain("const header");
    expect(source).not.toContain("sideLight");
    expect(source).toContain("new THREE.BoxGeometry(6.7, 3.84, 0.05)");
    expect(source).toContain("new THREE.BoxGeometry(6.0, 3.3, 0.14)");
    expect(source).toContain("NIGHT_TECH_LOUNGE_OBJECT_NAMES.seatMarkers");
    expect(source).toContain("emissiveIntensity = 1.05");
  });

  it("projects live lobby surveillance and temporary rankings onto the TV screen", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("televisionProjection");
    expect(source).toContain("new THREE.WebGLRenderTarget(1024, 576");
    expect(source).toContain("createSurveillanceCamera()");
    expect(source).toContain("renderSurveillanceFeed(renderer, scene, tvScreen, surveillanceCamera, surveillanceTarget)");
    expect(source).toContain("renderRankingProjectionTexture");
    expect(source).toContain("projection.expiresAt > Date.now()");
    expect(source).toContain("screen.visible = false");
  });

  it("adds user wallpaper planes around all four lounge walls", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("addWallpaperWalls(roomGroup)");
    expect(source).toContain("new THREE.TextureLoader()");
    expect(source).toContain("WALLPAPER_TEXTURE_PATHS.front");
    expect(source).toContain("WALLPAPER_TEXTURE_PATHS.back");
    expect(source).toContain("WALLPAPER_TEXTURE_PATHS.left");
    expect(source).toContain("WALLPAPER_TEXTURE_PATHS.right");
  });

  it("adds a bright integration layer and frames so wallpaper reads as part of the lounge", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("addWallpaperIntegrationLayer(roomGroup, materials)");
    expect(source).toContain("wallpaper-integration-layer");
    expect(source).toContain("opacity: 0.24");
    expect(source).toContain("addWallFrame(group, materials");
    expect(source).toContain("new THREE.BoxGeometry(0.09, LOUNGE_WALL_HEIGHT, 0.09)");
  });

  it("uses a first-person camera at player head height", () => {
    expect(FIRST_PERSON_CAMERA_SETTINGS).toEqual({
      height: 1.35,
      lookDistance: 3.4,
      minPitch: -1.25,
      maxPitch: 1.25
    });

    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");
    expect(source).toContain("cameraYaw: 0, cameraPitch: 0");
    expect(source).toContain("drag.cameraYaw = wrapAngle(drag.cameraYaw - dx * 0.008)");
    expect(source).toContain("drag.cameraPitch = clampPitch(drag.cameraPitch - dy * 0.006)");
    expect(source).toContain("updateCamera(camera, me.pose, drag.cameraYaw, drag.cameraPitch)");
    expect(source).toContain("const horizontalLookDistance = Math.cos(pitch) * FIRST_PERSON_CAMERA_SETTINGS.lookDistance");
    expect(source).toContain("FIRST_PERSON_CAMERA_SETTINGS.height + Math.sin(pitch) * FIRST_PERSON_CAMERA_SETTINGS.lookDistance");
  });

  it("shows the local player on the TV camera while hiding them from their own first-person render", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("syncAvatars(scene, avatars, currentRoom.players)");
    expect(source).toContain("renderSurveillanceFeed(renderer, scene, tvScreen, surveillanceCamera, surveillanceTarget)");
    expect(source).toContain("setLocalAvatarVisibility(avatars, playerIdRef.current, false)");
    expect(source).toContain("renderer.render(scene, camera)");
    expect(source).toContain("setLocalAvatarVisibility(avatars, playerIdRef.current, true)");
  });
});
