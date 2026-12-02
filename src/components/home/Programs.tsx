"use client";
import { useState } from "react";
import Link from "next/link";
import { Dash } from "@/components/site/Bloom";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, Photo, Progress, SectionHead, cx, useSeen } from "@/components/site/ui";
import { useServices } from "@/lib/services-context";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** مسرح واحد: الأسماء قائمة كبيرة، والمشهد والتفاصيل يتبدلان مع الاسم المختار. */
export function Projects() {
  const { projects } = useSite();
  const [pick, setPick] = useState(0);
  const ref = useSeen<HTMLDivElement>();
  const active = (projects || []).filter(p => p?.status === "active").slice(0, 5);
  if (!active.length) return null;
  const at = Math.min(pick, active.length - 1);
  return (
    <section className={cx(s.section, h.stageSec)} aria-labelledby="home-projects">
      <div className={s.wrap}>
        <SectionHead id="home-projects" title="مشاريع تصنع الفارق" lead="مبادراتنا الاستراتيجية" href="/projects" link="عرض كل المشاريع" />
        <div ref={ref} className={h.stage}>
          <div className={h.scene} aria-hidden="true">
            {active.map((p, i) => <div key={p.id} data-on={i === at || undefined}><Cover src={realImg(p.img)} tone={i} text={p.category + p.id} className={h.sceneCover} /></div>)}
          </div>
          <ul className={h.names}>
            {active.map((p, i) => (
              <li key={p.id} data-on={i === at || undefined} onPointerEnter={e => { if (e.pointerType === "mouse") setPick(i); }}>
                <h3><Link href={`/projects/${p.id}`} onFocus={() => setPick(i)}>{p.title}</Link></h3>
                <div className={h.more}><div>
                  <p className={s.meta}><span>{p.category}</span><span>{p.location}</span><span>{p.year}</span></p>
                  <p className={s.body}>{p.desc}</p>
                  <Progress value={p.progress} />
                </div></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const { services } = useServices();
  const active = services.filter(x => x.isActive).slice(0, 6);
  if (!active.length) return null;
  return (
    <section className={cx(s.section, s.mist)} aria-labelledby="home-services">
      <div className={s.wrap}>
        <SectionHead id="home-services" title="خدماتنا" lead="خدمات متخصصة يقدمها فريق ألهمني، اطلب ما تحتاجه." href="/services" link="كل الخدمات" />
        <ul className={s.services}>
          {active.map(x => {
            const img = realImg(x.image);
            return (
              <li key={x.id}>
                <Link href={`/services/${x.id}`} className={s.service}>
                  {img && <Photo src={img} alt="" className={s.servicePhoto} />}
                  <p className={s.meta}><span>{x.category}</span></p>
                  <h3 className={s.h3}>{x.icon && <span aria-hidden="true">{x.icon} </span>}{x.title}</h3>
                  <p className={`${s.body} ${s.clamp}`}>{x.description}</p>
                  <span className={s.cardMore}>طلب الخدمة <Dash /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
