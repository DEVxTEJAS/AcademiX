import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAppSession } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResourceUploadForm } from "@/components/resource-upload-form";
import { Input } from "@/components/ui/input";

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const q = (await searchParams).q?.trim();

  const list = await prisma.resource.findMany({
    where: {
      AND: [
        { OR: [{ status: "APPROVED" }, { uploadedById: session.userId }] },
        q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { subject: { contains: q, mode: "insensitive" } },
              ],
            }
          : {},
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Resources</h1>
      <form className="flex gap-2" action="/resources" method="get">
        <Input name="q" placeholder="Search subjects, PYQs, notes…" defaultValue={q} className="max-w-md" />
        <button type="submit" className="rounded-md bg-primary px-4 text-sm text-primary-foreground">
          Search
        </button>
      </form>
      <div className="flex flex-wrap gap-2 text-xs">
        {["Sem4", "DBMS", "CT2", "2024", "PYQ"].map((f) => (
          <span key={f} className="rounded-full border border-border px-2 py-1">
            {f}
          </span>
        ))}
      </div>
      <ResourceUploadForm />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => (
          <Card key={r.id}>
            <CardHeader>
              <CardTitle className="text-base">{r.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              <p>
                {r.type} · Sem {r.semester} · {r.subject}
              </p>
              <p>Status: {r.status}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
