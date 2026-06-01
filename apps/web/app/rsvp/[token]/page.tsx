"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getPlatformApiUrl } from "@/lib/api-config";

type RsvpPayload = {
  event: { title: string; startAt: string; location: string | null };
  member: { name?: string };
  rsvp: { status: string } | null;
};

export default function RsvpPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [data, setData] = useState<RsvpPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch(
          `${getPlatformApiUrl()}/public/rsvp/${encodeURIComponent(token)}`,
        );
        if (!response.ok) {
          throw new Error("تعذر تحميل الدعوة");
        }
        setData((await response.json()) as RsvpPayload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "تعذر التحميل");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  async function updateStatus(status: "going" | "not_going" | "maybe") {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${getPlatformApiUrl()}/public/rsvp/${encodeURIComponent(token)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );

      if (!response.ok) {
        throw new Error("تعذر تحديث الرد");
      }

      const body = (await response.json()) as { status: string };
      setData((current) =>
        current
          ? {
              ...current,
              rsvp: { status: body.status },
            }
          : current,
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "تعذر التحديث");
    } finally {
      setLoading(false);
    }
  }

  if (loading && !data) {
    return (
      <main dir="rtl" lang="ar" className="p-6">
        جاري التحميل...
      </main>
    );
  }

  if (!data) {
    return (
      <main dir="rtl" lang="ar" className="p-6 text-red-600">
        {error ?? "تعذر تحميل الدعوة"}
      </main>
    );
  }

  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{data.event.title}</h1>
        <p className="text-sm text-neutral-600">
          {new Date(data.event.startAt).toLocaleString("ar-JO")}
        </p>
        {data.member.name ? <p className="text-sm">مرحباً {data.member.name}</p> : null}
      </header>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-white"
          onClick={() => void updateStatus("going")}
        >
          سأحضر
        </button>
        <button
          type="button"
          className="rounded-lg border border-neutral-300 px-4 py-2"
          onClick={() => void updateStatus("maybe")}
        >
          ربما
        </button>
        <button
          type="button"
          className="rounded-lg border border-neutral-300 px-4 py-2"
          onClick={() => void updateStatus("not_going")}
        >
          لن أحضر
        </button>
      </div>

      {data.rsvp ? (
        <p className="text-sm text-neutral-600">ردك الحالي: {data.rsvp.status}</p>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </main>
  );
}
