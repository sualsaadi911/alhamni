"use client";
import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { auditLog } from "./audit-log";
import { supabase } from "./supabase";
import { useAuth } from "./auth-context";
import { notifyError, SAVE_FAILED } from "./client";
import { hasPermission } from "./roles";

export type ReportCategory = "financial" | "administrative" | "ethical" | "other";
export type ReportStatus = "new" | "reviewing" | "resolved" | "dismissed";
export type ReportPriority = "low" | "medium" | "high" | "urgent";

export interface ReportItem {
  id: string;
  trackingId: string;
  category: ReportCategory;
  title: string;
  description: string;
  status: ReportStatus;
  priority: ReportPriority;
  timestamp: string;
  isAnonymous: boolean;
  reporterName?: string;
  reporterContact?: string;
  internalNotes?: string;
  attachments?: string[];
}

interface ReportsState {
  reports: ReportItem[];
}

interface ReportsContextType {
  state: ReportsState;
  submitReport: (report: Omit<ReportItem, "id" | "trackingId" | "status" | "timestamp" | "internalNotes">) => Promise<string>;
  updateReportStatus: (id: string, status: ReportStatus, note?: string) => void;
}

const ReportsContext = createContext<ReportsContextType | undefined>(undefined);

function mapReport(r: any): ReportItem {
  return {
    id: r.id, trackingId: r.tracking_id, category: r.category, title: r.title, description: r.description,
    status: r.status, priority: r.priority, timestamp: r.created_at, isAnonymous: r.is_anonymous,
    reporterName: r.reporter_name ?? undefined, reporterContact: r.reporter_contact ?? undefined,
    internalNotes: r.internal_notes ?? undefined,
  };
}

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ReportsState>({ reports: [] });

  const { profile } = useAuth();
  const canManage = !!profile && hasPermission(profile, "canManageReports");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (!canManage) { setState({ reports: [] }); return; }
    supabase.from("reports").select("*").order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) notifyError("تعذّر تحميل البلاغات");
      else setState({ reports: data.map(mapReport) });
    });
  }, [canManage, profile?.uid]);

  const submitReport: ReportsContextType["submitReport"] = async (data) => {
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const trackingId = "REP-" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const { error } = await supabase.from("reports").insert({
      tracking_id: trackingId, category: data.category, title: data.title, description: data.description,
      priority: data.priority, is_anonymous: data.isAnonymous,
      reporter_name: data.isAnonymous ? null : data.reporterName,
      reporter_contact: data.isAnonymous ? null : data.reporterContact,
    });
    if (error) throw error;
    return trackingId;
  };

  const updateReportStatus = (id: string, status: ReportStatus, note?: string) => {
    setState(prev => ({
      reports: prev.reports.map(r => r.id === id ? { ...r, status, internalNotes: note ?? r.internalNotes } : r),
    }));
    const save = async () => {
      const { data, error } = await supabase.from("reports")
        .update({ status, ...(note !== undefined ? { internal_notes: note } : {}) }).eq("id", id).select("id");
      if (error || !data.length) { notifyError(SAVE_FAILED); return; }
      if (profile) auditLog.add({
        actorUid: profile.uid, actorName: profile.name, actorRole: profile.role,
        action: "report_updated", targetId: id, details: `الحالة: ${status}`,
      });
    };
    // الملاحظات تُحفظ بعد التوقف عن الكتابة، وتغيير الحالة فوراً
    if (note === undefined) { save(); return; }
    clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(save, 700);
  };

  return (
    <ReportsContext.Provider value={{ state, submitReport, updateReportStatus }}>
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (context === undefined) {
    throw new Error("useReports must be used within a ReportsProvider");
  }
  return context;
}
