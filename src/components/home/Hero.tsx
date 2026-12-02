"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Bloom, type BloomDoor } from "@/components/site/Bloom";
import { PATHS, realImg } from "@/components/site/content";
import { ORG, orOfficial } from "@/components/site/org";
import { useSite } from "@/components/site/data";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** مقاطع من صورة أفق الرياض نفسها (bloom-*.webp)، فالزهرة مشهد واحد متسق الألوان. */
const PHOTOS = ["kingdom", "faisaliah", "towers", "lights", "curve"];
const DOORS: BloomDoor[] = PATHS.map((p, i) => ({ ...p, photo: PHOTOS[i] }));

/** الليل الذي تتفتح فيه الزهرة: كل بتلة باب، والإشارة إلى الاسم تضيء بتلته. */
export default function Hero() {
  const { settings } = useSite();
  const own = realImg(settings.heroImageUrl);
  const [at, setAt] = useState<number | null>(null);
  return (
    <>
      <section className={h.hero} aria-labelledby="home-title">
        <div className={h.heroGrid}>
          <div className={h.heroText}>
            <p className={h.heroName}>{orOfficial(settings.siteName, ORG.name)}</p>
            <h1 id="home-title">{!settings.heroTitle || settings.heroTitle === "نُلهم الشباب لبناء مستقبل أفضل" ? ORG.slogan : settings.heroTitle}</h1>
            <p>{orOfficial(settings.heroSubtitle, ORG.brief)}</p>
            <div className={s.btnRow}>
              <Link href="/donate" className={s.btnLight}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع الآن</Link>
              <Link href="/achievements" className={h.ghost}>اكتشف أثرنا</Link>
            </div>
          </div>
          <div className={h.bloom}><Bloom doors={DOORS} at={at} onAt={setAt} /></div>
          <nav className={h.doors} aria-label="أبواب المشاركة">
            {DOORS.map((d, i) => (
              <Link key={d.href} href={d.href} prefetch={false} data-on={at === i || undefined} onPointerEnter={() => setAt(i)} onPointerLeave={() => setAt(null)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
                <strong>{d.label}</strong><span>{d.desc}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>
      {own && <img src={own} alt={settings.siteName} width={1600} height={800} loading="lazy" className={h.ownPhoto} />}
    </>
  );
}
