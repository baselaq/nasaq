"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  approveOpsUpgradeRequest,
  fetchOpsUpgradeRequests,
  rejectOpsUpgradeRequest,
  type UpgradeRequest,
} from "@/lib/api-client";
import { isOpsSessionInvalid } from "@/lib/ops-session";
import { useOps, useRequireOpsAuth } from "@/components/ops/ops-provider";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function OpsUpgradeRequestsView({ accessToken }: { accessToken: string }) {
  const { signOut } = useOps();
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchOpsUpgradeRequests(accessToken, "pending");
      setRequests(data);
    } catch (caught) {
      if (isOpsSessionInvalid(caught)) {
        await signOut();
        setError("Session expired. Sign in again.");
      } else {
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, signOut]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  async function handleApprove(id: string) {
    setActingId(id);
    try {
      await approveOpsUpgradeRequest(id, accessToken);
      await loadRequests();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Approval failed.",
      );
    } finally {
      setActingId(null);
    }
  }

  async function handleReject(id: string) {
    setActingId(id);
    try {
      await rejectOpsUpgradeRequest(id, accessToken, "Payment not verified");
      await loadRequests();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Rejection failed.",
      );
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Upgrade requests</h1>
        <p className="text-sm text-muted-foreground">
          Clubs requesting Standard tier after payment.
        </p>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending requests.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell>{request.club?.name ?? request.clubId}</TableCell>
                <TableCell>{request.club?.slug ?? "—"}</TableCell>
                <TableCell>{request.club?.plan ?? "free"}</TableCell>
                <TableCell>
                  {dateFormatter.format(new Date(request.requestedAt))}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      disabled={actingId === request.id}
                      onClick={() => {
                        void handleApprove(request.id);
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actingId === request.id}
                      onClick={() => {
                        void handleReject(request.id);
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default function OpsUpgradeRequestsPage() {
  const ops = useRequireOpsAuth();
  if (!ops.accessToken) {
    return null;
  }

  return <OpsUpgradeRequestsView accessToken={ops.accessToken} />;
}
