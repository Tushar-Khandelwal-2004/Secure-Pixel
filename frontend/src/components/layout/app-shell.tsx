"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Images,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  ScanSearch,
  Upload,
  User,
  X,
} from "lucide-react";
import { BrandLockup } from "@/components/brand/logo";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api } from "@/lib/api";
import type { BackendHealth } from "@/lib/types";

const navItems = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/app/upload", label: "Upload", icon: Upload, exact: false },
  { href: "/app/detect", label: "Detect", icon: ScanSearch, exact: false },
  { href: "/app/library", label: "Library", icon: Images, exact: false },
  { href: "/app/profile", label: "Profile", icon: User, exact: false },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, signOut } = useAuth();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [health, setHealth] = useState<BackendHealth | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/signin");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    api
      .health()
      .then((res) => {
        if (active) setHealth(res);
      })
      .catch(() => {
        if (active) setHealth({ status: "unreachable" });
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas text-sm text-ink-secondary">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        <span>Loading workspace...</span>
      </div>
    );
  }

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    if (href === "/app/library" && pathname.startsWith("/app/images/")) return true;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut(false);
      toast({ kind: "info", title: "Signed out" });
      router.push("/signin");
    } finally {
      setSigningOut(false);
    }
  };

  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || "SP"
    : "SP";

  const statusColor =
    health?.status === "ok"
      ? "bg-success"
      : health?.status === "degraded"
      ? "bg-warn"
      : health
      ? "bg-danger"
      : "bg-border-strong";

  const statusLabel =
    health?.status === "ok"
      ? "All services online"
      : health?.status === "degraded"
      ? "Service degraded"
      : health
      ? "API unreachable"
      : "Checking status";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/" onClick={() => setDrawerOpen(false)}>
          <BrandLockup />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="rounded-md p-1 text-ink-muted hover:bg-canvas hover:text-ink lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="mt-4 border-t border-border pt-4">
          <Link
            href="/architecture"
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-ink-muted hover:bg-canvas hover:text-ink"
          >
            Architecture reference
          </Link>
        </div>
      </nav>

      <div className="border-t border-border p-3 space-y-3">
        <div
          className="flex items-center gap-2 rounded-md bg-canvas px-3 py-2 text-xs text-ink-secondary"
          title={
            health
              ? `DB: ${health.database ?? "?"} · Redis: ${health.redis ?? "?"} · AI: ${health.ai_service ?? "?"}`
              : "Checking backend health"
          }
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${statusColor}`} />
          <span className="truncate">{statusLabel}</span>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          {user?.profile_photo ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.profile_photo}
              alt={`${user.first_name} avatar`}
              className="h-8 w-8 rounded-full border border-border object-cover shrink-0"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">
              {user ? `${user.first_name} ${user.last_name}` : "Creator"}
            </p>
            <p className="truncate text-[11px] text-ink-muted">{user?.email ?? "Signed in"}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-md p-1.5 text-ink-muted hover:bg-canvas hover:text-danger disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-surface lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-ink/40" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 border-r border-border bg-surface shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main area */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-xs lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-ink-secondary"
          >
            <Menu className="h-4 w-4" />
          </button>
          <BrandLockup />
          <Link href="/app/profile" aria-label="Profile">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
              {initials}
            </div>
          </Link>
        </header>

        <main className="mx-auto max-w-[1160px] px-5 py-7 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
