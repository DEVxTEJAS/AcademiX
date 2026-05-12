export const SEMESTER_MAX = 75;
export const INTERNAL_MAX = 60;
export const SEMESTER_WEIGHT = 40;

export function semesterContribution(semesterMarks: number): number {
  return (Math.min(Math.max(semesterMarks, 0), SEMESTER_MAX) / SEMESTER_MAX) * SEMESTER_WEIGHT;
}

export function finalScore(internal: number, semesterMarks: number): number {
  const clampedI = Math.min(Math.max(internal, 0), INTERNAL_MAX);
  return clampedI + semesterContribution(semesterMarks);
}

export type Letter = "O" | "A+" | "A" | "B+" | "B" | "C" | "F";

const CUTS: { min: number; g: Letter }[] = [
  { min: 90, g: "O" },
  { min: 85, g: "A+" },
  { min: 80, g: "A" },
  { min: 75, g: "B+" },
  { min: 70, g: "B" },
  { min: 60, g: "C" },
];

export function letterGrade(score: number): Letter {
  for (const c of CUTS) if (score >= c.min) return c.g;
  return "F";
}

export function maxAchievableGrade(obtainedInternal: number, remainingInternalCap: number): Letter {
  const bestInternal = Math.min(INTERNAL_MAX, obtainedInternal + remainingInternalCap);
  const best = bestInternal + SEMESTER_WEIGHT;
  return letterGrade(best);
}

export function minSemesterForTarget(internal: number, target: Letter): number | null {
  const targetMin = CUTS.find((c) => c.g === target)?.min ?? null;
  if (targetMin == null) return null;
  const needFinal = targetMin;
  const needSemesterContrib = needFinal - internal;
  if (needSemesterContrib <= 0) return 0;
  const sem = (needSemesterContrib / SEMESTER_WEIGHT) * SEMESTER_MAX;
  if (sem > SEMESTER_MAX) return null;
  return sem;
}

export function gradeReachable(internal: number, semester: number, target: Letter): boolean {
  const f = finalScore(internal, semester);
  return f + 1e-6 >= (CUTS.find((c) => c.g === target)?.min ?? 100);
}

export function gradePoints(letter: Letter): number {
  const map: Record<Letter, number> = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
  return map[letter];
}

export function predictCgpa(
  currentCgpa: number,
  completedCredits: number,
  semesterCredits: number,
  semesterGpa: number,
): number {
  if (completedCredits + semesterCredits <= 0) return 0;
  const totalPoints = currentCgpa * completedCredits + semesterGpa * semesterCredits;
  return totalPoints / (completedCredits + semesterCredits);
}

export function requiredSemesterGpaForTargetCgpa(
  targetCgpa: number,
  currentCgpa: number,
  completedCredits: number,
  semesterCredits: number,
): number | null {
  if (semesterCredits <= 0) return null;
  const needed = targetCgpa * (completedCredits + semesterCredits) - currentCgpa * completedCredits;
  return needed / semesterCredits;
}
