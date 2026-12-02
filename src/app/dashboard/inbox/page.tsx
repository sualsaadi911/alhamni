"use client";
import { useEffect, useMemo, useState } from "react";
import { Inbox, Mail, HeartHandshake, Phone, AtSign, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { notifyError, SAVE_FAILED } from "@/lib/client";

interface Row {
  id: string;
  kind: "contact" | "donation";
  data: Record<string, string | number>;
  status: string;
  created_at: string;
}

const LABELS: Record<string, string> = {
  name: "الاسم", email: "البريد", phone: "الجوال", subject: "الموضوع", message: "الرسالة", amount: "المبلغ (ريال)",
};

type Filter = "all" | "new" | "contact" | "donation";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "الكل" }, { key: "new", label: "الجديدة" }, { key: "contact", label: "رسائل التواصل" }, { key: "donation", label: "طلبات التبرع" },
];

export default function InboxPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    // RLS يحدد ما يراه كل موظف
    supabase.from("submissions").select("*").in("kind", ["contact", "donation"])
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setFailed(true);
        else setRows(data as Row[]);
      });
  }, []);

  const toggle = async (row: Row) => {
    const status = row.status === "new" ? "done" : "new";
    const { data, error } = await supabase.from("submissions").update({ status }).eq("id", row.id).select("id");
    if (error || !data.length) { notifyError(SAVE_FAILED); return; }
    setRows(prev => prev && prev.map(r => r.id === row.id ? { ...r, status } : r));
  };

  const count = (f: Filter) => !rows ? 0 : f === "all" ? rows.length : f === "new" ? rows.filter(r => r.status === "new").length : rows.filter(r => r.kind === f).length;
  const shown = useMemo(() => !rows ? [] : rows.filter(r => filter === "all" || (filter === "new" ? r.status === "new" : r.kind === filter)), [rows, filter]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-black text-primary-700">الرسائل وطلبات التبرع</h1>
        <p className="text-gray-500 mt-1">ما يصل من نموذجي «تواصل معنا» و«تبرع» في الموقع</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="تصفية الرسائل">
        {FILTERS.map(f => (
          <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => setFilter(f.key)}
            className={`min-h-11 inline-flex items-center gap-2 px-4 rounded-xl text-sm font-bold border transition-colors ${filter === f.key ? "bg-primary-600 text-white border-primary-600" : "bg-white text-gray-600 border-gray-200 hover:border-primary-300"}`}>
            {f.label}
            <span className={`min-w-6 px-1.5 py-0.5 rounded-md text-xs ${filter === f.key ? "bg-white/20" : "bg-gray-100 text-gray-500"}`}>{count(f.key)}</span>
          </button>
        ))}
      </div>

      {failed ? (
        <div className="flex items-center gap-3 bg-red-50 text-red-700 rounded-2xl p-5 font-bold"><AlertCircle size={20} aria-hidden="true" /> تعذّر تحميل الرسائل. تحقق من الاتصال بقاعدة البيانات.</div>
      ) : !rows ? (
        <div className="space-y-4" aria-busy="true">{[0, 1, 2].map(i => <div key={i} className="h-28 rounded-2xl bg-white border border-gray-100 animate-pulse" />)}</div>
      ) : !shown.length ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
          <Inbox size={44} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />
          <p className="font-bold text-gray-600">{rows.length ? "لا توجد رسائل في هذا التصنيف" : "لا توجد رسائل بعد"}</p>
          <p className="text-sm text-gray-400 mt-1">ستظهر هنا رسائل الزوار وطلبات التبرع فور إرسالها من الموقع</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {shown.map(row => {
            const d = row.data, isNew = row.status === "new", Icon = row.kind === "donation" ? HeartHandshake : Mail;
            return (
              <li key={row.id} className={`bg-white rounded-2xl border p-5 ${isNew ? "border-primary-200 shadow-sm" : "border-gray-100"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`shrink-0 grid place-items-center w-10 h-10 rounded-xl ${row.kind === "donation" ? "bg-rose-50 text-rose-600" : "bg-primary-50 text-primary-600"}`}><Icon size={20} aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-800 truncate">{String(d.name || (row.kind === "donation" ? "طلب تبرع" : "رسالة تواصل"))}</p>
                      <p className="text-xs text-gray-400">{row.kind === "donation" ? "طلب تبرع" : "رسالة تواصل"} · {new Date(row.created_at).toLocaleString("ar-SA", { dateStyle: "medium", timeStyle: "short" })}</p>
                    </div>
                  </div>
                  <button onClick={() => toggle(row)} aria-pressed={!isNew}
                    className={`min-h-11 inline-flex items-center gap-1.5 text-sm font-bold px-3 rounded-xl transition-colors ${isNew ? "bg-amber-50 text-amber-700 hover:bg-amber-100" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>
                    {isNew ? <><Circle size={16} aria-hidden="true" /> جديد · تعليم كمُعالج</> : <><CheckCircle2 size={16} aria-hidden="true" /> تمت المعالجة</>}
                  </button>
                </div>
                {(d.email || d.phone) && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {d.email && <a href={`mailto:${d.email}`} dir="ltr" className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100"><AtSign size={14} aria-hidden="true" />{String(d.email)}</a>}
                    {d.phone && <a href={`tel:${d.phone}`} dir="ltr" className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100"><Phone size={14} aria-hidden="true" />{String(d.phone)}</a>}
                  </div>
                )}
                <dl className="space-y-1">
                  {Object.entries(d).filter(([k, v]) => LABELS[k] && v !== "" && !["name", "email", "phone"].includes(k)).map(([k, v]) => (
                    <div key={k} className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                      <dt className="inline text-gray-400">{LABELS[k]}: </dt><dd className="inline">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
