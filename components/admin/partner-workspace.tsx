"use client";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAdminSession } from "./admin-session-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function PartnerWorkspace() {
  const { sessionToken, account } = useAdminSession();
  const data = useQuery(api.partnerAccess.assignedRecords, { sessionToken });
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">
        {account.role === "driver"
          ? "Your assigned trips"
          : "Your hotel access"}
      </h1>
      <p className="text-sm text-muted-foreground">
        Only records assigned to your account are available here.
      </p>
      {!data ? (
        <p role="status">Loading assignments…</p>
      ) : data.role === "driver" ? (
        <Card>
          <CardHeader>
            <CardTitle>Trips</CardTitle>
          </CardHeader>
          <CardContent>
            {data.trips.length === 0 ? (
              <p>No trips have been assigned yet.</p>
            ) : (
              data.trips.map((trip) => (
                <article className="border-b py-4" key={trip.id}>
                  <h2 className="font-semibold">{trip.route}</h2>
                  <p className="mt-2 text-sm">
                    {trip.startDate} – {trip.endDate} · {trip.status}
                  </p>
                  <p className="mt-2 text-sm">
                    {trip.departureCity} · {trip.customerName} ·{" "}
                    {trip.customerPhone}
                  </p>
                </article>
              ))
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{data.hotel?.name ?? "Assigned hotel"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-5 text-sm text-muted-foreground">
              {data.hotel?.location}
            </p>
            {data.stays.length === 0 ? (
              <p>No stays have been assigned yet.</p>
            ) : (
              data.stays.map((stay) => (
                <article className="border-b py-4" key={stay.id}>
                  <h2 className="font-semibold">{stay.customerName}</h2>
                  <p className="mt-2 text-sm">
                    Trip dates: {stay.startDate} – {stay.endDate} ·{" "}
                    {stay.travelers} travelers · {stay.status}
                  </p>
                  <p className="mt-2 text-sm">
                    {stay.days
                      .map((day) => "Day " + day.day + ": " + day.roomType)
                      .join(", ")}
                  </p>
                </article>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
