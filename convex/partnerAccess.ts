import { query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireSession } from "./lib/access";
export const assignedRecords = query({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const account = await requireSession(ctx, sessionToken);
    if (account.role === "driver") {
      const bookings = await ctx.db
        .query("bookings")
        .withIndex("by_driver", (q) => q.eq("driverId", account._id))
        .collect();
      return {
        role: account.role,
        hotel: null,
        trips: await Promise.all(
          bookings.map(async (b) => ({
            id: b._id,
            customerName: b.customerName,
            customerPhone: b.customerPhone,
            startDate: b.startDate,
            endDate: b.endDate,
            departureCity: b.departureCity,
            status: b.status,
            route: (await ctx.db.get(b.packageId))?.title ?? "Assigned trip",
          })),
        ),
        stays: [],
      };
    }
    if (account.role === "hotel") {
      if (!account.hotelId)
        throw new ConvexError("Ask the Super Admin to link your hotel.");
      const hotel = await ctx.db.get(account.hotelId);
      const days = await ctx.db.query("itineraryDays").collect();
      const defaults = await ctx.db.query("itineraryHotels").collect();
      const stays = [];
      for (const b of await ctx.db.query("bookings").collect()) {
        const ownDays = days
          .filter((day) => day.packageId === b.packageId)
          .flatMap((day) => {
            const selection =
              b.hotelOverrides.find((o) => o.dayId === day._id) ??
              defaults.find((a) => a.itineraryDayId === day._id);
            if (!selection || selection.hotelId !== account.hotelId) return [];
            return [{ day: day.dayNumber, roomType: selection.roomType }];
          });
        if (ownDays.length)
          stays.push({
            id: b._id,
            customerName: b.customerName,
            startDate: b.startDate,
            endDate: b.endDate,
            travelers: b.adults + b.children,
            status: b.status,
            days: ownDays,
          });
      }
      return {
        role: account.role,
        hotel: hotel
          ? { _id: hotel._id, name: hotel.name, location: hotel.location }
          : null,
        trips: [],
        stays,
      };
    }
    throw new ConvexError("Use the Super Admin dashboard.");
  },
});
