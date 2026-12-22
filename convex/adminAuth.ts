import {
  internalMutation,
  internalQuery,
  query,
  mutation,
} from "./_generated/server";
import { v, ConvexError } from "convex/values";
import {
  digest,
  requireSession,
  requireSuperadmin,
  safeAccount,
  rateLimit,
  revokeSessions,
  allowedRole,
  SESSION_MS,
  RESET_MS,
} from "./lib/access";

export const credential = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, { username }) =>
    await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique(),
});
export const throttle = internalMutation({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    const global = await rateLimit(ctx, "login:global", 120, 60_000);
    const account = await rateLimit(ctx, "login:" + key, 10, 15 * 60_000);
    return global && account;
  },
});
export const openSession = internalMutation({
  args: {
    adminId: v.id("admins"),
    expectedHash: v.string(),
    expectedVersion: v.number(),
    tokenHash: v.string(),
    upgradedHash: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db.get(args.adminId);
    if (
      !admin?.isActive ||
      !allowedRole(admin.role) ||
      admin.passwordHash !== args.expectedHash ||
      (admin.sessionVersion ?? 0) !== args.expectedVersion
    )
      return null;
    if (args.upgradedHash)
      await ctx.db.patch(admin._id, { passwordHash: args.upgradedHash });
    await ctx.db.insert("adminSessions", {
      adminId: admin._id,
      tokenHash: args.tokenHash,
      version: admin.sessionVersion ?? 0,
      expiresAt: Date.now() + SESSION_MS,
    });
    return safeAccount(admin);
  },
});
export const me = query({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const account = await requireSession(ctx, sessionToken);
    return { ...safeAccount(account), expiresAt: account.sessionExpiresAt };
  },
});
export const logout = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const tokenHash = await digest(sessionToken);
    const session = await ctx.db
      .query("adminSessions")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    if (session) await ctx.db.delete(session._id);
  },
});
export const accountForSession = internalQuery({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) =>
    await requireSession(ctx, sessionToken),
});
export const updatePassword = internalMutation({
  args: {
    sessionToken: v.string(),
    expectedHash: v.string(),
    newHash: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireSession(ctx, args.sessionToken);
    if (admin.passwordHash !== args.expectedHash)
      throw new ConvexError("Password changed. Sign in again.");
    await ctx.db.patch(admin._id, { passwordHash: args.newHash });
    await revokeSessions(ctx, admin._id);
  },
});
export const requestRecovery = mutation({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    const normalized = username.trim().toLowerCase().slice(0, 64);
    const global = await rateLimit(ctx, "recovery:global", 30, 60 * 60_000);
    const local = await rateLimit(
      ctx,
      "recovery:" + normalized,
      2,
      60 * 60_000,
    );
    if (!global || !local) return null;
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", normalized))
      .unique();
    if (!admin?.isActive || !allowedRole(admin.role)) return null;
    const pending = await ctx.db
      .query("recoveryRequests")
      .withIndex("by_admin", (q) => q.eq("adminId", admin._id))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .first();
    if (!pending)
      await ctx.db.insert("recoveryRequests", {
        adminId: admin._id,
        createdAt: Date.now(),
        status: "pending",
      });
    return null;
  },
});
export const resetDetails = internalQuery({
  args: { tokenHash: v.string() },
  handler: async (ctx, { tokenHash }) => {
    const reset = await ctx.db
      .query("passwordResets")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    const admin = reset ? await ctx.db.get(reset.adminId) : null;
    if (
      !reset ||
      reset.expiresAt <= Date.now() ||
      !admin?.isActive ||
      !allowedRole(admin.role) ||
      reset.version !== (admin.sessionVersion ?? 0)
    )
      return null;
    return { id: reset._id, adminId: admin._id };
  },
});
export const applyReset = internalMutation({
  args: { tokenHash: v.string(), newHash: v.string() },
  handler: async (ctx, { tokenHash, newHash }) => {
    const reset = await ctx.db
      .query("passwordResets")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    const admin = reset ? await ctx.db.get(reset.adminId) : null;
    if (
      !reset ||
      reset.expiresAt <= Date.now() ||
      !admin?.isActive ||
      !allowedRole(admin.role) ||
      reset.version !== (admin.sessionVersion ?? 0)
    )
      throw new ConvexError("This reset link is invalid or expired.");
    await ctx.db.patch(admin._id, { passwordHash: newHash });
    await revokeSessions(ctx, admin._id);
    await ctx.db.delete(reset._id);
    for (const request of await ctx.db
      .query("recoveryRequests")
      .withIndex("by_admin", (q) => q.eq("adminId", admin._id))
      .collect())
      if (request.status === "pending")
        await ctx.db.patch(request._id, { status: "resolved" });
  },
});
export const storeReset = internalMutation({
  args: {
    sessionToken: v.string(),
    adminId: v.id("admins"),
    tokenHash: v.string(),
  },
  handler: async (ctx, args) => {
    const owner = await requireSuperadmin(ctx, args.sessionToken);
    const target = await ctx.db.get(args.adminId);
    if (!target?.isActive || !allowedRole(target.role))
      throw new ConvexError("Account unavailable.");
    if (target.role === "superadmin" && target._id !== owner._id)
      throw new ConvexError("FORBIDDEN");
    for (const reset of await ctx.db
      .query("passwordResets")
      .withIndex("by_admin", (q) => q.eq("adminId", target._id))
      .collect())
      await ctx.db.delete(reset._id);
    await ctx.db.insert("passwordResets", {
      adminId: target._id,
      tokenHash: args.tokenHash,
      version: target.sessionVersion ?? 0,
      expiresAt: Date.now() + RESET_MS,
    });
  },
});
