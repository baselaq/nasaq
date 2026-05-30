"use client";

import Link from "next/link";
import type { PropsWithChildren } from "react";
import { Button } from "@/components/ui/button";

type OwnerShellProps = PropsWithChildren<{
  clubName: string | null;
  activePath: "clubs" | "dashboard" | "teams" | "members";
  onSignOut: () => void;
}>;

export function OwnerShell({
  clubName,
  activePath,
  onSignOut,
  children,
}: OwnerShellProps) {
  const clubNav = clubName
    ? [
        { href: "/1878/dashboard", label: "Dashboard", key: "dashboard" as const },
        { href: "/1878/teams", label: "Teams", key: "teams" as const },
        { href: "/1878/members", label: "Members", key: "members" as const },
      ]
    : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-400">
              Nasaq Owner
            </p>
            <p className="text-sm text-zinc-400">
              {clubName ?? "Select a club to manage resources"}
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            <Link
              href="/1878/clubs"
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                activePath === "clubs"
                  ? "bg-teal-950/60 text-teal-300"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              Clubs
            </Link>
            {clubNav.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activePath === item.key
                    ? "bg-teal-950/60 text-teal-300"
                    : "text-zinc-400 hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button
            label="Sign out"
            variant="ghost"
            className="w-auto shrink-0 border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            onClick={onSignOut}
          />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
