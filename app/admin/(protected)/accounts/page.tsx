import { requireSuperAdminPage } from "@/lib/admin-session";
import { AccountsManager } from "@/components/admin/accounts-manager";
export default async function Page() {
  await requireSuperAdminPage();
  return <AccountsManager />;
}
