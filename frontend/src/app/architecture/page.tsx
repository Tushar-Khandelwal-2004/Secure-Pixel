import React from "react";
import Link from "next/link";
import { ArrowRight, Database, Lock, Server, Shield, Zap } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const endpoints = [
  { method: "POST", path: "/auth/signup", auth: "Public", desc: "Register account and send 6-digit OTP via SMTP." },
  { method: "POST", path: "/auth/verify-otp", auth: "Public", desc: "Verify email OTP code to enable sign-in." },
  { method: "POST", path: "/auth/resend-otp", auth: "Public", desc: "Send a fresh OTP after a 60s cooldown." },
  { method: "POST", path: "/auth/signin", auth: "Public", desc: "Issue 15m JWT access token and 7d HttpOnly refresh cookie." },
  { method: "POST", path: "/auth/refresh", auth: "Cookie", desc: "Rotate refresh token and return a new access token." },
  { method: "POST", path: "/auth/signout", auth: "Cookie", desc: "Revoke current refresh token or all devices." },
  { method: "PATCH", path: "/auth/profile", auth: "Bearer", desc: "Update profile photo URL, X handle, or Instagram handle." },
  { method: "POST", path: "/upload", auth: "Bearer", desc: "Watermark, pHash, embed via AI service, store on Cloudinary, persist in Postgres." },
  { method: "POST", path: "/detect", auth: "Bearer", desc: "Run Layer 1 watermark, Layer 2 pHash, and Layer 3 CLIP vector checks." },
  { method: "GET", path: "/images", auth: "Bearer", desc: "Cursor-paginated list of the signed-in user's secured images." },
  { method: "DELETE", path: "/images/:id", auth: "Bearer", desc: "Delete ownership record, Cloudinary assets, and vector index entry." },
  { method: "GET", path: "/health", auth: "Public", desc: "Status check across PostgreSQL, Redis, and FastAPI AI service." },
];

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />

      <main className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="max-w-3xl">
          <Badge tone="blue">Architecture reference</Badge>
          <h1 className="mt-4 text-3xl font-semibold text-ink sm:text-4xl">
            How SecurePixel separates identity, storage, and AI compute
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            The platform keeps authoritative ownership metadata in PostgreSQL while isolating watermarking and CLIP inference inside a dedicated Python service.
          </p>
        </div>

        {/* Service Flow */}
        <section className="mt-12 rounded-lg border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink">Request & data flow</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
            {[
              { icon: Lock, label: "Next.js Client", sub: "Same-origin /api proxy + in-memory JWT" },
              { icon: Server, label: "Express API", sub: "Auth, Zod validation, Multer, orchestration" },
              { icon: Shield, label: "Redis Limiters", sub: "Global, auth, and 30/hr compute quotas" },
              { icon: Zap, label: "FastAPI AI", sub: "dwtDctSvd, 8× pHash, CLIP ViT-B/32" },
              { icon: Database, label: "Persistence", sub: "PostgreSQL truth + Cloudinary + Vector" },
            ].map((node, idx) => {
              const Icon = node.icon;
              return (
                <div key={node.label} className="relative rounded-md border border-border bg-canvas p-4">
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-accent" />
                    <span className="font-mono text-[11px] text-ink-muted">0{idx + 1}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-ink">{node.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{node.sub}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Consistency notes */}
        <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Ownership authority</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Every Cloudinary URL and Upstash Vector hit maps back to an <code className="font-mono text-xs text-ink">Image</code> row in PostgreSQL before owner details are returned.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Detection status codes</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Layer 1 watermark hits return HTTP <code className="font-mono text-xs text-ink">200</code>. Layer 2 pHash and Layer 3 CLIP matches return HTTP <code className="font-mono text-xs text-ink">409</code> with full match evidence.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Refresh token safety</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Refresh tokens rotate on every use inside an HttpOnly cookie. The frontend single-flights refresh requests to avoid triggering reuse detection.
            </p>
          </div>
        </section>

        {/* API Contract Table */}
        <section className="mt-10 rounded-lg border border-border bg-surface">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold text-ink">REST API endpoints</h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Endpoints exposed by <code className="font-mono text-xs text-ink">http-backend</code>.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wider text-ink-muted">
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Path</th>
                  <th className="px-6 py-3">Auth</th>
                  <th className="px-6 py-3">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {endpoints.map((ep) => (
                  <tr key={`${ep.method}-${ep.path}`} className="hover:bg-canvas/50">
                    <td className="px-6 py-3">
                      <Badge
                        tone={
                          ep.method === "GET"
                            ? "teal"
                            : ep.method === "DELETE"
                            ? "red"
                            : ep.method === "PATCH"
                            ? "amber"
                            : "blue"
                        }
                      >
                        {ep.method}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-ink">{ep.path}</td>
                    <td className="px-6 py-3 text-xs text-ink-secondary">{ep.auth}</td>
                    <td className="px-6 py-3 text-sm text-ink-secondary">{ep.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-6">
          <div>
            <h2 className="text-base font-semibold text-ink">Test the pipeline with your account</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Sign up, verify your email OTP, and upload your first image to protect.
            </p>
          </div>
          <Link href="/signup">
            <Button>
              Get started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
