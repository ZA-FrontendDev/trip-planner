import { internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import {
  adminQuery,
  adminMutation,
  requireSuperadmin,
  safeAccount,
  revokeSessions,
} from "./lib/access";

const managedRole = v.union(v.literal("driver"), v.literal("hotel"));
async function validateDetails(
  ctx: Parameters<typeof requireSuperadmin>[0],
  args: {
    name: string;
    email: string;
    role: string;
    hotelId?: import("./_generated/dataModel").Id<"hotels">;
  },
) {
  if (
    !args.name.trim() ||
    args.name.length > 100 ||
    !/^\S+@\S+\.\S+$/.test(args.email) ||
    args.email.length > 254
  )
    throw new ConvexError("Enter a name and valid email address.");
  if (
    args.role === "hotel" &&
    (!args.hotelId || !(await ctx.db.get(args.hotelId)))
  )
    throw new ConvexError("Select an existing hotel.");
}
export const list = adminQuery({
  args: {},
  handler: async (ctx) =>
    (await ctx.db.query("admins").collect()).map(safeAccount),
});
export const insertAccount = internalMutation({
  args: {
    sessionToken: v.string(),
    username: v.string(),
    name: v.string(),
    email: v.string(),
    role: managedRole,
    hotelId: v.optional(v.id("hotels")),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    await requireSuperadmin(ctx, args.sessionToken);
    const username = args.username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username))
      throw new ConvexError(
        "Use 3–40 letters, numbers, dots, dashes, or underscores for the username.",
      );
    await validateDetails(ctx, args);
    if (
      await ctx.db
        .query("admins")
        .withIndex("by_username", (q) => q.eq("username", username))
        .first()
    )
      throw new ConvexError("That username is already in use.");
    if (!args.passwordHash.startsWith("scrypt$"))
      throw new ConvexError("Invalid password format.");
    return await ctx.db.insert("admins", {
      username,
      name: args.name.trim(),
      email: args.email.trim().toLowerCase(),
      role: args.role,
      hotelId: args.role === "hotel" ? args.hotelId : undefined,
      passwordHash: args.passwordHash,
      isActive: true,
      sessionVersion: 0,
      createdAt: Date.now(),
    });
  },
});
export const update = adminMutation({
  args: {
    adminId: v.id("admins"),
    name: v.string(),
    email: v.string(),
    role: managedRole,
    hotelId: v.optional(v.id("hotels")),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db.get(args.adminId);
    if (!admin || admin.role === "superadmin")
      throw new ConvexError("The owner account cannot be changed here.");
    await validateDetails(ctx, args);
    await ctx.db.patch(admin._id, {
      name: args.name.trim(),
      email: args.email.trim().toLowerCase(),
      role: args.role,
      hotelId: args.role === "hotel" ? args.hotelId : undefined,
      isActive: args.isActive,
    });
    await revokeSessions(ctx, admin._id);
  },
});
export const recoveryRequests = adminQuery({
  args: {},
  handler: async (ctx) => {
    const requests = await ctx.db
      .query("recoveryRequests")
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();
    return await Promise.all(
      requests.map(async (r) => {
        const admin = await ctx.db.get(r.adminId);
        return { ...r, account: admin ? safeAccount(admin) : null };
      }),
    );
  },
});
export const dismissRecovery = adminMutation({
  args: { requestId: v.id("recoveryRequests") },
  handler: async (ctx, { requestId }) => {
    await ctx.db.patch(requestId, { status: "resolved" });
  },
});
