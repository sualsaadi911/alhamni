"use client";
import { useOfficial } from "@/components/Official";
import Link from "next/link";
import { ORG } from "@/components/site/org";
import { SOCIAL } from "@/components/site/content";
import { Done, Failure, Field, Submit, TextArea, rules, useSiteForm } from "@/components/site/form";
import { Page, PageHeader, Section } from "@/components/site/ui";
import { submitForm } from "@/lib/client";
import { FALLBACK_EMAIL, FALLBACK_PHONE } from "@/lib/official";
import s from "@/components/site/site.module.css";

const CHECKS = {
  name: rules.name, email: rules.email, phone: rules.optional(rules.phone),
  subject: rules.length(3, 150, "الموضوع"), message: rules.length(10, 3000, "الرسالة"),
};

export default function Contact() {
  const o = useOfficial();
  const email = o.email ?? FALLBACK_EMAIL, phone = o.phone || FALLBACK_PHONE;
  const form = useSiteForm(CHECKS, ({ name, email, phone, subject, message }) => submitForm("contact", { name, email, phone, subject, message }));
  return (
    <Page>
      <PageHeader title="تواصل معنا" tone="sky" lead="يسعدنا سماعك. تواصل معنا عبر أي من القنوات أدناه وسنرد عليك في أقرب وقت." />
      <Section className={s.split}>
        <section aria-labelledby="channels">
          <h2 id="channels" className={s.blockTitle}>قنوات التواصل</h2>
          <ul className={s.channels}>
            <li><a href={`mailto:${email}`}><span>البريد الإلكتروني</span><strong dir="ltr">{email}</strong></a></li>
            <li><a href={`tel:${phone.replace(/\s/g, "")}`}><span>الهاتف</span><strong dir="ltr">{phone}</strong></a></li>
            {SOCIAL.map(x => <li key={x.href}><a href={x.href} target="_blank" rel="noopener noreferrer"><span>{x.label}</span><strong dir="ltr">{x.handle}</strong></a></li>)}
            <li><div><span>حساب التواصل</span><strong dir="ltr">{ORG.handle}</strong></div></li>
            <li><Link href="/services"><span>خدمة إضافية</span><strong>{ORG.designService}</strong></Link></li>
            <li><div><span>أوقات العمل</span><strong>الأحد – الخميس، ٨ص – ٤م</strong></div></li>
            <li><div><span>العنوان الوطني والمدينة</span><strong>{[o.city, o.nationalAddress].filter(Boolean).join("، ") || "يُنشر بعد اعتماده"}</strong></div></li>
          </ul>
        </section>
        <div className={s.formPanel}>
          {form.status === "done" ? (
            <Done title="أُرسلت رسالتك">
              <p>سيتواصل معك فريقنا خلال ٢٤ ساعة عمل.</p>
              <button type="button" className={s.btnLine} onClick={form.reset}>رسالة أخرى</button>
            </Done>
          ) : (
            <>
              <h2 className={s.h3}>إرسال رسالة</h2>
              <form {...form.props}>
                <div className={s.row}>
                  <Field name="name" label="الاسم الكامل" error={form.errors.name} />
                  <Field name="email" type="email" label="البريد الإلكتروني" placeholder="name@example.com" error={form.errors.email} />
                </div>
                <Field name="phone" type="tel" label="رقم الجوال" placeholder="05XXXXXXXX" optional error={form.errors.phone} />
                <Field name="subject" label="الموضوع" placeholder="استفسار أو اقتراح أو شراكة" error={form.errors.subject} />
                <TextArea name="message" label="الرسالة" error={form.errors.message} />
                {form.trap}
                <Failure text={form.failure} />
                <Submit busy={form.status === "sending"}>إرسال الرسالة</Submit>
              </form>
            </>
          )}
        </div>
      </Section>
    </Page>
  );
}
