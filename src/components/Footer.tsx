"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { useBrand } from "@/components/site/data";
import { GROUPS } from "@/components/site/nav";
import { ORG } from "@/components/site/org";
import { SOCIAL, arYear } from "@/components/site/content";
import { FALLBACK_EMAIL, FALLBACK_PHONE } from "@/lib/official";
import s from "@/components/site/chrome.module.css";

const COLUMNS = [
  ...GROUPS.map(g => ({ title: g.label, links: g.links })),
  { title: "تواصل", links: [{ href: "/contact", label: "تواصل معنا" }, { href: "/donate", label: "ساهم معنا" }] },
];

export default function Footer() {
  const pathname = usePathname();
  const o = useOfficial();
  const brand = useBrand();
  const email = o.email ?? FALLBACK_EMAIL, phone = o.phone || FALLBACK_PHONE;
  if (pathname?.startsWith("/dashboard")) return null;

  return (
    <footer className={s.footer} style={brand}>
      <div className={s.footInner}>
        <div className={s.footTop}>
          <div className={s.footAbout}>
            <Link href="/" aria-label="ألهمني، الصفحة الرئيسية"><img src="/logo-wide-white.png" alt="" width={639} height={270} loading="lazy" /></Link>
            <strong className={s.footName}>{ORG.name}</strong>
            <p className={s.footSlogan}>{ORG.slogan}</p>
            <p>{ORG.brief}</p>
            <Link href="/donate" className={s.footDonate}><Heart size={17} fill="currentColor" aria-hidden="true" /> ساهم بعطائك</Link>
          </div>
          <nav className={s.footNav} aria-label="روابط التذييل">
            {COLUMNS.map(c => (
              <div key={c.title}>
                <h2>{c.title}</h2>
                <ul>{c.links.map(l => <li key={l.href}><Link href={l.href} prefetch={false}>{l.label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        <address className={s.footContact}>
          <div><span>البريد</span><a href={`mailto:${email}`} dir="ltr">{email}</a></div>
          <div><span>الهاتف</span><a href={`tel:${phone.replace(/\s/g, "")}`} dir="ltr">{phone}</a></div>
          {SOCIAL.map(x => <div key={x.href}><span>{x.label}</span><a href={x.href} target="_blank" rel="noopener noreferrer" dir="ltr">{x.handle}</a></div>)}
          <div><span>حساب التواصل</span><p dir="ltr">{ORG.handle}</p></div>
          <div><span>الموقع</span><p>{[o.nationalAddress, o.city, "المملكة العربية السعودية"].filter(Boolean).join("، ")}</p></div>
        </address>

        <div className={s.legal}>
          <p>© <span suppressHydrationWarning>{arYear(new Date().getFullYear())}</span> جمعية ألهمني. جميع الحقوق محفوظة. طُوِّر بواسطة فرق الدعم الفني بجمعية ألهمني.</p>
          <ul>
            <li>رقم الترخيص: <bdi dir="ltr">{o.license}</bdi></li>
            <li>الرقم الوطني الموحد: <bdi dir="ltr">{ORG.unified}</bdi></li>
            <li><Link href="/policies/privacy">سياسة الخصوصية</Link></li>
            <li><Link href="/governance/report">الإبلاغ عن مخالفة</Link></li>
            <li><a href="https://commons.wikimedia.org/wiki/File:Riyadh_Skyline.jpg" target="_blank" rel="noopener noreferrer">صورة الواجهة: <bdi dir="ltr">B.alotaby, CC BY-SA 4.0</bdi></a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
