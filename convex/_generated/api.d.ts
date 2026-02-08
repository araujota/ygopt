/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agent_index from "../agent/index.js";
import type * as agent_systemPrompt from "../agent/systemPrompt.js";
import type * as agent_tools from "../agent/tools.js";
import type * as cardData from "../cardData.js";
import type * as conversations from "../conversations.js";
import type * as crons from "../crons.js";
import type * as decks from "../decks.js";
import type * as http from "../http.js";
import type * as messages from "../messages.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "agent/index": typeof agent_index;
  "agent/systemPrompt": typeof agent_systemPrompt;
  "agent/tools": typeof agent_tools;
  cardData: typeof cardData;
  conversations: typeof conversations;
  crons: typeof crons;
  decks: typeof decks;
  http: typeof http;
  messages: typeof messages;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
