import type { MovementInput } from "./lobbyTypes";

export function normalizeMovement(input: MovementInput): MovementInput {
  const length = Math.hypot(input.forward, input.right);
  if (length <= 1) {
    return input;
  }

  return {
    forward: input.forward / length,
    right: input.right / length
  };
}

export function movementFromKeys(keys: Set<string>): MovementInput {
  return normalizeMovement({
    forward: Number(keys.has("w") || keys.has("arrowup")) - Number(keys.has("s") || keys.has("arrowdown")),
    right: Number(keys.has("d") || keys.has("arrowright")) - Number(keys.has("a") || keys.has("arrowleft"))
  });
}

export function joystickInput(centerX: number, centerY: number, pointerX: number, pointerY: number, radius: number): MovementInput {
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  return normalizeMovement({
    forward: -dy / radius,
    right: dx / radius
  });
}

export function wrapAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
}
