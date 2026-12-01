"use client";
import { useState, ViewTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { Crown, Motif, motifFor } from "@/components/site/Motif";
import { PATHS, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { session } from "@/components/site/session";
import { cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/**
 * الباب الرسالي: مصراع يحمل النقش، ومصراع من خمس حشوات هي أبواب الموقع.
 * الإشارة إلى حشوة تلوّنها من مركزها، والدخول منها ينقل زخرفتها إلى رأس الصفحة التالية.
 */
export default function Hero() {
  const { settings } = useSite();
  const img = realImg(settings.heroImageUrl);
  const [draw] = useState(() => !session.navigated);
  return (
    <section className={h.hero} aria-labelledby="home-title">
      <Crown className={h.heroCrown} />
      <div className={h.door}>
        <div className={h.leaf}>
          <p className={h.heroName}>{settings.siteName}</p>
          <h1 id="home-title" className={h.heroTitle}>{settings.heroTitle || "نُلهم الشباب لبناء مستقبل أفضل"}</h1>
          <p className={h.heroSub}>{settings.heroSubtitle}</p>
          <div className={h.heroActs}>
            <Link href="/donate" className={s.btnLight}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع الآن</Link>
            <Link href="/about" className={h.ghost}>اكتشف أثرنا <ArrowLeft size={18} aria-hidden="true" /></Link>
          </div>
        </div>
        <nav className={h.panels} aria-label="أبواب المشاركة">
          {PATHS.map(p => {
            const kind = motifFor(p.href);
            return (
              <Link key={p.href} href={p.href} className={h.panel}>
                <ViewTransition name={`motif-${kind}`} share="door" default="none"><span className={h.panelArt}><Motif kind={kind} draw={draw} /></span></ViewTransition>
                <span className={h.panelText}><span>{p.label}</span><span>{p.desc}</span></span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className={s.batten} aria-hidden="true" />
      {img && <img src={img} alt={settings.siteName} width={1400} height={600} className={cx(h.heroPhoto)} />}
    </section>
  );
}
