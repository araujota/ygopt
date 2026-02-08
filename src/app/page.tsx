"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] px-4">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          YGOpt
        </h1>
        <p className="text-xl text-muted-foreground">
          AI-powered Yu-Gi-Oh! deck building advisor. Build your deck and chat
          with an AI that knows every card in the game.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/decks">My Decks</Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 text-left">
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold mb-1">Build Decks</h3>
            <p className="text-sm text-muted-foreground">
              Search the full card database and build your deck list with
              quantity controls.
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold mb-1">Get AI Advice</h3>
            <p className="text-sm text-muted-foreground">
              Chat with an AI advisor that looks up real card effects — no
              hallucinated data.
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold mb-1">No Login Required</h3>
            <p className="text-sm text-muted-foreground">
              Start building immediately. Your decks are saved automatically to
              your browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
