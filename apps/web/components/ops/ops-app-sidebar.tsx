"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import {
  Building2Icon,
  LayoutDashboardIcon,
  ListChecksIcon,
  PlusIcon,
  TrendingUpIcon,
  UsersIcon,
  UsersRoundIcon,
} from "lucide-react";
import { OpsClubSwitcher } from "@/components/ops/ops-club-switcher";
import { OpsNavUser } from "@/components/ops/ops-nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export type OpsNavPath =
  | "clubs"
  | "clubs-new"
  | "club-manage"
  | "waitlist"
  | "upgrade-requests"
  | "dashboard"
  | "teams"
  | "members";

type OpsAppSidebarProps = ComponentProps<typeof Sidebar> & {
  accessToken: string;
  displayClub: {
    id: string;
    name: string;
    slug: string;
    status?: string;
  } | null;
  hasClubContext: boolean;
  activePath: OpsNavPath;
  onSignOut: () => void;
};

const platformItems = [
  {
    key: "clubs" as const,
    href: "/1878/clubs",
    label: "Clubs",
    icon: Building2Icon,
    paths: ["clubs", "club-manage"] as OpsNavPath[],
  },
  {
    key: "clubs-new" as const,
    href: "/1878/clubs/new",
    label: "Create club",
    icon: PlusIcon,
    paths: ["clubs-new"] as OpsNavPath[],
  },
  {
    key: "waitlist" as const,
    href: "/1878/waitlist",
    label: "Waitlist",
    icon: ListChecksIcon,
    paths: ["waitlist"] as OpsNavPath[],
  },
  {
    key: "upgrade-requests" as const,
    href: "/1878/upgrade-requests",
    label: "Upgrades",
    icon: TrendingUpIcon,
    paths: ["upgrade-requests"] as OpsNavPath[],
  },
];

const workspaceItems = [
  {
    key: "dashboard" as const,
    href: "/1878/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    key: "teams" as const,
    href: "/1878/teams",
    label: "Teams",
    icon: UsersRoundIcon,
  },
  {
    key: "members" as const,
    href: "/1878/members",
    label: "Members",
    icon: UsersIcon,
  },
];

export function OpsAppSidebar({
  accessToken,
  displayClub,
  hasClubContext,
  activePath,
  onSignOut,
  ...props
}: OpsAppSidebarProps) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <OpsClubSwitcher accessToken={accessToken} displayClub={displayClub} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarMenu>
            {platformItems.map((item) => (
              <SidebarMenuItem key={item.key}>
                <SidebarMenuButton
                  isActive={item.paths.includes(activePath)}
                  tooltip={item.label}
                  render={<Link href={item.href} />}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {hasClubContext ? (
          <SidebarGroup>
            <SidebarGroupLabel>Club workspace</SidebarGroupLabel>
            <SidebarMenu>
              {workspaceItems.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton
                    isActive={activePath === item.key}
                    tooltip={item.label}
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      <SidebarFooter>
        <OpsNavUser onSignOut={onSignOut} />
      </SidebarFooter>
    </Sidebar>
  );
}
