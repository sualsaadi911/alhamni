"use client";
import { useEffect, useState } from "react";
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

export default function InboxPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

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

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-black text-primary-700 mb-6">الرسائل وطلبات التبرع</h1>
      {failed ? <p className="text-red-600 font-bold">تعذّر تحميل الرسائل. تحقق من الاتصال بقاعدة البيانات.</p>
        : !rows ? <p className="text-gray-400">جاري التحميل...</p>
        : !rows.length ? <p className="text-gray-400">لا توجد رسائل</p>
        : (
          <div className="space-y-4">
            {rows.map(row => (
              <div key={row.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-gray-800">
                    {row.kind === "donation" ? "طلب تبرع" : "رسالة تواصل"} · {new Date(row.created_at).toLocaleString("ar-SA")}
                  </span>
                  <button onClick={() => toggle(row)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg ${row.status === "new" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                    {row.status === "new" ? "جديد: اضغط لإنهائه" : "تمت المعالجة"}
                  </button>
                </div>
                {Object.entries(row.data).filter(([k, v]) => LABELS[k] && v !== "").map(([k, v]) => (
                  <p key={k} className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                    <span className="text-gray-400">{LABELS[k]}: </span>{String(v)}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
