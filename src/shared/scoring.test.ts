import { describe, expect, it } from "vitest";
import { calculateQuestionScore } from "./scoring.js";

describe("calculateQuestionScore", () => {
  it("returns 100 for an immediate correct answer", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 0, durationMs: 10000 })).toBe(100);
  });

  it("adds a 40 point base score plus a speed score for correct answers", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 3000, durationMs: 10000 })).toBe(82);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9000, durationMs: 10000 })).toBe(46);
  });

  it("adds consecutive correct answer bonuses while keeping each question capped at 100", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 3000, durationMs: 10000, correctStreak: 1 })).toBe(82);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 3000, durationMs: 10000, correctStreak: 2 })).toBe(87);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 3000, durationMs: 10000, correctStreak: 3 })).toBe(92);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 3000, durationMs: 10000, correctStreak: 4 })).toBe(97);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 0, durationMs: 10000, correctStreak: 4 })).toBe(100);
  });

  it("returns the base score for a correct answer before time ends", () => {
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 9999, durationMs: 10000 })).toBe(41);
  });

  it("returns 0 for wrong, late, or invalid answers", () => {
    expect(calculateQuestionScore({ isCorrect: false, elapsedMs: 1000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 10000, durationMs: 10000 })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: true, elapsedMs: 1000, durationMs: 0 })).toBe(0);
  });
});
