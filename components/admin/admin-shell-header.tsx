"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CalendarDays, ChevronRight } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AdminShellHeader({ dateLabel }: { dateLabel: string }) {
  const pathname = usePathname();
  const section = pathname.split("/")[2];
  const titles: Record<string, string> = {
    accounts: "Accounts",
    account: "Password & security",
    workspace: "Assignments",
    packages: "Packages",
    bookings: "Bookings",
    hotels: "Hotels",
    vehicles: "Vehicles",
  };
  const title = titles[section] ?? "Dashboard";
  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <SidebarTrigger />
        <nav className="admin-breadcrumb" aria-label="Breadcrumb">
          <Link href="/admin">Workspace</Link>
          <ChevronRight size={12} />
          <span aria-current="page">{title}</span>
        </nav>
      </div>
      <div className="admin-header-actions">
        <span className="admin-date">
          <CalendarDays size={14} />
          {dateLabel}
        </span>
        <Link href="/">
          View website <ArrowUpRight size={15} />
        </Link>
      </div>
    </header>
  );
}
