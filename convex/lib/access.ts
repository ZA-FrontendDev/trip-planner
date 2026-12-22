import {
  ConvexError,
  v,
  type ObjectType,
  type PropertyValidators,
} from "convex/values";
import {
  query,
  mutation,
  type QueryCtx,
  type MutationCtx,
} from "../_generated/server";
import type { Id } from "../_generated/dataModel";

export const roleValidator = v.union(
  v.literal("superadmin"),
  v.literal("driver"),
  v.literal("hotel"),
);
export type Role = "superadmin" | "driver" | "hotel";
export const SESSION_MS = 1000 * 60 * 60 * 12;
export const RESET_MS = 1000 * 60 * 30;
export async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export function allowedRole(role: string): role is Role {
  return ["superadmin", "driver", "hotel"].includes(role);
}
export async function requireSession(
  ctx: QueryCtx | MutationCtx,
  token?: string,
) {
  if (!token || !/^[a-f0-9]{64}$/.test(token))
    throw new ConvexError("UNAUTHENTICATED");
  const tokenHash = await digest(token);
  const session = await ctx.db
    .query("adminSessions")
    .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  const admin = session ? await ctx.db.get(session.adminId) : null;
  if (
    !session ||
    session.expiresAt <= Date.now() ||
    !admin?.isActive ||
    !allowedRole(admin.role) ||
    session.version !== (admin.sessionVersion ?? 0)
  )
    throw new ConvexError("UNAUTHENTICATED");
  return {
    ...admin,
    role: admin.role as Role,
    sessionExpiresAt: session.expiresAt,
  };
}

export async function requireSuperadmin(
  ctx: QueryCtx | MutationCtx,
  token?: string,
) {
  const admin = await requireSession(ctx, token);
  if (admin.role !== "superadmin") throw new ConvexError("FORBIDDEN");
  return admin;
}
export function adminQuery<A extends PropertyValidators, R>(config: {
  args: A;
  handler: (ctx: QueryCtx, args: ObjectType<A>) => Promise<R>;
}) {
  return query({
    args: { ...config.args, sessionToken: v.string() },
    handler: async (ctx, args) => {
      await requireSuperadmin(ctx, args.sessionToken);
      const { sessionToken: _token, ...rest } = args;
      return config.handler(ctx, rest as ObjectType<A>);
    },
  });
}
export function adminMutation<A extends PropertyValidators, R>(config: {
  args: A;
  handler: (ctx: MutationCtx, args: ObjectType<A>) => Promise<R>;
}) {
  return mutation({
    args: { ...config.args, sessionToken: v.string() },
    handler: async (ctx, args) => {
      await requireSuperadmin(ctx, args.sessionToken);
      const { sessionToken: _token, ...rest } = args;
      return config.handler(ctx, rest as ObjectType<A>);
    },
  });
}
export async function rateLimit(
  ctx: MutationCtx,
  key: string,
  max: number,
  windowMs: number,
) {
  const row = await ctx.db
    .query("authAttempts")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  if (!row) {
    await ctx.db.insert("authAttempts", {
      key,
      count: 1,
      windowEnd: Date.now() + windowMs,
    });
    return true;
  }
  if (row.windowEnd <= Date.now()) {
    await ctx.db.patch(row._id, { count: 1, windowEnd: Date.now() + windowMs });
    return true;
  }
  if (row.count >= max) return false;
  await ctx.db.patch(row._id, { count: row.count + 1 });
  return true;
}
export async function revokeSessions(ctx: MutationCtx, adminId: Id<"admins">) {
  const admin = await ctx.db.get(adminId);
  if (!admin) throw new ConvexError("Account unavailable.");
  await ctx.db.patch(adminId, {
    sessionVersion: (admin.sessionVersion ?? 0) + 1,
  });
}
export function safeAccount(admin: {
  _id: Id<"admins">;
  name: string;
  username?: string;
  email: string;
  role: string;
  isActive?: boolean;
  hotelId?: Id<"hotels">;
}) {
  return {
    _id: admin._id,
    name: admin.name,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive ?? false,
    hotelId: admin.hotelId,
  };
}
export async function requireBookingAccess(
  ctx: QueryCtx | MutationCtx,
  bookingId: Id<"bookings">,
  guestToken?: string,
  sessionToken?: string,
) {
  const booking = await ctx.db.get(bookingId);
  if (!booking) throw new ConvexError("Booking unavailable.");
  if (sessionToken) {
    await requireSuperadmin(ctx, sessionToken);
    return booking;
  }
  if (
    !guestToken ||
    !/^[a-f0-9]{64}$/.test(guestToken) ||
    !booking.guestAccessHash ||
    (await digest(guestToken)) !== booking.guestAccessHash
  )
    throw new ConvexError(
      "Booking access is required. Contact support if you no longer have access.",
    );
  return booking;
}
