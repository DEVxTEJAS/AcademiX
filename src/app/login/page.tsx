"use client";

import { useActionState } from "react";
import { loginAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, null as { error?: string } | null);

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white md:flex">
        <div>
          <h1 className="text-3xl font-bold">AcademiX</h1>
          <p className="mt-2 max-w-sm text-sm text-white/90">Your daily academic operating system for SRM — attendance intelligence, GPA tools, and more.</p>
        </div>
        <p className="text-xs text-white/70">Not affiliated with SRM official portals.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-border shadow-lg">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <p className="text-sm text-muted-foreground">Use your SRM registration number and Academia password.</p>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-4">
              {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="regNumber">
                  Registration number
                </label>
                <Input id="regNumber" name="regNumber" autoComplete="username" required placeholder="RA..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Input id="password" name="password" type="password" autoComplete="current-password" required />
              </div>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="rememberMe" className="mt-0.5 size-4" />
                <span>
                  <span className="font-medium">Remember me</span>
                  <span className="block text-xs text-muted-foreground">Stays signed in for 14 days</span>
                </span>
              </label>
              <Button type="submit" className="w-full" disabled={pending}>
                {pending ? "Signing in…" : "Continue"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Demo (no SRM package): <code className="rounded bg-muted px-1">RA2111003010001</code> / <code className="rounded bg-muted px-1">demo</code>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
