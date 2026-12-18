import type { CSSProperties } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminShellHeader } from "@/components/admin/admin-shell-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-session";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const session = verifyAdminSessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
  );

  if (!session) {
    redirect(
      "/admin/login?error=Please sign in to access the admin dashboard.",
    );
  }

  return (
    <SidebarProvider
      className="admin-theme"
      style={
        {
          "--sidebar-width": "16.5rem",
          "--sidebar-width-mobile": "20rem",
        } as CSSProperties
      }
    >
      <AdminSidebar name={session.name} role={session.role} />
      <SidebarInset className="admin-workspace min-h-svh">
        <AdminShellHeader
          dateLabel={new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Karachi",
          }).format(new Date())}
        />
        <div className="admin-page-content">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
