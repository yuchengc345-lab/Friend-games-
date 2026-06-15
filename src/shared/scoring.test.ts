import { describe, expect, it } from "vitest";
import { calculateQuestionScore } from "./scoring.js";

describe("calculateQuestionScore", () => {
  it("returns 100 for an immediate correct answer", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 0, durationMs: 10000 })).toBe(100);
  });

  it("returns a lower score for slower correct answers", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 2500, durationMs: 10000 })).toBe(75);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9000, durationMs: 10000 })).toBe(10);
  });

  it("returns at least 1 for a correct answer before time ends", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9999, durationMs: 10000 })).toBe(1);
  });

  it("returns 0 for wrong, late, or invalid answers", () => {
    expect(calculateQuestionScore({ isCorrect: false, elapsedMs: 1000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 10000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 1000, durationMs: 0 })).toBe(0);
  });
});
