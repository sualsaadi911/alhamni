"use client";
import Link from "next/link";
import { useOfficial } from "@/components/Official";
import { realImg } from "@/components/site/content";
import { Done, Failure, Field, Submit, TextArea, rules, useSiteForm } from "@/components/site/form";
import { Empty, Loading, Page, PageHeader, Photo, Section } from "@/components/site/ui";
import { FALLBACK_EMAIL, FALLBACK_PHONE } from "@/lib/official";
import { cleanPhone } from "@/lib/validation";
import { useServices } from "@/lib/services-context";
import s from "@/components/site/site.module.css";

const CRUMBS = [{ href: "/services", label: "خدماتنا" }];
const CHECKS = {
  name: rules.name, email: rules.email, phone: rules.optional(rules.phone), details: rules.length(5, 5000, "التفاصيل"),
};

export default function Service({ id }: { id: string }) {
  const { services, loading, submitRequest } = useServices();
  const o = useOfficial();
  const service = services.find(x => x.id === id);
  const form = useSiteForm(CHECKS, async ({ name, email, phone, details }) => {
    if (service) await submitRequest({ serviceId: service.id, serviceTitle: service.title, name, email, phone: cleanPhone(phone), details });
  });

  if (!service) return (
    <Page>
      {loading ? <Loading /> : (
        <>
          <PageHeader title="الخدمة غير موجودة" crumbs={CRUMBS}><Link href="/services" className={s.btn}>كل الخدمات</Link></PageHeader>
          <Section><Empty title="ربما أُوقفت الخدمة أو تغيّر رابطها" /></Section>
        </>
      )}
    </Page>
  );

  const img = realImg(service.image);
  const phone = o.phone || FALLBACK_PHONE, email = o.email || FALLBACK_EMAIL;
  return (
    <Page>
      <PageHeader title={service.title} tone="sky" lead={service.description} crumbs={CRUMBS}
        meta={<p className={s.meta}><span>{service.category}</span></p>} />
      <Section className={s.split}>
        <div className={s.stack}>
          {img && <Photo src={img} alt={service.title} className={s.articleImg} eager />}
          {service.details && (
            <section aria-labelledby="sv-details">
              <h2 id="sv-details" className={s.blockTitle}>تفاصيل الخدمة</h2>
              <div className={s.prose}><p style={{ whiteSpace: "pre-line" }}>{service.details}</p></div>
            </section>
          )}
          <section aria-labelledby="sv-direct">
            <h2 id="sv-direct" className={s.blockTitle}>تواصل مباشر</h2>
            <ul className={s.channels}>
              <li><a href={`tel:${phone}`}><span>الجوال</span><strong dir="ltr">{phone}</strong></a></li>
              <li><a href={`mailto:${email}?subject=${encodeURIComponent(`طلب خدمة: ${service.title}`)}`}><span>البريد الإلكتروني</span><strong dir="ltr">{email}</strong></a></li>
            </ul>
          </section>
        </div>
        <div className={s.formPanel}>
          {form.status === "done" ? (
            <Done title="أُرسل طلبك">
              <p>سيتواصل معك فريق ألهمني قريبًا.</p>
              <div className={s.btnRow}>
                <button type="button" className={s.btn} onClick={form.reset}>طلب آخر</button>
                <Link href="/services" className={s.btnLine}>كل الخدمات</Link>
              </div>
            </Done>
          ) : (
            <>
              <h2 className={s.h3}>طلب الخدمة</h2>
              <form {...form.props}>
                <Field name="name" label="الاسم الكامل" error={form.errors.name} />
                <div className={s.row}>
                  <Field name="email" type="email" label="البريد الإلكتروني" placeholder="name@example.com" error={form.errors.email} />
                  <Field name="phone" type="tel" label="رقم الجوال" placeholder="05XXXXXXXX" optional error={form.errors.phone} />
                </div>
                <TextArea name="details" label="تفاصيل طلبك" placeholder="اشرح ما تحتاجه بالتفصيل" error={form.errors.details} />
                {form.trap}
                <Failure text={form.failure} />
                <Submit busy={form.status === "sending"}>إرسال الطلب</Submit>
                <p className={s.small}>بعد إرسال طلبك يتواصل معك فريق ألهمني في أقرب وقت لمناقشة التفاصيل.</p>
              </form>
            </>
          )}
        </div>
      </Section>
    </Page>
  );
}
