"use node";
import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v, ConvexError } from "convex/values";
import { digest, allowedRole, safeAccount } from "./lib/access";
import {
  passwordHash,
  verifyPassword,
  randomToken,
  validatePassword,
} from "./lib/passwords";

type Account = ReturnType<typeof safeAccount>;
export const login = action({
  args: { username: v.string(), password: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<{ sessionToken: string; account: Account } | null> => {
    const username = args.username.trim().toLowerCase();
    if (username.length > 64 || args.password.length > 128) return null;
    const allowed = await ctx.runMutation(internal.adminAuth.throttle, {
      key: username,
    });
    if (!allowed)
      throw new ConvexError(
        "Too many attempts. Please try again in 15 minutes.",
      );
    const admin = await ctx.runQuery(internal.adminAuth.credential, {
      username,
    });
    const stored =
      admin?.passwordHash ??
      "scrypt$00000000000000000000000000000000$" + "0".repeat(128);
    const valid = verifyPassword(args.password, stored);
    if (!valid || !admin?.isActive || !allowedRole(admin.role)) return null;
    const sessionToken = randomToken();
    const account = await ctx.runMutation(internal.adminAuth.openSession, {
      adminId: admin._id,
      expectedHash: stored,
      expectedVersion: admin.sessionVersion ?? 0,
      tokenHash: await digest(sessionToken),
      upgradedHash: stored.startsWith("scrypt$")
        ? undefined
        : passwordHash(args.password),
    });
    return account ? { sessionToken, account } : null;
  },
});
export const changePassword = action({
  args: {
    sessionToken: v.string(),
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args): Promise<null> => {
    validatePassword(args.newPassword);
    const admin = await ctx.runQuery(internal.adminAuth.accountForSession, {
      sessionToken: args.sessionToken,
    });
    if (
      !(await ctx.runMutation(internal.adminAuth.throttle, {
        key: "change:" + admin._id,
      }))
    )
      throw new ConvexError("Too many attempts. Try again later.");
    if (
      !admin.passwordHash ||
      !verifyPassword(args.currentPassword, admin.passwordHash)
    )
      throw new ConvexError("Current password is incorrect.");
    if (verifyPassword(args.newPassword, admin.passwordHash))
      throw new ConvexError("Choose a different new password.");
    await ctx.runMutation(internal.adminAuth.updatePassword, {
      sessionToken: args.sessionToken,
      expectedHash: admin.passwordHash,
      newHash: passwordHash(args.newPassword),
    });
    return null;
  },
});
export const finishRecovery = action({
  args: { token: v.string(), newPassword: v.string() },
  handler: async (ctx, { token, newPassword }): Promise<null> => {
    if (!/^[a-f0-9]{64}$/.test(token))
      throw new ConvexError("This reset link is invalid or expired.");
    validatePassword(newPassword);
    const tokenHash = await digest(token);
    if (!(await ctx.runQuery(internal.adminAuth.resetDetails, { tokenHash })))
      throw new ConvexError("This reset link is invalid or expired.");
    await ctx.runMutation(internal.adminAuth.applyReset, {
      tokenHash,
      newHash: passwordHash(newPassword),
    });
    return null;
  },
});
export const issueRecovery = action({
  args: { sessionToken: v.string(), adminId: v.id("admins") },
  handler: async (ctx, args): Promise<string> => {
    const token = randomToken();
    await ctx.runMutation(internal.adminAuth.storeReset, {
      ...args,
      tokenHash: await digest(token),
    });
    return token;
  },
});
export const issueBookingAccess = action({
  args: { sessionToken: v.string(), bookingId: v.id("bookings") },
  handler: async (ctx, args): Promise<string> => {
    const token = randomToken();
    await ctx.runMutation(api.bookings.replaceGuestAccess, {
      ...args,
      tokenHash: await digest(token),
    });
    return token;
  },
});
export const createAccount = action({
  args: {
    sessionToken: v.string(),
    username: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("driver"), v.literal("hotel")),
    hotelId: v.optional(v.id("hotels")),
    password: v.string(),
  },
  handler: async (ctx, { password, ...args }): Promise<string> => {
    validatePassword(password);
    const owner = await ctx.runQuery(internal.adminAuth.accountForSession, {
      sessionToken: args.sessionToken,
    });
    if (owner.role !== "superadmin") throw new ConvexError("FORBIDDEN");
    return await ctx.runMutation(internal.accounts.insertAccount, {
      ...args,
      passwordHash: passwordHash(password),
    });
  },
});
