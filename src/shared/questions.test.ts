import { describe, expect, it } from "vitest";
import { QUESTION_BANK, toPublicQuestion } from "./questions.js";

describe("QUESTION_BANK", () => {
  it("contains a broad set of categorized questions", () => {
    const categories = new Set(QUESTION_BANK.map((question) => question.category));

    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(50);
    expect(categories.has("文學")).toBe(true);
    expect(categories.has("地理")).toBe(true);
    expect(categories.has("生活")).toBe(true);
    expect(categories.has("科學")).toBe(true);
    expect(categories.has("生物")).toBe(true);
  });

  it("exposes the question category to players", () => {
    const publicQuestion = toPublicQuestion(QUESTION_BANK[0]);

    expect(publicQuestion).toHaveProperty("category");
  });
});
