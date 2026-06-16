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

export const SEAT_TRANSFORMS: SeatTransform[] = [
  { index: 0, x: -2.25, z: -1.25, rotation: Math.PI },
  { index: 1, x: -0.75, z: -1.25, rotation: Math.PI },
  { index: 2, x: 0.75, z: -1.25, rotation: Math.PI },
  { index: 3, x: 2.25, z: -1.25, rotation: Math.PI }
];

export const ROOM_BOUNDS = {
  minX: -4.2,
  maxX: 4.2,
  minZ: -2.4,
  maxZ: 2.6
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
