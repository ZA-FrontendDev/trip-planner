"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronUp,
  LogOut,
  MountainSnow,
  ArrowUpRight,
  Users,
  KeyRound,
  BriefcaseBusiness,
} from "lucide-react";
import { AppLogo } from "@/components/shared/app-logo";
import { adminNavigation } from "@/lib/admin-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";

export function AdminSidebar({ name, role }: { name: string; role: string }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const navigation =
    role === "superadmin"
      ? [
          ...adminNavigation,
          {
            label: "Access",
            items: [
              { title: "Accounts", href: "/admin/accounts", icon: Users },
              {
                title: "Password & security",
                href: "/admin/account",
                icon: KeyRound,
              },
            ],
          },
        ]
      : [
          {
            label: "Your workspace",
            items: [
              {
                title: "Assignments",
                href: "/admin/workspace",
                icon: BriefcaseBusiness,
              },
              {
                title: "Password & security",
                href: "/admin/account",
                icon: KeyRound,
              },
            ],
          },
        ];
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <Link
          href="/admin"
          onClick={() => setOpenMobile(false)}
          className="admin-sidebar-brand group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span className="admin-sidebar-mark hidden group-data-[collapsible=icon]:grid">
            <MountainSnow size={20} />
          </span>
          <div className="group-data-[collapsible=icon]:hidden">
            <AppLogo imageClassName="h-9 w-auto" />
            <p>THE OPERATIONS WORKSPACE</p>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpenMobile(false)}
                          aria-current={isActive ? "page" : undefined}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup className="mt-auto">
          <div className="admin-sidebar-note group-data-[collapsible=icon]:hidden">
            <MountainSnow size={25} strokeWidth={1.3} />
            <strong>Good trips start here.</strong>
            <p>
              Keep your routes, stays, and transport ready for the next
              adventure.
            </p>
            <Link
              className="mt-3 inline-flex items-center gap-2 text-xs text-sidebar-accent-foreground"
              href="/"
              onClick={() => setOpenMobile(false)}
            >
              Explore your website <ArrowUpRight size={13} />
            </Link>
          </div>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="admin-profile group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
              aria-label={`Account menu for ${name}`}
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs">
                  {initials || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="group-data-[collapsible=icon]:hidden">
                <p className="admin-profile-name truncate">{name}</p>
                <p className="admin-profile-role">
                  {role === "superadmin" ? "Super admin" : role}
                </p>
              </div>
              <ChevronUp className="size-3.5 group-data-[collapsible=icon]:hidden" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="admin-menu-theme w-56"
            align="end"
            side="top"
          >
            <DropdownMenuItem asChild>
              <Link href="/">
                <ArrowUpRight className="mr-2 size-4" />
                View website
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <button
                type="button"
                onClick={async () => {
                  const response = await fetch("/api/admin/logout", {
                    method: "POST",
                  });
                  if (response.ok) window.location.assign("/admin/login");
                  else alert("Could not sign out. Please retry.");
                }}
              >
                <LogOut className="mr-2 size-4" />
                Sign out
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
