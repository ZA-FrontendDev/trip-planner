import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/admin-session";
import { PartnerWorkspace } from "@/components/admin/partner-workspace";
export default async function Page() {
  const { account } = await requireAdminSession();
  if (account.role === "superadmin") redirect("/admin");
  return <PartnerWorkspace />;
}
