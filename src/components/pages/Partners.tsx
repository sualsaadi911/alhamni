"use client";
import Link from "next/link";
import { Handshake, Mail } from "lucide-react";
import { Dash } from "@/components/site/Bloom";
import { Steps } from "@/components/site/blocks";
import { useOrg } from "@/components/site/data";
import { useOfficial } from "@/components/Official";
import { realImg } from "@/components/site/content";
import { Closing, Page, PageHeader, Photo, Section, SectionHead, SubNav, cx } from "@/components/site/ui";
import { FALLBACK_EMAIL, safeUrl } from "@/lib/official";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

export default function Partners() {
  const o = useOfficial();
  const { programs } = useOrg();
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
          <div className={h.honest}>
            <span className={h.icon} aria-hidden="true"><Handshake size={26} /></span>
            <div>
              <h3>تُنشر أسماء الشركاء وشعاراتهم بعد اعتمادها</h3>
              <p>لا نعرض اسم جهة أو شعارها قبل موافقتها الموثقة. وإن كانت جهتك تشاركنا الغاية، فالباب مفتوح.</p>
              <div className={h.honestActs}><a href={mail} className={s.btn}><Mail size={18} aria-hidden="true" /> مراسلة فريق الشراكات</a></div>
            </div>
          </div>
        )}
      </Section>

      <Section tone="mist" label="how">
        <SectionHead id="how" title="كيف تبدأ الشراكة" />
        <Steps onMist label="خطوات الشراكة" items={[
          { title: "راسل فريق الشراكات", desc: "عرّفنا بجهتك وما تودّ أن تشاركنا فيه." },
          { title: "نتعرّف على أهدافكم", desc: "نبحث معًا أين يلتقي عملكم بغاية الجمعية." },
          { title: "نتفق على شكل الشراكة", desc: "ونوثّقها باتفاق يعتمده الطرفان." },
          { title: "نعلنها بعد الاعتماد", desc: "يظهر اسم جهتك وشعارها هنا بموافقتكم." },
        ]} />
      </Section>

      <Section label="programs">
        <SectionHead id="programs" title="برامج يمكن أن تكون جزءًا منها" lead="ثلاثة برامج رئيسية لتنمية قدرات الشباب." href="/programs" link="كل البرامج" />
        <ul className={h.doors}>
          {programs.map(p => (
            <li key={p.slug}>
              <Link href={p.href} className={cx(h.card)}>
                <span className={h.chip}>{p.kind}</span>
                <h3>{p.name}</h3>
                <p className={h.desc}>{p.desc}</p>
                <span className={h.more}>تعرّف على البرنامج <Dash /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Closing title="كن شريكًا معنا" lead="انضم إلى قائمة شركائنا وكن جزءًا من التغيير المجتمعي الإيجابي."
        action={<a href={mail} className={s.btn}><Mail size={18} aria-hidden="true" /> مراسلة فريق الشراكات</a>}
        ways={[
          { href: "/projects", title: "المشاريع", desc: "ما ننفّذه وما نخطط له" },
          { href: "/governance", title: "الحوكمة والشفافية", desc: "المعايير والقوائم والوثائق" },
          { href: "/contact", title: "تواصل معنا", desc: "نموذج الرسائل وقنوات التواصل" },
        ]} />
    </Page>
  );
}
