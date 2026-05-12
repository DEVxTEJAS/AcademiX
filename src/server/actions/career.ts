"use server";

import { analyzeCvText } from "@/lib/cv-ats";

export async function analyzeCvAction(_: unknown, formData: FormData) {
  const text = String(formData.get("text") ?? "");
  if (text.length < 40) return { error: "Paste more resume text for a useful check." };
  return { result: analyzeCvText(text) };
}
