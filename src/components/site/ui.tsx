"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Share2 } from "lucide-react";
import { Dash, Light, Mark } from "./Bloom";
import { useBrand } from "./data";
import { GROUPS, isCurrent } from "./nav";
import { arNum } from "./content";
import s from "./site.module.css";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** غلاف كل صفحة عامة: يمرر ألوان الهوية من إعدادات الجمعية. */
export function Page({ children }: { children: React.ReactNode }) {
  return <div className={s.site} style={useBrand()}>{children}</div>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={s.textLink}>
      <span>{children}</span><Dash />
    </Link>
  );
}

export function SectionHead({ id, title, lead, href, link }: { id: string; title: string; lead?: React.ReactNode; href?: string; link?: string }) {
  return (
    <div className={s.head}>
      <div>
        <h2 id={id} className={s.h2}>{title}</h2>
        {lead && <p className={s.lead}>{lead}</p>}
      </div>
      {href && link && <TextLink href={href}>{link}</TextLink>}
    </div>
  );
}

type Tone = "white" | "mist" | "sky" | "navy";

export function Section({ tone = "white", id, label, className, children }: {
  tone?: Tone; id?: string; label?: string; className?: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className={cx(s.section, s[tone])} aria-labelledby={label}>
      <div className={cx(s.wrap, className)}>{children}</div>
    </section>
  );
}

/** img وليس next/image: نطاقات صور لوحة التحكم غير محصورة في إعدادات المشروع. */
export const Photo = ({ src, alt, className, width = 960, height = 600, eager }: {
  src: string; alt: string; className?: string; width?: number; height?: number; eager?: boolean;
}) => (
  <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />
);

/* ── رأس الصفحة ── */
export interface Crumb { href: string; label: string }

/** لكل قسم منظره، ويبقى هو نفسه في صفحاته. */
const SCENES: [string, string][] = [
  ["/about", "riyadh"], ["/journey", "dunes"], ["/structure", "riyadh"], ["/achievements", "dunes"], ["/programs", "sand"], ["/projects", "sand"], ["/news", "dunes"], ["/announcements", "dunes"], ["/volunteer", "ridge"], ["/partners", "riyadh"],
  ["/services", "book"], ["/impact", "dunes"], ["/reports", "book"], ["/policies", "book"], ["/governance", "riyadh"], ["/board", "ridge"], ["/contact", "sand"], ["/donate", "ridge"],
];

export function PageHeader({ title, lead, tone = "mist", crumbs = [], meta, children }: {
  title: string; lead?: React.ReactNode; tone?: "mist" | "sky" | "navy";
  crumbs?: Crumb[]; meta?: React.ReactNode; children?: React.ReactNode;
}) {
  const path = usePathname() ?? "/";
  const scene = SCENES.find(([p]) => path.startsWith(p))?.[1] ?? "dunes";
  const aside = !!(lead || meta || children);
  return (
    <header className={cx(s.ph, s[tone])} data-deep={crumbs.length > 0 || undefined}>
      <div className={s.wrap}>
        <nav className={s.crumbs} aria-label="مسار الصفحة">
          <ol>
            {[{ href: "/", label: "الرئيسية" }, ...crumbs].map(c => (
              <li key={c.href}><Link href={c.href}>{c.label}</Link><ChevronLeft size={14} aria-hidden="true" /></li>
            ))}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <div className={s.phTop} data-two={aside || undefined}>
          <h1 className={s.h1p}>{title}</h1>
          {aside && (
            <div>
              {lead && <p className={s.phLead}>{lead}</p>}
              {meta}
              {children && <div className={s.phActions}>{children}</div>}
            </div>
          )}
        </div>
      </div>
      {!crumbs.length && <img className={s.phScene} src={`/images/site/scene-${scene}.webp`} srcSet={`/images/site/scene-${scene}-780.webp 780w, /images/site/scene-${scene}.webp 1200w`} sizes="(min-width: 760px) 30rem, 60vw" fetchPriority="high" alt="" width={1200} height={720} />}
    </header>
  );
}

/** روابط الصفحات الشقيقة في القسم نفسه. */
export function SubNav() {
  const pathname = usePathname() ?? "";
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current, a = ul?.querySelector<HTMLElement>("[aria-current]");
    if (!ul || !a) return;
    ul.scrollLeft += a.getBoundingClientRect().left + a.offsetWidth / 2 - ul.getBoundingClientRect().left - ul.clientWidth / 2;
  }, [pathname]);
  const group = GROUPS.find(g => g.links.some(l => isCurrent(pathname, l.href)));
  if (!group) return null;
  return (
    <nav className={s.subnav} aria-label={group.label}>
      <ul ref={list} className={s.wrap}>
        {group.links.map(l => (
          <li key={l.href}><Link href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined}>{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

/* ── عناصر مشتركة ── */
/** مدّة متقطعة: الباب موجود وما وراءه لم يُوثَّق بعد. */
export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className={s.empty}>
      <div className={s.emptyMark}><Mark lit={0} /></div>
      <div><p className={s.emptyTitle}>{title}</p>{children && <div className={s.body}>{children}</div>}</div>
    </div>
  );
}

export function Loading({ label = "جارٍ التحميل" }: { label?: string }) {
  return <div className={s.loading} role="status"><div className={s.loadingMark}><Mark /></div><span>{label}</span></div>;
}

export function Filters({ options, value, onChange, label, count }: {
  options: readonly string[]; value: string; onChange: (v: string) => void; label: string; count: string;
}) {
  return (
    <div className={s.filters}>
      <div role="group" aria-label={label}>
        {options.map(o => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)} className={s.chip}>{o}</button>
        ))}
      </div>
      <p aria-live="polite" className={s.small}>{count}</p>
    </div>
  );
}

/** صيغ العدد العربية الست، مختصرة إلى ما يلزم الموقع. */
export function plural(n: number, f: { zero: string; one: string; two: string; few: string; many: string }) {
  if (n === 0) return f.zero;
  if (n === 1) return f.one;
  if (n === 2) return f.two;
  const r = n % 100;
  return `${arNum(n)} ${r >= 3 && r <= 10 ? f.few : f.many}`;
}

export function Accordion({ items, name }: { items: { title: string; body: React.ReactNode }[]; name?: string }) {
  return (
    <div className={s.accordion}>
      {items.map((x, i) => (
        <details key={x.title} name={name} open={i === 0}>
          <summary><h3>{x.title}</h3><Dash /></summary>
          <div className={s.accBody}>{x.body}</div>
        </details>
      ))}
    </div>
  );
}

/** نسبة الإنجاز: نص صريح وشريط يمتلئ من اليمين. */
export function Progress({ value }: { value: unknown }) {
  const done = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className={s.progress}>
      <p><span>نسبة الإنجاز</span><span>{arNum(done)}٪</span></p>
      <div className={s.bar}><div style={{ "--done": done / 100 } as React.CSSProperties} /></div>
    </div>
  );
}

/** صورة حقيقية إن وُجدت، وإلا ملصق طباعي من اسم التصنيف بدل صورة وهمية. */
export function Cover({ src, tone = 0, text = "", className }: { src?: string; tone?: number; text?: string; className?: string }) {
  return (
    <div className={cx(s.cover, className)} data-tone={tone % 3}>
      {src ? <Photo src={src} alt="" /> : <Light text={text} />}
    </div>
  );
}

export function Facts({ items }: { items: (false | { label: string; value: React.ReactNode })[] }) {
  return (
    <dl className={s.facts}>
      {items.map(x => x && <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}
    </dl>
  );
}

export function ShareButton({ title }: { title: string }) {
  const [msg, setMsg] = useState("");
  const share = async () => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setMsg("نُسخ الرابط"); }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsg("تعذّرت المشاركة، انسخ الرابط من شريط العنوان");
    }
  };
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 4000);
    return () => clearTimeout(t);
  }, [msg]);
  return (
    <div className={s.share}>
      <button type="button" className={s.btnQuiet} onClick={share}><Share2 size={18} aria-hidden="true" /> مشاركة</button>
      <span role="status" className={s.small}>{msg}</span>
    </div>
  );
}

export interface Way { href: string; title: string; desc: string }

/** الختام الموحد: دعوة واحدة وطريقان أو ثلاثة. */
export function Closing({ title, lead, action, ways }: { title: string; lead: string; action: React.ReactNode; ways: Way[] }) {
  return (
    <section className={s.join} aria-labelledby="closing">
      <div className={cx(s.wrap, s.joinGrid)}>
        <div>
          <h2 id="closing" className={s.h2}>{title}</h2>
          <p className={s.joinLead}>{lead}</p>
          {action}
        </div>
        <ul className={s.joinList}>
          {ways.map(w => (
            <li key={w.href}><Link href={w.href}><span><strong>{w.title}</strong><span>{w.desc}</span></span><Dash /></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * يضع data-wait على ما هو أسفل الشاشة فقط، ويزيله مرة واحدة عند ظهوره.
 * من دون JavaScript أو مع تقليل الحركة يبقى كل شيء في حالته النهائية.
 */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.wait = "";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      delete el.dataset.wait;
      io.disconnect();
    }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.wait; };
  }, []);
  return ref;
}
