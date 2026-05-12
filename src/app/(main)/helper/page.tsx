import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HelperPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Helper</h1>
      <Card>
        <CardHeader>
          <CardTitle>Need more study material?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Open THE HELPER in a new tab for PYQs and curated study content.</p>
          <Button asChild>
            <a href="https://thehelpers.tech/" target="_blank" rel="noopener noreferrer">
              Open THE HELPER
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
