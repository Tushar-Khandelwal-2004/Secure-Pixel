"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Image as ImageIcon, UploadCloud, X } from "lucide-react";
import { formatBytes, validateImageFile } from "@/lib/validation";
import { Button } from "./button";

interface FileDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
  accent?: "teal" | "blue";
  helperText?: string;
}

export function FileDropzone({
  file,
  onFileSelect,
  disabled = false,
  accent = "teal",
  helperText = "JPG, JPEG, PNG, WEBP, or GIF up to 5 MB",
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleCandidate = useCallback(
    (candidate: File | undefined) => {
      if (!candidate) return;
      const err = validateImageFile(candidate);
      if (err) {
        setValidationError(err);
        onFileSelect(null);
        return;
      }
      setValidationError(null);
      onFileSelect(candidate);
    },
    [onFileSelect]
  );

  const dragBorder =
    accent === "blue" ? "border-ai bg-ai-soft/50" : "border-accent bg-accent-soft/60";
  const iconAccent = accent === "blue" ? "text-ai bg-ai-soft" : "text-accent bg-accent-soft";

  if (file && previewUrl) {
    return (
      <div className="rounded-lg border border-border bg-surface p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-md border border-border bg-canvas sm:w-44">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={`Preview of ${file.name}`}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="mt-0.5 text-xs text-ink-secondary tabular-nums">
                  {formatBytes(file.size)} · {file.type || "image"}
                </p>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  onFileSelect(null);
                  setValidationError(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                aria-label="Remove selected image"
                className="rounded-md p-1.5 text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Replace file
              </Button>
            </div>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,image/*"
          className="hidden"
          disabled={disabled}
          onChange={(e) => handleCandidate(e.target.files?.[0])}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload image file"
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) handleCandidate(e.dataTransfer.files?.[0]);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors duration-150 ${
          isDragging ? dragBorder : "border-border-strong bg-surface hover:bg-canvas/70"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <div className={`flex h-11 w-11 items-center justify-center rounded-md ${iconAccent}`}>
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="mt-3.5 text-sm font-medium text-ink">
          Drop an image here, or <span className={accent === "blue" ? "text-ai" : "text-accent"}>browse files</span>
        </p>
        <p className="mt-1 text-xs text-ink-muted">{helperText}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,image/*"
          className="hidden"
          disabled={disabled}
          onChange={(e) => handleCandidate(e.target.files?.[0])}
        />
      </div>
      {validationError ? (
        <p role="alert" className="text-xs text-danger">
          {validationError}
        </p>
      ) : null}
    </div>
  );
}
