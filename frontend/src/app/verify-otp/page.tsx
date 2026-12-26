"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { api, ApiError } from "@/lib/api";
import { verifyOtpSchema } from "@/lib/validation";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [otpError, setOtpError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = verifyOtpSchema.safeParse({ email, otp_code: otp });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setEmailError(flat.email?.[0]);
      setOtpError(flat.otp_code?.[0]);
      return;
    }

    setEmailError(undefined);
    setOtpError(undefined);
    setLoading(true);
    try {
      await api.verifyOtp(parsed.data);
      toast({
        kind: "success",
        title: "Account verified",
        description: "You can now sign in with your email and password.",
      });
      router.push("/signin");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not verify OTP code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setServerError(null);
    if (!email.trim()) {
      setEmailError("Enter your email to resend a verification code.");
      return;
    }
    setEmailError(undefined);
    setResending(true);
    try {
      await api.resendOtp({ email: email.trim() });
      setCooldown(60);
      toast({
        kind: "info",
        title: "OTP resent",
        description: `A fresh 6-digit code was sent to ${email.trim()}.`,
      });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit OTP code sent to your inbox to activate your account."
      footer={
        <>
          Ready to sign in?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex items-center gap-3 rounded-md border border-teal-200 bg-accent-soft p-3 text-xs text-accent">
          <MailCheck className="h-4 w-4 shrink-0" />
          <span>OTP codes expire after 15 minutes. Check spam if you don&apos;t see it.</span>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-red-200 bg-danger-soft p-3 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <Input
          label="Email"
          type="email"
          placeholder="you@studio.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          required
        />

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-ink">Verification code</span>
          <OtpInput value={otp} onChange={setOtp} disabled={loading} error={otpError} />
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Verify account
        </Button>

        <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-ink-secondary">
          <span>Didn&apos;t receive a code?</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={resending}
            disabled={cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0 ? (
              <span className="tabular-nums">Resend in {cooldown}s</span>
            ) : (
              "Resend OTP"
            )}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-secondary">
          Loading verification screen...
        </div>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
