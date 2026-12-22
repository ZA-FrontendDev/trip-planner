import { v } from "convex/values";

import { adminMutation as mutation, rateLimit } from "./lib/access";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    if (!(await rateLimit(ctx, "uploads", 30, 60_000)))
      throw new Error("Too many uploads. Try again shortly.");
    return await ctx.storage.generateUploadUrl();
  },
});

export const finalizeUpload = mutation({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const file = await ctx.db.system.get(args.storageId);
    if (
      !file ||
      file.size > 10 * 1024 * 1024 ||
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/avif",
      ].includes(file.contentType ?? "")
    ) {
      if (file) await ctx.storage.delete(args.storageId);
      return null;
    }
    const url = await ctx.storage.getUrl(args.storageId);
    if (!url) {
      throw new Error("Uploaded file could not be resolved.");
    }
    return url;
  },
});
