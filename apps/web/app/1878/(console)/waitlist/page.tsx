"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  approveOpsWaitlistEntry,
  fetchOpsWaitlist,
  rejectOpsWaitlistEntry,
  type WaitlistEntry,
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

export function OpsWaitlistView({ accessToken }: { accessToken: string }) {
  const { signOut } = useOps();
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchOpsWaitlist(accessToken, "pending");
      setEntries(data);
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
    void loadEntries();
  }, [loadEntries]);

  async function handleApprove(id: string) {
    setActingId(id);
    try {
      await approveOpsWaitlistEntry(id, accessToken);
      await loadEntries();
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
      await rejectOpsWaitlistEntry(id, accessToken);
      await loadEntries();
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
        <h1 className="text-2xl font-semibold">Waitlist</h1>
        <p className="text-sm text-muted-foreground">
          Pending signup requests from the public landing page.
        </p>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending entries.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Club</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{entry.name}</TableCell>
                <TableCell>{entry.phone}</TableCell>
                <TableCell>{entry.clubName}</TableCell>
                <TableCell>{dateFormatter.format(new Date(entry.createdAt))}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      disabled={actingId === entry.id}
                      onClick={() => {
                        void handleApprove(entry.id);
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actingId === entry.id}
                      onClick={() => {
                        void handleReject(entry.id);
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

export default function OpsWaitlistPage() {
  const ops = useRequireOpsAuth();
  if (!ops.accessToken) {
    return null;
  }

  return <OpsWaitlistView accessToken={ops.accessToken} />;
}
