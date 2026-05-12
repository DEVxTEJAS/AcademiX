import { AcademicToolsPanel } from "@/components/academic-tools-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AcademicToolsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Academic tools</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {["Current GPA", "Predicted GPA", "Max GPA", "Target status"].map((t) => (
          <Card key={t}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{t}</CardTitle>
            </CardHeader>
            <CardContent className="text-lg font-semibold">—</CardContent>
          </Card>
        ))}
      </div>
      <AcademicToolsPanel />
    </div>
  );
}
