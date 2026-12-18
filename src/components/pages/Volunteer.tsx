"use client";
import { useRef, useState } from "react";
import { External, Pending, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { Done, Failure, Field, Select, Submit, TextArea, rules, useSiteForm } from "@/components/site/form";
import { Check, CircleCheck, Clock } from "lucide-react";
import { Dash } from "@/components/site/Bloom";
import { Steps } from "@/components/site/blocks";
import { Page, PageHeader, Section, SectionHead, SubNav, cx } from "@/components/site/ui";
import { useVolunteerApplications } from "@/lib/volunteer-applications-context";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const BENEFITS = [
  "اكتساب خبرات عملية قيمة في مجالات متنوعة",
  "بناء شبكة علاقات مهنية واجتماعية واسعة",
  "الحصول على شهادة تطوع معتمدة",
  "المشاركة في فعاليات ومؤتمرات الجمعية",
  "تطوير المهارات القيادية والتنظيمية",
  "الإسهام في أثر مجتمعي ملموس وحقيقي",
];

const ROLES = [
  { title: "منسق فعاليات", desc: "المساعدة في تنظيم وإدارة الفعاليات والأنشطة.", hours: "8–10 ساعات أسبوعيًا", label: "إداري" },
  { title: "مدرب متطوع", desc: "تقديم ورش تدريبية في مجال تخصصك لفائدة المستفيدين.", hours: "4–6 ساعات أسبوعيًا", label: "تدريب" },
  { title: "متطوع ميداني", desc: "المشاركة في الزيارات الميدانية وتقديم الدعم المباشر.", hours: "6–8 ساعات أسبوعيًا", label: "ميداني" },
  { title: "مصمم جرافيك", desc: "دعم الجمعية بتصميم مواد إعلامية للحملات والفعاليات.", hours: "4 ساعات أسبوعيًا", label: "إبداعي" },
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
        <ul className={h.roles}>
          {ROLES.map(r => {
            const on = role === r.title;
            return (
              <li key={r.title} className={cx(h.card, h.role)} data-on={on || undefined}>
                <p className={h.roleMeta}><span className={h.chip}>{r.label}</span><span><Clock size={16} aria-hidden="true" /> {r.hours}</span></p>
                <h3 className={h.title}>{r.title}</h3>
                <p className={h.desc}>{r.desc}</p>
                <button type="button" className={h.roleBtn} aria-pressed={on} onClick={() => choose(r.title)}>
                  {on ? <><Check size={18} aria-hidden="true" /> الدور المختار</> : <>اختر هذا الدور <Dash /></>}
                  <span className={s.srOnly}>: {r.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Section>

      <section className={cx(s.section, s.navy)} aria-labelledby="why">
        <div className={s.wrap}>
          <h2 id="why" className={s.h2}>لماذا تتطوع معنا؟</h2>
          <ul className={h.benefits}>{BENEFITS.map(b => <li key={b}><CircleCheck size={22} aria-hidden="true" /><span>{b}</span></li>)}</ul>
        </div>
      </section>

      <Section id="join" label="join-title" className={h.join}>
        <div className={h.joinSide}>
          <div>
            <h2 id="join-title" className={s.h2}>انضم لفريقنا</h2>
            <p className={s.lead}>املأ النموذج وسنتواصل معك خلال 3 أيام عمل.</p>
          </div>
          <Steps vertical label="خطوات الانضمام" items={[
            { title: "املأ النموذج", desc: "اختر المجال الذي يناسبك وعرّفنا بنفسك." },
            { title: "نتواصل معك", desc: "خلال 3 أيام عمل من استلام طلبك." },
            { title: "تبدأ مع الفريق", desc: "بحسب المجال الذي اخترته وحاجة الفريق." },
          ]} />
          <div id="nvg" className={h.nvg}>
            <dl><dt>الساعات التطوعية الموثقة في المنصة الوطنية للعمل التطوعي</dt>
            <dd>{official.nvgHours
              ? <>{arNum(official.nvgHours)}<span>ساعة{official.nvgAsOf && <> حتى <bdi dir="ltr">{official.nvgAsOf}</bdi></>}</span></>
              : <span>تُعرض بعد التوثيق في المنصة.</span>}</dd></dl>
            <div>{official.nvgUrl ? <External href={official.nvgUrl}>صفحة الجمعية في المنصة</External> : <Pending text="رابط الجمعية في المنصة قيد الإضافة" />}</div>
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
