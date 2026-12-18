import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

// Operator-only recovery: internal functions require Convex deployment access.
// This is deliberately unavailable through the public application API.
export const resetPassword = internalMutation({
  args: { username: v.string(), passwordHash: v.string() },
  handler: async (ctx, { username, passwordHash }) => {
    if (!/^[a-f0-9]{64}$/.test(passwordHash)) {
      throw new Error("Expected a SHA-256 password hash.");
    }

    const matches = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", username))
      .collect();

    if (matches.length !== 1) {
      throw new Error("Expected exactly one existing admin with this username.");
    }

    const admin = matches[0];
    await ctx.db.patch(admin._id, { passwordHash, isActive: true });
    return { username: admin.username, name: admin.name, reset: true };
  },
});
