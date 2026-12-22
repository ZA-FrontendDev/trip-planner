import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";
import { requireSuperAdminPage } from "@/lib/admin-session";

export default async function AdminDashboardPage() {
  await requireSuperAdminPage();
  return <AdminDashboardClient />;
}
