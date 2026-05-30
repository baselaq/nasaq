"use client";

import Link from "next/link";
import type { PropsWithChildren } from "react";
import { Button } from "@/components/ui/button";

type AdminShellProps = PropsWithChildren<{
  clubName: string;
  activePath: "dashboard" | "teams" | "members";
  onSignOut: () => void;
}>;

const navItems = [
  { href: "/dashboard", label: "Dashboard", key: "dashboard" as const },
  { href: "/teams", label: "Teams", key: "teams" as const },
  { href: "/members", label: "Members", key: "members" as const },
];

export function AdminShell({
  clubName,
  activePath,
  onSignOut,
  children,
}: AdminShellProps) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              Nasaq
            </p>
            <p className="text-sm text-zinc-600">{clubName}</p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activePath === item.key
                    ? "bg-teal-50 text-teal-800"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button
            label="Sign out"
            variant="ghost"
            className="w-auto shrink-0"
            onClick={onSignOut}
          />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
