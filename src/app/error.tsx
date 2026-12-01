"use client";
import Link from "next/link";
import { Motif } from "@/components/site/Motif";
import { Page } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Page>
      <section className={s.mist}>
        <div className={`${s.wrap} ${s.lost}`}>
          <Motif kind="cardamom" />
          <h1 className={s.h1p}>تعذّر عرض الصفحة</h1>
          <p className={s.lead}>حدث خلل أثناء التحميل. أعد المحاولة، وإن تكرر فتواصل معنا.</p>
          <div className={s.btnRow}>
            <button type="button" className={s.btn} onClick={reset}>إعادة المحاولة</button>
            <Link href="/contact" className={s.btnLine}>تواصل معنا</Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
