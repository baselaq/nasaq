"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { GalleryVerticalEndIcon } from "lucide-react"
import { ApiError } from "@/lib/api-client"
import { getClubSlugForApi } from "@/lib/club-host"
import { normalizeJordanPhone } from "@/lib/phone"
import { useAuth } from "@/components/auth-provider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const { requestOtp, status } = useAuth()
  const [phoneDigits, setPhoneDigits] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const clubSlug = getClubSlugForApi()

  useEffect(() => {
    if (status === "loading") {
      return
    }

    if (status === "authenticated") {
      router.replace("/dashboard")
    }
  }, [router, status])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const phone = normalizeJordanPhone(phoneDigits)
    if (!phone) {
      setError("Enter a valid Jordan mobile number (9 digits starting with 7).")
      return
    }

    setLoading(true)
    setError(null)

    try {
      await requestOtp(phone)
      router.push(`/otp?phone=${encodeURIComponent(phone)}`)
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      )
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || status !== "unauthenticated") {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!clubSlug) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GalleryVerticalEndIcon className="size-5" />
          </div>
          <h1 className="text-xl font-bold">Club sign-in</h1>
          <FieldDescription>
            Staff sign-in runs on your club host, for example{" "}
            <span className="font-medium">amman-united.nasaq.com</span>.
          </FieldDescription>
        </div>
        <FieldDescription className="text-center">
          For local development, set{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">
            NEXT_PUBLIC_DEV_CLUB_SLUG
          </code>{" "}
          or use a <code className="rounded bg-muted px-1 py-0.5 text-xs">*.localhost</code>{" "}
          host.
        </FieldDescription>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={(event) => void handleSubmit(event)}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEndIcon className="size-5" />
            </div>
            <h1 className="text-xl font-bold">Sign in to Nasaq</h1>
            <FieldDescription>
              Enter your Jordan mobile number for{" "}
              <span className="font-medium">{clubSlug}.nasaq.com</span>.
            </FieldDescription>
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Field>
            <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">+962</span>
              <Input
                id="phone"
                autoFocus
                inputMode="numeric"
                placeholder="7X XXX XXXX"
                value={phoneDigits}
                onChange={(event) => {
                  setPhoneDigits(event.target.value)
                }}
                required
              />
            </div>
          </Field>

          <Field>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Spinner data-icon="inline-start" /> : null}
              Send code
            </Button>
          </Field>
        </FieldGroup>
      </form>

      <FieldDescription className="px-6 text-center">
        Staff OTP is sent to your registered mobile number for this club.
      </FieldDescription>
    </div>
  )
}
