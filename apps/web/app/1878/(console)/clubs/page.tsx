"use client";

import { useRequireOpsAuth } from "@/components/ops/ops-provider";
import { OpsClubsRegistry } from "@/components/ops/ops-clubs-registry";

export default function OpsClubsPage() {
  const ops = useRequireOpsAuth();

  if (ops.status !== "authenticated" || !ops.accessToken) {
    return null;
  }

  return <OpsClubsRegistry accessToken={ops.accessToken} />;
}
