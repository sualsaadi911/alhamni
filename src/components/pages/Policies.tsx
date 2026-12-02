"use client";
import { DocLink, useOfficial } from "@/components/Official";
import { Accordion, Page, PageHeader, Section, SubNav, TextLink } from "@/components/site/ui";
import { FALLBACK_EMAIL } from "@/lib/official";
import { POLICIES } from "./policies-data";
import s from "@/components/site/site.module.css";

export default function Policies() {
  const email = useOfficial().email ?? FALLBACK_EMAIL;
  return (
    <Page>
      <PageHeader tone="navy" title="اللوائح والسياسات" lead="نعمل وفق لوائح وسياسات واضحة تضمن النزاهة والشفافية في كل ما نقوم به." />
      <SubNav />
      <Section className={s.split} label="pol">
        <div className={s.sticky}>
          <h2 id="pol" className={s.h2}>ما نلتزم به</h2>
          <p className={s.lead}>ملخص كل سياسة، ومعه النص الكامل المعتمد عند نشره.</p>
          <p className={s.body} style={{ marginTop: "1.25rem" }}>لاستفساراتك حول هذه اللوائح، راسلنا على <a href={`mailto:${email}`} dir="ltr" className={s.inlineLink}>{email}</a></p>
        </div>
        <Accordion items={POLICIES.map(p => ({
          title: p.title,
          body: (
            <>
              <p>{p.content}</p>
              {p.doc && <p className={s.docLine}><span>النص الكامل المعتمد:</span> <DocLink docKey={p.doc} name={p.title} /></p>}
              {p.slug && <TextLink href={`/policies/${p.slug}`}>صفحة السياسة</TextLink>}
            </>
          ),
        }))} />
      </Section>
    </Page>
  );
}
