import React from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Back to SecurePixel home">
            <BrandLockup />
          </Link>
          <Link
            href="/architecture"
            className="text-sm font-medium text-ink-secondary hover:text-ink"
          >
            Architecture
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="animate-panel-in w-full max-w-md">
          <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h1 className="text-2xl font-semibold text-ink">{title}</h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          {footer ? <div className="mt-5 text-center text-sm text-ink-secondary">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
