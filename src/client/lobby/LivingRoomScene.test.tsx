import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { PublicRoom } from "../../shared/types";
import LivingRoomScene, { NIGHT_TECH_LOUNGE_OBJECT_NAMES, NIGHT_TECH_LOUNGE_PALETTE } from "./LivingRoomScene";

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

  it("keeps scene group names aligned with the night lounge contract", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    Object.values(NIGHT_TECH_LOUNGE_OBJECT_NAMES).forEach((name) => {
      expect(source).toContain("name = NIGHT_TECH_LOUNGE_OBJECT_NAMES");
      expect(source).toContain(name);
    });
  });

  it("uses emissive night lounge materials and skyline geometry", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("new THREE.MeshPhysicalMaterial");
    expect(source).toContain("transmission: 0.42");
    expect(source).toContain("emissiveIntensity: 1.8");
    expect(source).toContain("addFloorLightGuides(roomGroup, materials)");
    expect(source).toContain("for (let i = 0; i < 18; i += 1)");
  });

  it("adds competition sofa trims, display glow, and integrated seat markers", () => {
    const source = readFileSync("src/client/lobby/LivingRoomScene.tsx", "utf8");

    expect(source).toContain("addCompetitionSofas(roomGroup, materials)");
    expect(source).toContain("trimLight");
    expect(source).toContain("screenGlow");
    expect(source).toContain("NIGHT_TECH_LOUNGE_OBJECT_NAMES.seatMarkers");
    expect(source).toContain("emissiveIntensity = 1.05");
  });
});
