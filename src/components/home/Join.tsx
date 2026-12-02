"use client";
import { External, useOfficial } from "@/components/Official";
import { TextLink } from "@/components/site/ui";
import Link from "next/link";
import { Dash } from "@/components/site/Bloom";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

const DOORS = [
  { href: "/donate", title: "ساهم بعطائك", desc: "دعمك يساهم مباشرةً في تحقيق أحلام كثير من الشباب" },
  { href: "/volunteer", title: "تطوّع معنا", desc: "شارك بوقتك وخبرتك في برامجنا" },
  { href: "/partners", title: "كن شريكًا", desc: "للجهات التي تشاركنا الغاية" },
];

/** الختام: عودة إلى الغسق. */
export default function Join() {
  const { payment, bank, nvgUrl } = useOfficial();
  return (
    <section className={`${s.navy} ${h.join}`} aria-labelledby="home-join">
      <img className={h.joinPhoto} src="/images/site/dunes-2400.webp" srcSet="/images/site/dunes-1400.webp 1400w, /images/site/dunes-2400.webp 2400w" sizes="100vw" width={2400} height={1350} loading="lazy" decoding="async" alt="كثبان عند الغروب، صورة تعبيرية" />
      <div className={s.wrap}>
        <div className={h.joinTop}>
          <h2 id="home-join" className={s.h2}>نصنع أثرًا باقيًا معًا</h2>
          <p className={s.lead}>دعواتنا للجميع ليكونوا جزءًا من هذه الرحلة الملهمة وصناعة قادة المستقبل.</p>
        </div>
        <ul className={h.ways}>{DOORS.map(d => <li key={d.href}><Link href={d.href}><strong>{d.title}</strong><span>{d.desc}</span><Dash /></Link></li>)}</ul>
      </div>
      <div className={h.joinFoot}>
        <div className={s.wrap}>
          <p>
            {payment ? `الدفع عبر ${payment.provider}، وسيلة الدفع المعتمدة لدى الجمعية. `
              : "الموقع لا يُحصّل أي مبالغ حاليًا؛ نموذج التبرع يسجّل رغبتك فقط ولا يطلب بيانات بطاقة. "}
            {bank ? "الحساب البنكي الرسمي منشور في صفحة التبرع." : "لا تحوّل إلى أي حساب لم يُنشر في صفحة التبرع باسم الجمعية."}
          </p>
          <div className={h.joinLinks}>
            <TextLink href="/contact">تواصل معنا</TextLink>
            {nvgUrl && <External href={nvgUrl}>صفحة الجمعية في المنصة الوطنية للعمل التطوعي</External>}
          </div>
        </div>
      </div>
    </section>
  );
}
