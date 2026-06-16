interface ScoreInput {
  isCorrect: boolean;
  elapsedMs: number;
  durationMs: number;
  correctStreak?: number;
}

export function calculateQuestionScore({ isCorrect, elapsedMs, durationMs, correctStreak = 1 }: ScoreInput): number {
  if (!isCorrect || durationMs <= 0 || elapsedMs < 0 || elapsedMs >= durationMs) {
    return 0;
  }

  const remainingMs = Math.max(0, durationMs - elapsedMs);
  const speedScore = (60 * remainingMs) / durationMs;
  const score = Math.ceil(40 + speedScore + streakBonus(correctStreak));
  return Math.min(100, Math.max(0, score));
}

function streakBonus(correctStreak: number) {
  if (correctStreak >= 4) return 15;
  if (correctStreak === 3) return 10;
  if (correctStreak === 2) return 5;
  return 0;
}
