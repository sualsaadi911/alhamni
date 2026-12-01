"use client";
import { Mail } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { realImg } from "@/components/site/content";
import { Closing, Empty, Page, PageHeader, Photo, Section, SectionHead, SubNav } from "@/components/site/ui";
import { FALLBACK_EMAIL, safeUrl } from "@/lib/official";
import s from "@/components/site/site.module.css";

export default function Partners() {
  const o = useOfficial();
  const mail = `mailto:${o.email ?? FALLBACK_EMAIL}`;
  const partners = o.list("partners").filter(p => realImg(p.logo));
  return (
    <Page>
      <PageHeader title="شركاؤنا" tone="sky" lead="نفخر بشراكاتنا مع مؤسسات وأفراد يؤمنون بقيمة العطاء ودعم المجتمع.">
        <a href={mail} className={s.btn}><Mail size={18} aria-hidden="true" /> مراسلة فريق الشراكات</a>
      </PageHeader>
      <SubNav />

      <Section label="list">
        <SectionHead id="list" title="الشركاء والداعمون" />
        {partners.length ? (
          <ul className={s.partners}>
            {partners.map(p => {
              const url = safeUrl(p.url);
              const logo = <><Photo src={p.logo} alt={p.name} width={160} height={64} />{p.type && <span className={s.partnerType}>{p.type}</span>}</>;
              return <li key={p.name}>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{logo}</a> : <div>{logo}</div>}</li>;
            })}
          </ul>
        ) : (
          <Empty title="تُنشر أسماء الشركاء وشعاراتهم بعد اعتمادها">
            <p>لا نعرض اسم جهة أو شعارها قبل موافقتها الموثقة. وإن كانت جهتك تشاركنا الغاية، فالباب مفتوح.</p>
          </Empty>
        )}
      </Section>

      <Closing title="كن شريكًا معنا" lead="انضم إلى قائمة شركائنا وكن جزءًا من التغيير المجتمعي الإيجابي."
        action={<a href={mail} className={s.btnLight}><Mail size={18} aria-hidden="true" /> مراسلة فريق الشراكات</a>}
        ways={[
          { href: "/projects", title: "المشاريع", desc: "ما ننفّذه وما نخطط له" },
          { href: "/governance", title: "الحوكمة والشفافية", desc: "المعايير والقوائم والوثائق" },
          { href: "/contact", title: "تواصل معنا", desc: "نموذج الرسائل وقنوات التواصل" },
        ]} />
    </Page>
  );
}
