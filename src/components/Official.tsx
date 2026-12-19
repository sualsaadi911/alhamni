"use client";
import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { FAQS, published } from "@/lib/official";
import { useOrg, useSite } from "@/components/site/data";
import { Accordion, Facts } from "@/components/site/ui";
import { arNum } from "@/components/site/content";
import s from "@/components/site/site.module.css";

/** الترخيص الرسمي قيمة أساسية، وما تعتمده لوحة التحكم يتقدم عليها. */
export const useOfficial = () => {
  const o = published(useSite().settings.official);
  const { identity, volunteering } = useOrg();
  return { ...o, license: o.license ?? identity.license, stats: { ...o.stats, beneficiaries: o.stats.beneficiaries ?? identity.beneficiaries },
    nvgHours: o.nvgHours ?? volunteering.hours, nvgAsOf: o.nvgHours ? o.nvgAsOf : volunteering.asOf };
};

export const Pending = ({ text = "يُنشر بعد اعتماده" }: { text?: string }) => <span className={s.pending}>{text}</span>;

/** حجم الملف من ترويسة الخادم إن أتاحها، ولا يُعرض رقم مقدّر. */
function useFileSize(url?: string) {
  const [size, setSize] = useState("");
  useEffect(() => {
    if (!url) return;
    const stop = new AbortController();
    fetch(url, { method: "HEAD", signal: stop.signal }).then(r => {
      const n = r.ok ? Number(r.headers.get("content-length")) : 0;
      if (n > 0) setSize(n >= 1048576 ? `${arNum(Math.round(n / 104857.6) / 10)} م.ب` : `${arNum(Math.max(1, Math.round(n / 1024)))} ك.ب`);
    }).catch(() => {});
    return () => stop.abort();
  }, [url]);
  return size;
}

/** held: الوثيقة معتمدة لدى الجمعية ولم يُرفع ملفها بعد. */
export function DocLink({ docKey, href, label = "تحميل", name, held }: { docKey?: string; href?: string; label?: string; name?: string; held?: boolean }) {
  const o = useOfficial();
  const url = href ?? (docKey ? o.doc(docKey) : undefined);
  const size = useFileSize(url);
  if (!url) return <Pending text={held ? "متوفرة لدى الجمعية" : undefined} />;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={s.docLink}>
      <Download size={18} aria-hidden="true" />
      <span>{label}{name && <span className={s.srOnly}> {name}</span>}</span>
      <span className={s.small}>PDF{size && `، ${size}`}</span>
    </a>
  );
}

export const External = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={s.docLink}>
    <span>{children}</span> <ExternalLink size={16} aria-hidden="true" /><span className={s.srOnly}>(يفتح في نافذة جديدة)</span>
  </a>
);

export function IdentityCard() {
  const o = useOfficial();
  const { identity: org } = useOrg();
  return (
    <div id="official" className={s.panel}>
      <h2 className={s.h3}>البيانات الرسمية</h2>
      <Facts items={[
        { label: "الاسم الرسمي", value: org.name },
        { label: "رقم التسجيل", value: <bdi dir="ltr">{o.license}</bdi> },
        { label: "تاريخ التأسيس", value: org.founded },
        { label: "الرقم الوطني الموحد", value: <bdi dir="ltr">{org.unified}</bdi> },
        { label: "جهة الترخيص", value: o.licenseIssuer || <Pending /> },
        { label: "شهادة التسجيل والترخيص", value: <DocLink docKey="license" name="شهادة التسجيل" held /> },
        { label: "اللائحة الأساسية", value: <DocLink docKey="bylaws" name="اللائحة الأساسية" held /> },
        { label: "وثيقة التأسيس", value: <DocLink docKey="minutes" name="وثيقة التأسيس" held /> },
        { label: "المدينة", value: o.city || <Pending /> },
        { label: "العنوان الوطني", value: o.nationalAddress || <Pending /> },
        { label: "التحقق عبر المركز الوطني لتنمية القطاع غير الربحي", value: o.ncnpUrl ? <External href={o.ncnpUrl}>تحقق الآن</External> : <Pending /> },
      ]} />
    </div>
  );
}

export function BankCard() {
  const { bank } = useOfficial();
  const [copied, setCopied] = useState(false);
  return (
    <div id="bank" className={s.panel}>
      <h2 className={s.h3}>الحساب البنكي الرسمي</h2>
      {bank ? (
        <Facts items={[
          { label: "البنك", value: bank.bankName },
          { label: "اسم الحساب", value: bank.accountName },
          { label: "الآيبان", value: (
            <span className={s.iban}>
              <bdi dir="ltr">{bank.iban.replace(/(.{4})(?=.)/g, "$1 ")}</bdi>
              <button type="button" className={s.btnQuiet}
                onClick={() => navigator.clipboard?.writeText(bank.iban).then(() => setCopied(true)).catch(() => {})}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                <span aria-live="polite">{copied ? "نُسخ" : "نسخ الآيبان"}</span>
              </button>
            </span>
          ) },
        ]} />
      ) : <p className={s.body}>لم يُنشر الحساب البنكي بعد. <strong>لا تحوّل إلى أي حساب لم يُنشر هنا باسم الجمعية.</strong></p>}
    </div>
  );
}

/** نسبة واحدة: شريط بلون واحد ونص صريح */
export function SpendingChart() {
  const { spending } = useOfficial();
  return (
    <div id="spending" className={s.panel}>
      <h2 className={s.h3}>نسبة الصرف على البرامج</h2>
      {spending ? (
        <>
          <p className={s.figure}>{arNum(spending.ratio)}٪</p>
          <div className={s.bar}><div style={{ "--done": spending.ratio / 100 } as React.CSSProperties} /></div>
          <p className={s.small}>السنة المالية {spending.year}، المصدر: {spending.source}</p>
        </>
      ) : <p className={s.body}>تُعرض النسبة بعد اعتمادها رسميًا.</p>}
    </div>
  );
}

export const DonationFaq = () => <Accordion name="faq" items={FAQS.map(f => ({ title: f.q, body: <p>{f.a}</p> }))} />;
