# High School Question Bank Design

## Goal

Upgrade the quiz question bank from simple general trivia to a high-school-student-friendly knowledge competition level. Questions should still be understandable in a fast mobile party game, but they should require concept recognition, comparison, or light reasoning instead of one-glance recall.

## Difficulty Target

The bank should feel appropriate for high school students:

- 60% medium: answerable by a general high school student with common school knowledge.
- 30% hard: requires clearer subject knowledge or careful elimination.
- 10% challenge: suitable for stronger students or players with broader reading.

The game should avoid elementary one-fact prompts such as "What is Japan's capital?" unless the question asks for a deeper concept around that fact.

## Subject Coverage

Keep the current categories:

- 文學
- 地理
- 生活
- 科學
- 生物
- 歷史
- 藝術
- 常識

Each category should include at least 100 generated questions after expansion, preserving the existing 1200-question target.

## Question Style

Each seed question should:

- Use a clear Traditional Chinese prompt.
- Fit a four-choice format.
- Have exactly one correct answer.
- Include plausible distractors, not joke answers.
- Prefer concept questions over pure memorization.
- Avoid overly niche facts that require university-level specialization.

Examples:

Simple version:

```text
水在標準大氣壓下通常幾度攝氏會沸騰？
```

High-school version:

```text
若高山上水的沸點低於 100°C，最主要原因是什麼？
```

## Category Direction

Literature:

- Literary movements, author style, rhetoric, genre, context, and text interpretation.

Geography:

- Climate, terrain, population, map reading, regional comparison, latitude, and human geography.

Life:

- Everyday situations explained through science, risk reasoning, economics, media literacy, and practical judgment.

Science:

- Physics, chemistry, earth science, experimental reasoning, variables, energy, force, waves, acids and bases.

Biology:

- Cells, genetics, evolution, ecology, human systems, immunity, and physiology.

History:

- Cause and effect, chronology, institutions, economic changes, revolutions, cultural exchange.

Art:

- Visual art, music, performance, styles, techniques, art history, design principles.

General Knowledge:

- Logic, civic literacy, information judgment, language, international institutions, and everyday reasoning.

## Expansion Strategy

Continue using seed questions expanded into variants to reach 1200 questions, but replace the simple seed question set with higher-quality high-school-level seeds. Variants should not merely change wording; they should preserve the same concept while using different examples or contexts where possible.

The expansion system should still produce:

- At least 1200 questions.
- At least 100 questions per category.
- Four options per question.
- Valid `correctIndex` values.
- Public questions that include category but do not expose the correct answer.

## Testing

Update tests to protect the upgraded bank:

- Ensure the bank still has at least 1200 questions.
- Ensure each category has at least 100 questions.
- Ensure each question has four non-empty options.
- Add lightweight quality checks:
  - Prompt length should usually be substantive.
  - Avoid obviously invalid joke-option patterns.
  - Ensure the generated bank contains high-school keywords across subjects.

## Out of Scope

- No AI-generated runtime questions.
- No difficulty selection UI yet.
- No per-question explanation screen yet.
- No source citation display in the app yet.
