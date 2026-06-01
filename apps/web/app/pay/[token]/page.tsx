"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { getPlatformApiUrl } from "@/lib/api-config";

type PaymentDetails = {
  cliqAlias: string | null;
  amountJod: string;
  referenceCode: string;
  status: string;
  memberName: string;
};

export default function PayPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [phoneLast4, setPhoneLast4] = useState("");
  const [details, setDetails] = useState<PaymentDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [marked, setMarked] = useState(false);

  async function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${getPlatformApiUrl()}/public/payment/${encodeURIComponent(token)}/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phoneLast4 }),
        },
      );

      if (!response.ok) {
        const body = (await response.json()) as { error?: { message?: string } };
        throw new Error(body.error?.message ?? "تعذر التحقق");
      }

      setDetails((await response.json()) as PaymentDetails);
    } catch (verifyError) {
      setError(
        verifyError instanceof Error ? verifyError.message : "تعذر التحقق",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkPaid() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${getPlatformApiUrl()}/public/payment/${encodeURIComponent(token)}/mark-paid`,
        { method: "PATCH" },
      );

      if (!response.ok) {
        throw new Error("تعذر تسجيل الدفع");
      }

      setMarked(true);
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : "تعذر تسجيل الدفع");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">دفع الرسوم</h1>
        <p className="text-sm text-neutral-600">أدخل آخر 4 أرقام من رقم الهاتف للمتابعة</p>
      </header>

      {!details ? (
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm">
            آخر 4 أرقام
            <input
              className="rounded-lg border border-neutral-300 px-3 py-2 text-left"
              inputMode="numeric"
              maxLength={4}
              value={phoneLast4}
              onChange={(event) => setPhoneLast4(event.target.value.replace(/\D/g, ""))}
            />
          </label>
          <button
            type="submit"
            disabled={loading || phoneLast4.length !== 4}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-white disabled:opacity-50"
          >
            {loading ? "جاري التحقق..." : "عرض تفاصيل CliQ"}
          </button>
        </form>
      ) : (
        <section className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
          <p>
            <span className="text-neutral-500">المبلغ: </span>
            {details.amountJod} د.أ
          </p>
          <p>
            <span className="text-neutral-500">المرجع: </span>
            {details.referenceCode}
          </p>
          <p>
            <span className="text-neutral-500">CliQ: </span>
            {details.cliqAlias ?? "غير متوفر"}
          </p>
          <p className="text-sm text-neutral-500">الحالة: {details.status}</p>
          {!marked && details.status !== "paid" ? (
            <button
              type="button"
              onClick={() => void handleMarkPaid()}
              disabled={loading}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-white"
            >
              تم الدفع
            </button>
          ) : null}
          {marked ? (
            <p className="text-sm text-emerald-700">تم إرسال طلب التأكيد للنادي</p>
          ) : null}
        </section>
      )}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </main>
  );
}
