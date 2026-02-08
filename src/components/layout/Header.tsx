"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="text-primary">YGOpt</span>
        </Link>
        <nav className="ml-6 flex items-center gap-4 text-sm">
          <Link
            href="/decks"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            My Decks
          </Link>
        </nav>
      </div>
    </header>
  );
}
