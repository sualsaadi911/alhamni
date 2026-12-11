import { NextRequest, NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, denied, requireStaff } from "@/lib/server";
import { ALL_ROLES, hasPermission, PERMISSION_LABELS, PermissionKey, UserRole } from "@/lib/roles";
import { validEmail } from "@/lib/validation";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const crash = (e: unknown) => fail(e instanceof Error ? e.message : "خطأ", 500);

/** قائمة صلاحيات معروفة فقط، أو undefined إن كانت المدخلات غير صالحة */
const permList = (v: unknown): PermissionKey[] | undefined =>
  Array.isArray(v) && v.length <= 32 && v.every(p => typeof p === "string" && p in PERMISSION_LABELS)
    ? [...new Set(v as PermissionKey[])] : undefined;
const okName = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v.length <= 120;
const okEmail = (v: unknown) => typeof v === "string" && validEmail(v);
const okUid = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every(x => b.includes(x));

type Row = { id: string; role: UserRole; email: string; name: string; custom_permissions: string[] | null };

/**
 * حسابات القيادة محمية: المدير التنفيذي وكل من يدير المستخدمين.
 * لا يستطيع مدير مستخدمين آخر تغيير بريدها أو دورها أو صلاحياتها أو حالتها أو حذفها،
 * حتى لا يتحول حساب موارد بشرية مخترق إلى استيلاء على حسابات الإدارة.
 * تعديلها يتم من Supabase مباشرة (انظر security-audit/REMEDIATION_LOG.md).
 */
const isProtected = (r: Row) => r.role === "executive_director" ||
  hasPermission({ role: r.role, customPermissions: (r.custom_permissions ?? []) as PermissionKey[] }, "canManageUsers");
const PROTECTED = "هذا حساب قيادي محمي: لا يُعدَّل بريده أو دوره أو صلاحياته أو حالته ولا يُحذف من اللوحة";

/** سجل العمليات من السيرفر: لا يمكن تخطيه باستدعاء الـAPI مباشرة. هوية الفاعل يختمها trigger في القاعدة. */
async function audit(db: SupabaseClient, action: string, target: { id: string; name?: string }, details?: string) {
  const { error } = await db.from("audit_log").insert({ action, target_id: target.id, target_name: target.name ?? null, details: details ?? null });
  if (error) console.error("audit_log:", error.message);
}

export async function POST(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { name, email, password, role, customPermissions } = await req.json();
    if (!okName(name) || !okEmail(email) || typeof password !== "string" || password.length < 8 || password.length > 72)
      return fail("الاسم والبريد مطلوبان، وكلمة المرور ٨ أحرف على الأقل");
    if (!ALL_ROLES.includes(role as UserRole)) return fail("دور غير صالح");
    const perms = permList(customPermissions ?? []);
    if (!perms) return fail("صلاحيات غير صالحة");
    if (perms.some(p => !hasPermission(auth.profile, p))) return fail("لا يمكنك منح صلاحيات لا تملكها", 403);
    const admin = adminClient();
    const { data, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { name },
    });
    if (error) return fail(error.message);
    const { error: pErr } = await admin.from("profiles").update({
      name, role, custom_permissions: perms, supervisor_id: auth.profile.uid,
    }).eq("id", data.user.id);
    if (pErr) {
      await admin.auth.admin.deleteUser(data.user.id);
      return fail(pErr.message, 500);
    }
    await audit(auth.db, "user_created", { id: data.user.id, name },
      `الدور: ${role} | البريد: ${email}${perms.length ? ` | صلاحيات: ${perms.join(", ")}` : ""}`);
    return NextResponse.json({ uid: data.user.id });
  } catch (e) { return crash(e); }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { uid, name, email, role, status, customPermissions } = await req.json();
    if (!okUid(uid)) return fail("بيانات ناقصة");
    if (name !== undefined && name !== "" && !okName(name)) return fail("اسم غير صالح");
    if (email !== undefined && email !== "" && !okEmail(email)) return fail("بريد غير صالح");
    if (customPermissions !== undefined && !permList(customPermissions)) return fail("صلاحيات غير صالحة");
    const self = uid === auth.profile.uid;
    const admin = adminClient();
    const { data: current } = await admin.from("profiles").select("*").eq("id", uid).single<Row & { status: string }>();
    if (!current) return fail("الحساب غير موجود", 404);

    const row: Record<string, unknown> = {};
    if (name && name !== current.name) row.name = name;
    if (role !== undefined && role !== current.role) {
      if (self) return fail("لا يمكنك تغيير دورك", 403);
      if (role !== "member" && !ALL_ROLES.includes(role)) return fail("دور غير صالح");
      row.role = role;
    }
    if (status !== undefined && status !== current.status) {
      if (self) return fail("لا يمكنك تعطيل حسابك الخاص");
      if (!["active", "inactive"].includes(status)) return fail("حالة غير صالحة");
      row.status = status;
    }
    if (customPermissions !== undefined) {
      const next = permList(customPermissions)!;
      const had: string[] = current.custom_permissions ?? [];
      if (!sameSet(next, had)) {
        const added = next.filter(p => !had.includes(p));
        if (added.some(p => !hasPermission(auth.profile, p))) return fail("لا يمكنك منح صلاحيات لا تملكها", 403);
        row.custom_permissions = next;
      }
    }
    const newEmail = email && email.trim().toLowerCase() !== current.email.toLowerCase() ? email.trim() : undefined;

    // حماية حسابات القيادة: الاسم وحده مسموح، وأي تغيير حساس مرفوض (إلا على حسابك أنت)
    const sensitive = newEmail || "role" in row || "status" in row || "custom_permissions" in row;
    if (!self && sensitive && isProtected(current)) return fail(PROTECTED, 403);

    if (newEmail) {
      const { error } = await admin.auth.admin.updateUserById(uid, { email: newEmail, email_confirm: true });
      if (error) return fail(error.message);
      row.email = newEmail;
    }
    if (Object.keys(row).length) {
      const { error } = await admin.from("profiles").update(row).eq("id", uid);
      if (error) return fail(error.message, 500);
      const action = "status" in row && Object.keys(row).length === 1
        ? (row.status === "active" ? "user_activated" : "user_deactivated") : "user_updated";
      await audit(auth.db, action, { id: uid, name: current.name }, JSON.stringify(row));
    }
    return NextResponse.json({ success: true });
  } catch (e) { return crash(e); }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { uid } = await req.json();
    if (!okUid(uid)) return fail("بيانات ناقصة");
    if (uid === auth.profile.uid) return fail("لا يمكنك حذف حسابك الخاص");
    const admin = adminClient();
    const { data: current } = await admin.from("profiles").select("*").eq("id", uid).maybeSingle<Row>();
    if (current && isProtected(current)) return fail(PROTECTED, 403);
    const { error } = await admin.auth.admin.deleteUser(uid);
    if (error) return fail(error.message, 500);
    await audit(auth.db, "user_deleted", { id: uid, name: current?.name }, current ? `${current.email} | ${current.role}` : undefined);
    return NextResponse.json({ success: true });
  } catch (e) { return crash(e); }
}
