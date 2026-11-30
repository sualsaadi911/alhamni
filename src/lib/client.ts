import { supabase } from "./supabase";
import { FormError, validateForm } from "./validation";

/** fetch مع رمز جلسة المستخدم الحالي */
export async function authFetch(url: string, init: RequestInit = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.access_token}`);
  return fetch(url, { ...init, headers });
}

export async function postJson(url: string, body: unknown, method = "POST") {
  const res = await authFetch(url, {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "تعذّر تنفيذ العملية");
  return data;
}

export function notifyError(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("app-error", { detail: message }));
}

export const SAVE_FAILED = "تعذّر الحفظ — لم تُحفظ التغييرات. تحقق من الاتصال والصلاحيات.";
export const SEND_FAILED = "تعذّر الإرسال حالياً. حاول مرة أخرى أو تواصل معنا على inspiredme019@gmail.com";

export async function submitForm(kind: "contact" | "donation" | "volunteer", data: Record<string, unknown>) {
  const { error } = await supabase.from("submissions").insert({ kind, data: validateForm(kind, data) });
  if (error?.code === "PT429") throw new FormError("وصلت الحد المسموح من الرسائل. حاول بعد ساعة");
  if (error?.code === "22023") throw new FormError("تحقق من صحة البيانات المدخلة");
  if (error) throw error;
}

export const formMessage = (e: unknown) => (e instanceof FormError ? e.message : SEND_FAILED);

/** رفع وثيقة عامة (PDF) من لوحة التحكم */
export async function uploadPublicPdf(file: File): Promise<string | null> {
  const head = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (head !== "%PDF-") { notifyError("الملف ليس PDF صالحاً"); return null; }
  if (file.size > 20 * 1024 * 1024) { notifyError("الحد الأقصى ٢٠ ميجابايت"); return null; }
  const path = `docs/${crypto.randomUUID()}.pdf`;
  const bucket = supabase.storage.from("images");
  const { error } = await bucket.upload(path, file, { contentType: "application/pdf" });
  if (error) { notifyError("تعذّر رفع الملف"); return null; }
  return bucket.getPublicUrl(path).data.publicUrl;
}
