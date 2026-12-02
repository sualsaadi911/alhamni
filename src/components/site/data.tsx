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

/** ألوان الهوية البصرية: #344EAD و#BAD6EB و#091F5B، وما تعتمده لوحة التحكم يتقدم عليها. */
export function useBrand() {
  const { settings } = useSite();
  const pick = (v: string | undefined, legacy: string[], brand: string) => !v || legacy.includes(v.toUpperCase()) ? brand : v;
  return {
    "--brand": pick(settings.primaryColor, ["#3B5BA0", "#2B519B"], "#344EAD"),
    "--accent": pick(settings.goldColor, ["#BDD8EF"], "#BAD6EB"),
    "--deep": pick(settings.navyColor, ["#1A2E5B", "#1A3668"], "#091F5B"),
  } as React.CSSProperties;
}
