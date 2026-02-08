import { mutation, query, internalQuery } from "./_generated/server";
import { v } from "convex/values";

async function resolveUser(ctx: { db: any }, anonymousId: string) {
  const user = await ctx.db
    .query("users")
    .withIndex("by_anonymousId", (q: any) => q.eq("anonymousId", anonymousId))
    .unique();
  if (!user) throw new Error("User not found");
  return user._id;
}

export const create = mutation({
  args: { anonymousId: v.string(), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await resolveUser(ctx, args.anonymousId);
    return await ctx.db.insert("decks", {
      userId,
      name: args.name,
      cards: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const get = query({
  args: { deckId: v.id("decks") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.deckId);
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
      .query("decks")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
  },
});

export const addCard = mutation({
  args: {
    anonymousId: v.string(),
    deckId: v.id("decks"),
    cardId: v.number(),
    name: v.string(),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await resolveUser(ctx, args.anonymousId);
    const deck = await ctx.db.get(args.deckId);
    if (!deck || deck.userId !== userId) throw new Error("Deck not found");

    const existing = deck.cards.find((c) => c.cardId === args.cardId);
    let newCards;
    if (existing) {
      newCards = deck.cards.map((c) =>
        c.cardId === args.cardId
          ? { ...c, quantity: c.quantity + args.quantity }
          : c
      );
    } else {
      newCards = [
        ...deck.cards,
        { cardId: args.cardId, name: args.name, quantity: args.quantity },
      ];
    }

    await ctx.db.patch(args.deckId, { cards: newCards, updatedAt: Date.now() });
  },
});

export const updateCardQuantity = mutation({
  args: {
    anonymousId: v.string(),
    deckId: v.id("decks"),
    cardId: v.number(),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await resolveUser(ctx, args.anonymousId);
    const deck = await ctx.db.get(args.deckId);
    if (!deck || deck.userId !== userId) throw new Error("Deck not found");

    const newCards = deck.cards.map((c) =>
      c.cardId === args.cardId ? { ...c, quantity: args.quantity } : c
    );

    await ctx.db.patch(args.deckId, { cards: newCards, updatedAt: Date.now() });
  },
});

export const removeCard = mutation({
  args: {
    anonymousId: v.string(),
    deckId: v.id("decks"),
    cardId: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await resolveUser(ctx, args.anonymousId);
    const deck = await ctx.db.get(args.deckId);
    if (!deck || deck.userId !== userId) throw new Error("Deck not found");

    const newCards = deck.cards.filter((c) => c.cardId !== args.cardId);
    await ctx.db.patch(args.deckId, { cards: newCards, updatedAt: Date.now() });
  },
});

export const deleteDeck = mutation({
  args: { anonymousId: v.string(), deckId: v.id("decks") },
  handler: async (ctx, args) => {
    const userId = await resolveUser(ctx, args.anonymousId);
    const deck = await ctx.db.get(args.deckId);
    if (!deck || deck.userId !== userId) throw new Error("Deck not found");
    await ctx.db.delete(args.deckId);
  },
});

export const getInternal = internalQuery({
  args: { deckId: v.id("decks") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.deckId);
  },
});

