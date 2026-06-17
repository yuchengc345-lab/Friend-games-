import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PublicRoom } from "../../shared/types";
import LivingRoomScene from "./LivingRoomScene";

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
});
