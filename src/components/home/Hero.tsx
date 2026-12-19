"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { PATHS, realImg } from "@/components/site/content";
import { orOfficial } from "@/components/site/org";
import { useOrg, useSite } from "@/components/site/data";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

const DOORS = PATHS;

/** الواجهة: صورة أفق الرياض خلفيةً والكلام فوقها. صورة تُرفع من لوحة التحكم تحل محلها. */
export default function Hero() {
  const { settings } = useSite();
  const { identity: org } = useOrg();
  const own = realImg(settings.heroImageUrl);
  const [at, setAt] = useState<number | null>(null);
  return (
    <>
      <section className={h.hero} aria-labelledby="home-title">
        {own
          ? <img className={h.heroPhoto} src={own} alt="" fetchPriority="high" decoding="async" />
          : <picture>
              <source media="(max-width: 899px)" srcSet="/images/site/hero-riyadh-m.webp" />
              <img className={h.heroPhoto} src="/images/site/hero-riyadh-2400.webp" srcSet="/images/site/hero-riyadh-1400.webp 1400w, /images/site/hero-riyadh-2400.webp 2400w" sizes="100vw" width={2400} height={1100} alt="" fetchPriority="high" decoding="async" />
            </picture>}
        <div className={h.heroGrid}>
          <div className={h.heroText}>
            <p className={h.heroName}>{orOfficial(settings.siteName, org.name)}</p>
            <h1 id="home-title">{!settings.heroTitle || settings.heroTitle === "نُلهم الشباب لبناء مستقبل أفضل" ? org.slogan : settings.heroTitle}</h1>
            <p>{orOfficial(settings.heroSubtitle, org.brief)}</p>
            <div className={s.btnRow}>
              <Link href="/donate" className={s.btnLight}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع الآن</Link>
              <Link href="/achievements" className={h.ghost}>اكتشف أثرنا</Link>
            </div>
          </div>
          <nav className={h.doors} aria-label="أبواب المشاركة">
            {DOORS.map((d, i) => (
              <Link key={d.href} href={d.href} prefetch={false} data-on={at === i || undefined} onPointerEnter={() => setAt(i)} onPointerLeave={() => setAt(null)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
                <strong>{d.label}</strong><span>{d.desc}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
