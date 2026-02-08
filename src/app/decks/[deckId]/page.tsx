"use client";

import { use } from "react";
import { DeckEditor } from "@/components/deck/DeckEditor";
import { Id } from "../../../../convex/_generated/dataModel";

export default function DeckEditorPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = use(params);
  return (
    <div className="container mx-auto px-4 py-8">
      <DeckEditor deckId={deckId as Id<"decks">} />
    </div>
  );
}
