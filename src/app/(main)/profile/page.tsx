import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const u = data.userInfo;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <Card>
        <CardHeader>
          <CardTitle>{u.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>Reg: {u.regNumber}</p>
          <p>Department: {u.department}</p>
          <p>Program: {u.program}</p>
          <p>Semester: {u.semester}</p>
          <p>Section: {u.section}</p>
          <p>Batch: {u.batch}</p>
        </CardContent>
      </Card>
    </div>
  );
}
