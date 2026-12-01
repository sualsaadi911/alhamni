"use client";
import { useRef, useState } from "react";
import { External, Pending, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { Done, Failure, Field, Select, Submit, TextArea, rules, useSiteForm } from "@/components/site/form";
import { Page, PageHeader, Section, SectionHead, SubNav } from "@/components/site/ui";
import { useVolunteerApplications } from "@/lib/volunteer-applications-context";
import s from "@/components/site/site.module.css";

const BENEFITS = [
  "اكتساب خبرات عملية قيمة في مجالات متنوعة",
  "بناء شبكة علاقات مهنية واجتماعية واسعة",
  "الحصول على شهادة تطوع معتمدة",
  "المشاركة في فعاليات ومؤتمرات المبادرة",
  "تطوير المهارات القيادية والتنظيمية",
  "الإسهام في أثر مجتمعي ملموس وحقيقي",
];

const ROLES = [
  { title: "منسق فعاليات", desc: "المساعدة في تنظيم وإدارة الفعاليات والأنشطة.", hours: "٨–١٠ ساعات أسبوعيًا", label: "إداري" },
  { title: "مدرب متطوع", desc: "تقديم ورش تدريبية في مجال تخصصك لفائدة المستفيدين.", hours: "٤–٦ ساعات أسبوعيًا", label: "تدريب" },
  { title: "متطوع ميداني", desc: "المشاركة في الزيارات الميدانية وتقديم الدعم المباشر.", hours: "٦–٨ ساعات أسبوعيًا", label: "ميداني" },
  { title: "مصمم جرافيك", desc: "دعم المبادرة بتصميم مواد إعلامية للحملات والفعاليات.", hours: "٤ ساعات أسبوعيًا", label: "إبداعي" },
];

const CHECKS = {
  name: rules.name, phone: rules.phone, email: rules.email,
  program: rules.required("اختر مجال التطوع"), message: rules.length(0, 3000, "النبذة"),
};

export default function Volunteer() {
  const { submitApplication } = useVolunteerApplications();
  const official = useOfficial();
  const [role, setRole] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const form = useSiteForm(CHECKS, ({ name, phone, email, program, message }) => submitApplication({ name, phone, email, program, message }));
  const busy = form.status === "sending";

  const choose = (title: string) => {
    setRole(title);
    form.reset();
    panel.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setTimeout(() => panel.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true }), 50);
  };

  return (
    <Page>
      <PageHeader title="تطوع معنا" tone="sky" lead="وقتك وجهدك يصنعان الفرق. انضم لفريق المتطوعين وشارك في بناء مجتمع أفضل.">
        <a href="#join" className={s.btn}>التسجيل متطوعًا</a>
      </PageHeader>
      <SubNav />

      <Section label="roles">
        <SectionHead id="roles" title="فرص التطوع" lead="اختر الدور الذي يناسب مهاراتك، وسيُحدد تلقائيًا في نموذج التسجيل." />
        <ul className={s.roles}>
          {ROLES.map(r => (
            <li key={r.title} className={s.role}>
              <p className={s.meta}><span>{r.label}</span><span>{r.hours}</span></p>
              <h3 className={s.h3}>{r.title}</h3>
              <p className={s.body}>{r.desc}</p>
              <button type="button" className={s.btnQuiet} onClick={() => choose(r.title)}>اختيار الدور<span className={s.srOnly}>: {r.title}</span></button>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="mist" label="why" className={s.split}>
        <h2 id="why" className={s.h2}>لماذا تتطوع معنا؟</h2>
        <ul className={`${s.ticks} ${s.columns}`}>{BENEFITS.map(b => <li key={b}>{b}</li>)}</ul>
      </Section>

      <Section id="join" label="join-title" className={s.split}>
        <div className={s.stack}>
          <div>
            <h2 id="join-title" className={s.h2}>انضم لفريقنا</h2>
            <p className={s.lead}>املأ النموذج وسنتواصل معك خلال ٣ أيام عمل.</p>
          </div>
          <div id="nvg" className={s.panel}>
            <h3 className={s.h3}>المنصة الوطنية للعمل التطوعي</h3>
            <p className={s.body}>الساعات الموثقة رسميًا: {official.nvgHours
              ? <strong>{arNum(official.nvgHours)} ساعة{official.nvgAsOf && <> حتى <bdi dir="ltr">{official.nvgAsOf}</bdi></>}</strong>
              : "تُعرض بعد التوثيق في المنصة."}</p>
            {official.nvgUrl ? <External href={official.nvgUrl}>صفحة الجمعية في المنصة</External> : <Pending text="رابط الجمعية في المنصة قيد الإضافة" />}
          </div>
        </div>

        <div ref={panel} className={s.formPanel}>
          {form.status === "done" ? (
            <Done title="سُجّل طلبك"><p>سيتواصل معك فريقنا قريبًا.</p></Done>
          ) : (
            <form {...form.props}>
              <Field name="name" label="الاسم الكامل" error={form.errors.name} />
              <div className={s.row}>
                <Field name="phone" type="tel" label="رقم الجوال" placeholder="05XXXXXXXX" error={form.errors.phone} />
                <Field name="email" type="email" label="البريد الإلكتروني" placeholder="name@example.com" error={form.errors.email} />
              </div>
              <Select name="program" label="مجال التطوع المفضل" error={form.errors.program} value={role} onChange={setRole}
                options={[{ value: "", label: "اختر المجال" }, ...ROLES.map(r => ({ value: r.title, label: r.title }))]} />
              <TextArea name="message" label="نبذة مختصرة عنك وخبراتك" rows={4} optional error={form.errors.message} />
              {form.trap}
              <Failure text={form.failure} />
              <Submit busy={busy}>إرسال طلب التطوع</Submit>
            </form>
          )}
        </div>
      </Section>
    </Page>
  );
}
