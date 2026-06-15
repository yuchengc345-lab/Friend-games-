interface ScoreInput {
  isCorrect: boolean;
  elapsedMs: number;
  durationMs: number;
}

export function calculateQuestionScore({ isCorrect, elapsedMs, durationMs }: ScoreInput): number {
  if (!isCorrect || durationMs <= 0 || elapsedMs < 0 || elapsedMs >= durationMs) {
    return 0;
  }

  const remainingMs = Math.max(0, durationMs - elapsedMs);
  const score = Math.ceil((100 * remainingMs) / durationMs);
  return Math.min(100, Math.max(1, score));
}
