"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/providers/toast-provider";
import { useActivity } from "@/components/providers/activity-provider";
import { api, ApiError } from "@/lib/api";
import type { UploadImageResponse } from "@/lib/types";

const steps = [
  "Upload received",
  "AI processing (CLIP + pHash)",
  "Invisible watermark embedded",
  "Cloudinary assets stored",
  "Ownership record saved",
  "Vector index synced",
];

export default function UploadPage() {
  const { toast } = useToast();
  const { recordComputeAction } = useActivity();

  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadImageResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!submitting) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev < steps.length - 2 ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(timer);
  }, [submitting]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast({ kind: "success", title: "Copied to clipboard" });
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast({ kind: "error", title: "Could not copy value" });
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setSubmitting(true);
    setActiveStep(0);

    try {
      const res = await api.uploadImage(file);
      recordComputeAction();
      setActiveStep(steps.length);
      setResult(res);
      toast({
        kind: "success",
        title: "Image protected",
        description: "Watermark embedded and ownership record committed.",
      });
    } catch (err) {
      setActiveStep(-1);
      if (err instanceof ApiError) {
        if (err.status === 503) {
          setError("Image processing is temporarily unavailable. Try again in a moment.");
        } else if (err.status === 429) {
          setError("You have reached your hourly image-processing quota. Please try again later.");
        } else {
          setError(err.message);
        }
      } else {
        setError("We could not finish securing this image.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Upload & protect</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Embed an invisible ownership watermark, compute perceptual and semantic fingerprints, and register the image in PostgreSQL.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <FileDropzone
            file={file}
            onFileSelect={(next) => {
              setFile(next);
              setError(null);
              setResult(null);
              setActiveStep(-1);
            }}
            disabled={submitting}
            accent="teal"
          />

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-red-200 bg-danger-soft p-3.5 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={handleUpload}
              disabled={!file}
              loading={submitting}
              size="lg"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? "Securing image..." : "Protect & register image"}
            </Button>
            {result ? (
              <Link href={`/app/images/${result.image_id}`}>
                <Button variant="secondary" size="lg">
                  View image details
                </Button>
              </Link>
            ) : null}
          </div>
        </div>

        {/* Stepper */}
        <aside className="rounded-lg border border-border bg-surface p-5 lg:col-span-5" aria-live="polite">
          <h2 className="text-sm font-semibold text-ink">Processing pipeline</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Executed across Express, FastAPI, Cloudinary, PostgreSQL, and Upstash Vector.
          </p>
          <ol className="mt-4 space-y-3">
            {steps.map((step, index) => {
              const done = activeStep > index || (result !== null && activeStep >= steps.length);
              const current = submitting && activeStep === index;
              return (
                <li key={step} className="flex items-center gap-3 text-sm">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                      done
                        ? "border-accent bg-accent text-white"
                        : current
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border bg-canvas text-ink-muted"
                    }`}
                  >
                    {done ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : current ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <span className="tabular-nums">{index + 1}</span>
                    )}
                  </span>
                  <span
                    className={
                      done || current ? "font-medium text-ink" : "text-ink-muted"
                    }
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>

      {/* Result panel */}
      {result ? (
        <section className="animate-panel-in rounded-lg border border-teal-200 bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              <h2 className="text-base font-semibold text-ink">{result.message}</h2>
            </div>
            <Badge tone="teal">Registered</Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Secured derivative (watermarked PNG)
              </p>
              <div className="overflow-hidden rounded-md border border-border bg-canvas">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.urls.secured}
                  alt="Secured watermarked derivative"
                  className="h-56 w-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyText("secured", result.urls.secured)}
                >
                  {copiedKey === "secured" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy secured URL
                </Button>
                <a
                  href={result.urls.secured}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  Open asset
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Ownership metadata
              </p>
              <div className="divide-y divide-border rounded-md border border-border bg-canvas text-sm">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="text-xs text-ink-muted">Image ID</span>
                  <button
                    type="button"
                    onClick={() => copyText("id", result.image_id)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-accent"
                  >
                    <span className="truncate max-w-[200px]">{result.image_id}</span>
                    <Copy className="h-3 w-3 shrink-0" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="text-xs text-ink-muted">pHash</span>
                  <button
                    type="button"
                    onClick={() => copyText("phash", result.ai_metrics.phash)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-accent"
                  >
                    <span>{result.ai_metrics.phash}</span>
                    <Copy className="h-3 w-3 shrink-0" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="text-xs text-ink-muted">Dimensions</span>
                  <span className="font-mono text-xs text-ink tabular-nums">
                    {result.ai_metrics.dimensions}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="text-xs text-ink-muted">Original URL</span>
                  <button
                    type="button"
                    onClick={() => copyText("original", result.urls.original)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    {copiedKey === "original" ? "Copied" : "Copy URL"}
                  </button>
                </div>
              </div>
              <p className="text-xs text-ink-muted">
                Note: The backend persists ownership in PostgreSQL first. If vector sync experienced a transient failure, semantic search may take a repair pass.
              </p>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
