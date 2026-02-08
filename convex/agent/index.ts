"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { buildSystemPrompt } from "./systemPrompt";
import { createYgoTools } from "./tools";

export const runAgent = internalAction({
  args: {
    conversationId: v.id("conversations"),
    userMessage: v.string(),
    assistantMessageId: v.id("messages"),
  },
  handler: async (ctx, args): Promise<string> => {
    try {
      // Load conversation context
      const conversation = await ctx.runQuery(
        internal.conversations.getInternal,
        { conversationId: args.conversationId }
      );
      if (!conversation) throw new Error("Conversation not found");

      const deck = await ctx.runQuery(internal.decks.getInternal, {
        deckId: conversation.deckId,
      });
      if (!deck) throw new Error("Deck not found");

      // Load message history
      const history: Array<{ _id: any; role: "user" | "assistant"; content: string; isStreaming: boolean; createdAt: number }> = await ctx.runQuery(internal.messages.getHistoryInternal, {
        conversationId: args.conversationId,
        limit: 20,
      });

      // Build system prompt
      const systemPrompt = buildSystemPrompt(deck.name, deck.cards);

      // Convert history to LangChain messages (exclude the current empty assistant message)
      const langchainMessages = history
        .filter((m) => m._id !== args.assistantMessageId)
        .map((m) => {
          if (m.role === "user") return new HumanMessage(m.content);
          return new AIMessage(m.content);
        });

      // Create model
      const model = new ChatGoogleGenerativeAI({
        model: "gemini-2.5-flash",
        temperature: 0.3,
        apiKey: process.env.GEMINI_API_KEY,
      });

      // Create tools
      const tools = createYgoTools(ctx);

      // Create ReAct agent
      const agent = createReactAgent({
        llm: model,
        tools,
      });

      // Run agent
      const result = await agent.invoke({
        messages: [new SystemMessage(systemPrompt), ...langchainMessages],
      });

      // Extract final response
      const finalMessages = result.messages;
      const lastMessage = finalMessages[finalMessages.length - 1];
      const responseText =
        typeof lastMessage.content === "string"
          ? lastMessage.content
          : JSON.stringify(lastMessage.content);

      // Save final response
      await ctx.runMutation(internal.messages.updateAssistantMessage, {
        messageId: args.assistantMessageId,
        content: responseText,
        isStreaming: false,
      });

      return responseText;
    } catch (error: any) {
      console.error("Agent error:", error);
      const errorMessage = `I'm sorry, I encountered an error while processing your request. Please try again. (${error.message})`;

      await ctx.runMutation(internal.messages.updateAssistantMessage, {
        messageId: args.assistantMessageId,
        content: errorMessage,
        isStreaming: false,
      });

      return errorMessage;
    }
  },
});
