import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { hasPermission, PermissionKey, UserRole } from "./roles";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY غير مضبوط في السيرفر");
  return createClient(URL_, key, { auth: { persistSession: false } });
}

/** يتحقق من جلسة الموظف في السيرفر، ويرجع عميلاً يعمل بصلاحياته (RLS). */
export async function requireStaff(req: NextRequest, perm?: PermissionKey) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  const db = createClient(URL_, ANON, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return null;
  const { data: p } = await db.from("profiles").select("*").eq("id", user.id).single();
  if (!p || p.status !== "active" || p.role === "member") return null;
  const profile = {
    uid: p.id as string,
    role: p.role as UserRole,
    customPermissions: (p.custom_permissions ?? []) as PermissionKey[],
  };
  if (perm && !hasPermission(profile, perm)) return null;
  return { db, profile };
}

export const denied = () => NextResponse.json({ error: "غير مصرح" }, { status: 403 });

export const escapeHtml = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** قيم مؤقتة مثل your-email تُعامل كأن البريد غير مضبوط */
export const mailConfigured = () =>
  [process.env.SMTP_USER, process.env.SMTP_PASS].every(v => !!v && !/your|xxx|example|ضع/i.test(v));

export async function sendMail(to: string, subject: string, html: string) {
  const user = process.env.SMTP_USER, pass = process.env.SMTP_PASS;
  if (!mailConfigured()) throw new Error("البريد غير مضبوط في السيرفر (SMTP)");
  await nodemailer.createTransport({ service: "gmail", auth: { user, pass } })
    .sendMail({ from: `"منصة ألهمني" <${user}>`, to, subject, html });
}
