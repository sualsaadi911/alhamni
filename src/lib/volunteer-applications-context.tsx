"use client";
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { supabase } from "./supabase";
import { useAuth } from "./auth-context";
import { hasPermission } from "./roles";
import { notifyError, SAVE_FAILED, submitForm } from "./client";

export type ApplicationStatus = "قيد المراجعة" | "مقبول" | "مرفوض";

export interface VolunteerApplication {
  id: string;
  name: string;
  phone: string;
  email: string;
  program: string;
  message: string;
  date: string;
  status: ApplicationStatus;
}

interface VolunteerApplicationsContextType {
  applications: VolunteerApplication[];
  submitApplication: (data: Omit<VolunteerApplication, "id" | "date" | "status">) => Promise<void>;
  updateStatus: (id: string, status: ApplicationStatus) => void;
  pendingCount: number;
}

const toStatus = (s: string): ApplicationStatus =>
  s === "مقبول" || s === "مرفوض" ? s : "قيد المراجعة";

const VolunteerApplicationsContext = createContext<VolunteerApplicationsContextType>({} as VolunteerApplicationsContextType);

export function VolunteerApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const { profile } = useAuth();
  const canManage = !!profile && (hasPermission(profile, "canManageVolunteers") || hasPermission(profile, "canViewAnalytics"));

  useEffect(() => {
    if (!canManage) { setApplications([]); return; }
    supabase.from("submissions").select("*").eq("kind", "volunteer").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) notifyError("تعذّر تحميل طلبات التطوع");
        else setApplications(data.map(r => ({
          name: "", phone: "", email: "", program: "", message: "",
          ...r.data, id: r.id, date: r.created_at, status: toStatus(r.status),
        })));
      });
  }, [canManage, profile?.uid]);

  const submitApplication = useCallback(
    (data: Omit<VolunteerApplication, "id" | "date" | "status">) => submitForm("volunteer", data), []);

  const updateStatus = useCallback(async (id: string, status: ApplicationStatus) => {
    const { data, error } = await supabase.from("submissions").update({ status }).eq("id", id).select("id");
    if (error || !data.length) { notifyError(SAVE_FAILED); return; }
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  }, []);

  const pendingCount = applications.filter(a => a.status === "قيد المراجعة").length;

  return (
    <VolunteerApplicationsContext.Provider value={{ applications, submitApplication, updateStatus, pendingCount }}>
      {children}
    </VolunteerApplicationsContext.Provider>
  );
}

export const useVolunteerApplications = () => useContext(VolunteerApplicationsContext);
