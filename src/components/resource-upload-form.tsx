"use client";

import { useActionState } from "react";
import { submitResource } from "@/server/actions/resource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResourceUploadForm() {
  const [state, action, pending] = useActionState(submitResource, null as { error?: string; ok?: boolean } | null);
  return (
    <form action={action} className="space-y-3 rounded-lg border border-border p-4 text-sm">
      <p className="font-medium">Upload PDF (pending moderation)</p>
      {state?.error ? <p className="text-destructive">{state.error}</p> : null}
      {state?.ok ? <p className="text-emerald-600">Submitted for review.</p> : null}
      <Input name="title" placeholder="Title" required />
      <Input name="semester" placeholder="Semester" required />
      <Input name="subject" placeholder="Subject" required />
      <select name="type" className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm" required defaultValue="PYQ">
        {["PYQ", "NOTES", "CHEATSHEET", "LAB_MANUAL", "ASSIGNMENT", "IMPORTANT_QUESTIONS", "OTHER"].map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      <Input name="year" placeholder="Year" />
      <Input name="tags" placeholder="Tags comma separated" />
      <Input name="file" type="file" accept="application/pdf" required />
      <Button type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Submit"}
      </Button>
    </form>
  );
}
