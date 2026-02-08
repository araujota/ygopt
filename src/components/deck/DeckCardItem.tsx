"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DeckCardItemProps {
  card: { cardId: number; name: string; quantity: number };
  onUpdateQuantity: (cardId: number, quantity: number) => void;
  onRemove: (cardId: number) => void;
}

export function DeckCardItem({
  card,
  onUpdateQuantity,
  onRemove,
}: DeckCardItemProps) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-md border">
      <div className="flex items-center gap-2 min-w-0">
        <span className="truncate text-sm">{card.name}</span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() =>
            card.quantity > 1
              ? onUpdateQuantity(card.cardId, card.quantity - 1)
              : onRemove(card.cardId)
          }
        >
          -
        </Button>
        <Badge variant="secondary" className="min-w-[1.5rem] justify-center">
          {card.quantity}
        </Badge>
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => onUpdateQuantity(card.cardId, card.quantity + 1)}
          disabled={card.quantity >= 3}
        >
          +
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-destructive"
          onClick={() => onRemove(card.cardId)}
        >
          x
        </Button>
      </div>
    </div>
  );
}
