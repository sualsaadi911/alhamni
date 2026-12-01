"use client";
import { createContext, useContext, useMemo } from "react";
import { useCms } from "@/lib/cms-context";
import { mergeOfficial } from "@/lib/official";
import type { PublicData } from "@/lib/public-cms";

const Snapshot = createContext<PublicData>({});

/** لقطة من الخادم تُعرض حتى تكتمل قراءة المتصفح، فلا يظهر المحتوى الافتراضي ثم يتبدل. */
export function SnapshotProvider({ data, children }: { data?: PublicData | null; children: React.ReactNode }) {
  const outer = useContext(Snapshot);
  const value = useMemo(() => ({ ...outer, ...data }), [outer, data]);
  return <Snapshot.Provider value={value}>{children}</Snapshot.Provider>;
}

export function useSite() {
  const cms = useCms();
  const snap = useContext(Snapshot);
  if (cms.loaded) return cms;
  const settings = snap.settings
    ? { ...cms.settings, ...snap.settings, official: mergeOfficial(snap.settings.official) }
    : cms.settings;
  return { ...cms, ...snap, settings };
}

export function useBrand() {
  const { settings } = useSite();
  return { "--brand": settings.primaryColor, "--accent": settings.goldColor, "--deep": settings.navyColor } as React.CSSProperties;
}
