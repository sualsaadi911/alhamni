"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SPACES, SPACE_SESSIONS, type SpaceSession } from "@/components/site/org";
import { SectionHead, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

function Card({ m, copy }: { m: SpaceSession; copy?: boolean }) {
  return (
    <li className={h.spaceCard}>
      <Link href={SPACES.href} tabIndex={copy ? -1 : undefined}>
        <img src={`/images/spaces/${m.slug}-480.webp`} srcSet={`/images/spaces/${m.slug}-480.webp 480w, /images/spaces/${m.slug}-720.webp 720w`} sizes="15rem" alt="" width={1100} height={1366} loading="lazy" decoding="async" />
        <strong>{m.title}</strong>
        {m.date && <small>{m.date}</small>}
        {m.time && <small>{m.time}</small>}
      </Link>
    </li>
  );
}

/** شريط يدور بالعرض: نسختان متتاليتان تتحركان معًا، والثانية مخفية عن القارئ الآلي. يتوقف عند المرور والتركيز، ولا يتحرك لمن طلب تقليل الحركة. */
export default function Spaces() {
  if (!SPACE_SESSIONS.length) return null;
  return (
    <section className={cx(s.section, s.mist, h.spacesSec)} aria-labelledby="home-spaces">
      <div className={s.wrap}>
        <SectionHead id="home-spaces" title={SPACES.name} lead="لقاءات حوارية ومعرفية مع ضيوف من الميدان، عبر منصة X." href={SPACES.href} link="كل المساحات" />
      </div>
      <div className={h.marquee}>
        <div className={h.marqueeTrack}>
          <ul>{SPACE_SESSIONS.map(m => <Card key={m.slug} m={m} />)}</ul>
          <ul aria-hidden="true">{SPACE_SESSIONS.map(m => <Card key={m.slug} m={m} copy />)}</ul>
        </div>
      </div>
    </section>
  );
}
