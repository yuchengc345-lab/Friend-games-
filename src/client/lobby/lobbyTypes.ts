import type { PlayerPose } from "../../shared/types";

export interface MovementInput {
  forward: number;
  right: number;
}

export interface SeatTransform {
  index: number;
  x: number;
  z: number;
  rotation: number;
}

export const LOBBY_ROOM_SCALE = 3;

export const SEAT_TRANSFORMS: SeatTransform[] = [
  { index: 0, x: -6.75, z: -3.75, rotation: Math.PI },
  { index: 1, x: -2.25, z: -3.75, rotation: Math.PI },
  { index: 2, x: 2.25, z: -3.75, rotation: Math.PI },
  { index: 3, x: 6.75, z: -3.75, rotation: Math.PI }
];

export const ROOM_BOUNDS = {
  minX: -12.6,
  maxX: 12.6,
  minZ: -7.2,
  maxZ: 7.8
};

export function clampPose(pose: PlayerPose): PlayerPose {
  return {
    x: Math.min(ROOM_BOUNDS.maxX, Math.max(ROOM_BOUNDS.minX, pose.x)),
    z: Math.min(ROOM_BOUNDS.maxZ, Math.max(ROOM_BOUNDS.minZ, pose.z)),
    rotation: pose.rotation
  };
}

export function distance2d(left: Pick<PlayerPose, "x" | "z">, right: Pick<PlayerPose, "x" | "z">): number {
  return Math.hypot(left.x - right.x, left.z - right.z);
}
