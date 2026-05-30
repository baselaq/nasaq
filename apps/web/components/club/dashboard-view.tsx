"use client";

import { useCallback, useEffect, useState } from "react";
import {
  dismissChecklistItem,
  fetchDashboard,
  type DashboardChecklistItem,
  type DashboardResponse,
} from "@/lib/api-client";
import { checklistLabels } from "@/lib/checklist-labels";

type DashboardViewProps = {
  token: string;
  clubId?: string | null;
  clubName: string;
  role?: string;
  plan?: string;
  teamsHref: string;
  membersHref: string;
};

export function DashboardView({
  token,
  clubId,
  clubName,
  role,
  plan,
  teamsHref,
  membersHref,
}: DashboardViewProps) {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDashboard({ token, clubId });
      setDashboard(data);
    } catch {
      setDashboard({
        stats: {
          membersCount: 0,
          upcomingEventsCount: 0,
          outstandingFeesCount: 0,
        },
        checklist: [],
      });
    } finally {
      setLoading(false);
    }
  }, [token, clubId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function handleDismiss(itemId: string) {
    try {
      const data = await dismissChecklistItem(itemId, { token, clubId });
      setDashboard(data);
    } catch {
      // keep current checklist on failure
    }
  }

  const visibleChecklist =
    dashboard?.checklist.filter((item) => !item.dismissed) ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-600">Welcome back to {clubName}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Members" value={dashboard?.stats.membersCount ?? 0} />
        <StatCard
          label="Upcoming events"
          value={dashboard?.stats.upcomingEventsCount ?? 0}
        />
        <StatCard
          label="Outstanding fees"
          value={dashboard?.stats.outstandingFeesCount ?? 0}
        />
      </div>

      {role || plan ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          {role ? (
            <InfoRow label="Role" value={role} />
          ) : null}
          {plan ? (
            <InfoRow label="Plan" value={plan} />
          ) : null}
        </div>
      ) : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h2 className="font-semibold text-zinc-900">Get started</h2>
        {loading ? (
          <p className="mt-3 text-sm text-zinc-500">Loading...</p>
        ) : visibleChecklist.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">All set for now.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {visibleChecklist.map((item) => (
              <ChecklistRow
                key={item.id}
                item={item}
                label={checklistLabels[item.id] ?? item.id}
                onDismiss={() => {
                  void handleDismiss(item.id);
                }}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <NavLink href={teamsHref} label="Manage teams" />
        <NavLink href={membersHref} label="Manage members" />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <p className="text-3xl font-bold text-zinc-900">{value}</p>
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="text-sm font-semibold text-zinc-900">{value}</span>
    </div>
  );
}

function ChecklistRow({
  item,
  label,
  onDismiss,
}: {
  item: DashboardChecklistItem;
  label: string;
  onDismiss: () => void;
}) {
  return (
    <li className="flex items-start justify-between gap-4">
      <div>
        <p
          className={`text-sm ${item.completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}
        >
          {label}
        </p>
        {item.completed ? (
          <p className="text-xs text-teal-700">Completed</p>
        ) : null}
      </div>
      {!item.completed && !item.dismissed ? (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 text-sm font-semibold text-zinc-500 hover:text-zinc-700"
        >
          Dismiss
        </button>
      ) : null}
    </li>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="rounded-xl border border-zinc-200 bg-white px-4 py-4 text-center text-sm font-semibold text-teal-800 transition hover:border-teal-200 hover:bg-teal-50"
    >
      {label}
    </a>
  );
}
