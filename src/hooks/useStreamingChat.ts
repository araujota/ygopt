"use client";

import { useState, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function useStreamingChat(convexUrl: string) {
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const sendMessage = useMutation(api.messages.send);

  const send = useCallback(
    async (
      anonymousId: string,
      conversationId: Id<"conversations">,
      content: string
    ) => {
      setIsStreaming(true);
      setStreamingText("");

      try {
        // Create messages in DB (user + assistant placeholder)
        const { assistantMessageId } = await sendMessage({
          anonymousId,
          conversationId,
          content,
        });

        // Call streaming HTTP endpoint
        const httpUrl = convexUrl.replace(/\.cloud$/, ".site");
        const res = await fetch(`${httpUrl}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId,
            userMessage: content,
            assistantMessageId,
          }),
        });

        if (!res.ok) {
          throw new Error(`Chat failed: ${res.status}`);
        }

        // Read the stream
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          accumulated += chunk;
          setStreamingText(accumulated);
        }
      } catch (error) {
        console.error("Streaming error:", error);
      } finally {
        setIsStreaming(false);
        setStreamingText("");
      }
    },
    [convexUrl, sendMessage]
  );

  return { send, streamingText, isStreaming };
}
