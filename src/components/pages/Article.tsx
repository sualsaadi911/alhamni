"use client";
import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, Empty, Loading, Page, PageHeader, Photo, Section, SectionHead, ShareButton } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const inline = (text: string) => text.split(/\*\*(.*?)\*\*/).map((p, i) => i % 2 ? <strong key={i}>{p}</strong> : p);

/** صيغة المحرر الحالية: ## للعناوين، و- للقوائم، و** للتشديد. */
function Content({ text }: { text: string }) {
  return (text ?? "").split(/\r?\n\s*\r?\n/).map((block, i) => {
    const para = block.trim();
    if (!para) return null;
    if (para.startsWith("## ")) return <h2 key={i}>{para.slice(3)}</h2>;
    if (para.startsWith("- ")) return <ul key={i}>{para.split("\n").filter(l => l.startsWith("- ")).map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
    return <p key={i}>{inline(para)}</p>;
  });
}

function Slides({ images, title }: { images: string[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: -d * ref.current.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (images.length === 1) return <Photo src={images[0]} alt={title} className={s.articleImg} eager />;
  return (
    <div role="group" aria-label="صور الخبر">
      <div ref={ref} className={s.slides} tabIndex={0}>
        {images.map((src, i) => <Photo key={src} src={src} alt={`${title}، صورة ${i + 1}`} className={s.articleImg} eager={i === 0} />)}
      </div>
      <div className={s.pager}>
        <button type="button" onClick={() => move(-1)} aria-label="الصورة السابقة"><ChevronRight size={22} aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} aria-label="الصورة التالية"><ChevronLeft size={22} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default function Article({ id }: { id: string }) {
  const { news, loaded } = useSite();
  const a = news.find(x => x.id === id);
  if (!a) return (
    <Page>
      {loaded
        ? <><PageHeader title="الخبر غير موجود" crumbs={[{ href: "/news", label: "الأخبار" }]}><Link href="/news" className={s.btn}>كل الأخبار</Link></PageHeader><Section><Empty title="ربما أُزيل الخبر أو تغيّر رابطه" /></Section></>
        : <Loading />}
    </Page>
  );
  const images = (a.images?.length ? a.images : [a.img]).map(x => realImg(x)).filter(x => !!x) as string[];
  const related = news.filter(x => x.id !== a.id && x.category === a.category).slice(0, 3);
  const others = related.length ? related : news.filter(x => x.id !== a.id).slice(0, 3);

  return (
    <Page>
      <article>
        <PageHeader title={a.title} crumbs={[{ href: "/news", label: "الأخبار" }]}
          meta={<p className={s.meta}><span>{a.category}</span><span>{a.date}</span><span>{a.author}</span><span>وقت القراءة: {a.readTime}</span></p>} />
        <Section>
          <div className={s.article}>
            <p className={s.summary}>{a.summary}</p>
            {images.length > 0 && <Slides images={images} title={a.title} />}
            <div className={s.prose}><Content text={a.content} /></div>
            {a.tags?.length > 0 && <ul className={s.tags} aria-label="الوسوم">{a.tags.map(t => <li key={t}>#{t}</li>)}</ul>}
            <ShareButton title={a.title} />
          </div>
        </Section>
      </article>

      {others.length > 0 && (
        <Section tone="mist" label="related">
          <SectionHead id="related" title={related.length ? "أخبار ذات صلة" : "أخبار أخرى"} href="/news" link="كل الأخبار" />
          <ul className={s.newsList}>
            {others.map((n, i) => (
              <li key={n.id}>
                <Link href={`/news/${n.id}`}>
                  <Cover src={realImg(n.images?.[0] || n.img)} tone={i} text={n.category} />
                  <div><p className={s.meta}><span>{n.category}</span><span>{n.date}</span></p><h3>{n.title}</h3></div>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  );
}
