"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useActivity } from "@/components/providers/activity-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatShortId } from "@/lib/validation";
import type { ImageItem } from "@/lib/types";

export default function ImageDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { recentImages, recordComputeAction } = useActivity();
  const { toast } = useToast();

  const imageId = params.id;
  const [image, setImage] = useState<ImageItem | null>(
    () => recentImages.find((item) => item.image_id === imageId) ?? null
  );
  const [loading, setLoading] = useState(!image);
  const [notFound, setNotFound] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (image) return;
    let active = true;
    (async () => {
      try {
        let cursor: string | undefined;
        for (let page = 0; page < 5; page++) {
          const res = await api.listImages({ limit: 50, cursor });
          const found = res.data.find((item) => item.image_id === imageId);
          if (found) {
            if (active) setImage(found);
            return;
          }
          if (!res.pagination.hasNextPage || !res.pagination.nextCursor) break;
          cursor = res.pagination.nextCursor;
        }
        if (active) setNotFound(true);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [image, imageId]);

  const copy = async (key: string, value: string | null) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast({ kind: "success", title: "Copied to clipboard" });
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      toast({ kind: "error", title: "Could not copy value" });
    }
  };

  const handleDelete = async () => {
    if (!image) return;
    setDeleting(true);
    try {
      await api.deleteImage(image.image_id);
      recordComputeAction();
      toast({ kind: "success", title: "Image deleted" });
      router.push("/app/library");
    } catch (err) {
      toast({
        kind: "error",
        title: "Delete failed",
        description: err instanceof ApiError ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-ink-secondary">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-accent" />
        Loading image details...
      </div>
    );
  }

  if (notFound || !image) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center">
        <h1 className="text-lg font-semibold text-ink">Image not found</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          This record may have been deleted or does not belong to your account.
        </p>
        <Link href="/app/library" className="mt-4 inline-block">
          <Button variant="secondary" size="sm">
            Back to library
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/app/library"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to library
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-xl font-semibold text-ink sm:text-2xl">
              {formatShortId(image.image_id)}
            </h1>
            <Badge tone="teal">Secured</Badge>
          </div>
          <p className="text-xs text-ink-muted">Uploaded {formatDate(image.upload_time)}</p>
        </div>

        <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" />
          Delete image
        </Button>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Original upload</h2>
            {image.urls.original ? (
              <a
                href={image.urls.original}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Open
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-md border border-border bg-canvas">
            {image.urls.original ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image.urls.original}
                alt="Original uploaded image"
                className="h-full w-full object-contain"
              />
            ) : null}
          </div>
        </section>

        <section className="rounded-lg border border-teal-200 bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Secured derivative (SPXL watermark)</h2>
            {image.urls.secured ? (
              <a
                href={image.urls.secured}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Open
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-md border border-teal-200 bg-canvas">
            {image.urls.secured ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image.urls.secured}
                alt="Secured watermarked derivative"
                className="h-full w-full object-contain"
              />
            ) : null}
          </div>
        </section>
      </div>

      {/* Metadata */}
      <section className="rounded-lg border border-border bg-surface">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold text-ink">Ownership & fingerprint metadata</h2>
        </div>
        <div className="divide-y divide-border text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <span className="text-xs text-ink-muted">Full image ID</span>
            <button
              type="button"
              onClick={() => copy("id", image.image_id)}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-accent"
            >
              <span>{image.image_id}</span>
              {copiedKey === "id" ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <span className="text-xs text-ink-muted">Perceptual hash (64-bit pHash)</span>
            <button
              type="button"
              onClick={() => copy("phash", image.phash)}
              disabled={!image.phash}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-accent disabled:opacity-40"
            >
              <span>{image.phash || "—"}</span>
              {image.phash ? (
                copiedKey === "phash" ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />
              ) : null}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <span className="text-xs text-ink-muted">Secured asset URL</span>
            <button
              type="button"
              onClick={() => copy("secured", image.urls.secured)}
              disabled={!image.urls.secured}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline disabled:opacity-40"
            >
              {copiedKey === "secured" ? "Copied" : "Copy secured URL"}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <span className="text-xs text-ink-muted">Detection readiness</span>
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="teal">L1 Watermark</Badge>
              <Badge tone={image.phash ? "neutral" : "amber"}>
                {image.phash ? "L2 pHash" : "pHash missing"}
              </Badge>
              <Badge tone="blue">L3 CLIP</Badge>
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete protected image?"
        description="This permanently removes the ownership record from PostgreSQL, deletes both Cloudinary assets, and removes the vector index entry."
        confirmLabel="Delete image"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
