import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { readFileSync } from "node:fs";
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

function normalizeCss(css: string) {
  return css.replace(/\s+/g, " ").trim();
}

function expectCssRule(css: string, selector: string, declarations: string[]) {
  const selectorStart = css.indexOf(`${selector} {`);
  expect(selectorStart).toBeGreaterThanOrEqual(0);

  const ruleEnd = css.indexOf("}", selectorStart);
  const rule = css.slice(selectorStart, ruleEnd);

  declarations.forEach((declaration) => {
    expect(rule).toContain(declaration);
  });
}

describe("LivingRoomLobby", () => {
  it("shows seating progress, camera hint, and player readiness states", () => {
    renderLobby();

    expect(screen.getByText("1 / 2 已就座")).toBeInTheDocument();
    expect(screen.getByText("拖曳右側轉鏡頭")).toBeInTheDocument();

    const playerList = document.querySelector(".player-list.compact");
    expect(playerList).not.toBeNull();
    expect(within(playerList as HTMLElement).getByText("自己")).toBeInTheDocument();
    expect(within(playerList as HTMLElement).getByText(/房主 · 已就座/)).toBeInTheDocument();
    expect(within(playerList as HTMLElement).getByText("朋友一")).toBeInTheDocument();
    expect(within(playerList as HTMLElement).getByText("移動中")).toBeInTheDocument();
    expect(within(playerList as HTMLElement).getByText("朋友二")).toBeInTheDocument();
    expect(within(playerList as HTMLElement).getByText("離線")).toBeInTheDocument();
  });

  it("keeps the host start button disabled until all connected players are seated", () => {
    renderLobby();

    expect(screen.getByRole("button", { name: "開始遊戲" })).toBeDisabled();
    expect(screen.getByText("還需要坐下：朋友一")).toBeInTheDocument();
  });

  it("truncates compact lobby player labels before they can crowd mobile rows", () => {
    const css = normalizeCss(readFileSync("src/client/styles.css", "utf8"));

    expectCssRule(css, ".player-list.compact .player-nickname, .player-list.compact .player-status", [
      "min-width: 0;",
      "overflow: hidden;",
      "text-overflow: ellipsis;",
      "white-space: nowrap;"
    ]);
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
    const onSit = vi.fn();
    const standingRoom: PublicRoom = {
      ...baseRoom,
      seats: baseRoom.seats.map((seat) => (seat.index === 0 ? { ...seat, occupantId: null } : seat)),
      players: baseRoom.players.map((player) =>
        player.id === "host" ? { ...player, seated: false, seatIndex: null } : player
      )
    };

    renderLobby(standingRoom, { nearbySeatIndex: 2, onSit });

    const bottomHud = document.querySelector(".lobby-hud-bottom");
    expect(bottomHud).not.toBeNull();
    expect(within(bottomHud as HTMLElement).getByText("沙發 3")).toBeInTheDocument();

    const button = screen.getByRole("button", { name: "坐下" });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onSit).toHaveBeenCalledWith(2);
  });

  it("uses translucent night-lounge HUD panels without hiding controls", () => {
    const css = normalizeCss(readFileSync("src/client/styles.css", "utf8"));

    expectCssRule(css, ".lobby-hud", [
      "background: rgba(7, 14, 27, 0.68);",
      "border: 1px solid rgba(125, 211, 252, 0.28);",
      "box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);"
    ]);
    expectCssRule(css, ".lobby-hud .eyebrow", ["color: #8ee8ff;"]);
    expectCssRule(css, ".ready-badge", [
      "background: rgba(15, 23, 42, 0.78);",
      "color: #d8f6ff;"
    ]);
  });

  it("keeps mobile lobby HUD controls clear of the lower-left joystick", () => {
    const css = normalizeCss(readFileSync("src/client/styles.css", "utf8"));
    const mobileCss = css.slice(css.indexOf("@media (max-width: 760px)"));

    expect(mobileCss).toContain("@media (max-width: 760px)");
    expectCssRule(mobileCss, ".lobby-top-actions", [
      "width: 100%;",
      "justify-content: space-between;",
      "gap: 6px;"
    ]);
    expectCssRule(mobileCss, ".ready-badge", [
      "flex: 1;",
      "min-width: 0;",
      "padding: 7px 8px;",
      "font-size: 0.78rem;",
      "text-align: center;"
    ]);
    expectCssRule(mobileCss, ".lobby-camera-hint", [
      "display: inline-flex;",
      "justify-content: center;",
      "font-size: 0.78rem;"
    ]);
    expectCssRule(mobileCss, ".lobby-hud-side", [
      "top: auto;",
      "right: 10px;",
      "bottom: 104px;",
      // Keep the side HUD to the right of the fixed lower-left joystick on narrow phones.
      "width: min(292px, calc(100% - 146px));",
      "max-height: 34%;",
      "padding: 10px;"
    ]);
    expectCssRule(mobileCss, ".lobby-hud-bottom", [
      "left: 10px;",
      "right: 10px;",
      "bottom: 10px;",
      "justify-content: flex-end;",
      "padding: 10px;"
    ]);
  });
});
