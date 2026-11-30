import { supabase } from "./supabase";

// ── Audit Log — تسجيل العمليات للشفافية ───────────────────────────────────────

export type AuditAction =
  | "login"
  | "logout"
  | "user_created"
  | "user_updated"
  | "user_deleted"
  | "user_deactivated"
  | "user_activated"
  | "task_created"
  | "task_updated"
  | "task_deleted"
  | "task_status_changed"
  | "task_progress_updated"
  | "content_published"
  | "content_updated"
  | "report_updated";

export interface AuditEntry {
  id: string;
  timestamp: string;       // ISO
  actorUid: string;
  actorName: string;
  actorRole: string;
  action: AuditAction;
  targetId?: string;       // id of affected resource
  targetName?: string;     // human-readable name
  details?: string;        // additional info
}

export const auditLog = {
  async getAll(limit = 500): Promise<AuditEntry[]> {
    const { data, error } = await supabase.from("audit_log").select("*")
      .order("created_at", { ascending: false }).limit(limit);
    if (error) throw error;
    return data.map(r => ({
      id: r.id, timestamp: r.created_at, actorUid: r.actor_uid ?? "", actorName: r.actor_name || "—",
      actorRole: r.actor_role ?? "", action: r.action, targetId: r.target_id ?? undefined,
      targetName: r.target_name ?? undefined, details: r.details ?? undefined,
    }));
  },

  /** هوية الفاعل تُضاف في قاعدة البيانات من الجلسة */
  async add(entry: Omit<AuditEntry, "id" | "timestamp">): Promise<void> {
    try {
      const { error } = await supabase.from("audit_log").insert({
        action: entry.action, target_id: entry.targetId, target_name: entry.targetName, details: entry.details,
      });
      if (error) console.error("Audit log:", error.message);
    } catch (e) { console.error("Audit log:", e); }
  },
};

// ── Human-readable labels ──────────────────────────────────────────────────────
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  login:                "تسجيل دخول",
  logout:               "تسجيل خروج",
  user_created:         "إنشاء مستخدم",
  user_updated:         "تعديل مستخدم",
  user_deleted:         "حذف مستخدم",
  user_deactivated:     "تعطيل حساب",
  user_activated:       "تفعيل حساب",
  task_created:         "إنشاء مهمة",
  task_updated:         "تعديل مهمة",
  task_deleted:         "حذف مهمة",
  task_status_changed:  "تغيير حالة مهمة",
  task_progress_updated:"تحديث تقدم مهمة",
  content_published:    "نشر محتوى",
  content_updated:      "تعديل محتوى",
  report_updated:       "تحديث حالة بلاغ",
};
