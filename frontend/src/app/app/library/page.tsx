"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Eye,
  Images,
  LayoutGrid,
  List,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/providers/toast-provider";
import { useActivity } from "@/components/providers/activity-provider";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatShortId } from "@/lib/validation";
import type { ImageItem } from "@/lib/types";

export default function LibraryPage() {
  const { toast } = useToast();
  const { setRecentImages, recordComputeAction } = useActivity();

  const [images, setImages] = useState<ImageItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ImageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listImages({ limit: 20 });
      setImages(res.data);
      setRecentImages(res.data);
      setHasNextPage(res.pagination.hasNextPage);
      setNextCursor(res.pagination.nextCursor);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to fetch images.");
    } finally {
      setLoading(false);
    }
  }, [setRecentImages]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await api.listImages({ limit: 20, cursor: nextCursor });
      setImages((prev) => {
        const merged = [...prev, ...res.data];
        setRecentImages(merged);
        return merged;
      });
      setHasNextPage(res.pagination.hasNextPage);
      setNextCursor(res.pagination.nextCursor);
    } catch (err) {
      toast({
        kind: "error",
        title: "Could not load more images",
        description: err instanceof ApiError ? err.message : undefined,
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCopy = async (id: string, url: string | null) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast({ kind: "success", title: "Secured URL copied" });
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast({ kind: "error", title: "Could not copy URL" });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteImage(deleteTarget.image_id);
      recordComputeAction();
      setImages((prev) => {
        const next = prev.filter((item) => item.image_id !== deleteTarget.image_id);
        setRecentImages(next);
        return next;
      });
      toast({ kind: "success", title: "Image deleted" });
      setDeleteTarget(null);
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

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Image library</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Browse your watermarked ownership records and manage stored assets.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-md border border-border bg-surface p-0.5" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                view === "grid" ? "bg-canvas text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                view === "table" ? "bg-canvas text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
          <Link href="/app/upload">
            <Button size="sm">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </Link>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-red-200 bg-danger-soft p-4 text-sm text-danger">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-canvas text-ink-muted">
            <Images className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-ink">Your library is empty</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Upload your first image to create a secured derivative.
          </p>
          <Link href="/app/upload" className="mt-5 inline-block">
            <Button>
              <Upload className="h-4 w-4" />
              Upload image
            </Button>
          </Link>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.map((img) => {
            const thumb = img.urls.secured || img.urls.original;
            return (
              <article
                key={img.image_id}
                className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-shadow hover:shadow-sm"
              >
                <Link
                  href={`/app/images/${img.image_id}`}
                  className="block aspect-[4/3] overflow-hidden border-b border-border bg-canvas"
                >
                  {thumb ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={thumb}
                      alt={`Secured image ${formatShortId(img.image_id)}`}
                      className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                    />
                  ) : null}
                </Link>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-medium text-ink">
                      {formatShortId(img.image_id)}
                    </span>
                    <Badge tone="teal">Secured</Badge>
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-ink-muted truncate">
                    {img.phash ? `pHash: ${img.phash}` : "pHash: —"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{formatDate(img.upload_time)}</p>

                  <div className="mt-3.5 flex items-center justify-between gap-1 border-t border-border pt-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(img.image_id, img.urls.secured)}
                        disabled={!img.urls.secured}
                        title="Copy secured URL"
                        aria-label="Copy secured URL"
                        className="rounded-md p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink disabled:opacity-40"
                      >
                        {copiedId === img.image_id ? (
                          <Check className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <Link
                        href={`/app/images/${img.image_id}`}
                        title="View details"
                        aria-label="View details"
                        className="rounded-md p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(img)}
                      title="Delete image"
                      aria-label="Delete image"
                      className="rounded-md p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Image ID</th>
                  <th className="px-4 py-3">pHash</th>
                  <th className="px-4 py-3">Uploaded</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {images.map((img) => {
                  const thumb = img.urls.secured || img.urls.original;
                  return (
                    <tr key={img.image_id} className="hover:bg-canvas/50">
                      <td className="px-4 py-2.5">
                        <div className="h-10 w-10 overflow-hidden rounded border border-border bg-canvas">
                          {thumb ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={thumb} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">
                        <Link href={`/app/images/${img.image_id}`} className="hover:text-accent hover:underline">
                          {formatShortId(img.image_id)}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink-secondary">
                        {img.phash || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-ink-secondary">
                        {formatDate(img.upload_time)}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(img.image_id, img.urls.secured)}
                            disabled={!img.urls.secured}
                            title="Copy secured URL"
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink disabled:opacity-40"
                          >
                            {copiedId === img.image_id ? (
                              <Check className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <Link
                            href={`/app/images/${img.image_id}`}
                            title="View details"
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(img)}
                            title="Delete image"
                            className="rounded-md p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {hasNextPage ? (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" loading={loadingMore} onClick={loadMore}>
            Load more images
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete protected image?"
        description="This permanently removes the ownership record from PostgreSQL, deletes the Cloudinary assets, and removes the vector index entry."
        confirmLabel="Delete image"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
