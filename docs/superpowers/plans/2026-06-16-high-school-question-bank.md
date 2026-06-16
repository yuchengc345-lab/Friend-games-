# High School Question Bank Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the static question bank to high-school-student-friendly difficulty while preserving the 1200-question generated bank.

**Architecture:** Keep the existing seed-question-plus-variant expansion model in `src/shared/questions.ts`. Replace the simple seed questions with higher-quality high-school-level seed questions and strengthen `src/shared/questions.test.ts` so future edits cannot drift back to elementary trivia or joke distractors.

**Tech Stack:** TypeScript, Vitest, static shared data module.

---

### Task 1: Add Failing Quality Tests

**Files:**
- Modify: `src/shared/questions.test.ts`

- [x] **Step 1: Write tests for high-school bank quality**

Add assertions that every question has four non-empty options, that prompts are usually substantive, that joke-option patterns are mostly absent, and that high-school subject keywords appear across the generated bank.

- [x] **Step 2: Run the tests to verify they fail**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/shared/questions.test.ts`

Expected: FAIL because the current bank still includes many short prompts and joke distractors such as `玻璃`, `手機`, `變成金屬`, and similar obviously invalid options.

### Task 2: Replace Seed Questions With High-School-Level Seeds

**Files:**
- Modify: `src/shared/questions.ts`

- [x] **Step 1: Replace simple seed question content**

Replace all 120 `SEED_QUESTIONS` entries with high-school-level prompts and plausible distractors across the existing categories.

- [x] **Step 2: Preserve the expansion model**

Keep `PROMPT_VARIANTS`, `QUESTION_BANK`, `rotateOptions`, and `toPublicQuestion` structurally compatible with existing game code.

- [x] **Step 3: Run the quality tests**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test -- src/shared/questions.test.ts`

Expected: PASS.

### Task 3: Verify Full Project

**Files:**
- No additional files.

- [x] **Step 1: Run all tests**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js test`

Expected: PASS.

- [x] **Step 2: Build**

Run: `PATH=/Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/woshiyiduoyun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /private/tmp/npm-package/bin/npm-cli.js run build`

Expected: PASS.

- [x] **Step 3: Commit**

```bash
git add docs/superpowers/plans/2026-06-16-high-school-question-bank.md src/shared/questions.ts src/shared/questions.test.ts
git commit -m "feat: upgrade question bank difficulty"
```
