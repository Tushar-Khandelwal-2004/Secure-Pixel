"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DetectionRecord, ImageItem } from "@/lib/types";

const DETECTIONS_KEY = "spxl_session_detections";
const QUOTA_LIMIT = 30; // heavyComputeLimiter in http-backend is 30/hour

interface ActivityContextValue {
  detections: DetectionRecord[];
  addDetection: (record: DetectionRecord) => void;
  recentImages: ImageItem[];
  setRecentImages: (images: ImageItem[]) => void;
  computeActionsUsed: number;
  quotaLimit: number;
  recordComputeAction: () => void;
}

const ActivityContext = createContext<ActivityContextValue | null>(null);

export function ActivityProvider({ children }: { children: React.ReactNode }) {
  const [detections, setDetections] = useState<DetectionRecord[]>([]);
  const [recentImages, setRecentImages] = useState<ImageItem[]>([]);
  const [computeActionsUsed, setComputeActionsUsed] = useState(0);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DETECTIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DetectionRecord[];
        if (Array.isArray(parsed)) setDetections(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addDetection = useCallback((record: DetectionRecord) => {
    setDetections((prev) => {
      const next = [record, ...prev].slice(0, 20);
      try {
        window.sessionStorage.setItem(DETECTIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const recordComputeAction = useCallback(() => {
    setComputeActionsUsed((prev) => prev + 1);
  }, []);

  return (
    <ActivityContext.Provider
      value={{
        detections,
        addDetection,
        recentImages,
        setRecentImages,
        computeActionsUsed,
        quotaLimit: QUOTA_LIMIT,
        recordComputeAction,
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity(): ActivityContextValue {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error("useActivity must be used inside ActivityProvider");
  return ctx;
}
