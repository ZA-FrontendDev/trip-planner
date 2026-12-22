"use client";

import Link from "next/link";
import { useQuery } from "@/components/admin/admin-session-provider";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CarFront,
  ClipboardList,
  Clock3,
  Map,
  Plus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { BootstrapData } from "@/components/shared/bootstrap-data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/format-price";

const quickLinks = [
  {
    title: "Build a package",
    text: "Bring a new route to life",
    href: "/admin/packages/new",
    icon: Map,
  },
  {
    title: "Manage stays",
    text: "Hotels, rooms, and rates",
    href: "/admin/hotels",
    icon: Building2,
  },
  {
    title: "Prepare transport",
    text: "Vehicles for the journey",
    href: "/admin/vehicles",
    icon: CarFront,
  },
];

function formatDate(date: string) {
  const value = new Date(date + "T12:00:00Z");
  return Number.isNaN(value.getTime())
    ? date
    : new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(value);
}

export function AdminDashboardClient() {
  const dashboard = useQuery(api.admin.getDashboardData);
  const bookings = useQuery(api.bookings.listAdmin, {});
  const pendingCount = bookings?.filter(
    (booking) => booking.status === "pending",
  ).length;
  return (
    <div className="admin-dashboard">
      <BootstrapData compact />
      <section className="admin-welcome">
        <div>
          <p className="admin-kicker">Your operations, at a glance</p>
          <h1>Make room for great journeys.</h1>
          <p>
            A clear view of your bookings, packages, and what needs your
            attention.
          </p>
        </div>
        <div className="admin-welcome-actions">
          <Button asChild variant="outline">
            <Link href="/admin/bookings">
              Review bookings <ArrowUpRight />
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/packages/new">
              <Plus />
              New package
            </Link>
          </Button>
        </div>
      </section>
      <section className="admin-metrics" aria-label="Business overview">
        <MetricCard
          label="Total bookings"
          value={dashboard ? String(dashboard.totalBookings) : "—"}
          note="All customer requests"
          icon={ClipboardList}
        />
        <MetricCard
          label="Awaiting review"
          value={pendingCount === undefined ? "—" : String(pendingCount)}
          note="Pending booking requests"
          icon={Clock3}
          highlight
        />
        <MetricCard
          label="Booking value"
          value={dashboard ? formatPrice(dashboard.totalRevenue) : "—"}
          note="All statuses · not collected revenue"
          icon={Wallet}
        />
        <MetricCard
          label="Active packages"
          value={dashboard ? String(dashboard.activePackages) : "—"}
          note="Available on your website"
          icon={Map}
        />
      </section>
      <div className="admin-dashboard-bottom">
        <Card className="admin-recent-card">
          <CardHeader>
            <div>
              <CardTitle>Recent bookings</CardTitle>
              <CardDescription>
                The latest journeys your travelers are planning.
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/bookings">
                View all <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Traveler</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Travel dates</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboard === undefined ? (
                  <TableRow className="admin-loading-row">
                    <TableCell colSpan={5}>
                      Loading your latest bookings…
                    </TableCell>
                  </TableRow>
                ) : dashboard.recentBookings.length ? (
                  dashboard.recentBookings.map((booking) => (
                    <TableRow key={booking._id}>
                      <TableCell>
                        <div className="admin-traveler">
                          <span>
                            {booking.customerName
                              .split(" ")
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((part: string) => part[0])
                              .join("") || "T"}
                          </span>
                          <strong className="font-medium">
                            {booking.customerName}
                          </strong>
                        </div>
                      </TableCell>
                      <TableCell>
                        {booking.destination || "Custom journey"}
                      </TableCell>
                      <TableCell>
                        <div className="admin-date-range">
                          {formatDate(booking.startDate)}
                          <span>to {formatDate(booking.endDate)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`admin-status ${booking.status}`}>
                          {booking.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatPrice(booking.totalPrice)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div className="admin-empty-state">
                        <ClipboardList size={30} strokeWidth={1.3} />
                        <p>
                          Your next great journey starts with a booking.
                          <br />
                          New requests will appear here.
                        </p>
                        <Link href="/admin/packages/new">
                          Create a package{" "}
                          <ArrowUpRight className="inline" size={13} />
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <aside className="admin-quick-panel">
          <h2>Keep things moving</h2>
          <p>A few shortcuts to get your next trip ready.</p>
          {quickLinks.map(({ title, text, href, icon: Icon }) => (
            <Link key={href} href={href} className="admin-quick-link">
              <Icon size={20} strokeWidth={1.5} />
              <div>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <article className={`admin-metric ${highlight ? "highlight" : ""}`}>
      <div className="admin-metric-top">
        <span>{label}</span>
        <span className="admin-metric-icon">
          <Icon size={17} strokeWidth={1.7} />
        </span>
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}
