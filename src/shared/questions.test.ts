import { describe, expect, it } from "vitest";
import { QUESTION_BANK, toPublicQuestion } from "./questions.js";

describe("QUESTION_BANK", () => {
  it("contains a broad set of categorized questions", () => {
    const categories = new Set(QUESTION_BANK.map((question) => question.category));
    const categoryCounts = QUESTION_BANK.reduce<Record<string, number>>((counts, question) => {
      counts[question.category] = (counts[question.category] ?? 0) + 1;
      return counts;
    }, {});

    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(1200);
    expect(categories.has("文學")).toBe(true);
    expect(categories.has("地理")).toBe(true);
    expect(categories.has("生活")).toBe(true);
    expect(categories.has("科學")).toBe(true);
    expect(categories.has("生物")).toBe(true);
    expect(Object.values(categoryCounts).every((count) => count >= 100)).toBe(true);
  });

  it("keeps every generated question structurally valid", () => {
    for (const question of QUESTION_BANK) {
      expect(question.prompt.trim().length).toBeGreaterThanOrEqual(18);
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options.every((option) => option.trim().length >= 2)).toBe(true);
      expect(question.correctIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex).toBeLessThan(4);
    }
  });

  it("uses high-school-level concepts and avoids obvious joke distractors", () => {
    const prompts = QUESTION_BANK.map((question) => question.prompt).join(" ");
    const options = QUESTION_BANK.flatMap((question) => question.options).join(" ");
    const highSchoolKeywords = [
      "因果",
      "氣候",
      "緯度",
      "壓力",
      "能量",
      "變因",
      "遺傳",
      "演化",
      "修辭",
      "制度",
      "構圖",
      "媒體",
      "酸鹼",
      "生態",
      "工業化",
      "比例尺"
    ];
    const jokePatterns = ["變成金屬", "手機沒電", "玻璃杯", "紙張味道", "外太空天氣", "完全沒有水"];

    expect(highSchoolKeywords.filter((keyword) => prompts.includes(keyword) || options.includes(keyword)).length).toBeGreaterThanOrEqual(12);
    expect(jokePatterns.some((pattern) => options.includes(pattern))).toBe(false);
  });

  it("exposes the question category to players", () => {
    const publicQuestion = toPublicQuestion(QUESTION_BANK[0]);

    expect(publicQuestion).toHaveProperty("category");
  });
});
