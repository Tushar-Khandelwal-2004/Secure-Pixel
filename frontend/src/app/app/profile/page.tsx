"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, LogOut, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api, ApiError } from "@/lib/api";
import { updateProfileSchema } from "@/lib/validation";

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, signOut } = useAuth();
  const { toast } = useToast();

  const [profilePhoto, setProfilePhoto] = useState(user?.profile_photo ?? "");
  const [xHandle, setXHandle] = useState(user?.x_handle ?? "");
  const [instaHandle, setInstaHandle] = useState(user?.insta_handle ?? "");
  const [errors, setErrors] = useState<{
    profile_photo?: string;
    x_handle?: string;
    insta_handle?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [signOutAllOpen, setSignOutAllOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || "SP"
    : "SP";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = updateProfileSchema.safeParse({
      profile_photo: profilePhoto,
      x_handle: xHandle,
      insta_handle: instaHandle,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        profile_photo: flat.profile_photo?.[0],
        x_handle: flat.x_handle?.[0],
        insta_handle: flat.insta_handle?.[0],
      });
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await api.updateProfile({
        profile_photo: parsed.data.profile_photo ?? "",
        x_handle: parsed.data.x_handle ?? "",
        insta_handle: parsed.data.insta_handle ?? "",
      });
      setUser(res.user);
      toast({ kind: "success", title: "Profile updated" });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutAll = async () => {
    setSigningOut(true);
    try {
      await signOut(true);
      toast({ kind: "info", title: "Signed out of all devices" });
      router.push("/signin");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Profile settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Update creator attribution fields returned when your watermarked images are matched.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-lg border border-border bg-surface p-6 lg:col-span-7"
          noValidate
        >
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
            label="Profile photo URL"
            type="url"
            placeholder="https://example.com/avatar.png"
            hint="Optional public image URL."
            value={profilePhoto}
            onChange={(e) => setProfilePhoto(e.target.value)}
            error={errors.profile_photo}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="X handle"
              placeholder="@creator"
              hint="Must start with @"
              value={xHandle}
              onChange={(e) => setXHandle(e.target.value)}
              error={errors.x_handle}
            />
            <Input
              label="Instagram handle"
              placeholder="creator.studio"
              hint="Without leading @"
              value={instaHandle}
              onChange={(e) => setInstaHandle(e.target.value)}
              error={errors.insta_handle}
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Save changes
            </Button>
          </div>
        </form>

        {/* Preview card */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-lg border border-border bg-surface p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Attribution preview
            </p>
            <div className="mt-4 flex items-center gap-3.5">
              {profilePhoto.trim() ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profilePhoto.trim()}
                  alt="Profile preview"
                  className="h-12 w-12 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {user ? `${user.first_name} ${user.last_name}` : "Creator"}
                </p>
                <p className="truncate text-xs text-ink-muted">{user?.email ?? "—"}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">X</span>
                <span className="font-mono text-ink">{xHandle || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Instagram</span>
                <span className="font-mono text-ink">{instaHandle ? `@${instaHandle}` : "—"}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">Session management</h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Revoke all active refresh tokens if you used SecurePixel on a shared machine.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSignOutAllOpen(true)}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out all devices
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={signOutAllOpen}
        title="Sign out of all devices?"
        description="This revokes every active refresh token for your account across all browsers and devices."
        confirmLabel="Sign out everywhere"
        destructive
        loading={signingOut}
        onConfirm={handleSignOutAll}
        onCancel={() => setSignOutAllOpen(false)}
      />
    </div>
  );
}
