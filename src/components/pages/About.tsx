"use client";
import Link from "next/link";
import { IdentityCard, useOfficial } from "@/components/Official";
import { Motif, type MotifKind } from "@/components/site/Motif";
import { MISSION, VISION, arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Closing, Page, PageHeader, Photo, Section, SectionHead, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const TIMELINE = [
  { year: "٢٠٢٠", title: "انطلاق المبادرة", desc: "انطلقت رحلة التطوع ضمن إمكانيات محدودة في مجالات الإرشاد والتوجيه، بهدف حل التحديات المشتركة بين الطلاب." },
  { year: "٢٠٢١", title: "أول كتيب للطلاب الملهمين", desc: "إطلاق أول كتيب يتضمن أفضل الطرق والممارسات الدراسية لرفع الأداء الأكاديمي، مع إضافة مقالات تنموية توجيهية." },
  { year: "٢٠٢٢", title: "الكتيب الثاني: المذاكرة الاحترافية", desc: "إطلاق الكتيب الثاني الذي يتناول أفضل طرق المذاكرة وفق أنماط الشخصيات، مع لقاءات وجلسات حوارية ملهمة." },
  { year: "٢٠٢٣", title: "كتاب سنة الامتياز", desc: "إطلاق أول كتاب لتجارب الطلاب خلال سنة الامتياز، وتم تبنيه في جامعة الملك سعود للعلوم الصحية." },
  { year: "٢٠٢٤", title: "انطلاقة جديدة بدعم مؤسسة مسك", desc: "بدعم كبير من مؤسسة مسك، انطلقت ألهمني مجددًا مع فريق عمل مبدع وأهداف راسخة، بتركيز على تنمية القدرات البشرية لدى الشباب." },
];

const VALUE_ART: MotifKind[] = ["sun", "flower", "braid", "palm"];

const GOALS = [
  { title: "التوجيه المعرفي", desc: "نشارك تجارب ناجحة وقصص إلهام لتوجه الأفراد في رحلتهم وفق بروتوكولات والنماذج المعرفية." },
  { title: "خلق بيئة داعمة", desc: "توفير بيئة تحفز وتشجع فئة الشباب وتدعمهم في رحلة السعي لتحقيق أهدافهم." },
  { title: "تنمية المهارات", desc: "تقديم برامج تدريبية وورش عمل تهدف إلى تطوير المهارات الأساسية والمهنية لدى الشباب." },
];

const VALUES = [
  { title: "التعليم", desc: "نسعى لتمكين الأفراد عبر توفير فرص التعلم والتطوير المستمر." },
  { title: "الإلهام", desc: "نسعى لإلهام الأفراد وتشجيعهم على تحقيق أهدافهم الشخصية والمهنية." },
  { title: "التوجيه والإرشاد", desc: "تقديم التوجيه للأفراد لمساعدتهم على تطوير مهاراتهم واتخاذ قرارات فعالة." },
  { title: "التمكين", desc: "نهدف إلى تمكين الشباب وزيادة المعرفة لديهم لبناء مستقبلهم المهني وبلوغ طموحاتهم." },
];

export default function About() {
  const { stats } = useOfficial();
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <Page>
      <PageHeader title="عن مبادرة ألهمني"
        lead="مبادرة تطوعية تهدف لتنمية القدرات البشرية. نُلهم الشباب ونُمكّنهم من صنع التغيير." />

      <Section label="story" className={s.split}>
        <Photo src={img ?? "/images/home/riyadh-portrait.webp"} width={900} height={1297} className={cx(s.aboutPhoto, !img && s.storyPhoto)}
          alt={img ? settings.siteName : "أحياء الرياض عند الفجر، صورة تعبيرية"} />
        <div className={s.stack}>
          <h2 id="story" className={s.h2}>نبذة عن المبادرة</h2>
          <p className={s.story}>مبادرة ألهمني هي مبادرة تطوعية تهدف لتنمية القدرات البشرية، انطلقت عام ٢٠٢٠ بفكرة تهدف إلى حل بعض التحديات المشتركة بين الطلاب.</p>
          <div className={s.prose}>
            <p>نحن لا نقدم حلولًا نظرية فقط، بل نخلق بيئة تحفز الشباب على التطور وتحقيق طموحاتهم، من مشاركة تجارب النجاح إلى بناء مجتمعات داعمة. في ٢٠٢٤ توسعنا بدعم من مؤسسة مسك مع فريق عمل مبدع وأهداف راسخة لدعم الشباب.</p>
          </div>
        </div>
      </Section>

      <section className={s.creedPair} aria-label="الرؤية والرسالة">
        <div><Motif kind="sun" paint /><h2>رؤيتنا</h2><p>{VISION}</p></div>
        <div><Motif kind="palm" paint /><h2>رسالتنا</h2><p>{MISSION}</p></div>
      </section>

      <Section label="goals">
        <SectionHead id="goals" title="الأهداف الاستراتيجية" />
        <ul className={s.goals}>
          {GOALS.map(g => <li key={g.title}><h3 className={s.h3}>{g.title}</h3><p className={s.body}>{g.desc}</p></li>)}
        </ul>
      </Section>

      <Section tone="mist" label="values" className={s.split}>
        <div><h2 id="values" className={s.h2}>قيمنا</h2><p className={s.lead}>أربع قيم تحكم ما نقدّمه وكيف نقدّمه.</p></div>
        <ul className={s.values}>
          {VALUES.map((v, i) => (
            <li key={v.title}>
              <Motif kind={VALUE_ART[i]} paint />
              <div><h3 className={s.h3}>{v.title}</h3><p className={s.body}>{v.desc}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="journey" className={s.split}>
        <div className={s.sticky}>
          <h2 id="journey" className={s.h2}>رحلة ألهمني</h2>
          <p className={s.lead}>
            {stats.beneficiaries ? `من فكرة صغيرة إلى مبادرة استفاد منها ${arNum(stats.beneficiaries)} مستفيد` : "من فكرة صغيرة إلى مبادرة يمتد أثرها"}
          </p>
        </div>
        <ol className={s.timeline}>
          {TIMELINE.map(t => (
            <li key={t.year}>
              <div><p className={s.year}>{t.year}</p><h3 className={s.h3}>{t.title}</h3><p className={s.body}>{t.desc}</p></div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="mist"><IdentityCard /></Section>

      <Closing title="أنت جزء من هذه الرسالة" lead="انضم إلينا كمتطوع أو تابعنا على منصات التواصل."
        action={<Link href="/volunteer" className={s.btnLight}>تطوع معنا</Link>}
        ways={[
          { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" },
          { href: "/board", title: "فريق ألهمني", desc: "تعرّف على القيادة واللجان" },
          { href: "/governance", title: "الحوكمة والشفافية", desc: "كيف نعمل وما نلتزم به" },
        ]} />
    </Page>
  );
}
