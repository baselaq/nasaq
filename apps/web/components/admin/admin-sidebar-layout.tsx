"use client"

import type { PropsWithChildren } from "react"
import { ClubAppSidebar } from "@/components/admin/club-app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

type AdminSidebarLayoutProps = PropsWithChildren<{
  clubName: string
  role: string
  activePath: "dashboard" | "teams" | "members"
  pageTitle: string
  onSignOut: () => void
}>

export function AdminSidebarLayout({
  clubName,
  role,
  activePath,
  pageTitle,
  onSignOut,
  children,
}: AdminSidebarLayoutProps) {
  return (
    <SidebarProvider>
      <ClubAppSidebar
        clubName={clubName}
        role={role}
        activePath={activePath}
        onSignOut={onSignOut}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
