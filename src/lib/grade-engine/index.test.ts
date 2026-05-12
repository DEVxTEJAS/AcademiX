import { describe, it, expect } from "vitest";
import {
  semesterContribution,
  finalScore,
  letterGrade,
  SEMESTER_MAX,
  INTERNAL_MAX,
} from "@/lib/grade-engine";

describe("grade-engine", () => {
  it("semester contribution formula", () => {
    expect(semesterContribution(0)).toBeCloseTo(0, 5);
    expect(semesterContribution(SEMESTER_MAX)).toBeCloseTo(40, 5);
    expect(semesterContribution(58)).toBeCloseTo((58 / 75) * 40, 5);
  });

  it("final score example", () => {
    const internal = 42;
    const sem = 58;
    expect(finalScore(internal, sem)).toBeCloseTo(42 + semesterContribution(58), 5);
  });

  it("letter bands", () => {
    expect(letterGrade(92)).toBe("O");
    expect(letterGrade(86)).toBe("A+");
    expect(letterGrade(55)).toBe("F");
  });

  it("clamps", () => {
    expect(finalScore(INTERNAL_MAX + 10, SEMESTER_MAX + 10)).toBeCloseTo(INTERNAL_MAX + 40, 5);
  });
});
