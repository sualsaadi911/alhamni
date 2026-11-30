import { NextRequest, NextResponse } from "next/server";
import { adminClient, denied, requireStaff } from "@/lib/server";
import { ALL_ROLES, hasPermission, PermissionKey, UserRole } from "@/lib/roles";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const crash = (e: unknown) => fail(e instanceof Error ? e.message : "خطأ", 500);

export async function POST(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { name, email, password, role, customPermissions } = await req.json();
    if (!name || !email || typeof password !== "string" || password.length < 8)
      return fail("الاسم والبريد مطلوبان، وكلمة المرور ٨ أحرف على الأقل");
    if (!ALL_ROLES.includes(role as UserRole)) return fail("دور غير صالح");
    const perms = (customPermissions ?? []) as PermissionKey[];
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
    return NextResponse.json({ uid: data.user.id });
  } catch (e) { return crash(e); }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { uid, name, email, role, status, customPermissions } = await req.json();
    if (!uid) return fail("بيانات ناقصة");
    const self = uid === auth.profile.uid;
    const admin = adminClient();
    const { data: current } = await admin.from("profiles").select("*").eq("id", uid).single();
    if (!current) return fail("الحساب غير موجود", 404);
    const row: Record<string, unknown> = {};
    if (name) row.name = name;
    if (role !== undefined && role !== current.role) {
      if (self) return fail("لا يمكنك تغيير دورك", 403);
      if (role !== "member" && !ALL_ROLES.includes(role)) return fail("دور غير صالح");
      row.role = role;
    }
    if (status !== undefined) {
      if (self) return fail("لا يمكنك تعطيل حسابك الخاص");
      if (!["active", "inactive"].includes(status)) return fail("حالة غير صالحة");
      row.status = status;
    }
    if (customPermissions !== undefined) {
      const had: string[] = current.custom_permissions ?? [];
      const added = (customPermissions as PermissionKey[]).filter(p => !had.includes(p));
      if (added.some(p => !hasPermission(auth.profile, p))) return fail("لا يمكنك منح صلاحيات لا تملكها", 403);
      row.custom_permissions = customPermissions;
    }
    if (email && email !== current.email) {
      const { error } = await admin.auth.admin.updateUserById(uid, { email, email_confirm: true });
      if (error) return fail(error.message);
      row.email = email;
    }
    if (Object.keys(row).length) {
      const { error } = await admin.from("profiles").update(row).eq("id", uid);
      if (error) return fail(error.message, 500);
    }
    return NextResponse.json({ success: true });
  } catch (e) { return crash(e); }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaff(req, "canManageUsers");
  if (!auth) return denied();
  try {
    const { uid } = await req.json();
    if (!uid) return fail("بيانات ناقصة");
    if (uid === auth.profile.uid) return fail("لا يمكنك حذف حسابك الخاص");
    const { error } = await adminClient().auth.admin.deleteUser(uid);
    return error ? fail(error.message, 500) : NextResponse.json({ success: true });
  } catch (e) { return crash(e); }
}
