"use client";
import Link from "next/link";
import { useSite } from "@/components/site/data";
import { Closing, Empty, Page, PageHeader, Photo, Section, SectionHead, SubNav } from "@/components/site/ui";
import type { BoardMember } from "@/lib/cms-context";
import { safeImg, PLACEHOLDER_IMG } from "@/lib/official";
import s from "@/components/site/site.module.css";

const LEADERSHIP = "القيادة التنفيذية";
const BOARD = "عضو مجلس";
const initial = (name: string) => name.replace(/^(أ|د|م)\.\s*/, "").trim().charAt(0) || "ع";

function Avatar({ m }: { m: BoardMember }) {
  const img = safeImg(m.img);
  return (
    <span className={s.avatar} aria-hidden="true">
      {img !== PLACEHOLDER_IMG ? <Photo src={img} alt="" width={96} height={96} /> : initial(m.name)}
    </span>
  );
}

const Contact = ({ m }: { m: BoardMember }) => (
  <>
    {m.email && <a href={`mailto:${m.email}`} className={s.docLink}><span dir="ltr">{m.email}</span></a>}
    {m.phone && <a href={`tel:${m.phone}`} className={s.docLink}><span dir="ltr">{m.phone}</span></a>}
  </>
);

export default function Board() {
  const members = useSite().board.filter(m => m.status === "نشط");
  const leaders = members.filter(m => m.department === LEADERSHIP);
  const others = members.filter(m => !leaders.includes(m));
  const depts = [...new Set(others.map(m => m.department || BOARD))].sort((a, b) => Number(a === BOARD) - Number(b === BOARD));

  return (
    <Page>
      <PageHeader title="فريق ألهمني" lead="أعضاء مجلس الإدارة والفريق التنفيذي: فريق يعمل بشغف لتحقيق رسالة ألهمني في تنمية القدرات البشرية." />
      <SubNav />

      {!members.length && <Section><Empty title="تُنشر أسماء الفريق قريبًا" /></Section>}

      {leaders.length > 0 && (
        <Section id="leadership" label="lead">
          <SectionHead id="lead" title={LEADERSHIP} />
          <ul className={s.roles}>
            {leaders.map(m => (
              <li key={m.id} className={s.leader}>
                <Avatar m={m} />
                <div className={s.who}>
                  <strong>{m.name}</strong>
                  <span className={s.small}>{m.title}</span>
                  <p className={s.body}>{m.bio || "النبذة قيد الإضافة"}</p>
                  <Contact m={m} />
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {depts.length > 0 && (
        <Section tone="mist" label="depts">
          <SectionHead id="depts" title="اللجان" lead="لكل لجنة مسؤولها، وترتبط جميعها بالقيادة التنفيذية." />
          <div className={s.depts}>
            {depts.map(d => (
              <section key={d} className={s.dept}>
                <h3>{d === BOARD ? "أعضاء المجلس" : d}</h3>
                <ul>
                  {others.filter(m => (m.department || BOARD) === d).map(m => (
                    <li key={m.id} className={s.person}>
                      <Avatar m={m} />
                      <div className={s.who}>
                        <strong>{m.name}</strong>
                        <span className={s.small}>{m.title}</span>
                        {m.bio && <p className={s.body}>{m.bio}</p>}
                        <Contact m={m} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Section>
      )}

      <Closing title="انضم إلى الفريق" lead="الباب مفتوح لمن يريد أن يشارك بوقته وخبرته في تنمية القدرات البشرية."
        action={<Link href="/volunteer" className={s.btnLight}>تطوع معنا</Link>}
        ways={[
          { href: "/governance", title: "الحوكمة والشفافية", desc: "كيف نعمل وما نلتزم به" },
          { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" },
        ]} />
    </Page>
  );
}
