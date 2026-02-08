"use node";

import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { ActionCtx } from "../_generated/server";
import { internal } from "../_generated/api";

export function createYgoTools(ctx: ActionCtx) {
  const searchCardByName = tool(
    async ({ name, fuzzy }) => {
      try {
        const results = await ctx.runQuery(internal.cardData.searchByName, {
          name,
          fuzzy,
          limit: 10,
        });
        return JSON.stringify(results);
      } catch (e: any) {
        return JSON.stringify({ error: e.message });
      }
    },
    {
      name: "search_card_by_name",
      description:
        "Search for a Yu-Gi-Oh card by name. Use fuzzy=true for partial matches (e.g., 'Blue-Eyes' returns all Blue-Eyes cards), or fuzzy=false for exact name match.",
      schema: z.object({
        name: z.string().describe("The card name to search for"),
        fuzzy: z
          .boolean()
          .default(true)
          .describe("If true, matches partial names. If false, exact match only."),
      }),
    }
  );

  const searchCardsByAttributes = tool(
    async (params) => {
      try {
        const results = await ctx.runQuery(internal.cardData.searchByAttributes, {
          type: params.type,
          attribute: params.attribute,
          race: params.race,
          level: params.level,
          atk: params.atk,
          def: params.def,
          limit: 15,
        });
        return JSON.stringify(results);
      } catch (e: any) {
        return JSON.stringify({ error: e.message });
      }
    },
    {
      name: "search_cards_by_attributes",
      description:
        "Search Yu-Gi-Oh cards by attributes like type, attribute, race, level, ATK, or DEF. All parameters are optional filters.",
      schema: z.object({
        type: z
          .string()
          .optional()
          .describe("Card type (e.g., 'Effect Monster', 'Spell Card', 'Trap Card', 'Synchro Monster')"),
        attribute: z
          .string()
          .optional()
          .describe("Monster attribute (DARK, LIGHT, WATER, FIRE, EARTH, WIND, DIVINE)"),
        race: z
          .string()
          .optional()
          .describe("Monster race/type (e.g., 'Dragon', 'Spellcaster', 'Warrior', 'Normal')"),
        level: z.number().optional().describe("Monster level/rank"),
        atk: z.number().optional().describe("ATK value"),
        def: z.number().optional().describe("DEF value"),
      }),
    }
  );

  const searchCardsByEffect = tool(
    async ({ query, limit }) => {
      try {
        const results = await ctx.runQuery(
          internal.cardData.searchByEffectText,
          { query, limit }
        );
        return JSON.stringify(results);
      } catch (e: any) {
        return JSON.stringify({ error: e.message });
      }
    },
    {
      name: "search_cards_by_effect",
      description:
        "Search cards whose effect/description text contains specific keywords. Uses AND matching — all terms must appear. Good for finding cards with specific mechanics (e.g., 'negate destroy', 'special summon graveyard', 'draw 2').",
      schema: z.object({
        query: z
          .string()
          .describe("Space-separated search terms that must all appear in the card effect text"),
        limit: z
          .number()
          .default(15)
          .describe("Max number of results to return"),
      }),
    }
  );

  const searchCardsByArchetype = tool(
    async ({ archetype }) => {
      try {
        const results = await ctx.runQuery(internal.cardData.searchByArchetype, {
          archetype,
          limit: 30,
        });
        return JSON.stringify(results);
      } catch (e: any) {
        return JSON.stringify({ error: e.message });
      }
    },
    {
      name: "search_cards_by_archetype",
      description:
        "Get all cards belonging to a specific archetype (e.g., 'Blue-Eyes', 'Dark Magician', 'Branded'). Returns up to 30 cards.",
      schema: z.object({
        archetype: z.string().describe("The archetype name to search for"),
      }),
    }
  );

  const listArchetypesTool = tool(
    async ({ filter }) => {
      try {
        const results = await ctx.runQuery(internal.cardData.listArchetypes, {
          filter,
        });
        return JSON.stringify(results);
      } catch (e: any) {
        return JSON.stringify({ error: e.message });
      }
    },
    {
      name: "list_archetypes",
      description:
        "List Yu-Gi-Oh archetype names. Optionally filter by a partial name. Useful for finding the exact archetype name to use with search_cards_by_archetype.",
      schema: z.object({
        filter: z
          .string()
          .optional()
          .describe("Optional partial name to filter archetypes by"),
      }),
    }
  );

  return [
    searchCardByName,
    searchCardsByAttributes,
    searchCardsByEffect,
    searchCardsByArchetype,
    listArchetypesTool,
  ];
}
