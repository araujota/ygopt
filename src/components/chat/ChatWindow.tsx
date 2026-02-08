"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";
import { useStreamingChat } from "@/hooks/useStreamingChat";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

interface ChatWindowProps {
  conversationId: Id<"conversations">;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const { anonymousId } = useAnonymousUser();
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL!;
  const { send, streamingText, isStreaming } = useStreamingChat(convexUrl);

  const messages = useQuery(api.messages.list, { conversationId });

  if (messages === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading messages...</p>
      </div>
    );
  }

  const handleSend = (content: string) => {
    if (!anonymousId) return;
    send(anonymousId, conversationId, content);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <MessageList
        messages={messages.map((m) => ({ ...m, _id: m._id as string }))}
        streamingText={streamingText}
      />
      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}
