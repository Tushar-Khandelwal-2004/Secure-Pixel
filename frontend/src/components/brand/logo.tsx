import React from "react";

export function BrandMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="6" fill="#111827" />
      <rect x="6" y="6" width="6" height="6" rx="1" fill="#0F766E" />
      <rect x="16" y="6" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="6" y="16" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="16" y="16" width="6" height="6" rx="1" fill="#2563EB" />
      <rect x="12" y="12" width="4" height="4" rx="0.5" fill="#14B8A6" />
    </svg>
  );
}

export function BrandLockup({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className="h-7 w-7 shrink-0" />
      <span className="text-[15px] font-semibold text-ink">SecurePixel</span>
    </span>
  );
}
