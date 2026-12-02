import { redirect } from "next/navigation";
import { requireSession } from "@/server/auth/session";
import MesaClient from "@/components/MesaClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page() {
  try {
    await requireSession();
    return <MesaClient />;
  } catch {
    redirect("/login");
  }
}
