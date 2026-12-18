"use client";
import { FileText, HandHeart, Landmark, Lock, Mail, Plus, Scale, UserPlus, Wallet, type LucideIcon } from "lucide-react";
import { DocLink, useOfficial } from "@/components/Official";
import { Page, PageHeader, Section, SubNav, TextLink } from "@/components/site/ui";
import { FALLBACK_EMAIL } from "@/lib/official";
import { POLICIES } from "./policies-data";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

/** أيقونة تدل على موضوع السياسة، وما لم يُذكر هنا يأخذ أيقونة المستند. */
const ICONS: Record<string, LucideIcon> = {
  "النظام الأساسي للمبادرة": Landmark,
  "سياسة العضوية": UserPlus,
  "سياسة التبرعات والمالية": Wallet,
  "سياسة التطوع": HandHeart,
  "سياسة الخصوصية وحماية البيانات": Lock,
  "سياسة تضارب المصالح": Scale,
};

export default function Policies() {
  const email = useOfficial().email ?? FALLBACK_EMAIL;
  return (
    <Page>
      <PageHeader tone="navy" title="اللوائح والسياسات" lead="نعمل وفق لوائح وسياسات واضحة تضمن النزاهة والشفافية في كل ما نقوم به." />
      <SubNav />
      <Section label="pol">
        <div className={h.polWrap}>
          <div className={h.polSide}>
            <div>
              <h2 id="pol" className={s.h2}>ما نلتزم به</h2>
              <p className={s.lead}>ملخص كل سياسة، ومعه النص الكامل المعتمد عند نشره.</p>
            </div>
            <div className={h.contactCard}>
              <span className={h.icon}><Mail size={22} strokeWidth={1.75} aria-hidden="true" /></span>
              <strong>لاستفساراتك حول هذه اللوائح</strong>
              <a href={`mailto:${email}`} dir="ltr">{email}</a>
            </div>
            <TextLink href="/governance#documents">مكتبة اللوائح والوثائق</TextLink>
          </div>

          <div className={h.policies}>
            {POLICIES.map((p, i) => {
              const Icon = ICONS[p.title] ?? FileText;
              return (
                <details key={p.title} open={i === 0}>
                  <summary>
                    <span className={h.icon}><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                    <h3>{p.title}</h3>
                    <span className={h.toggle} aria-hidden="true"><Plus size={18} strokeWidth={2} /></span>
                  </summary>
                  <div className={h.polBody}>
                    <p>{p.content}</p>
                    {(p.doc || p.slug) && (
                      <div className={h.polFoot}>
                        {p.doc && <p className={s.docLine}><span>النص الكامل المعتمد:</span> <DocLink docKey={p.doc} name={p.title} /></p>}
                        {p.slug && <TextLink href={`/policies/${p.slug}`}>صفحة السياسة</TextLink>}
                      </div>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </Section>
    </Page>
  );
}
