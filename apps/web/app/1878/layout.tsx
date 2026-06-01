"use client";

import type { PropsWithChildren } from "react";
import { OpsProvider } from "@/components/ops/ops-provider";

export default function OpsRootLayout({ children }: PropsWithChildren) {
  return <OpsProvider>{children}</OpsProvider>;
}
