import { internalAction, internalQuery, internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

type CardData = {
  id: number;
  name: string;
  type: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  archetype?: string;
};

const BATCH_SIZE = 500;

export const refreshAllCards = internalAction({
  args: {},
  handler: async (ctx) => {
    console.log("Fetching all card data from YGOProDeck...");
    const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data = await res.json();
    const allCards = data.data;

    // Get current DB version
    const versionRes = await fetch(
      "https://db.ygoprodeck.com/api/v7/checkDBVer.php"
    );
    const versionData = await versionRes.json();
    const dbVersion = versionData[0]?.database_version || "unknown";

    // Strip cards to essential fields
    const stripped = allCards.map((card: any) => ({
      id: card.id,
      name: card.name,
      type: card.type,
      desc: card.desc || "",
      atk: card.atk ?? undefined,
      def: card.def ?? undefined,
      level: card.level ?? undefined,
      race: card.race || "",
      attribute: card.attribute || undefined,
      archetype: card.archetype || undefined,
    }));

    // Clear existing batches
    await ctx.runMutation(internal.cardData.clearAllBatches);

    // Store in batches
    for (let i = 0; i < stripped.length; i += BATCH_SIZE) {
      const batch = stripped.slice(i, i + BATCH_SIZE);
      const batchIndex = Math.floor(i / BATCH_SIZE);
      await ctx.runMutation(internal.cardData.storeBatch, {
        batchIndex,
        cards: batch,
        dbVersion,
      });
    }

    // Update version tracker
    await ctx.runMutation(internal.cardData.updateDbVersion, {
      version: dbVersion,
    });

    console.log(
      `Stored ${stripped.length} cards in ${Math.ceil(stripped.length / BATCH_SIZE)} batches`
    );
  },
});

export const clearAllBatches = internalMutation({
  args: {},
  handler: async (ctx) => {
    const batches = await ctx.db.query("cardDataBatches").collect();
    for (const batch of batches) {
      await ctx.db.delete(batch._id);
    }
  },
});

export const storeBatch = internalMutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("cardDataBatches", {
      batchIndex: args.batchIndex,
      cards: args.cards,
      dbVersion: args.dbVersion,
    });
  },
});

export const updateDbVersion = internalMutation({
  args: { version: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("dbVersionTracker").first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        currentVersion: args.version,
        lastChecked: Date.now(),
      });
    } else {
      await ctx.db.insert("dbVersionTracker", {
        currentVersion: args.version,
        lastChecked: Date.now(),
      });
    }
  },
});

export const searchByEffectText = internalQuery({
  args: { query: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 20;
    const searchTerms = args.query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0);

    if (searchTerms.length === 0) return [];

    const batches = await ctx.db.query("cardDataBatches").collect();
    const results: any[] = [];

    for (const batch of batches) {
      for (const card of batch.cards) {
        const descLower = card.desc.toLowerCase();
        if (searchTerms.every((term) => descLower.includes(term))) {
          results.push({
            id: card.id,
            name: card.name,
            type: card.type,
            desc: card.desc,
            atk: card.atk,
            def: card.def,
            level: card.level,
            race: card.race,
            attribute: card.attribute,
            archetype: card.archetype,
          });
          if (results.length >= limit) return results;
        }
      }
    }

    return results;
  },
});

export const checkAndUpdateDbVersion = internalAction({
  args: {},
  handler: async (ctx) => {
    const versionRes = await fetch(
      "https://db.ygoprodeck.com/api/v7/checkDBVer.php"
    );
    const versionData = await versionRes.json();
    const latestVersion = versionData[0]?.database_version;
    if (!latestVersion) return;

    const current = await ctx.runQuery(internal.cardData.getCurrentDbVersion);
    if (!current || current !== latestVersion) {
      console.log(
        `DB version changed: ${current} -> ${latestVersion}. Refreshing...`
      );
      await ctx.runAction(internal.cardData.refreshAllCards);
    } else {
      // Just update lastChecked
      await ctx.runMutation(internal.cardData.updateDbVersion, {
        version: latestVersion,
      });
    }
  },
});

export const getCurrentDbVersion = internalQuery({
  args: {},
  handler: async (ctx) => {
    const tracker = await ctx.db.query("dbVersionTracker").first();
    return tracker?.currentVersion || null;
  },
});

// --- Local search queries (no API calls) ---

export const searchByName = internalQuery({
  args: { name: v.string(), fuzzy: v.boolean(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 15;
    const nameLower = args.name.toLowerCase();
    const batches = await ctx.db.query("cardDataBatches").collect();
    const results: CardData[] = [];

    for (const batch of batches) {
      for (const card of batch.cards) {
        const cardNameLower = card.name.toLowerCase();
        if (args.fuzzy ? cardNameLower.includes(nameLower) : cardNameLower === nameLower) {
          results.push(card);
          if (results.length >= limit) return results;
        }
      }
    }

    return results;
  },
});

export const searchByAttributes = internalQuery({
  args: {
    type: v.optional(v.string()),
    attribute: v.optional(v.string()),
    race: v.optional(v.string()),
    level: v.optional(v.number()),
    atk: v.optional(v.number()),
    def: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 15;
    const batches = await ctx.db.query("cardDataBatches").collect();
    const results: CardData[] = [];

    for (const batch of batches) {
      for (const card of batch.cards) {
        if (args.type && !card.type.toLowerCase().includes(args.type.toLowerCase())) continue;
        if (args.attribute && card.attribute?.toLowerCase() !== args.attribute.toLowerCase()) continue;
        if (args.race && card.race.toLowerCase() !== args.race.toLowerCase()) continue;
        if (args.level !== undefined && card.level !== args.level) continue;
        if (args.atk !== undefined && card.atk !== args.atk) continue;
        if (args.def !== undefined && card.def !== args.def) continue;

        results.push(card);
        if (results.length >= limit) return results;
      }
    }

    return results;
  },
});

export const searchByArchetype = internalQuery({
  args: { archetype: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 30;
    const archLower = args.archetype.toLowerCase();
    const batches = await ctx.db.query("cardDataBatches").collect();
    const results: CardData[] = [];

    for (const batch of batches) {
      for (const card of batch.cards) {
        if (card.archetype?.toLowerCase() === archLower) {
          results.push(card);
          if (results.length >= limit) return results;
        }
      }
    }

    return results;
  },
});

export const listArchetypes = internalQuery({
  args: { filter: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const batches = await ctx.db.query("cardDataBatches").collect();
    const archetypeSet = new Set<string>();

    for (const batch of batches) {
      for (const card of batch.cards) {
        if (card.archetype) archetypeSet.add(card.archetype);
      }
    }

    let archetypes = Array.from(archetypeSet).sort();

    if (args.filter) {
      const filterLower = args.filter.toLowerCase();
      archetypes = archetypes.filter((a) => a.toLowerCase().includes(filterLower));
    }

    return archetypes.slice(0, 30);
  },
});

/** Public query for frontend card search (deck builder autocomplete) */
export const searchCardsByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    if (args.name.length < 2) return [];
    const nameLower = args.name.toLowerCase();
    const batches = await ctx.db.query("cardDataBatches").collect();
    const results: { id: number; name: string; type: string }[] = [];

    for (const batch of batches) {
      for (const card of batch.cards) {
        if (card.name.toLowerCase().includes(nameLower)) {
          results.push({ id: card.id, name: card.name, type: card.type });
          if (results.length >= 15) return results;
        }
      }
    }

    return results;
  },
});
