"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Circle } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { api, ApiError } from "@/lib/api";
import { signupSchema } from "@/lib/validation";

type FieldErrors = Partial<Record<"first_name" | "last_name" | "email" | "password" | "x_handle" | "insta_handle", string>>;

export default function SignUpPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    x_handle: "",
    insta_handle: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const rules = [
    { label: "At least 8 characters", ok: form.password.length >= 8 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(form.password) },
    { label: "One number", ok: /[0-9]/.test(form.password) },
  ];

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        first_name: flat.first_name?.[0],
        last_name: flat.last_name?.[0],
        email: flat.email?.[0],
        password: flat.password?.[0],
        x_handle: flat.x_handle?.[0],
        insta_handle: flat.insta_handle?.[0],
      });
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const res = await api.signup({
        first_name: parsed.data.first_name,
        last_name: parsed.data.last_name,
        email: parsed.data.email,
        password: parsed.data.password,
        x_handle: parsed.data.x_handle || undefined,
        insta_handle: parsed.data.insta_handle || undefined,
      });
      toast({
        kind: "success",
        title: "Verification code sent",
        description: `Check ${res.email} for your 6-digit OTP.`,
      });
      router.push(`/verify-otp?email=${encodeURIComponent(res.email)}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not complete signup.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Verify your email to start protecting and checking images."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-red-200 bg-danger-soft p-3 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            placeholder="Alex"
            value={form.first_name}
            onChange={(e) => update("first_name", e.target.value)}
            error={errors.first_name}
            required
          />
          <Input
            label="Last name"
            placeholder="Rivera"
            value={form.last_name}
            onChange={(e) => update("last_name", e.target.value)}
            error={errors.last_name}
            required
          />
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
          required
        />

        <div className="space-y-2">
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password}
            required
          />
          <ul className="space-y-1">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={`flex items-center gap-2 text-xs ${rule.ok ? "text-success" : "text-ink-muted"}`}
              >
                {rule.ok ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <Input
            label="X handle"
            placeholder="@creator"
            hint="Optional"
            value={form.x_handle}
            onChange={(e) => update("x_handle", e.target.value)}
            error={errors.x_handle}
          />
          <Input
            label="Instagram"
            placeholder="creator.studio"
            hint="Optional"
            value={form.insta_handle}
            onChange={(e) => update("insta_handle", e.target.value)}
            error={errors.insta_handle}
          />
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
