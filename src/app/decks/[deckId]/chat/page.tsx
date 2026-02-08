"use client";

import { use, useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ChatPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = use(params);
  const { anonymousId, isLoading } = useAnonymousUser();
  const deck = useQuery(api.decks.get, {
    deckId: deckId as Id<"decks">,
  });
  const getOrCreate = useMutation(api.conversations.getOrCreate);
  const [conversationId, setConversationId] =
    useState<Id<"conversations"> | null>(null);

  useEffect(() => {
    if (!anonymousId || !deckId) return;
    getOrCreate({
      anonymousId,
      deckId: deckId as Id<"decks">,
    }).then(setConversationId);
  }, [anonymousId, deckId, getOrCreate]);

  if (isLoading || deck === undefined || !conversationId) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <p className="text-muted-foreground">Loading chat...</p>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)]">
        <p className="text-muted-foreground">Deck not found.</p>
        <Button asChild variant="link">
          <Link href="/decks">Back to decks</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
        <div>
          <h2 className="font-semibold">{deck.name}</h2>
          <p className="text-xs text-muted-foreground">
            {deck.cards.reduce((s, c) => s + c.quantity, 0)} cards
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/decks/${deckId}`}>Edit Deck</Link>
        </Button>
      </div>
      <ChatWindow conversationId={conversationId} />
    </div>
  );
}
