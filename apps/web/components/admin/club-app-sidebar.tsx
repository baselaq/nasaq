"use client"

import type { ComponentProps } from "react"
import Link from "next/link"
import {
  LayoutDashboardIcon,
  UsersIcon,
  UsersRoundIcon,
} from "lucide-react"
import { ClubNavUser } from "@/components/admin/club-nav-user"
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
} from "@/components/ui/sidebar"

type ClubAppSidebarProps = ComponentProps<typeof Sidebar> & {
  clubName: string
  role: string
  activePath: "dashboard" | "teams" | "members"
  onSignOut: () => void
}

const navItems = [
  {
    key: "dashboard" as const,
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    key: "teams" as const,
    href: "/teams",
    label: "Teams",
    icon: UsersRoundIcon,
  },
  {
    key: "members" as const,
    href: "/members",
    label: "Members",
    icon: UsersIcon,
  },
]

export function ClubAppSidebar({
  clubName,
  role,
  activePath,
  onSignOut,
  ...props
}: ClubAppSidebarProps) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <span className="text-sm font-bold">N</span>
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Nasaq</span>
                <span className="truncate text-xs">{clubName}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Club</SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map((item) => (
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
      </SidebarContent>
      <SidebarFooter>
        <ClubNavUser clubName={clubName} role={role} onSignOut={onSignOut} />
      </SidebarFooter>
    </Sidebar>
  )
}
