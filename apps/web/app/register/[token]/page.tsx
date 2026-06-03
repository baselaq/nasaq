"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { getPlatformApiUrl } from "@/lib/api-config";

export default function RegisterPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [sport, setSport] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${getPlatformApiUrl()}/platform/register/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            dob,
            contactPhone,
            guardianPhone: guardianPhone.trim() || null,
            sport,
          }),
        },
      );

      if (!response.ok) {
        const body = (await response.json()) as { error?: { message?: string } };
        throw new Error(body.error?.message ?? "تعذر إرسال التسجيل");
      }

      setSubmitted(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "تعذر إرسال التسجيل",
      );
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <main dir="rtl" lang="ar" className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold">تم استلام طلبك</h1>
        <p className="text-neutral-600">
          شكراً لتسجيلك. سيقوم مسؤول النادي بمراجعة طلبك وتفعيل عضويتك قريباً.
        </p>
      </main>
    );
  }

  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">تسجيل عضو جديد</h1>
        <p className="text-sm text-neutral-600">أكمل بياناتك للانضمام إلى النادي</p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          الاسم الكامل
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          تاريخ الميلاد
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          هاتف التواصل
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          هاتف ولي الأمر (للقاصرين)
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          الرياضة
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-teal-700 px-4 py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "جاري الإرسال..." : "إرسال التسجيل"}
        </button>
      </form>
    </main>
  );
}
