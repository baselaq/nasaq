"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, loginOwner } from "@/lib/api-client";
import { useOwner } from "@/components/owner/owner-provider";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function OwnerLoginPage() {
  const router = useRouter();
  const { status, signIn, activeClub } = useOwner();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "authenticated") {
      router.replace(activeClub ? "/1878/dashboard" : "/1878/clubs");
    }
  }, [status, activeClub, router]);

  async function handleLogin() {
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await loginOwner(password);
      await signIn(result.accessToken);
      setPassword("");
      router.replace("/1878/clubs");
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" || status === "authenticated") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-sm text-zinc-400">Loading...</p>
      </main>
    );
  }

  return (
    <AuthShell
      title="Owner access"
      subtitle="This route is private. Enter the owner password to continue."
    >
      {error ? <ErrorBanner message={error} /> : null}
      <TextField
        autoFocus
        label="Owner password"
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
        }}
      />
      <Button
        label="Unlock panel"
        loading={submitting}
        onClick={() => {
          void handleLogin();
        }}
      />
    </AuthShell>
  );
}
