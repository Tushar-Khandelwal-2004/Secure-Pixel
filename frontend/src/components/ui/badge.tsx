import React from "react";

export type BadgeTone = "neutral" | "teal" | "blue" | "green" | "amber" | "red" | "dark";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-canvas text-ink-secondary border-border",
  teal: "bg-accent-soft text-accent border-teal-200",
  blue: "bg-ai-soft text-ai border-blue-200",
  green: "bg-success-soft text-success border-green-200",
  amber: "bg-warn-soft text-warn border-amber-200",
  red: "bg-danger-soft text-danger border-red-200",
  dark: "bg-ink text-white border-ink",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
