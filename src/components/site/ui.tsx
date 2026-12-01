"use client";
import { useEffect, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronLeft, Share2 } from "lucide-react";
import { Batten, Crown, Motif, motifFor, motifOf } from "./Motif";
import { useBrand } from "./data";
import { GROUPS, isCurrent } from "./nav";
import { arNum } from "./content";
import { session } from "./session";
import s from "./site.module.css";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** غلاف كل صفحة عامة: يمرر ألوان الهوية من إعدادات الجمعية. */
export function Page({ children }: { children: React.ReactNode }) {
  return <div className={s.site} style={useBrand()}>{children}</div>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={s.textLink}>
      <span>{children}</span><ArrowLeft size={18} aria-hidden="true" />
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

export function PageHeader({ title, lead, tone = "mist", crumbs = [], meta, children }: {
  title: string; lead?: React.ReactNode; tone?: "mist" | "sky" | "navy";
  crumbs?: Crumb[]; meta?: React.ReactNode; children?: React.ReactNode;
}) {
  const kind = motifFor(usePathname() ?? "/");
  const [draw] = useState(() => !session.navigated);
  return (
    <header className={cx(s.ph, s[tone])}>
      <Crown />
      <div className={cx(s.wrap, s.phGrid)}>
        <div className={s.phText}>
          <nav className={s.crumbs} aria-label="مسار الصفحة">
            <ol>
              {[{ href: "/", label: "الرئيسية" }, ...crumbs].map(c => (
                <li key={c.href}><Link href={c.href}>{c.label}</Link><ChevronLeft size={14} aria-hidden="true" /></li>
              ))}
              <li aria-current="page">{title}</li>
            </ol>
          </nav>
          <h1 className={s.h1p}>{title}</h1>
          {lead && <p className={s.phLead}>{lead}</p>}
          {meta}
          {children && <div className={s.phActions}>{children}</div>}
        </div>
        <ViewTransition name={`motif-${kind}`} share="door" default="none">
          <div className={s.phPanel}><Motif kind={kind} paint draw={draw} className={s.phMark} /></div>
        </ViewTransition>
      </div>
      <Batten className={s.phBar} />
    </header>
  );
}

/** روابط الصفحات الشقيقة في القسم نفسه. */
export function SubNav() {
  const pathname = usePathname() ?? "";
  const group = GROUPS.find(g => g.links.some(l => isCurrent(pathname, l.href)));
  if (!group) return null;
  return (
    <nav className={s.subnav} aria-label={group.label}>
      <ul className={s.wrap}>
        {group.links.map(l => (
          <li key={l.href}><Link href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined}>{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

/* ── عناصر مشتركة ── */
export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  const kind = motifFor(usePathname() ?? "/");
  return (
    <div className={s.empty}>
      <div className={s.emptyPanel}><Motif kind={kind} /></div>
      <div><p className={s.emptyTitle}>{title}</p>{children && <div className={s.body}>{children}</div>}</div>
    </div>
  );
}

export function Loading({ label = "جارٍ التحميل" }: { label?: string }) {
  return <div className={s.loading} role="status"><Motif kind="sun" className={s.loadingMark} /><span>{label}</span></div>;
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
          <summary><h3>{x.title}</h3><ChevronDown size={20} aria-hidden="true" /></summary>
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

/** صورة حقيقية إن وُجدت، وإلا غلاف من زخرفة التصنيف بدل صورة وهمية. */
export function Cover({ src, tone = 0, text = "", className }: { src?: string; tone?: number; text?: string; className?: string }) {
  return (
    <div className={cx(s.cover, className)} data-tone={tone % 3}>
      {src ? <Photo src={src} alt="" /> : <Motif kind={motifOf(text)} className={s.coverMark} />}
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
  const kind = motifFor(usePathname() ?? "/");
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
            <li key={w.href}>
              <Link href={w.href}><span><strong>{w.title}</strong><span>{w.desc}</span></span><ArrowLeft size={22} aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
        <div className={s.joinPanel}><Motif kind={kind} paint /></div>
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
