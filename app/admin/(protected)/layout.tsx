import type { CSSProperties } from "react";

import { AdminShellHeader } from "@/components/admin/admin-shell-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAdminSession } from "@/lib/admin-session";
import { AdminSessionProvider } from "@/components/admin/admin-session-provider";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { account: session } = await requireAdminSession();

  return (
    <AdminSessionProvider>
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
    </AdminSessionProvider>
  );
}
