"use client";

import { useActionState } from "react";
import { analyzeCvAction } from "@/server/actions/career";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CareerPage() {
  const [state, action, pending] = useActionState(analyzeCvAction, null as
    | null
    | { error?: string }
    | { result: { score: number; items: { title: string; detail: string; severity: string }[] } });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Career — CV / ATS check</h1>
      <p className="text-xs text-muted-foreground">Heuristic ATS-style score (not a guarantee of employer ATS behavior).</p>
      <form action={action} className="space-y-3">
        {state && "error" in state && state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
        <textarea
          name="text"
          className="min-h-48 w-full rounded-md border border-border bg-background p-3 text-sm"
          placeholder="Paste plain text from your CV…"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Analyzing…" : "Analyze"}
        </Button>
      </form>
      {state && "result" in state ? (
        <Card>
          <CardHeader>
            <CardTitle>Score: {state.result.score}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {state.result.items.map((i) => (
              <div key={i.title} className="rounded-md border border-border p-2">
                <p className="font-medium">{i.title}</p>
                <p className="text-muted-foreground">{i.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
