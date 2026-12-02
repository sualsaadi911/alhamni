"use client";
import { DocLink } from "@/components/Official";
import { Page, PageHeader, Section, SubNav, TextLink } from "@/components/site/ui";
import type { Policy } from "./policies-data";
import s from "@/components/site/site.module.css";

export default function PolicyView({ policy }: { policy: Policy }) {
  return (
    <Page>
      <PageHeader tone="navy" title={policy.title} crumbs={[{ href: "/policies", label: "اللوائح والسياسات" }]} />
      <SubNav />
      <Section>
        <div className={s.article}>
          <p className={s.summary}>{policy.content}</p>
          {policy.doc && <div className={s.panel}><h2 className={s.h3}>النص الكامل المعتمد</h2><p><DocLink docKey={policy.doc} name={policy.title} /></p></div>}
          <TextLink href="/policies">كل السياسات</TextLink>
        </div>
      </Section>
    </Page>
  );
}
