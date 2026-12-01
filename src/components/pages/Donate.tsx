"use client";
import { useState } from "react";
import { BankCard, DonationFaq, SpendingChart, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { Done, Failure, Field, Submit, rules, useSiteForm } from "@/components/site/form";
import { Page, PageHeader, Section, SectionHead } from "@/components/site/ui";
import { submitForm } from "@/lib/client";
import { toLatinDigits } from "@/lib/official";
import s from "@/components/site/site.module.css";

const AMOUNTS = [50, 100, 250, 500, 1000];
const STEPS = [
  { title: "اختر المبلغ", desc: "من القيم المقترحة أو اكتب مبلغًا آخر." },
  { title: "اكتب بياناتك", desc: "الاسم ورقم الجوال فقط، ولا نطلب بيانات بطاقة." },
  { title: "نتواصل معك", desc: "لإتمام التبرع عبر وسيلة معتمدة." },
];

const toNumber = (v: string) => Number(toLatinDigits(v).replace(/[,٬\s]/g, ""));
const amountRule = (v: string) => {
  const n = toNumber(v);
  return Number.isFinite(n) && n >= 1 && n <= 1_000_000 ? undefined : "اكتب مبلغًا من ١ إلى ١٬٠٠٠٬٠٠٠ ريال";
};

export default function Donate() {
  const { payment } = useOfficial();
  const [preset, setPreset] = useState<number | null>(100);
  const checks = { ...(preset ? {} : { custom: amountRule }), name: rules.name, phone: rules.phone, email: rules.optional(rules.email) };
  const form = useSiteForm(checks, ({ name, phone, email, custom }) =>
    submitForm("donation", { name, phone, email, amount: preset ?? toNumber(custom) }));

  return (
    <Page>
      <PageHeader title="تبرع معنا" tone="sky" lead="تبرعك يُحدث فرقًا حقيقيًا في حياة الشباب والمجتمع." />

      <Section label="how">
        <SectionHead id="how" title="كيف يتم التبرع؟" />
        <ol className={s.steps}>{STEPS.map(x => <li key={x.title}><strong>{x.title}</strong><span>{x.desc}</span></li>)}</ol>
      </Section>

      <Section tone="mist" className={s.split}>
        <div className={s.stack}>
          <div id="payment" className={s.callout}>
            {payment ? (
              <><p>الدفع الإلكتروني متاح عبر وسيلة الجمعية المعتمدة.</p><a href={payment.url} target="_blank" rel="noopener noreferrer" className={s.btn}>الدفع عبر {payment.provider}</a></>
            ) : <p>الدفع الإلكتروني غير متاح حاليًا. النموذج يسجّل <strong>رغبتك في التبرع</strong> فقط، ولا يُخصم أي مبلغ.</p>}
          </div>
          <BankCard />
          <SpendingChart />
        </div>

        <div className={s.formPanel}>
          {form.status === "done" ? (
            <Done title="سُجّلت رغبتك في التبرع"><p>سيتم التواصل معك قريبًا لإتمام عملية التبرع.</p></Done>
          ) : (
            <form {...form.props}>
              <fieldset className={s.field}>
                <legend className={s.legend}>مبلغ التبرع</legend>
                <div className={s.amounts}>
                  {AMOUNTS.map(a => (
                    <label key={a} className={s.amount}>
                      <input type="radio" name="preset" value={a} checked={preset === a} onChange={() => setPreset(a)} />
                      <span>{arNum(a)} ريال</span>
                    </label>
                  ))}
                </div>
                <label className={s.option} style={{ marginTop: "0.5rem" }}>
                  <input type="radio" name="preset" value="other" checked={preset === null} onChange={() => setPreset(null)} />
                  <strong>مبلغ آخر</strong>
                </label>
              </fieldset>
              {preset === null && <Field name="custom" label="المبلغ بالريال" inputMode="decimal" placeholder="مثال: ٣٠٠" error={form.errors.custom} />}
              <Field name="name" label="الاسم الكامل" error={form.errors.name} />
              <div className={s.row}>
                <Field name="phone" type="tel" label="رقم الجوال" placeholder="05XXXXXXXX" error={form.errors.phone} />
                <Field name="email" type="email" label="البريد الإلكتروني" placeholder="name@example.com" optional error={form.errors.email} />
              </div>
              {form.trap}
              <Failure text={form.failure} />
              <Submit busy={form.status === "sending"}>تسجيل الرغبة في التبرع</Submit>
              <p className={s.small}>هذا طلب تبرع ولا يتم خصم أي مبلغ، وسنتواصل معك لإتمامه.</p>
            </form>
          )}
        </div>
      </Section>

      <Section label="faq-t" className={s.split}>
        <h2 id="faq-t" className={s.h2}>الأسئلة الشائعة حول التبرع</h2>
        <div id="faq"><DonationFaq /></div>
      </Section>
    </Page>
  );
}
