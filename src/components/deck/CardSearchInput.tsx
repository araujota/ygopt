"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";

interface CardResult {
  id: number;
  name: string;
  type: string;
}

interface CardSearchInputProps {
  onSelect: (card: CardResult) => void;
}

export function CardSearchInput({ onSelect }: CardSearchInputProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce the query
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (timer) clearTimeout(timer);
    setTimer(setTimeout(() => setDebouncedQuery(value), 300));
  };

  const results = useQuery(
    api.cardData.searchCardsByName,
    debouncedQuery.length >= 2 ? { name: debouncedQuery } : "skip"
  );

  return (
    <Command className="rounded-lg border" shouldFilter={false}>
      <CommandInput
        placeholder="Search cards..."
        value={query}
        onValueChange={handleQueryChange}
      />
      <CommandList>
        {debouncedQuery.length >= 2 && results !== undefined && results.length === 0 && (
          <CommandEmpty>No cards found.</CommandEmpty>
        )}
        {debouncedQuery.length >= 2 && results === undefined && (
          <div className="py-3 text-center text-sm text-muted-foreground">
            Searching...
          </div>
        )}
        {(results || []).map((card) => (
          <CommandItem
            key={card.id}
            value={card.name}
            onSelect={() => {
              onSelect(card);
              setQuery("");
              setDebouncedQuery("");
            }}
          >
            <div className="flex flex-col">
              <span>{card.name}</span>
              <span className="text-xs text-muted-foreground">{card.type}</span>
            </div>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
