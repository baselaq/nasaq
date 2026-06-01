"use client";

import type { PropsWithChildren } from "react";
import { OpsAppSidebar, type OpsNavPath } from "@/components/ops/ops-app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

type OpsSidebarLayoutProps = PropsWithChildren<{
  accessToken: string;
  displayClub: {
    id: string;
    name: string;
    slug: string;
    status?: string;
  } | null;
  hasClubContext: boolean;
  activePath: OpsNavPath;
  pageTitle: string;
  onSignOut: () => void;
}>;

export function OpsSidebarLayout({
  accessToken,
  displayClub,
  hasClubContext,
  activePath,
  pageTitle,
  onSignOut,
  children,
}: OpsSidebarLayoutProps) {
  return (
    <SidebarProvider>
      <OpsAppSidebar
        accessToken={accessToken}
        displayClub={displayClub}
        hasClubContext={hasClubContext}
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
  );
}
