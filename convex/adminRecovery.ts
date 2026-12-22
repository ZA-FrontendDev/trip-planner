import { v, ConvexError } from "convex/values";
import { internalMutation } from "./_generated/server";
import { revokeSessions } from "./lib/access";

// Deployment-operator recovery only. Accepts a salted scrypt hash, never a reusable login hash.
export const resetPassword = internalMutation({
  args: { username: v.string(), passwordHash: v.string() },
  handler: async (ctx, { username, passwordHash }) => {
    if (!/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(passwordHash))
      throw new ConvexError("Supply a salted scrypt password hash.");
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) =>
        q.eq("username", username.trim().toLowerCase()),
      )
      .unique();
    if (!admin || admin.role !== "superadmin")
      throw new ConvexError("Owner account not found.");
    await ctx.db.patch(admin._id, { passwordHash, isActive: true });
    await revokeSessions(ctx, admin._id);
    return { username: admin.username, reset: true };
  },
});
export const migrateLegacyRoles = internalMutation({
  args: {},
  handler: async (ctx) => {
    let count = 0;
    for (const admin of await ctx.db.query("admins").collect())
      if (admin.role === "editor") {
        await ctx.db.patch(admin._id, { role: "driver", isActive: false });
        await revokeSessions(ctx, admin._id);
        count++;
      }
    return { disabledLegacyAccounts: count };
  },
});
