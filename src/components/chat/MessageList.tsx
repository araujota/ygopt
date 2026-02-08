"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";

interface Message {
  _id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming: boolean;
}

interface MessageListProps {
  messages: Message[];
  streamingText: string;
}

export function MessageList({ messages, streamingText }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  return (
    <ScrollArea className="flex-1 px-4">
      <div className="space-y-4 py-4">
        {messages.map((msg) => {
          // If this is the streaming assistant message, show streaming text instead
          const displayContent =
            msg.role === "assistant" && msg.isStreaming && streamingText
              ? streamingText
              : msg.content;

          return (
            <MessageBubble
              key={msg._id}
              role={msg.role}
              content={displayContent}
              isStreaming={msg.isStreaming}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
