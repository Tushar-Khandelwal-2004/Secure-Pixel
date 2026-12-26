import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Fingerprint,
  Image as ImageIcon,
  Layers,
  Lock,
  ScanSearch,
  Server,
  Shield,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />

      <main>
        {/* Hero */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-[1220px] px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:px-12">
            <div className="max-w-3xl">
              <Badge tone="teal">Open-source image protection</Badge>
              <h1 className="mt-5 text-[36px] font-semibold leading-[1.12] text-ink sm:text-[52px] lg:text-[60px]">
                SecurePixel
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
                Open-source image ownership protection with invisible watermarking, perceptual hashing, and CLIP-powered duplicate detection.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup">
                  <Button size="lg">
                    Try the workflow
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/architecture">
                  <Button variant="secondary" size="lg">
                    View architecture
                  </Button>
                </Link>
              </div>
            </div>

            {/* Static 3-Stage Product Preview */}
            <div className="bg-subtle-grid mt-12 rounded-lg border border-border bg-canvas p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="ml-2 font-mono text-xs text-ink-muted">
                    securepixel.pipeline / studio-editorial-04.png
                  </span>
                </div>
                <Badge tone="neutral">Static preview</Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Stage 1 */}
                <div className="flex flex-col rounded-md border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-ink-muted">01 · ORIGINAL</span>
                    <Badge tone="neutral">Uploaded</Badge>
                  </div>
                  <div className="mt-3 flex h-36 items-center justify-center rounded-md border border-border bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50">
                    <div className="grid grid-cols-3 gap-1.5 opacity-80">
                      <div className="h-7 w-7 rounded-sm bg-slate-300" />
                      <div className="h-7 w-7 rounded-sm bg-teal-700/70" />
                      <div className="h-7 w-7 rounded-sm bg-slate-200" />
                      <div className="h-7 w-7 rounded-sm bg-slate-400/70" />
                      <div className="h-7 w-7 rounded-sm bg-slate-800/80" />
                      <div className="h-7 w-7 rounded-sm bg-blue-600/60" />
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Dimensions</span>
                      <span className="font-mono text-ink tabular-nums">1920 × 1280 px</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Format</span>
                      <span className="font-mono text-ink">image/png · 2.4 MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Storage</span>
                      <span className="font-mono text-ink">Cloudinary originals</span>
                    </div>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className="flex flex-col rounded-md border border-teal-200 bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-accent">02 · SECURED</span>
                    <Badge tone="teal">Protected</Badge>
                  </div>
                  <div className="relative mt-3 flex h-36 items-center justify-center rounded-md border border-teal-200 bg-accent-soft">
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="h-7 w-7 rounded-sm bg-teal-700/80" />
                      <div className="h-7 w-7 rounded-sm bg-slate-800/85" />
                      <div className="h-7 w-7 rounded-sm bg-teal-500/70" />
                      <div className="h-7 w-7 rounded-sm bg-teal-600/60" />
                      <div className="h-7 w-7 rounded-sm bg-white border border-teal-300 flex items-center justify-center">
                        <Lock className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <div className="h-7 w-7 rounded-sm bg-slate-700/80" />
                    </div>
                    <span className="absolute bottom-2 right-2 rounded border border-teal-200 bg-surface px-1.5 py-0.5 font-mono text-[11px] text-accent">
                      SPXL:a91c4e2b
                    </span>
                  </div>
                  <div className="mt-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Watermark</span>
                      <span className="font-mono text-accent">dwtDctSvd embedded</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">pHash</span>
                      <span className="font-mono text-ink">f3a81c92e40b7d15</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">CLIP vector</span>
                      <span className="font-mono text-ink">512-d synced</span>
                    </div>
                  </div>
                </div>

                {/* Stage 3 */}
                <div className="flex flex-col rounded-md border border-blue-200 bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-ai">03 · DETECTION</span>
                    <Badge tone="red">Duplicate flagged</Badge>
                  </div>
                  <div className="mt-3 flex h-36 flex-col justify-center gap-2 rounded-md border border-border bg-canvas p-3">
                    <div className="flex items-center justify-between rounded border border-teal-200 bg-surface px-2.5 py-1.5 text-xs">
                      <span className="font-medium text-ink">L1 · Watermark</span>
                      <span className="font-mono text-accent">SPXL match · 100%</span>
                    </div>
                    <div className="flex items-center justify-between rounded border border-border bg-surface px-2.5 py-1.5 text-xs">
                      <span className="font-medium text-ink">L2 · pHash</span>
                      <span className="font-mono text-ink-secondary">Hamming ≤ 5</span>
                    </div>
                    <div className="flex items-center justify-between rounded border border-blue-200 bg-surface px-2.5 py-1.5 text-xs">
                      <span className="font-medium text-ink">L3 · CLIP</span>
                      <span className="font-mono text-ai tabular-nums">sim 0.964</span>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Ownership</span>
                      <span className="font-mono text-ink">PostgreSQL record</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Confidence</span>
                      <span className="font-mono text-danger">Exact match</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">Pipeline</span>
                      <span className="font-mono text-ink">L1 → L2 → L3</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
                  SPXL watermark
                </span>
                <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
                  64-bit pHash
                </span>
                <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
                  CLIP embedding
                </span>
                <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
                  Postgres ownership
                </span>
                <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
                  Vector search
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
              Three steps from raw asset to verifiable ownership
            </h2>
            <p className="mt-3 text-base text-ink-secondary">
              Identity, storage, and AI image analysis stay separated across focused services so ownership data remains authoritative.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-lg border border-border bg-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                <Upload className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">1. Upload original</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Verified creators submit JPG, PNG, WEBP, or GIF files up to 5 MB through a rate-limited Express API endpoint.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">2. Secure & index</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                The FastAPI service embeds an invisible <code className="font-mono text-xs text-ink">SPXL</code> watermark, computes a 64-bit pHash, and generates a CLIP embedding. Both assets save to Cloudinary while PostgreSQL commits ownership.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ai-soft text-ai">
                <ScanSearch className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">3. Detect copies</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Upload any candidate image to run deterministic watermark checks, rotated/mirrored pHash matching, and semantic vector search in sequence.
              </p>
            </div>
          </div>
        </section>

        {/* Layered Detection */}
        <section id="detection" className="border-y border-border bg-surface">
          <div className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-ai">
                  Detection pipeline
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
                  Layered evidence, from exact watermark to semantic match
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                  No single signal catches every edit. SecurePixel evaluates candidate images fast-to-deep and stops as soon as strong ownership evidence is found.
                </p>
                <div className="mt-6">
                  <Link href="/signup">
                    <Button variant="ai">
                      Run a detection
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-lg border border-border bg-canvas p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-soft font-mono text-xs font-semibold text-accent">
                        L1
                      </span>
                      <h3 className="text-base font-semibold text-ink">Invisible Watermarking</h3>
                    </div>
                    <Badge tone="teal">Deterministic · 100%</Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    Extracts the <code className="font-mono text-xs text-ink">SPXL:&lt;short_id&gt;</code> payload using <code className="font-mono text-xs text-ink">dwtDctSvd</code> frequency-domain decoding. Matches resolve directly to the owner record in PostgreSQL.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-canvas p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-surface border border-border font-mono text-xs font-semibold text-ink">
                        L2
                      </span>
                      <h3 className="text-base font-semibold text-ink">Perceptual Hashing (pHash)</h3>
                    </div>
                    <Badge tone="neutral">Near duplicate · Hamming ≤ 5</Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    Generates 8 rotation and mirror variations of the candidate and compares 64-bit hashes via bitwise Hamming distance directly inside PostgreSQL.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-canvas p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ai-soft font-mono text-xs font-semibold text-ai">
                        L3
                      </span>
                      <h3 className="text-base font-semibold text-ink">CLIP Vector Similarity</h3>
                    </div>
                    <Badge tone="blue">Semantic · ≥ 0.90 cosine</Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    Queries Upstash Vector with the image&apos;s <code className="font-mono text-xs text-ink">clip-vit-base-patch32</code> embedding. Scores ≥ 0.95 flag duplicates; scores between 0.90 and 0.95 flag suspected derivatives.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture dark band */}
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-teal-400">
                  System topology
                </p>
                <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                  Built for clear service boundaries
                </h2>
                <p className="mt-3 text-base text-slate-300">
                  PostgreSQL stores ownership truth; vector search stays derived and repairable.
                </p>
              </div>
              <Link href="/architecture">
                <Button variant="secondary" size="sm">
                  Full architecture
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Server,
                  title: "http-backend",
                  tag: "Express · TypeScript",
                  desc: "Auth, OTP verification, rotating refresh tokens, upload/detect orchestration, and ownership APIs.",
                },
                {
                  icon: Layers,
                  title: "ai-service",
                  tag: "FastAPI · Python",
                  desc: "Isolated compute for SVD watermarking, pHash variation extraction, CLIP embeddings, and local FAISS.",
                },
                {
                  icon: Database,
                  title: "PostgreSQL",
                  tag: "Prisma · Source of truth",
                  desc: "Authoritative store for users, image ownership records, refresh token hashes, pHash, and embeddings.",
                },
                {
                  icon: Shield,
                  title: "Redis",
                  tag: "Operational state",
                  desc: "Shared rate-limit counters for global API traffic, auth routes, and hourly image-processing quotas.",
                },
                {
                  icon: ImageIcon,
                  title: "Cloudinary",
                  tag: "Asset storage",
                  desc: "Stores original uploads and watermarked PNG derivatives referenced by URL and public ID.",
                },
                {
                  icon: Fingerprint,
                  title: "Upstash Vector",
                  tag: "Derived search index",
                  desc: "Fast semantic similarity lookup returning candidate image IDs verified back against PostgreSQL.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-teal-400" />
                      <span className="font-mono text-[11px] text-slate-400">{item.tag}</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Security & Trust + Contributor */}
        <section id="contribute" className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-lg border border-border bg-surface p-7">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                Security defaults
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink sm:text-2xl">
                Designed around least-trust boundaries
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-ink-secondary">
                {[
                  "Email OTP verification before account sign-in is allowed.",
                  "Short-lived JWT access tokens kept in memory with HttpOnly rotating refresh cookies.",
                  "Service-to-service key check between Express and the Python AI service.",
                  "Redis-backed rate limiting on auth and heavy image-processing endpoints.",
                  "Vector matches are never authoritative until resolved through PostgreSQL.",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-border bg-surface p-7">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-ai">
                  For developers
                </p>
                <h2 className="mt-2 text-xl font-semibold text-ink sm:text-2xl">
                  Ready to inspect, run, and extend
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  SecurePixel pairs a clean TypeScript REST API with a modular FastAPI compute service, Docker Compose topology, and reproducible benchmark scripts for measuring detection accuracy across image edits.
                </p>
                <div className="mt-5 rounded-md border border-border bg-canvas p-3.5 font-mono text-xs text-ink-secondary">
                  <div># Start stack with Docker Compose</div>
                  <div className="mt-1 text-ink">docker compose up --build -d</div>
                  <div className="mt-2"># Or inspect API & service topology</div>
                  <div className="mt-1 text-accent">GET /health · POST /upload · POST /detect</div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/architecture">
                  <Button variant="secondary" size="sm">
                    Read architecture notes
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">
                    Create creator account
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
