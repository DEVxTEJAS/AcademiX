import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PremiumCheckoutPanel } from "@/components/premium-checkout-panel";
import { prisma } from "@/lib/db/prisma";
import { isPaymentsEnabled, isFreeOnly } from "@/lib/env";
import { getAppSession } from "@/server/auth/get-session";

export default async function PremiumPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");

  const activeSub = await prisma.subscription.findFirst({
    where: { userId: session.userId, expiry: { gt: new Date() } },
    orderBy: { expiry: "desc" },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Premium</h1>
        <p className="text-sm text-muted-foreground">Remove ads and support the project.</p>
      </div>

      {isFreeOnly() ? (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            This build is running in FREE_ONLY mode. Payments and ads are disabled.
          </CardContent>
        </Card>
      ) : null}

      {session.premium ? (
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">Premium active</p>
            {activeSub ? <p className="text-muted-foreground">Expires: {activeSub.expiry.toLocaleString()}</p> : null}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>No ads</li>
              <li>Support continued development</li>
            </ul>
            {isPaymentsEnabled() ? (
              <PremiumCheckoutPanel name="AcademiX Premium" />
            ) : (
              <p className="text-muted-foreground">Payments are currently disabled.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

