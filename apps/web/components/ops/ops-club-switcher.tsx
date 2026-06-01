"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDownIcon, PlusIcon } from "lucide-react";
import {
  ApiError,
  fetchOpsClubs,
  type OpsClubSummary,
} from "@/lib/api-client";
import { selectOpsClubAndNavigate } from "@/lib/ops-club-navigation";
import { useOps } from "@/components/ops/ops-provider";
import { ClubStatusBadge } from "@/components/ops/club-status-badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type OpsClubSwitcherProps = {
  accessToken: string;
  displayClub: {
    id: string;
    name: string;
    slug: string;
    status?: string;
  } | null;
};

export function OpsClubSwitcher({
  accessToken,
  displayClub,
}: OpsClubSwitcherProps) {
  const router = useRouter();
  const { selectClub, activeClub } = useOps();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [clubs, setClubs] = useState<OpsClubSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadClubs = useCallback(
    async (query: string) => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchOpsClubs(accessToken, { search: query });
        setClubs(data);
      } catch (caught) {
        setClubs([]);
        setError(
          caught instanceof ApiError ? caught.message : "Could not load clubs.",
        );
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    const handle = window.setTimeout(() => {
      void loadClubs(search);
    }, 300);

    return () => {
      window.clearTimeout(handle);
    };
  }, [open, search, loadClubs]);

  const triggerLabel = displayClub?.name ?? "Select a club";
  const triggerHint = displayClub
    ? `${displayClub.slug}.nasaq.com`
    : "Search clubs";

  const selectedId = activeClub?.id ?? displayClub?.id;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="aria-expanded:bg-muted"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <span className="text-sm font-bold">N</span>
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{triggerLabel}</span>
              <span className="truncate text-xs text-muted-foreground">
                {triggerHint}
              </span>
            </div>
            <ChevronsUpDownIcon className="ml-auto size-4" />
          </PopoverTrigger>
          <PopoverContent
            className="w-(--sidebar-width) min-w-72 p-0"
            align="start"
            side="bottom"
            sideOffset={4}
          >
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Search clubs..."
                value={search}
                onValueChange={setSearch}
              />
              <CommandList>
                {loading ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Loading...
                  </p>
                ) : error ? (
                  <p className="py-6 text-center text-sm text-destructive">
                    {error}
                  </p>
                ) : (
                  <>
                    <CommandEmpty>No clubs found.</CommandEmpty>
                    <CommandGroup>
                      {clubs.map((club) => (
                        <CommandItem
                          key={club.id}
                          value={club.id}
                          onSelect={() => {
                            setOpen(false);
                            void selectOpsClubAndNavigate(
                              club,
                              selectClub,
                              router,
                            );
                          }}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate font-medium">
                              {club.name}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                              {club.slug}.nasaq.com
                            </span>
                          </div>
                          <ClubStatusBadge status={club.status} />
                          <span
                            className={cn(
                              "sr-only",
                              selectedId === club.id ? "not-sr-only" : "",
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </>
                )}
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    value="create-club"
                    onSelect={() => {
                      setOpen(false);
                      router.push("/1878/clubs/new");
                    }}
                  >
                    <PlusIcon className="size-4" />
                    Create club…
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
