import type { Metadata } from "next";
import Link from "next/link";
import { Motif } from "@/components/site/Motif";
import { Page, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

export const metadata: Metadata = { title: "الصفحة غير موجودة" };

export default function NotFound() {
  return (
    <Page>
      <section className={s.mist}>
        <div className={`${s.wrap} ${s.lost}`}>
          <Motif kind="braid" />
          <h1 className={s.h1p}>الصفحة غير موجودة</h1>
          <p className={s.lead}>ربما نُقلت الصفحة أو تغيّر رابطها. تجد ما تبحث عنه غالبًا في أحد هذه الأبواب.</p>
          <div className={s.btnRow}>
            <Link href="/" className={s.btn}>الصفحة الرئيسية</Link>
            <Link href="/contact" className={s.btnLine}>تواصل معنا</Link>
          </div>
          <div className={s.statsLinks}>
            <TextLink href="/projects">المشاريع</TextLink>
            <TextLink href="/news">الأخبار</TextLink>
            <TextLink href="/volunteer">التطوع</TextLink>
            <TextLink href="/governance">الحوكمة</TextLink>
          </div>
        </div>
      </section>
    </Page>
  );
}
