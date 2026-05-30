"use client";

import type { PropsWithChildren } from "react";
import { OwnerProvider } from "@/components/owner/owner-provider";

export default function OwnerRootLayout({ children }: PropsWithChildren) {
  return <OwnerProvider>{children}</OwnerProvider>;
}
