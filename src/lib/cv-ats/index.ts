export type CvAtsResult = {
  score: number;
  items: { title: string; detail: string; severity: "high" | "med" | "low" }[];
};

export function analyzeCvText(text: string): CvAtsResult {
  const t = text.toLowerCase();
  const items: CvAtsResult["items"] = [];
  let score = 72;

  if (!/\b(experience|internship|project)\b/.test(t)) {
    items.push({ title: "Impact sections", detail: "Add clear Experience / Projects with metrics.", severity: "high" });
    score -= 8;
  }
  if (!/\b(skills|technical skills)\b/.test(t)) {
    items.push({ title: "Skills block", detail: "Add a scannable skills section (keywords help ATS).", severity: "med" });
    score -= 5;
  }
  if ((text.match(/\n/g)?.length ?? 0) < 8) {
    items.push({ title: "Length / structure", detail: "Ensure multiple sections with standard headings.", severity: "low" });
    score -= 3;
  }
  if (!/\b(education|academic)\b/.test(t)) {
    items.push({ title: "Education", detail: "Include Education with program, college, CGPA.", severity: "med" });
    score -= 4;
  }
  if (!/\d/.test(t)) {
    items.push({ title: "Quantify", detail: "Add numbers (%, time reduced, users impacted) in bullets.", severity: "high" });
    score -= 6;
  }

  return { score: Math.max(0, Math.min(100, score)), items };
}
