"use client";
import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from "react";
import { UserRole, PermissionKey } from "./roles";
import { auditLog, AuditAction } from "./audit-log";
import { supabase } from "./supabase";
import { notifyError, postJson } from "./client";

export type { UserRole };

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  status: "active" | "inactive";
  joinDate: string;
  lastSeen?: string;
  avatar?: string;
  supervisorId?: string;
  customPermissions?: PermissionKey[];
  jobTitle?: string;
}

interface AuthContextType {
  // Current session
  user: UserProfile | null;
  profile: UserProfile | null;
  loading: boolean;

  // Auth actions
  login:    (email: string, password: string) => Promise<UserProfile>;
  logout:   () => Promise<void>;
  register: (email: string, password: string, name: string, role?: string) => Promise<{ needsConfirmation: boolean }>;
  updateUserProfile: (data: Partial<Pick<UserProfile, "name" | "avatar">>) => Promise<void>;

  // User management (admin/hr only)
  allUsers:     UserProfile[];
  createUser:   (data: { name: string; email: string; password: string; role: UserRole; customPermissions?: PermissionKey[] }) => Promise<void>;
  updateUser:   (uid: string, data: Partial<Omit<UserProfile, "uid">>) => Promise<void>;
  deleteUser:   (uid: string) => Promise<void>;
  toggleStatus: (uid: string) => Promise<void>;
}

function mapProfile(r: any): UserProfile {
  return {
    uid: r.id, email: r.email, name: r.name || r.email, role: r.role, status: r.status,
    joinDate: r.join_date, avatar: r.avatar ?? undefined, supervisorId: r.supervisor_id ?? undefined,
    customPermissions: r.custom_permissions ?? [], jobTitle: r.job_title ?? undefined,
  };
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const request = useRef(0);

  const loadUser = useCallback(async (uid: string | null): Promise<UserProfile | null> => {
    const id = ++request.current;
    let next: UserProfile | null = null;
    let users: UserProfile[] = [];
    if (uid) {
      const { data } = await supabase.from("profiles").select("*").eq("id", uid).single();
      if (data && data.status === "active") next = mapProfile(data);
      if (next && next.role !== "member") {
        const { data: rows } = await supabase.from("profiles").select("*").order("join_date");
        users = (rows ?? []).map(mapProfile);
      }
    }
    if (id === request.current) {
      setProfile(next);
      setAllUsers(users);
      setLoading(false);
    }
    return next;
  }, []);

  useEffect(() => {
    // setTimeout: لا يجوز استدعاء Supabase داخل onAuthStateChange مباشرة (deadlock)
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      setTimeout(() => { loadUser(session?.user.id ?? null).catch(() => setLoading(false)); }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [loadUser]);

  const refresh = useCallback(() => loadUser(profile?.uid ?? null), [loadUser, profile?.uid]);

  const login = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      throw new Error(error.status === 400
        ? "البريد الإلكتروني أو كلمة المرور غير صحيحة، أو البريد غير مؤكد"
        : "تعذّر الاتصال بخدمة الدخول، حاول لاحقاً");
    }
    const p = await loadUser(data.user.id);
    // قد يُلغي تحميلٌ متزامن من onAuthStateChange نتيجةَ هذا التحميل، فنثبّت الملف قبل الانتقال حتى لا تعيد لوحة التحكم التوجيه لصفحة الدخول
    if (p) { setProfile(p); setLoading(false); }
    if (!p) {
      await supabase.auth.signOut();
      throw new Error("هذا الحساب معطّل. تواصل مع مدير الموارد البشرية");
    }
    auditLog.add({ actorUid: p.uid, actorName: p.name, actorRole: p.role, action: "login", details: `دخول من ${p.email}` });
    return p;
  }, [loadUser]);

  const logout = useCallback(async () => {
    if (profile) await auditLog.add({ actorUid: profile.uid, actorName: profile.name, actorRole: profile.role, action: "logout" });
    await supabase.auth.signOut({ scope: "local" });
    setProfile(null);
    setAllUsers([]);
  }, [profile]);

  const updateUserProfile = useCallback(async (data: Partial<Pick<UserProfile, "name" | "avatar">>) => {
    const { error } = await supabase.rpc("update_my_profile", {
      new_name: data.name ?? null, new_avatar: data.avatar ?? null,
    });
    if (error) throw new Error("تعذّر حفظ الملف الشخصي");
    await refresh();
  }, [refresh]);

  const register = useCallback(async (email: string, password: string, name: string, _role?: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  }, []);

  const log = useCallback((action: AuditAction, targetId: string, details?: string) => {
    if (profile) auditLog.add({ actorUid: profile.uid, actorName: profile.name, actorRole: profile.role, action, targetId, details });
  }, [profile]);

  const createUser = useCallback(async (data: {
    name: string; email: string; password: string; role: UserRole; customPermissions?: PermissionKey[];
  }) => {
    const { uid } = await postJson("/api/users", data);
    log("user_created", uid, `الدور: ${data.role} | البريد: ${data.email}`);
    await refresh();
    postJson("/api/users/welcome", data).catch(() =>
      notifyError("تم إنشاء الحساب، لكن تعذّر إرسال بريد الترحيب. سلّم البيانات يدوياً"));
  }, [log, refresh]);

  const updateUser = useCallback(async (uid: string, data: Partial<Omit<UserProfile, "uid">>) => {
    await postJson("/api/users", { ...data, uid }, "PATCH");
    log("user_updated", uid, JSON.stringify(data));
    await refresh();
  }, [log, refresh]);

  const deleteUser = useCallback(async (uid: string) => {
    await postJson("/api/users", { uid }, "DELETE");
    log("user_deleted", uid);
    await refresh();
  }, [log, refresh]);

  const toggleStatus = useCallback(async (uid: string) => {
    const target = allUsers.find(u => u.uid === uid);
    if (!target) return;
    const status = target.status === "active" ? "inactive" : "active";
    await updateUser(uid, { status });
    log(status === "active" ? "user_activated" : "user_deactivated", uid);
  }, [allUsers, updateUser, log]);

  return (
    <AuthContext.Provider value={{
      user: profile,
      profile,
      loading,
      login,
      logout,
      register,
      updateUserProfile,
      allUsers,
      createUser,
      updateUser,
      deleteUser,
      toggleStatus,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
