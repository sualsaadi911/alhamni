"use client";
import { useState } from "react";
import Link from "next/link";
import { Palette, Search, Send } from "lucide-react";
import { useOrg } from "@/components/site/data";
import { Dash } from "@/components/site/Bloom";
import { realImg } from "@/components/site/content";
import { Empty, Filters, Loading, Page, PageHeader, Photo, Section, SubNav, plural } from "@/components/site/ui";
import { useServices } from "@/lib/services-context";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const ALL = "الكل";
const COUNT = { zero: "لا توجد نتائج", one: "خدمة واحدة", two: "خدمتان", few: "خدمات", many: "خدمة" };

/** توحيد الهمزات والتاء المربوطة والتشكيل حتى يجد الزائر ما كتبه. */
const fold = (t: string) => t.replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();

export default function Services() {
  const { designService } = useOrg().identity;
  const { services, loading } = useServices();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(ALL);
  const active = services.filter(x => x.isActive);
  const categories = [ALL, ...new Set(active.map(x => x.category))];
  const cat = categories.includes(filter) ? filter : ALL;
  const q = fold(search.trim());
  const shown = active.filter(x => (cat === ALL || x.category === cat) && (!q || fold(`${x.title} ${x.description}`).includes(q)));

  return (
    <Page>
      <PageHeader title="خدماتنا" tone="sky" lead="خدمات متنوعة يقدمها فريق ألهمني. اطلب ما تحتاجه وسنتواصل معك." />
      <SubNav />
      <Section tone="mist">
        {loading ? <Loading label="جارٍ تحميل الخدمات" /> : !active.length ? (
          <div className={h.govStack}>
            <div className={h.honest}>
              <span className={h.icon} aria-hidden="true"><Send size={24} /></span>
              <div>
                <h2 className={s.srOnly}>الخدمات</h2>
                <h3>لا توجد خدمات منشورة حاليًا</h3>
                <p>تظهر الخدمات هنا فور إتاحتها. وحتى ذلك الحين، اكتب لنا ما تحتاجه وسنخبرك بما يمكن تقديمه.</p>
                <div className={h.honestActs}><Link href="/contact" className={s.btn}>اكتب لنا ما تحتاجه</Link></div>
              </div>
            </div>
            <Link href="/contact" className={`${h.card} ${h.wideCard}`}>
              <span className={h.icon} aria-hidden="true"><Palette size={24} /></span>
              <span><span className={h.chip}>خدمة إضافية</span><strong className={h.title}>{designService}</strong></span>
              <Dash />
            </Link>
          </div>
        ) : (
          <>
            <div className={s.search}>
              <Search size={18} aria-hidden="true" />
              <input type="search" aria-label="البحث في الخدمات" placeholder="ابحث عن خدمة" value={search} onChange={e => setSearch(e.target.value)} className={s.input} />
            </div>
            <Filters label="تصفية الخدمات حسب المجال" options={categories} value={cat} onChange={setFilter} count={plural(shown.length, COUNT)} />
            {shown.length ? (
              <ul className={s.services}>
                {shown.map(x => {
                  const img = realImg(x.image);
                  return (
                    <li key={x.id}>
                      <Link href={`/services/${x.id}`} className={s.service}>
                        {img && <Photo src={img} alt="" className={s.servicePhoto} />}
                        <p className={s.meta}><span>{x.category}</span></p>
                        <h2 className={s.h3}>{x.icon && <span aria-hidden="true">{x.icon} </span>}{x.title}</h2>
                        <p className={`${s.body} ${s.clamp}`}>{x.description}</p>
                        <span className={s.cardMore}>طلب الخدمة <Dash /></span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty title="لا توجد خدمة تطابق بحثك">
                <button type="button" className={s.btnQuiet} onClick={() => { setSearch(""); setFilter(ALL); }}>عرض كل الخدمات</button>
              </Empty>
            )}
          </>
        )}
      </Section>
    </Page>
  );
}
