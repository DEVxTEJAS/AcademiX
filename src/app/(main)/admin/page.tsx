import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAppSession } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { approveResource, rejectResource } from "@/server/actions/admin";

export default async function AdminPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user?.isAdmin) {
    return <p className="text-sm text-muted-foreground">Admin access required. Set isAdmin on your user in the database.</p>;
  }
  const pending = await prisma.resource.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Admin</h1>
      <Card>
        <CardHeader>
          <CardTitle>Pending uploads</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {pending.length === 0 ? <p className="text-muted-foreground">No pending items.</p> : null}
          {pending.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2">
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="text-muted-foreground">
                  {r.subject} · {r.type}
                </p>
              </div>
              <div className="flex gap-2">
                <form action={approveResource}>
                  <input type="hidden" name="id" value={r.id} />
                  <Button size="sm" type="submit">
                    Approve
                  </Button>
                </form>
                <form action={rejectResource}>
                  <input type="hidden" name="id" value={r.id} />
                  <Button size="sm" variant="destructive" type="submit">
                    Reject
                  </Button>
                </form>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
