"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { SpaceSession } from "@/components/site/org";
import { sessionPoster } from "@/components/site/org-content";
import { Poster } from "@/components/site/activity";
import { useOrg } from "@/components/site/data";
import { SectionHead, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

function Card({ m, href, copy }: { m: SpaceSession; href: string; copy?: boolean }) {
  const poster = sessionPoster(m);
  return (
    <li className={h.spaceCard}>
      <Link href={href} tabIndex={copy ? -1 : undefined}>
        {poster
          ? <img src={poster.src} srcSet={poster.srcSet} sizes="15rem" alt="" width={1100} height={1366} loading="lazy" decoding="async" />
          : <Poster seed={m.title} word={m.title} wordAt="top" className={h.spaceArt} />}
        <strong>{m.title}</strong>
        {m.date && <small>{m.date}</small>}
        {m.time && <small>{m.time}</small>}
      </Link>
    </li>
  );
}

/** شريط يدور بالعرض: نسختان متتاليتان تتحركان معًا، والثانية مخفية عن القارئ الآلي. يتوقف عند المرور والتركيز، ولا يتحرك لمن طلب تقليل الحركة. */
export default function Spaces() {
  const { spaces, sessions } = useOrg();
  if (!sessions.length) return null;
  return (
    <section className={cx(s.section, s.mist, h.spacesSec)} aria-labelledby="home-spaces">
      <div className={s.wrap}>
        <SectionHead id="home-spaces" title={spaces.name} lead="لقاءات حوارية ومعرفية مع ضيوف من الميدان، عبر منصة X." href={spaces.href} link="كل المساحات" />
      </div>
      <div className={h.marquee}>
        <div className={h.marqueeTrack}>
          <ul>{sessions.map((m, i) => <Card key={i} m={m} href={spaces.href} />)}</ul>
          <ul aria-hidden="true">{sessions.map((m, i) => <Card key={i} m={m} href={spaces.href} copy />)}</ul>
        </div>
      </div>
    </section>
  );
}
