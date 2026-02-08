"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useAnonymousUser } from "@/hooks/useAnonymousUser";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";

export function DeckList() {
  const { anonymousId, isLoading } = useAnonymousUser();
  const decks = useQuery(
    api.decks.listByUser,
    anonymousId ? { anonymousId } : "skip"
  );
  const createDeck = useMutation(api.decks.create);
  const [newDeckName, setNewDeckName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  if (isLoading || decks === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading decks...</p>
      </div>
    );
  }

  const handleCreate = async () => {
    if (!anonymousId || !newDeckName.trim()) return;
    await createDeck({ anonymousId, name: newDeckName.trim() });
    setNewDeckName("");
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Decks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Deck</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Deck</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Deck name..."
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
              <Button onClick={handleCreate} disabled={!newDeckName.trim()}>
                Create
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {decks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No decks yet. Create one to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {decks.map((deck) => {
            const totalCards = deck.cards.reduce(
              (sum, c) => sum + c.quantity,
              0
            );
            return (
              <Link key={deck._id} href={`/decks/${deck._id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardHeader>
                    <CardTitle className="text-lg">{deck.name}</CardTitle>
                    <CardDescription>
                      {totalCards} card{totalCards !== 1 ? "s" : ""}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="text-xs text-muted-foreground">
                    Updated{" "}
                    {new Date(deck.updatedAt).toLocaleDateString()}
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
