"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Done, Failure, Field, Select, Submit, TextArea, rules, useSiteForm } from "@/components/site/form";
import { Page, PageHeader, Section, cx } from "@/components/site/ui";
import { useReports, type ReportCategory, type ReportPriority } from "@/lib/reports-context";
import s from "@/components/site/site.module.css";

const STEPS = ["الخصوصية", "بيانات البلاغ", "رقم التتبع"];
const CATEGORIES = [
  { value: "administrative", label: "مخالفة إدارية" }, { value: "financial", label: "مخالفة مالية" },
  { value: "ethical", label: "مخالفة أخلاقية أو سلوكية" }, { value: "other", label: "أخرى" },
];
const PRIORITIES = [
  { value: "low", label: "منخفضة" }, { value: "medium", label: "متوسطة" },
  { value: "high", label: "عالية" }, { value: "urgent", label: "عاجل جدًا" },
];

export default function Report() {
  const { submitReport } = useReports();
  const [anonymous, setAnonymous] = useState(true);
  const [writing, setWriting] = useState(false);
  const [category, setCategory] = useState("administrative");
  const [priority, setPriority] = useState("medium");
  const [tracking, setTracking] = useState("");
  const [copied, setCopied] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const form = useSiteForm({
    title: rules.length(3, 400, "عنوان البلاغ"),
    description: rules.length(10, 15000, "تفاصيل البلاغ"),
    ...(anonymous ? {} : { reporterName: rules.required("اكتب اسمك أو عُد واختر البلاغ دون اسم"), reporterContact: rules.required("اكتب وسيلة نتواصل بها معك") }),
  }, async v => {
    setTracking(await submitReport({
      title: v.title, description: v.description, category: category as ReportCategory, priority: priority as ReportPriority,
      isAnonymous: anonymous,
      reporterName: anonymous ? undefined : v.reporterName,
      reporterContact: anonymous ? undefined : v.reporterContact,
    }));
  });

  const step = form.status === "done" ? 2 : writing ? 1 : 0;
  useEffect(() => {
    if (moved.current && step < 2) heading.current?.focus();
    moved.current = true;
  }, [step]);

  return (
    <Page>
      <PageHeader title="الإبلاغ عن مخالفة" tone="navy" crumbs={[{ href: "/governance", label: "الحوكمة" }]}
        lead="نلتزم في ألهمني بأعلى معايير النزاهة. هذا النظام يتيح لك الإبلاغ عن أي تجاوزات إدارية أو مالية أو أخلاقية بسرية تامة." />

      <Section tone="mist" className={s.split}>
        <aside className={cx(s.stack, s.sticky)} aria-label="قبل الإبلاغ">
          <div><h2 className={s.h3}>سرية مطلقة</h2><p className={s.body}>نظامنا مشفر وفريق المراجعة يلتزم بعدم الكشف عن هوية المُبلّغ تحت أي ظرف.</p></div>
          <div><h2 className={s.h3}>حماية المُبلّغ</h2><p className={s.body}>تضمن سياسة الجمعية حماية المُبلّغ من أي إجراءات انتقامية أو مضايقات إدارية.</p></div>
          <p className={s.callout}><span>هذا النموذج مخصص للبلاغات الجادة المتعلقة بالمخالفات فقط. للاستفسارات العامة استخدم <Link href="/contact" className={s.inlineLink}>صفحة التواصل</Link>.</span></p>
        </aside>

        <div className={s.formPanel}>
          <ol className={s.wizard} aria-label="خطوات البلاغ">
            {STEPS.map((t, i) => <li key={t} aria-current={step === i ? "step" : undefined} data-done={i < step || undefined}>{t}</li>)}
          </ol>

          {step === 0 && (
            <form className={s.form} onSubmit={e => { e.preventDefault(); setWriting(true); }}>
              <h2 ref={heading} tabIndex={-1} className={s.blockTitle}>كيف تريد الإبلاغ؟</h2>
              <fieldset className={s.options}>
                <legend className={s.srOnly}>خصوصية الهوية</legend>
                <label className={s.option}>
                  <input type="radio" name="identity" checked={anonymous} onChange={() => setAnonymous(true)} />
                  <strong>بلاغ دون اسم</strong>
                  <span className={s.small}>لا يُسجّل اسمك ولا أي معلومة تدل عليك، ويصلك رقم تتبع تحتفظ به.</span>
                </label>
                <label className={s.option}>
                  <input type="radio" name="identity" checked={!anonymous} onChange={() => setAnonymous(false)} />
                  <strong>بلاغ بالاسم</strong>
                  <span className={s.small}>معرفة هويتك تساعدنا على التحقق بشكل أسرع والحصول على تفاصيل إضافية عند الحاجة.</span>
                </label>
              </fieldset>
              <button type="submit" className={s.btn}>متابعة</button>
            </form>
          )}

          {step === 1 && (
            <form {...form.props}>
              <h2 ref={heading} tabIndex={-1} className={s.blockTitle}>بيانات البلاغ</h2>
              <div className={s.row}>
                <Select name="category" label="تصنيف البلاغ" options={CATEGORIES} value={category} onChange={setCategory} />
                <Select name="priority" label="درجة الأهمية التقديرية" options={PRIORITIES} value={priority} onChange={setPriority} />
              </div>
              <Field name="title" label="عنوان مختصر" placeholder="مثال: ملاحظة بخصوص إدارة الموارد في مشروع" error={form.errors.title} />
              <TextArea name="description" label="تفاصيل البلاغ" rows={7} placeholder="اذكر الوقائع والتواريخ والأطراف المعنية بدقة" error={form.errors.description} />
              {!anonymous && (
                <div className={s.row}>
                  <Field name="reporterName" label="الاسم الكامل" error={form.errors.reporterName} />
                  <Field name="reporterContact" label="هاتف أو بريد للتواصل" error={form.errors.reporterContact} />
                </div>
              )}
              {form.trap}
              <p className={s.small}>بإرسال البلاغ تؤكد صحة البيانات المقدمة ومسؤوليتك عن نزاهة المعلومات.</p>
              <Failure text={form.failure} />
              <div className={s.btnRow}>
                <Submit busy={form.status === "sending"}>إرسال البلاغ</Submit>
                <button type="button" className={s.btnLine} onClick={() => setWriting(false)}>رجوع</button>
              </div>
            </form>
          )}

          {step === 2 && (
            <Done title="استُلم بلاغك">
              <p>نشكرك على حرصك على نزاهة الجمعية. تتحقق اللجنة المختصة من البلاغ بسرية تامة.</p>
              <div>
                <p className={s.small}>رقم تتبع البلاغ</p>
                <bdi dir="ltr" className={s.track}>{tracking}</bdi>
              </div>
              <button type="button" className={s.btnQuiet} onClick={() => navigator.clipboard?.writeText(tracking).then(() => setCopied(true)).catch(() => {})}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}<span aria-live="polite">{copied ? "نُسخ الرقم" : "نسخ الرقم"}</span>
              </button>
              <p>احتفظ بهذا الرقم واذكره عند التواصل معنا بشأن البلاغ.</p>
              <div className={s.btnRow}>
                <Link href="/" className={s.btn}>الصفحة الرئيسية</Link>
                <Link href="/governance" className={s.btnLine}>صفحة الحوكمة</Link>
              </div>
            </Done>
          )}
        </div>
      </Section>
    </Page>
  );
}
