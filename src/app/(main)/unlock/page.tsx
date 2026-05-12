import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { isAdsEnabled, isPaymentsEnabled } from "@/lib/env";
import { getAppSession } from "@/server/auth/get-session";
import { unlockAdsAndContinueAction } from "@/server/actions/ads";

export default async function UnlockPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (session.premium) redirect("/dashboard");
  if (!isAdsEnabled() && !isPaymentsEnabled()) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Continue</h1>
        <p className="text-sm text-muted-foreground">Unlock an ad-free session or upgrade to premium.</p>
      </div>

      {isAdsEnabled() ? (
        <Card>
          <CardHeader>
            <CardTitle>Watch ad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">Remove ads for 1 hour.</p>
            <form action={unlockAdsAndContinueAction}>
              <Button type="submit" variant="secondary">
                Unlock 1 hour
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {isPaymentsEnabled() ? (
        <Card>
          <CardHeader>
            <CardTitle>Buy subscription</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">Go premium to remove ads permanently.</p>
            <Button asChild>
              <Link href="/premium">View plans</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

