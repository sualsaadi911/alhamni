"use client";
import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from "react";
import { UserProfile, UserRole } from "./auth-context";
import { hasPermission } from "./roles";
import { auditLog } from "./audit-log";
import { useCms } from "./cms-context";
import { useAuth } from "./auth-context";
import { supabase } from "./supabase";
import { notifyError, postJson, SAVE_FAILED } from "./client";

export type TaskStatus   = "created" | "in_progress" | "review" | "completed" | "late";
export type TaskPriority = "urgent" | "high" | "medium" | "low";

export interface TaskUpdateEntry {
  id: string;
  timestamp: string;        // ISO
  actorUid: string;
  actorName: string;
  field: string;            // what changed
  oldValue?: string;
  newValue: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;       // uid
  assignedToName: string;
  assignedBy: string;       // uid
  assignedByName: string;
  assignedByRole: UserRole;
  createdAt: string;        // ISO
  dueDate: string;          // ISO
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;         // 0–100
  notes?: string;
  attachments: string[];
  tags: string[];
  updateLog: TaskUpdateEntry[];
}

// ── Static labels / colours ───────────────────────────────────────────────────
export const STATUS_LABELS: Record<TaskStatus, string> = {
  created:     "تم الإنشاء",
  in_progress: "قيد التنفيذ",
  review:      "قيد المراجعة",
  completed:   "مكتملة",
  late:        "متأخرة",
};

export const STATUS_COLORS: Record<TaskStatus, string> = {
  created:     "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  review:      "bg-amber-100 text-amber-700",
  completed:   "bg-sky-100 text-sky-700",
  late:        "bg-red-100 text-red-700",
};

export const STATUS_DOT: Record<TaskStatus, string> = {
  created:     "bg-slate-400",
  in_progress: "bg-blue-500",
  review:      "bg-amber-500",
  completed:   "bg-sky-500",
  late:        "bg-red-500",
};

export const STATUS_PROGRESS: Record<TaskStatus, string> = {
  created:     "#94A3B8",
  in_progress: "#3B82F6",
  review:      "#F59E0B",
  completed:   "#10B981",
  late:        "#EF4444",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: "عاجلة",
  high:   "عالية",
  medium: "متوسطة",
  low:    "منخفضة",
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  urgent: "bg-red-100 text-red-700 border border-red-200",
  high:   "bg-orange-100 text-orange-700 border border-orange-200",
  medium: "bg-amber-100 text-amber-700 border border-amber-200",
  low:    "bg-slate-100 text-slate-600 border border-slate-200",
};

// ── Data isolation helper ─────────────────────────────────────────────────────
/**
 * Returns only tasks the given user is allowed to see:
 * - executive_director & hr_manager → all tasks
 * - everyone else → tasks assigned to them OR assigned by them
 */
export function filterTasksForUser(tasks: Task[], profile: UserProfile): Task[] {
  if (hasPermission(profile, "canViewAllTasks")) return tasks;
  return tasks.filter(
    t => t.assignedTo === profile.uid || t.assignedBy === profile.uid
  );
}

function makeLogEntry(
  actor: UserProfile,
  field: string,
  newValue: string,
  oldValue?: string
): TaskUpdateEntry {
  return {
    id: `ul-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    actorUid: actor.uid,
    actorName: actor.name,
    field,
    oldValue,
    newValue,
  };
}

// ── Context ───────────────────────────────────────────────────────────────────
interface TasksContextType {
  tasks: Task[];
  /** Filtered tasks based on caller's profile — use this in UI */
  getVisibleTasks: (profile: UserProfile) => Task[];
  addTask: (task: Omit<Task, "id" | "createdAt" | "updateLog">, actor: UserProfile) => void;
  updateTask: (id: string, updates: Partial<Task>, actor: UserProfile) => void;
  deleteTask: (id: string, actor: UserProfile) => void;
  updateProgress: (id: string, progress: number, actor: UserProfile) => void;
  updateStatus: (id: string, status: TaskStatus, actor: UserProfile) => void;
}

const TasksContext = createContext<TasksContextType>({} as TasksContextType);

export function TasksProvider({ children }: { children: ReactNode }) {
  const { settings } = useCms();
  const { profile } = useAuth();
  const [tasks, setTasksState] = useState<Task[]>([]);
  const latest = useRef<Task[]>([]);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const setTasks = useCallback((next: Task[]) => { latest.current = next; setTasksState(next); }, []);

  const reload = useCallback(async () => {
    if (!profile || profile.role === "member") { setTasks([]); return; }
    const { data, error } = await supabase.from("tasks").select("*").order("updated_at", { ascending: false });
    if (error) notifyError("تعذّر تحميل المهام");
    else setTasks(data.map(r => ({ ...r.data, id: r.id }) as Task));
  }, [profile, setTasks]);

  useEffect(() => { reload().catch(() => notifyError("تعذّر تحميل المهام")); }, [reload]);

  // الحفظ بالتسلسل؛ عند الفشل نعيد تحميل الحالة الحقيقية
  const persist = useCallback((run: () => PromiseLike<{ data: unknown; error: unknown }>, after?: () => void) => {
    queue.current = queue.current.then(async () => {
      try {
        const { data, error } = await run();
        if (error || (Array.isArray(data) && !data.length)) throw error ?? new Error("no rows");
        after?.();
      } catch {
        notifyError(SAVE_FAILED);
        await reload().catch(() => {});
      }
    });
  }, [reload]);

  const change = useCallback((id: string, fn: (t: Task) => Task, after?: (t: Task) => void) => {
    const old = latest.current.find(t => t.id === id);
    if (!old) return;
    const next = fn(old);
    setTasks(latest.current.map(t => t.id === id ? next : t));
    persist(() => supabase.from("tasks").update({
      assigned_to: next.assignedTo, assigned_by: next.assignedBy, data: next, updated_at: new Date().toISOString(),
    }).eq("id", id).select("id"), () => after?.(next));
  }, [persist, setTasks]);

  const getVisibleTasks = useCallback((profile: UserProfile) => {
    return filterTasksForUser(tasks, profile);
  }, [tasks]);


  const triggerNotification = useCallback(async (type: "new" | "update", task: Task) => {
    if (!settings.enableTaskNotifications) return;
    
    try {
      await postJson("/api/tasks/notify", { type, taskId: task.id });
    } catch {
      notifyError("حُفظت المهمة، لكن تعذّر إرسال الإيميل");
    }
  }, [settings.enableTaskNotifications]);

  const addTask = useCallback((
    task: Omit<Task, "id" | "createdAt" | "updateLog">,
    actor: UserProfile
  ) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updateLog: [makeLogEntry(actor, "الحالة", "تم الإنشاء")],
    };
    setTasks([newTask, ...latest.current]);
    persist(() => supabase.from("tasks").insert({
      id: newTask.id, assigned_to: newTask.assignedTo, assigned_by: newTask.assignedBy, data: newTask,
    }), () => triggerNotification("new", newTask));

    auditLog.add({
      actorUid: actor.uid, actorName: actor.name, actorRole: actor.role,
      action: "task_created",
      targetId: newTask.id, targetName: newTask.title,
      details: `مُسندة إلى: ${newTask.assignedToName}`,
    });
  }, [persist, setTasks, triggerNotification]);

  const updateTask = useCallback((
    id: string,
    updates: Partial<Task>,
    actor: UserProfile
  ) => {
    change(id, t => ({
      ...t, ...updates,
      // التعديل لا يغيّر صاحب الإسناد الأصلي
      assignedBy: t.assignedBy, assignedByName: t.assignedByName, assignedByRole: t.assignedByRole,
      updateLog: [...t.updateLog, makeLogEntry(actor, "تعديل", "تم التعديل")],
    }), next => { if (hasPermission(actor, "canAssignTasks")) triggerNotification("update", next); });

    auditLog.add({
      actorUid: actor.uid, actorName: actor.name, actorRole: actor.role,
      action: "task_updated", targetId: id,
    });
  }, [change, triggerNotification]);

  const deleteTask = useCallback((id: string, actor: UserProfile) => {
    const task = tasks.find(t => t.id === id);
    setTasks(latest.current.filter(t => t.id !== id));
    persist(() => supabase.from("tasks").delete().eq("id", id).select("id"));

    auditLog.add({
      actorUid: actor.uid, actorName: actor.name, actorRole: actor.role,
      action: "task_deleted", targetId: id, targetName: task?.title,
    });
  }, [tasks, persist, setTasks]);

  const updateProgress = useCallback((
    id: string,
    progress: number,
    actor: UserProfile
  ) => {
    change(id, t => {
      let status: TaskStatus = t.status;
      if (progress === 100) status = "completed";
      else if (progress > 0 && t.status === "created") status = "in_progress";
      const logEntry = makeLogEntry(actor, "التقدم", `${progress}%`, `${t.progress}%`);
      return { ...t, progress, status, updateLog: [...t.updateLog, logEntry] };
    });

    auditLog.add({
      actorUid: actor.uid, actorName: actor.name, actorRole: actor.role,
      action: "task_progress_updated", targetId: id,
      details: `التقدم: ${progress}%`,
    });
  }, [change]);

  const updateStatus = useCallback((
    id: string,
    status: TaskStatus,
    actor: UserProfile
  ) => {
    change(id, t => {
      let progress = t.progress;
      if (status === "completed") progress = 100;
      if (status === "created")   progress = 0;
      const logEntry = makeLogEntry(
        actor, "الحالة", STATUS_LABELS[status], STATUS_LABELS[t.status]
      );
      return { ...t, status, progress, updateLog: [...t.updateLog, logEntry] };
    });

    auditLog.add({
      actorUid: actor.uid, actorName: actor.name, actorRole: actor.role,
      action: "task_status_changed", targetId: id,
      details: `الحالة الجديدة: ${STATUS_LABELS[status]}`,
    });
  }, [change]);

  return (
    <TasksContext.Provider value={{
      tasks,
      getVisibleTasks,
      addTask,
      updateTask,
      deleteTask,
      updateProgress,
      updateStatus,
    }}>
      {children}
    </TasksContext.Provider>
  );
}

export const useTasks = () => useContext(TasksContext);
