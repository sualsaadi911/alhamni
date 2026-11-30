"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCms } from "@/lib/cms-context";
import { hasPermission } from "@/lib/roles";
import { DOCUMENTS, GROUPS, LISTS, ListKey, OfficialData, OfficialField, safeUrl, validIban } from "@/lib/official";
import { uploadPublicPdf, notifyError } from "@/lib/client";
import ImageUpload from "@/components/ImageUpload";

function FileField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input type="file" accept="application/pdf,.pdf" disabled={busy} className="text-xs" onChange={async e => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setBusy(true);
        const url = await uploadPublicPdf(file);
        setBusy(false);
        if (url) onChange(url);
      }} />
      {busy && <span className="text-xs text-gray-400">جاري الرفع...</span>}
      {value && <>
        <a href={safeUrl(value)} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 underline">عرض الملف</a>
        <button type="button" onClick={() => onChange("")} className="text-xs text-red-600">إزالة</button>
      </>}
    </div>
  );
}

function Field({ f, value, onChange }: { f: OfficialField; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-xs font-bold text-gray-600">
      <span className="block mb-1.5">{f.label}</span>
      {f.type === "textarea" ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} className="input" />
        : f.type === "image" ? <ImageUpload value={value} onChange={onChange} />
        : f.type === "file" ? <FileField value={value} onChange={onChange} />
        : <input name={f.key} type={f.type === "date" ? "date" : "text"} inputMode={f.type === "number" ? "decimal" : undefined}
            dir={f.type === "url" ? "ltr" : undefined} value={value} onChange={e => onChange(e.target.value)} className="input" />}
    </label>
  );
}

export default function OfficialPage() {
  const { profile } = useAuth();
  const { settings, loaded, saveOfficial } = useCms();
  const [data, setData] = useState<OfficialData>(settings.official);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<"" | "saving" | "saved">("");

  useEffect(() => { if (!dirty) setData(settings.official); }, [settings.official, dirty]);

  if (!profile || !(hasPermission(profile, "canManageMedia") || hasPermission(profile, "canManageSystem")))
    return <p className="text-center text-gray-500 py-24 font-bold">ليس لديك صلاحية الوصول</p>;
  if (!loaded) return <p className="text-center text-gray-400 py-24">جاري التحميل...</p>;

  const edit = (next: Partial<OfficialData>) => { setData(d => ({ ...d, ...next })); setDirty(true); setState(""); };
  // أي تعديل على مجموعة معتمدة يلغي اعتمادها حتى يُعاد صراحة
  const setField = (group: string, key: string, v: string) =>
    edit({ fields: { ...data.fields, [key]: v }, approved: { ...data.approved, [group]: false } });
  const items = (k: ListKey) => data.lists[k] ?? [];
  const setItems = (k: ListKey, next: Record<string, string>[]) => edit({ lists: { ...data.lists, [k]: next } });

  const save = async () => {
    if (data.fields.iban && !validIban(data.fields.iban)) return notifyError("الآيبان غير صحيح");
    for (const g of GROUPS) for (const f of g.fields)
      if (f.type === "url" && data.fields[f.key] && !safeUrl(data.fields[f.key])) return notifyError(`${f.label}: يجب أن يبدأ بـ https`);
    setState("saving");
    const ok = await saveOfficial(data);
    setState(ok ? "saved" : "");
    if (ok) setDirty(false);
  };

  const box = "bg-white rounded-2xl p-6 border border-gray-100 mb-6";
  return (
    <div className="max-w-4xl mx-auto pb-24">
      <h1 className="text-2xl font-black text-primary-700 mb-2">البيانات الرسمية</h1>
      <p className="text-sm text-gray-500 mb-6">ما لا يُدخل هنا ويُعتمد لا يظهر للعامة. لا تُدخل إلا بيانات موثقة، ولا تكتب أسراراً هنا: البيانات المحفوظة قابلة للقراءة تقنياً حتى قبل اعتمادها.</p>

      {GROUPS.map(g => (
        <section key={g.id} className={box}>
          <h2 className="font-bold text-gray-800 mb-4">{g.label}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {g.fields.map(f => <Field key={f.key} f={f} value={data.fields[f.key] ?? ""} onChange={v => setField(g.id, f.key, v)} />)}
          </div>
          {g.approve && (
            <label className="flex items-center gap-2 mt-4 text-sm font-bold text-gray-700">
              <input type="checkbox" name={`approve-${g.id}`} checked={!!data.approved[g.id]}
                onChange={e => edit({ approved: { ...data.approved, [g.id]: e.target.checked } })} /> {g.approve}
            </label>
          )}
        </section>
      ))}

      <section className={box}>
        <h2 className="font-bold text-gray-800 mb-4">الوثائق (PDF)</h2>
        {DOCUMENTS.map(d => (
          <div key={d.key} className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-gray-50">
            <span className="text-sm font-bold text-gray-700">{d.label}</span>
            <FileField value={data.docs[d.key] ?? ""} onChange={v => edit({ docs: { ...data.docs, [d.key]: v } })} />
          </div>
        ))}
      </section>

      {(Object.keys(LISTS) as ListKey[]).map(k => (
        <section key={k} className={box}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">{LISTS[k].label}</h2>
            <button type="button" className="btn-outline text-sm" onClick={() => setItems(k, [...items(k), {}])}>إضافة</button>
          </div>
          {items(k).map((item, i) => {
            const set = (key: string, v: string) => setItems(k, items(k).map((x, j) => j === i ? { ...x, [key]: v } : x));
            const missing = LISTS[k].required.filter(r => !item[r]?.trim());
            return (
              <div key={i} className="border border-gray-100 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {LISTS[k].fields.map((f: OfficialField) => <Field key={f.key} f={f} value={item[f.key] ?? ""} onChange={v => set(f.key, v)} />)}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                    <input type="checkbox" checked={item.published === "yes"} disabled={missing.length > 0}
                      onChange={e => set("published", e.target.checked ? "yes" : "")} /> موثق ويُنشر
                    {missing.length > 0 && <span className="text-xs text-amber-600">أكمل الحقول المطلوبة</span>}
                  </label>
                  <button type="button" className="text-xs text-red-600 font-bold"
                    onClick={() => { if (confirm("حذف العنصر؟")) setItems(k, items(k).filter((_, j) => j !== i)); }}>حذف</button>
                </div>
              </div>
            );
          })}
        </section>
      ))}

      <button type="button" onClick={save} disabled={state === "saving"} className="btn-primary sticky bottom-4">
        {state === "saving" ? "جاري الحفظ..." : state === "saved" ? "تم الحفظ ✓" : "حفظ البيانات الرسمية"}
      </button>
    </div>
  );
}
