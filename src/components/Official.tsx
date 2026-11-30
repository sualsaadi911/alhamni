"use client";
import { useState } from "react";
import { Download, ChevronDown, ExternalLink, Copy } from "lucide-react";
import { useCms } from "@/lib/cms-context";
import { FAQS, published } from "@/lib/official";

export const useOfficial = () => published(useCms().settings.official);

export const Pending = ({ text = "سيُنشر بعد اعتماده" }: { text?: string }) => (
  <span className="text-xs font-bold px-3 py-1.5 rounded-full inline-block bg-slate-100 text-slate-500">{text}</span>
);

export function DocLink({ docKey, href, label = "تحميل PDF" }: { docKey?: string; href?: string; label?: string }) {
  const o = useOfficial();
  const url = href ?? (docKey ? o.doc(docKey) : undefined);
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-600 hover:underline">
      <Download size={14} /> {label}
    </a>
  ) : <Pending />;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-slate-100 last:border-0">
    <span className="text-sm font-bold text-slate-500">{label}</span>
    <span className="font-black text-slate-900 break-words">{children}</span>
  </div>
);

export function IdentityCard() {
  const o = useOfficial();
  return (
    <div id="official" className="card p-8">
      <h3 className="text-xl font-black mb-4 text-slate-900">البيانات الرسمية</h3>
      <Row label="رقم الترخيص">{o.license ?? <Pending />}</Row>
      <Row label="جهة الترخيص">{o.licenseIssuer || <Pending />}</Row>
      <Row label="شهادة التسجيل"><DocLink docKey="license" /></Row>
      <Row label="اللائحة الأساسية"><DocLink docKey="bylaws" /></Row>
      <Row label="محضر التأسيس"><DocLink docKey="minutes" /></Row>
      <Row label="المدينة">{o.city || <Pending />}</Row>
      <Row label="العنوان الوطني">{o.nationalAddress || <Pending />}</Row>
      <Row label="التحقق عبر المركز الوطني لتنمية القطاع غير الربحي">
        {o.ncnpUrl ? <a href={o.ncnpUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary-600 hover:underline">تحقق الآن <ExternalLink size={14} /></a> : <Pending />}
      </Row>
    </div>
  );
}

export function BankCard() {
  const { bank } = useOfficial();
  const [copied, setCopied] = useState(false);
  return (
    <div id="bank" className="card p-8">
      <h3 className="text-xl font-black mb-4 text-slate-900">الحساب البنكي الرسمي</h3>
      {bank ? (
        <>
          <Row label="البنك">{bank.bankName}</Row>
          <Row label="اسم الحساب">{bank.accountName}</Row>
          <Row label="الآيبان">
            <span dir="ltr">{bank.iban}</span>{" "}
            <button type="button" aria-label="نسخ الآيبان" className="text-primary-600 inline-flex items-center gap-1 text-xs"
              onClick={() => navigator.clipboard?.writeText(bank.iban).then(() => setCopied(true)).catch(() => {})}>
              <Copy size={13} /> {copied ? "نُسخ" : "نسخ"}
            </button>
          </Row>
        </>
      ) : <p className="text-sm text-slate-500 leading-relaxed">لم يُنشر الحساب البنكي بعد. <b>لا تحوّل إلى أي حساب لم يُنشر هنا باسم الجمعية.</b></p>}
    </div>
  );
}

/** نسبة واحدة: شريط بلون واحد ونص صريح */
export function SpendingChart() {
  const { spending } = useOfficial();
  return (
    <div id="spending" className="card p-8">
      <h3 className="text-xl font-black mb-4 text-slate-900">نسبة الصرف على البرامج</h3>
      {spending ? (
        <div>
          <p className="text-4xl font-black text-slate-900 mb-3">{spending.ratio.toLocaleString("ar-SA")}٪</p>
          <div role="img" aria-label={`نسبة الصرف على البرامج ${spending.ratio}٪ لعام ${spending.year}`}
            title={`البرامج ${spending.ratio}٪ — غير ذلك ${Math.round((100 - spending.ratio) * 100) / 100}٪`}
            className="h-3 w-full rounded overflow-hidden bg-slate-100">
            <div className="h-full rounded" style={{ width: `${spending.ratio}%`, background: "#3B5BA0" }} />
          </div>
          <p className="text-xs text-slate-500 mt-3">السنة المالية {spending.year} · المصدر: {spending.source}</p>
        </div>
      ) : <Pending text="تُعرض النسبة بعد اعتمادها رسمياً" />}
    </div>
  );
}

export function DonationFaq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div id="faq" className="space-y-3">
      {FAQS.map((f, i) => (
        <div key={f.q} className="card">
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between p-5 text-right font-black text-slate-900">
            {f.q} <ChevronDown size={18} className={`flex-shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <p className="px-5 pb-5 text-sm leading-loose text-slate-600">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}
