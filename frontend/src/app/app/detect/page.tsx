"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { useActivity } from "@/components/providers/activity-provider";
import { useToast } from "@/components/providers/toast-provider";
import { api, ApiError } from "@/lib/api";
import type { CreatorInfo, DetectionOutcomeKind, DetectResponse } from "@/lib/types";

function classifyResult(res: DetectResponse): DetectionOutcomeKind {
  if (res.is_own_image) return "own";
  if (res.matched_image_id) {
    const m = (res.method || "").toLowerCase();
    const msg = (res.message || "").toLowerCase();
    if (m.includes("watermark") || msg.includes("layer 1")) return "duplicate_watermark";
    if (m.includes("phash") || m.includes("perceptual") || msg.includes("layer 2")) return "duplicate_phash";
    if (msg.includes("derivative")) return "derivative_vector";
    return "duplicate_vector";
  }
  return "unique";
}

function outcomePresentation(kind: DetectionOutcomeKind): {
  title: string;
  tone: BadgeTone;
  panelBorder: string;
  icon: React.ReactNode;
} {
  switch (kind) {
    case "own":
      return {
        title: "Your registered image",
        tone: "green",
        panelBorder: "border-green-200 bg-success-soft/40",
        icon: <ShieldCheck className="h-5 w-5 text-success" />,
      };
    case "duplicate_watermark":
      return {
        title: "Duplicate detected (Layer 1)",
        tone: "red",
        panelBorder: "border-red-200 bg-danger-soft/40",
        icon: <ShieldAlert className="h-5 w-5 text-danger" />,
      };
    case "duplicate_phash":
      return {
        title: "Duplicate detected (Layer 2)",
        tone: "red",
        panelBorder: "border-red-200 bg-danger-soft/40",
        icon: <ShieldAlert className="h-5 w-5 text-danger" />,
      };
    case "duplicate_vector":
      return {
        title: "Duplicate detected (Layer 3)",
        tone: "red",
        panelBorder: "border-red-200 bg-danger-soft/40",
        icon: <ShieldAlert className="h-5 w-5 text-danger" />,
      };
    case "derivative_vector":
      return {
        title: "Suspected derivative (Layer 3)",
        tone: "amber",
        panelBorder: "border-amber-200 bg-warn-soft/50",
        icon: <AlertTriangle className="h-5 w-5 text-warn" />,
      };
    default:
      return {
        title: "No duplicate found",
        tone: "neutral",
        panelBorder: "border-border bg-surface",
        icon: <CheckCircle2 className="h-5 w-5 text-accent" />,
      };
  }
}

export default function DetectPage() {
  const { addDetection, recordComputeAction } = useActivity();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [outcome, setOutcome] = useState<DetectionOutcomeKind | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleDetect = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    setOutcome(null);
    setLoading(true);

    try {
      const res = await api.detectImage(file);
      const kind = classifyResult(res);
      recordComputeAction();
      setResult(res);
      setOutcome(kind);
      addDetection({
        id: `${Date.now()}`,
        filename: file.name,
        timestamp: new Date().toISOString(),
        outcome: kind,
        message: res.message,
        method: res.method,
        matched_image_id: res.matched_image_id,
        similarity_score: res.similarity_score,
      });
      toast({
        kind: kind === "unique" || kind === "own" ? "success" : kind === "derivative_vector" ? "warning" : "error",
        title: outcomePresentation(kind).title,
        description: res.method || "Analysis complete.",
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setError("You have reached your hourly image-processing quota. Please try again later.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Detection failed before a reliable result could be produced.");
      }
    } finally {
      setLoading(false);
    }
  };

  const creator =
    result?.original_creator && typeof result.original_creator === "object"
      ? (result.original_creator as CreatorInfo)
      : null;

  const layer1Status =
    outcome === "own" || outcome === "duplicate_watermark"
      ? "matched"
      : outcome
      ? "not_found"
      : "idle";

  const layer2Status =
    outcome === "duplicate_phash"
      ? "matched"
      : outcome === "own" || outcome === "duplicate_watermark"
      ? "skipped"
      : outcome
      ? "not_found"
      : "idle";

  const layer3Status =
    outcome === "duplicate_vector" || outcome === "derivative_vector"
      ? outcome
      : outcome === "unique"
      ? "low"
      : outcome
      ? "skipped"
      : "idle";

  const pres = outcome ? outcomePresentation(outcome) : null;

  return (
    <div className="space-y-6 animate-panel-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Detect duplicate</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Upload a candidate image to check Layer 1 SVD watermark, Layer 2 pHash distance, and Layer 3 CLIP vector similarity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <FileDropzone
            file={file}
            onFileSelect={(next) => {
              setFile(next);
              setError(null);
              setResult(null);
              setOutcome(null);
            }}
            disabled={loading}
            accent="blue"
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

          <Button
            variant="ai"
            size="lg"
            disabled={!file}
            loading={loading}
            onClick={handleDetect}
          >
            <ScanSearch className="h-4 w-4" />
            {loading ? "Running detection pipeline..." : "Analyze candidate image"}
          </Button>
        </div>

        {/* Summary panel */}
        <div className="lg:col-span-6" aria-live="polite">
          {!result || !pres ? (
            <div className="flex h-full min-h-[216px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface p-8 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ai-soft text-ai">
                <ScanSearch className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">Awaiting candidate image</p>
              <p className="mt-1 max-w-xs text-xs text-ink-secondary">
                Detection runs fast-to-deep and stops as soon as strong ownership evidence is found.
              </p>
            </div>
          ) : (
            <div className={`animate-panel-in rounded-lg border p-6 ${pres.panelBorder}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {pres.icon}
                  <h2 className="text-base font-semibold text-ink">{pres.title}</h2>
                </div>
                <Badge tone={pres.tone}>
                  {result.confidence ? `${result.confidence} confidence` : `HTTP ${result.status}`}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-ink-secondary">{result.message}</p>

              <dl className="mt-4 space-y-2 border-t border-border/80 pt-4 text-xs">
                {result.method ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">Method</dt>
                    <dd className="text-right font-medium text-ink">{result.method}</dd>
                  </div>
                ) : null}
                {result.match_type ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">Match type</dt>
                    <dd className="text-right font-medium text-ink">{result.match_type}</dd>
                  </div>
                ) : null}
                {result.matched_image_id ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">Matched ID</dt>
                    <dd className="font-mono text-ink">{result.matched_image_id}</dd>
                  </div>
                ) : null}
                {typeof result.similarity_score === "number" ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">CLIP similarity</dt>
                    <dd className="font-mono font-semibold text-ink tabular-nums">
                      {result.similarity_score.toFixed(4)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {creator ? (
                <div className="mt-4 rounded-md border border-border bg-surface p-3.5 text-xs">
                  <p className="font-semibold text-ink">Registered creator</p>
                  <p className="mt-1 text-ink-secondary">
                    {creator.first_name} {creator.last_name} · {creator.email}
                  </p>
                  {(creator.x_handle || creator.insta_handle) ? (
                    <p className="mt-1 font-mono text-ink-muted">
                      {[creator.x_handle, creator.insta_handle ? `@${creator.insta_handle}` : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>
              ) : typeof result.original_creator === "string" ? (
                <p className="mt-3 text-xs text-ink-muted">{result.original_creator}</p>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Evidence stack */}
      {result ? (
        <section className="animate-panel-in space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Evidence stack by layer</h2>
            {previewUrl ? (
              <span className="text-xs text-ink-muted">Candidate: {file?.name}</span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Layer 1 */}
            <div className="rounded-lg border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink">Layer 1 · Watermark</span>
                {layer1Status === "matched" ? (
                  <Badge tone={outcome === "own" ? "green" : "red"}>Matched</Badge>
                ) : (
                  <Badge tone="neutral">Not found</Badge>
                )}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                Frequency-domain <code className="font-mono text-ink">dwtDctSvd</code> payload extraction (<code className="font-mono text-ink">SPXL:</code> prefix). Confidence is 100% when decoded.
              </p>
            </div>

            {/* Layer 2 */}
            <div className="rounded-lg border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink">Layer 2 · pHash</span>
                {layer2Status === "matched" ? (
                  <Badge tone="red">Match</Badge>
                ) : layer2Status === "skipped" ? (
                  <Badge tone="neutral">Skipped</Badge>
                ) : (
                  <Badge tone="neutral">No match</Badge>
                )}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                64-bit perceptual hash across 8 rotated/mirrored variations compared with Hamming distance ≤ 5.
              </p>
            </div>

            {/* Layer 3 */}
            <div className="rounded-lg border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink">Layer 3 · CLIP Vector</span>
                {layer3Status === "duplicate_vector" ? (
                  <Badge tone="red">High match</Badge>
                ) : layer3Status === "derivative_vector" ? (
                  <Badge tone="amber">Medium match</Badge>
                ) : layer3Status === "skipped" ? (
                  <Badge tone="neutral">Skipped</Badge>
                ) : (
                  <Badge tone="neutral">Low similarity</Badge>
                )}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                Cosine similarity against Upstash Vector. Thresholds: ≥ 0.95 duplicate, 0.90–0.95 suspected derivative.
              </p>
            </div>
          </div>

          {result.highest_ai_scores && result.highest_ai_scores.length > 0 ? (
            <div className="rounded-lg border border-border bg-surface p-5">
              <h3 className="text-sm font-semibold text-ink">Closest vector candidates (below threshold)</h3>
              <div className="mt-3 divide-y divide-border text-xs">
                {result.highest_ai_scores.map((match) => (
                  <div key={match.image_id} className="flex items-center justify-between py-2">
                    <span className="font-mono text-ink-secondary">{match.image_id}</span>
                    <span className="font-mono font-medium text-ink tabular-nums">
                      {match.score.toFixed(4)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
