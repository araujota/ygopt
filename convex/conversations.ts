import { mutation, query, internalQuery } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreate = mutation({
  args: { anonymousId: v.string(), deckId: v.id("decks") },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_anonymousId", (q) => q.eq("anonymousId", args.anonymousId))
      .unique();
    if (!user) throw new Error("User not found");

    const existing = await ctx.db
      .query("conversations")
      .withIndex("by_deckId", (q) => q.eq("deckId", args.deckId))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      userId: user._id,
      deckId: args.deckId,
      lastMessageAt: Date.now(),
      createdAt: Date.now(),
    });
  },
});

export const get = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});

export const getInternal = internalQuery({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});

export const listByUser = query({
  args: { anonymousId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_anonymousId", (q) => q.eq("anonymousId", args.anonymousId))
      .unique();
    if (!user) return [];
    return await ctx.db
      .query("conversations")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
  },
});
