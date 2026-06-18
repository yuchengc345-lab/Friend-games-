import { describe, expect, it } from "vitest";
import { LOBBY_ROOM_SCALE, ROOM_BOUNDS, SEAT_TRANSFORMS, clampPose } from "./lobbyTypes";

describe("lobbyTypes", () => {
  it("scales the living room layout and movement bounds to triple size", () => {
    expect(LOBBY_ROOM_SCALE).toBe(3);
    expect(ROOM_BOUNDS).toEqual({
      minX: -12.6,
      maxX: 12.6,
      minZ: -7.2,
      maxZ: 7.8
    });
    expect(SEAT_TRANSFORMS.map(({ x, z }) => ({ x, z }))).toEqual([
      { x: -6.75, z: -3.75 },
      { x: -2.25, z: -3.75 },
      { x: 2.25, z: -3.75 },
      { x: 6.75, z: -3.75 }
    ]);
  });

  it("clamps local movement to the enlarged room bounds", () => {
    expect(clampPose({ x: 99, z: -99, rotation: 1.25 })).toEqual({ x: 12.6, z: -7.2, rotation: 1.25 });
  });
});
