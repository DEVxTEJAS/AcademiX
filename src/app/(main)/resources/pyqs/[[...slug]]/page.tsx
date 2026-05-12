import Link from "next/link";

export default async function PyqPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const slug = (await params).slug ?? [];
  const base = "/resources/pyqs";
  return (
    <div className="space-y-3 text-sm">
      <h1 className="text-2xl font-bold">PYQs</h1>
      <p className="text-muted-foreground">Hierarchy: Semester → Subject → Exam → Year</p>
      <p>
        Current path: {slug.length ? slug.join(" → ") : "(root)"}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link className="underline" href={`${base}/4`}>
          Semester 4
        </Link>
        <Link className="underline" href={`${base}/4/DBMS`}>
          DBMS
        </Link>
        <Link className="underline" href={`${base}/4/DBMS/CT2`}>
          CT2
        </Link>
        <Link className="underline" href={`${base}/4/DBMS/CT2/2024`}>
          2024
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">Hook Storage-backed PDF preview and topic frequency here.</p>
    </div>
  );
}
