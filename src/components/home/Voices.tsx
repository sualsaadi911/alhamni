"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { arNum, realImg } from "@/components/site/content";
import { Photo, TextLink, cx } from "@/components/site/ui";
import { safeUrl } from "@/lib/official";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

function Voices() {
  const stories = useOfficial().list("stories");
  const [idx, setIdx] = useState(0);
  const story = stories[idx] ?? stories[0];
  const move = (d: number) => setIdx((idx + d + stories.length) % stories.length);
  const img = realImg(story?.image);
  return (
    <section className={h.voices} aria-labelledby="home-voices">
      <h2 id="home-voices" className={s.h2}>أصوات من المجتمع</h2>
      {story ? (
        <>
          <figure aria-live="polite">
            <blockquote className={h.quote}>{story.text}</blockquote>
            <figcaption className={s.cite}>
              {img && <Photo src={img} alt="" width={64} height={64} />}
              <span><strong>{story.name}</strong>{story.role && <span>{story.role}</span>}</span>
            </figcaption>
          </figure>
          {stories.length > 1 && (
            <div className={s.pager}>
              <button type="button" onClick={() => move(-1)} aria-label="القصة السابقة"><ChevronRight size={22} aria-hidden="true" /></button>
              <span>{arNum(idx + 1)} من {arNum(stories.length)}</span>
              <button type="button" onClick={() => move(1)} aria-label="القصة التالية"><ChevronLeft size={22} aria-hidden="true" /></button>
            </div>
          )}
        </>
      ) : (
        <>
          <p className={s.lead}>قصص المستفيدين قيد التوثيق. هذه المساحة لمن شاركوا معنا، ولا تُنشر قصة إلا بموافقة صاحبها.</p>
          <TextLink href="/contact">شاركنا قصتك</TextLink>
        </>
      )}
    </section>
  );
}

function Partners() {
  const partners = useOfficial().list("partners").filter(p => realImg(p.logo));
  return (
    <section className={h.partners} aria-labelledby="home-partners">
      <h2 id="home-partners" className={s.h2}>شركاؤنا وداعمونا</h2>
      {partners.length > 0 ? (
        <ul className={s.partners}>
          {partners.map(p => {
            const logo = <Photo src={p.logo} alt={p.name} width={160} height={64} />;
            const url = safeUrl(p.url);
            return <li key={p.name}>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{logo}</a> : logo}</li>;
          })}
        </ul>
      ) : <p className={s.lead}>شعارات الشركاء تُنشر بعد اعتمادها. وإن كانت جهتك تشاركنا الغاية، فالباب مفتوح.</p>}
      <TextLink href="/partners">كن شريكًا</TextLink>
    </section>
  );
}

export default function Community() {
  return <div className={cx(s.white, h.community)}><div className={cx(s.wrap, h.communityGrid)}><Voices /><Partners /></div></div>;
}
