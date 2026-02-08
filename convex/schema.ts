import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    anonymousId: v.string(),
    lastSeenAt: v.number(),
  }).index("by_anonymousId", ["anonymousId"]),

  decks: defineTable({
    userId: v.id("users"),
    name: v.string(),
    cards: v.array(
      v.object({
        cardId: v.number(),
        name: v.string(),
        quantity: v.number(),
      })
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  conversations: defineTable({
    userId: v.id("users"),
    deckId: v.id("decks"),
    lastMessageAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_deckId", ["deckId"])
    .index("by_userId", ["userId"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    isStreaming: v.boolean(),
    createdAt: v.number(),
  }).index("by_conversationId", ["conversationId"]),

  cardDataBatches: defineTable({
    batchIndex: v.number(),
    cards: v.array(
      v.object({
        id: v.number(),
        name: v.string(),
        type: v.string(),
        desc: v.string(),
        atk: v.optional(v.number()),
        def: v.optional(v.number()),
        level: v.optional(v.number()),
        race: v.string(),
        attribute: v.optional(v.string()),
        archetype: v.optional(v.string()),
      })
    ),
    dbVersion: v.string(),
  }).index("by_batchIndex", ["batchIndex"]),

  dbVersionTracker: defineTable({
    currentVersion: v.string(),
    lastChecked: v.number(),
  }),
});
