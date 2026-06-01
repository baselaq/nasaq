"use client";

import type { PropsWithChildren } from "react";
import { OpsConsoleLayout } from "@/components/ops/ops-console-layout";

export default function OpsConsoleRouteLayout({
  children,
}: PropsWithChildren) {
  return <OpsConsoleLayout>{children}</OpsConsoleLayout>;
}
