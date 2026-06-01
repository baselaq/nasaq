"use client";

import { useState } from "react";
import { ApiError, submitWaitlist } from "@/lib/api-client";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function HomePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [clubName, setClubName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await submitWaitlist({ name, phone, clubName });
      setSubmitted(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "حدث خطأ. حاول مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <div className="rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
            نسق · Nasaq
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900">
            إدارة ناديك الرياضي بسهولة
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600">
            منصة عربية لإدارة الأعضاء والفرق والرسوم والفعاليات. انضم إلى قائمة
            الانتظار وسنتواصل معك عند الموافقة.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-xl bg-teal-50 p-6 text-teal-900">
              <p className="font-medium">شكراً لتسجيلك!</p>
              <p className="mt-2 text-sm leading-6">
                استلمنا طلبك. سيراجعه فريق نسق ويرسل لك رسالة SMS للبدء.
              </p>
            </div>
          ) : (
            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              {error ? <ErrorBanner message={error} /> : null}
              <TextField
                label="الاسم"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
              <TextField
                label="رقم الهاتف"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+9627XXXXXXXX"
                required
              />
              <TextField
                label="اسم النادي"
                value={clubName}
                onChange={(event) => setClubName(event.target.value)}
                required
              />
              <Button type="submit" disabled={loading}>
                {loading ? "جاري الإرسال..." : "انضم إلى قائمة الانتظار"}
              </Button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
