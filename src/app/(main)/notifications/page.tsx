import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAppSession } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NotificationsPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const items = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Notifications</h1>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : null}
      <div className="space-y-2">
        {items.map((n) => (
          <Card key={n.id}>
            <CardHeader>
              <CardTitle className="text-base">{n.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{n.body}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
