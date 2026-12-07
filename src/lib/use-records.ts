"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { notifyError, SAVE_FAILED } from "./client";

export type RecordKind = "finance" | "legal" | "volunteer" | "event" | "ticket";

/** سجلات لوحة التحكم المحفوظة في جدول records. دوال الحفظ ترجع false عند الفشل. */
export function useRecords<T extends { id: string }>(kind: RecordKind, enabled: boolean) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    supabase.from("records").select("*").eq("kind", kind).order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) notifyError("تعذّر تحميل البيانات");
        else setItems(data.map(r => ({ ...r.data, id: r.id }) as T));
        setLoading(false);
      });
    return () => { alive = false; };
  }, [kind, enabled]);

  const add = useCallback(async (data: Omit<T, "id">) => {
    const { data: row, error } = await supabase.from("records").insert({ kind, data }).select("id").single();
    if (error) { notifyError(SAVE_FAILED); return false; }
    setItems(prev => [{ ...data, id: row.id } as T, ...prev]);
    return true;
  }, [kind]);

  const update = useCallback(async (item: T) => {
    const { id, ...data } = item;
    const { data: rows, error } = await supabase.from("records").update({ data }).eq("id", id).select("id");
    if (error || !rows.length) { notifyError(SAVE_FAILED); return false; }
    setItems(prev => prev.map(x => x.id === id ? item : x));
    return true;
  }, []);

  const remove = useCallback(async (id: string) => {
    const { data: rows, error } = await supabase.from("records").delete().eq("id", id).select("id");
    if (error || !rows.length) { notifyError(SAVE_FAILED); return false; }
    setItems(prev => prev.filter(x => x.id !== id));
    return true;
  }, []);

  return { items, loading, add, update, remove };
}

const EXT = ["pdf", "docx", "xlsx", "png", "jpg", "jpeg", "webp"];

/** يرفع مرفقاً خاصاً ويرجع مساره، أو null عند الفشل */
export async function uploadDocument(kind: "finance" | "legal", file: File): Promise<string | null> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXT.includes(ext)) { notifyError("نوع الملف غير مدعوم"); return null; }
  if (file.size > 20 * 1024 * 1024) { notifyError("الحد الأقصى للملف 20 ميجابايت"); return null; }
  const path = `${kind}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("documents").upload(path, file);
  if (error) { notifyError("تعذّر رفع الملف"); return null; }
  return path;
}

export async function downloadDocument(path: string | undefined, name?: string) {
  if (!path) { notifyError("لا يوجد ملف مرفق"); return; }
  const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 60, { download: name || true });
  if (error) { notifyError("تعذّر تحميل الملف"); return; }
  const a = document.createElement("a");
  a.href = data.signedUrl;
  a.click();
}
