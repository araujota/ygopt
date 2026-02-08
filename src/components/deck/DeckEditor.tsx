"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CardSearchInput } from "./CardSearchInput";
import { DeckCardItem } from "./DeckCardItem";
import Link from "next/link";

interface DeckEditorProps {
  deckId: Id<"decks">;
}

export function DeckEditor({ deckId }: DeckEditorProps) {
  const { anonymousId, isLoading: userLoading } = useAnonymousUser();
  const deck = useQuery(api.decks.get, { deckId });
  const addCard = useMutation(api.decks.addCard);
  const updateQuantity = useMutation(api.decks.updateCardQuantity);
  const removeCard = useMutation(api.decks.removeCard);
  const deleteDeck = useMutation(api.decks.deleteDeck);

  if (userLoading || deck === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading deck...</p>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Deck not found.</p>
        <Button asChild variant="link" className="mt-2">
          <Link href="/decks">Back to decks</Link>
        </Button>
      </div>
    );
  }

  const totalCards = deck.cards.reduce((sum, c) => sum + c.quantity, 0);

  const handleAddCard = async (card: {
    id: number;
    name: string;
    type: string;
  }) => {
    if (!anonymousId) return;
    await addCard({
      anonymousId,
      deckId,
      cardId: card.id,
      name: card.name,
      quantity: 1,
    });
  };

  const handleUpdateQuantity = async (cardId: number, quantity: number) => {
    if (!anonymousId) return;
    await updateQuantity({ anonymousId, deckId, cardId, quantity });
  };

  const handleRemove = async (cardId: number) => {
    if (!anonymousId) return;
    await removeCard({ anonymousId, deckId, cardId });
  };

  const handleDelete = async () => {
    if (!anonymousId) return;
    if (!confirm("Delete this deck?")) return;
    await deleteDeck({ anonymousId, deckId });
    window.location.href = "/decks";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{deck.name}</h2>
          <p className="text-sm text-muted-foreground">
            {totalCards} card{totalCards !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href={`/decks/${deckId}/chat`}>Chat About Deck</Link>
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-semibold">Add Cards</h3>
          <CardSearchInput onSelect={handleAddCard} />
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold">
            Deck List ({totalCards})
          </h3>
          {deck.cards.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No cards yet. Search and add cards to your deck.
            </p>
          ) : (
            <div className="space-y-1">
              {deck.cards.map((card) => (
                <DeckCardItem
                  key={card.cardId}
                  card={card}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
