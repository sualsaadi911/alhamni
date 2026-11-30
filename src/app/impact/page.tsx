"use client";
import { DocLink, Pending, useOfficial } from "@/components/Official";
import { PLACEHOLDER_IMG, safeUrl } from "@/lib/official";

const Img = ({ src, alt, cls }: { src?: string; alt: string; cls: string }) => (
  <img src={safeUrl(src) ?? PLACEHOLDER_IMG} alt={alt} loading="lazy" className={cls} />
);

function Section({ id, title, count, children }: { id: string; title: string; count: number; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-28">
      <h2 className="text-2xl font-black mb-6 text-slate-900">{title}</h2>
      {count ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{children}</div> : <Pending text="يُضاف المحتوى الموثق قريباً" />}
    </section>
  );
}

export default function ImpactPage() {
  const o = useOfficial();
  const gallery = o.list("gallery"), books = o.list("books"), stories = o.list("stories");
  const certs = o.list("testimonials"), media = o.list("media"), awards = o.list("awards");
  return (
    <div>
      <div className="page-hero">
        <div className="container relative">
          <span className="section-label">أثرنا</span>
          <h1 className="page-hero-title">إثبات الأثر</h1>
          <p className="page-hero-subtitle">محتوى موثق من فعاليات الجمعية وإصداراتها ومستفيديها</p>
        </div>
      </div>
      <div className="section container">
        <Section id="gallery" title="صور الفعاليات والورش" count={gallery.length}>
          {gallery.map((g, i) => (
            <figure key={i} className="card overflow-hidden">
              <Img src={g.image} alt={g.title} cls="w-full h-52 object-cover" />
              <figcaption className="p-5 font-bold text-slate-800">{g.title}<span className="block text-xs text-slate-400 mt-1">{[g.place, g.date].filter(Boolean).join(" · ")}</span></figcaption>
            </figure>
          ))}
        </Section>
        <Section id="books" title="الكتب والكتيبات" count={books.length}>
          {books.map((b, i) => (
            <div key={i} className="card overflow-hidden">
              <Img src={b.cover} alt={`غلاف ${b.title}`} cls="w-full h-64 object-contain bg-slate-50" />
              <div className="p-5">
                <h3 className="font-black text-slate-900">{b.title} {b.year && <span className="text-xs text-slate-400">({b.year})</span>}</h3>
                <p className="text-sm text-slate-500 my-3">{b.desc}</p>
                <DocLink href={safeUrl(b.file)} label="تحميل" />
              </div>
            </div>
          ))}
        </Section>
        <Section id="stories" title="قصص نجاح المستفيدين" count={stories.length}>
          {stories.map((s, i) => (
            <div key={i} className="card p-6">
              {s.image && <Img src={s.image} alt={s.name} cls="w-14 h-14 rounded-2xl object-cover mb-4" />}
              <p className="text-sm leading-loose text-slate-600 whitespace-pre-wrap">{s.text}</p>
              <p className="font-black text-slate-900 mt-4">{s.name}<span className="block text-xs text-slate-400">{s.role}</span></p>
            </div>
          ))}
        </Section>
        <Section id="certificates" title="الشهادات الموثقة" count={certs.length}>
          {certs.map((c, i) => (
            <div key={i} className="card p-6">
              <h3 className="font-black text-slate-900">{c.title}</h3>
              <p className="text-xs text-slate-500 my-2">{[c.issuer, c.number, c.date].filter(Boolean).join(" · ")}</p>
              <DocLink href={safeUrl(c.file)} />
            </div>
          ))}
        </Section>
        <Section id="media" title="التغطيات الإعلامية" count={media.length}>
          {media.map((m, i) => (
            <div key={i} className="card p-6">
              <p className="text-xs text-slate-400 mb-2">{[m.source, m.date].filter(Boolean).join(" · ")}</p>
              <h3 className="font-black text-slate-900">{safeUrl(m.url)
                ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{m.title}</a> : m.title}</h3>
            </div>
          ))}
        </Section>
        <Section id="awards" title="الجوائز" count={awards.length}>
          {awards.map((a, i) => (
            <div key={i} className="card p-6">
              {a.image && <Img src={a.image} alt={a.title} cls="w-full h-40 object-contain mb-4" />}
              <h3 className="font-black text-slate-900">{a.title}</h3>
              <p className="text-xs text-slate-500 mt-2">{[a.issuer, a.year].filter(Boolean).join(" · ")}</p>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}
