import { redirect } from "next/navigation";
import { getAppSession } from "@/server/auth/get-session";

export default async function Home() {
  const s = await getAppSession();
  redirect(s ? "/dashboard" : "/login");
}
