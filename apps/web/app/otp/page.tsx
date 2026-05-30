"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api-client";
import { formatPhoneForDisplay, isValidOtpCode } from "@/lib/phone";
import { useAuth } from "@/components/auth-provider";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

function OtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phoneParam = searchParams.get("phone");
  const { status, confirmOtp, pendingPhone, requestOtp } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const activePhone = phoneParam ?? pendingPhone;

  const subtitle = useMemo(() => {
    if (!activePhone) {
      return "Enter the code sent to your phone.";
    }

    return `Enter the code sent to ${formatPhoneForDisplay(activePhone)}.`;
  }, [activePhone]);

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

  useEffect(() => {
    if (!activePhone && status === "unauthenticated") {
      router.replace("/login");
    }
  }, [activePhone, router, status]);

  async function handleVerify() {
    if (!activePhone) {
      return;
    }

    if (!isValidOtpCode(code)) {
      setError("Verification code must be 6 digits.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await confirmOtp(activePhone, code);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!activePhone) {
      return;
    }

    setResending(true);
    setError(null);

    try {
      await requestOtp(activePhone);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setResending(false);
    }
  }

  if (!activePhone || status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">Loading...</p>
      </main>
    );
  }

  return (
    <AuthShell title="Verification code" subtitle={subtitle}>
      {error ? <ErrorBanner message={error} /> : null}

      <TextField
        autoFocus
        inputMode="numeric"
        label="OTP"
        maxLength={6}
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
        }}
      />

      <Button
        label="Verify code"
        loading={loading}
        onClick={() => {
          void handleVerify();
        }}
      />

      <Button
        label="Resend code"
        loading={resending}
        variant="ghost"
        onClick={() => {
          void handleResend();
        }}
      />
    </AuthShell>
  );
}

export default function OtpPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-zinc-50">
          <p className="text-sm text-zinc-500">Loading...</p>
        </main>
      }
    >
      <OtpForm />
    </Suspense>
  );
}
