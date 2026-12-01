"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, Photo, Progress, SectionHead, cx, useSeen } from "@/components/site/ui";
import { useServices } from "@/lib/services-context";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** مشروع بارز ومشروعان جانبيان، بدل ثلاث بطاقات متطابقة. */
export function Projects() {
  const { projects } = useSite();
  const ref = useSeen<HTMLUListElement>();
  const active = (projects || []).filter(p => p?.status === "active").slice(0, 3);
  if (!active.length) return null;
  return (
    <section className={cx(s.section, s.mist)} aria-labelledby="home-projects">
      <div className={s.wrap}>
        <SectionHead id="home-projects" title="مشاريع تصنع الفارق" lead="مبادراتنا الاستراتيجية" href="/projects" link="عرض كل المشاريع" />
        <ul ref={ref} className={h.bento}>
          {active.map((p, i) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`} className={h.tile} data-lead={i === 0 || undefined}>
                <Cover src={realImg(p.img)} tone={i} text={p.category} className={h.tileCover} />
                <div className={h.tileBody}>
                  <p className={s.meta}><span>{p.category}</span><span>{p.location}</span><span>{p.year}</span></p>
                  <h3>{p.title}</h3>
                  <p className={s.body}>{p.desc}</p>
                  <Progress value={p.progress} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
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
                  <span className={s.cardMore}>طلب الخدمة <ArrowLeft size={18} aria-hidden="true" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
