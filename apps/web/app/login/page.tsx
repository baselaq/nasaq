"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api-client";
import { normalizeJordanPhone } from "@/lib/phone";
import { useAuth } from "@/components/auth-provider";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function LoginPage() {
  const router = useRouter();
  const { requestOtp, status } = useAuth();
  const [phoneDigits, setPhoneDigits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "authenticated") {
      router.replace("/dashboard");
      return;
    }

    if (status === "needs-club-setup") {
      router.replace("/register");
    }
  }, [router, status]);

  async function handleSendOtp() {
    const phone = normalizeJordanPhone(phoneDigits);
    if (!phone) {
      setError("Enter a valid Jordan mobile number (9 digits starting with 7).");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await requestOtp(phone);
      router.push(`/otp?phone=${encodeURIComponent(phone)}`);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading" || status !== "unauthenticated") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">Loading...</p>
      </main>
    );
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Enter your Jordan mobile number. We will send a one-time code."
    >
      {error ? <ErrorBanner message={error} /> : null}

      <div className="flex items-end gap-3">
        <span className="mb-3 text-sm font-semibold text-zinc-500">+962</span>
        <TextField
          autoFocus
          inputMode="numeric"
          label="Mobile number"
          placeholder="7X XXX XXXX"
          className="flex-1"
          value={phoneDigits}
          onChange={(event) => {
            setPhoneDigits(event.target.value);
          }}
        />
      </div>

      <Button
        label="Send code"
        loading={loading}
        onClick={() => {
          void handleSendOtp();
        }}
      />
    </AuthShell>
  );
}
