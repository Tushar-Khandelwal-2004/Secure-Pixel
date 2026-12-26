"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Images,
  ScanSearch,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { useActivity } from "@/components/providers/activity-provider";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatShortId } from "@/lib/validation";
import type { DetectionOutcomeKind, ImageItem } from "@/lib/types";

function outcomeBadge(kind: DetectionOutcomeKind) {
  switch (kind) {
    case "own":
      return <Badge tone="green">Own image</Badge>;
    case "duplicate_watermark":
      return <Badge tone="red">L1 Watermark</Badge>;
    case "duplicate_phash":
      return <Badge tone="red">L2 pHash</Badge>;
    case "duplicate_vector":
      return <Badge tone="red">L3 CLIP match</Badge>;
    case "derivative_vector":
      return <Badge tone="amber">Derivative</Badge>;
    default:
      return <Badge tone="neutral">Unique</Badge>;
  }
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { detections, recentImages, setRecentImages, computeActionsUsed, quotaLimit } = useActivity();
  const [images, setImages] = useState<ImageItem[]>(recentImages);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.listImages({ limit: 8 });
        if (!active) return;
        setImages(res.data);
        setHasMore(res.pagination.hasNextPage);
        setRecentImages(res.data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : "Could not load your protected library.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [setRecentImages]);

  const duplicatesCount = detections.filter(
    (d) =>
      d.outcome === "duplicate_watermark" ||
      d.outcome === "duplicate_phash" ||
      d.outcome === "duplicate_vector" ||
      d.outcome === "derivative_vector"
  ).length;
  const remainingQuota = Math.max(0, quotaLimit - computeActionsUsed);

  return (
    <div className="space-y-8 animate-panel-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
            {user ? `Welcome back, ${user.first_name}` : "Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage protected ownership records and review duplicate detection results.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/app/detect">
            <Button variant="secondary" size="sm">
              <ScanSearch className="h-4 w-4 text-ai" />
              Detect duplicate
            </Button>
          </Link>
          <Link href="/app/upload">
            <Button size="sm">
              <Upload className="h-4 w-4" />
              Upload image
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Images protected</span>
            <ShieldCheck className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold text-ink tabular-nums">
            {loading ? "—" : `${images.length}${hasMore ? "+" : ""}`}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Stored in PostgreSQL & Cloudinary</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Detections run</span>
            <ScanSearch className="h-4 w-4 text-ai" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold text-ink tabular-nums">{detections.length}</p>
          <p className="mt-1 text-xs text-ink-muted">This browser session</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Duplicates flagged</span>
            <AlertTriangle className="h-4 w-4 text-warn" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold text-ink tabular-nums">{duplicatesCount}</p>
          <p className="mt-1 text-xs text-ink-muted">Across L1, L2, and L3</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>Hourly quota left</span>
            <Images className="h-4 w-4 text-ink-muted" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold text-ink tabular-nums">
            {remainingQuota}
            <span className="text-sm font-normal text-ink-muted"> / {quotaLimit}</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">Estimated heavy-compute limit</p>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-red-200 bg-danger-soft p-4 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Secured Images */}
        <section className="rounded-lg border border-border bg-surface lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold text-ink">Recent secured images</h2>
            <Link
              href="/app/library"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              View library
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-md bg-canvas" />
              ))}
            </div>
          ) : images.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-canvas text-ink-muted">
                <Images className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">No images protected yet</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Upload your first image to create a secured derivative.
              </p>
              <Link href="/app/upload" className="mt-4 inline-block">
                <Button size="sm">Upload image</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {images.slice(0, 5).map((img) => {
                const thumb = img.urls.secured || img.urls.original;
                return (
                  <Link
                    key={img.image_id}
                    href={`/app/images/${img.image_id}`}
                    className="flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-canvas/70"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-border bg-canvas">
                      {thumb ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={thumb}
                          alt={`Protected image ${formatShortId(img.image_id)}`}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs font-medium text-ink">
                        {formatShortId(img.image_id)}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {img.phash ? `pHash ${img.phash}` : "pHash pending"} · {formatDate(img.upload_time)}
                      </p>
                    </div>
                    <Badge tone="teal">Secured</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Detections */}
        <section className="rounded-lg border border-border bg-surface lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold text-ink">Recent detections</h2>
            <Link
              href="/app/detect"
              className="inline-flex items-center gap-1 text-xs font-medium text-ai hover:underline"
            >
              Run check
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {detections.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-canvas text-ink-muted">
                <ScanSearch className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">No detections run yet</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Run a detection to compare a candidate image against your protected library.
              </p>
              <Link href="/app/detect" className="mt-4 inline-block">
                <Button variant="ai" size="sm">
                  Detect duplicate
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {detections.slice(0, 6).map((det) => (
                <div key={det.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{det.filename}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatDate(det.timestamp)}
                      {typeof det.similarity_score === "number"
                        ? ` · sim ${det.similarity_score.toFixed(3)}`
                        : ""}
                    </p>
                  </div>
                  {outcomeBadge(det.outcome)}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
