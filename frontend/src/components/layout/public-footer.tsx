import React from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs space-y-3">
            <BrandLockup />
            <p className="text-sm text-ink-secondary">
              Open-source image ownership protection combining invisible watermarking, perceptual hashing, and CLIP embeddings.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm">
            <div className="space-y-2.5">
              <p className="font-semibold text-ink">Platform</p>
              <ul className="space-y-2 text-ink-secondary">
                <li>
                  <Link href="/#how-it-works" className="hover:text-ink">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/#detection" className="hover:text-ink">
                    Layered detection
                  </Link>
                </li>
                <li>
                  <Link href="/architecture" className="hover:text-ink">
                    Architecture
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="font-semibold text-ink">Account</p>
              <ul className="space-y-2 text-ink-secondary">
                <li>
                  <Link href="/signin" className="hover:text-ink">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-ink">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link href="/app" className="hover:text-ink">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>SecurePixel · PostgreSQL stores ownership truth; vector search stays derived and repairable.</p>
          <p>Express · FastAPI · Prisma · CLIP · Redis · Cloudinary</p>
        </div>
      </div>
    </footer>
  );
}
