import { toLatinDigits } from "./official";

/** خطأ مفهوم يُعرض للمستخدم كما هو */
export class FormError extends Error {}

export const cleanPhone = (v: string) => toLatinDigits(v).replace(/[\s()-]/g, "");
export const validEmail = (v: string) => v.length <= 254 && /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(v);
export const validPhone = (v: string) => /^(05\d{8}|\+?9665\d{8}|\+\d{9,15})$/.test(v);
export const validName = (v: string) => /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]{2,79}$/u.test(v);

type Kind = "contact" | "donation" | "volunteer";

/** نفس القواعد مطبقة في قاعدة البيانات: supabase/002_form_validation.sql */
export function validateForm(kind: Kind, raw: Record<string, unknown>) {
  const d: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(raw)) d[k] = typeof v === "number" ? v : String(v ?? "").trim();
  const s = (k: string) => String(d[k] ?? "");
  if (!validName(s("name"))) throw new FormError("اكتب الاسم بحروف فقط (٣ أحرف على الأقل)");
  d.phone = cleanPhone(s("phone"));
  if (kind !== "contact" || d.phone) {
    if (!validPhone(s("phone"))) throw new FormError("رقم الجوال غير صحيح. مثال: 05XXXXXXXX");
  }
  if (kind !== "donation" || s("email")) {
    if (!validEmail(s("email"))) throw new FormError("البريد الإلكتروني غير صحيح");
  }
  if (kind === "contact") {
    if (s("subject").length < 3 || s("subject").length > 150) throw new FormError("الموضوع من ٣ إلى ١٥٠ حرفاً");
    if (s("message").length < 10 || s("message").length > 3000) throw new FormError("الرسالة من ١٠ إلى ٣٠٠٠ حرف");
  }
  if (kind === "volunteer") {
    if (!s("program")) throw new FormError("اختر مجال التطوع");
    if (s("message").length > 3000) throw new FormError("النبذة أطول من المسموح");
  }
  if (kind === "donation") {
    const a = Number(d.amount);
    if (!Number.isFinite(a) || a < 1 || a > 1_000_000) throw new FormError("المبلغ من ١ إلى ١٬٠٠٠٬٠٠٠ ريال");
    d.amount = a;
  }
  if ((s("message").match(/https?:\/\/|www\./gi) ?? []).length > 2) throw new FormError("الرسالة تحتوي روابط كثيرة");
  return d;
}
