"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { External, useOfficial } from "@/components/Official";
import { Crown, Motif, motifFor } from "@/components/site/Motif";
import { cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

const DOORS = [
  { href: "/donate", title: "ساهم بعطائك", desc: "دعمك يساهم مباشرةً في تحقيق أحلام كثير من الشباب" },
  { href: "/volunteer", title: "تطوّع معنا", desc: "شارك بوقتك وخبرتك في برامجنا" },
  { href: "/partners", title: "كن شريكًا", desc: "للجهات التي تشاركنا الغاية" },
];

export default function Join() {
  const { payment, bank, nvgUrl } = useOfficial();
  return (
    <section className={cx(s.section, s.white)} aria-labelledby="home-join">
      <div className={s.wrap}>
        <div className={h.joinTop}>
          <h2 id="home-join" className={h.joinTitle}>نصنع أثرًا باقيًا معًا</h2>
          <p className={s.lead}>دعواتنا للجميع ليكونوا جزءًا من هذه الرحلة الملهمة وصناعة قادة المستقبل.</p>
        </div>
        <ul className={h.doors}>
          {DOORS.map((d, i) => (
            <li key={d.href}>
              <Link href={d.href} data-tone={i}>
                <Crown className={h.doorCrown} />
                <span className={h.doorArt}><Motif kind={i === 0 ? "sun" : motifFor(d.href)} /></span>
                <span className={h.doorText}><strong>{d.title}</strong><span>{d.desc}</span></span>
                <ArrowLeft size={26} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <div className={h.joinFoot}>
          <p className={s.small}>
            {payment ? `الدفع عبر ${payment.provider}، وسيلة الدفع المعتمدة لدى الجمعية. `
              : "الموقع لا يُحصّل أي مبالغ حاليًا؛ نموذج التبرع يسجّل رغبتك فقط ولا يطلب بيانات بطاقة. "}
            {bank ? "الحساب البنكي الرسمي منشور في صفحة التبرع." : "لا تحوّل إلى أي حساب لم يُنشر في صفحة التبرع باسم الجمعية."}
          </p>
          <div className={s.statsLinks}>
            <Link href="/contact" className={s.textLink}><span>تواصل معنا</span><ArrowLeft size={18} aria-hidden="true" /></Link>
            {nvgUrl && <External href={nvgUrl}>صفحة الجمعية في المنصة الوطنية للعمل التطوعي</External>}
          </div>
        </div>
      </div>
    </section>
  );
}
