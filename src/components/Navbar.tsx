"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, LayoutDashboard, LogIn, Menu, UserCircle, UserPlus, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useBrand, useNavLabel } from "@/components/site/data";
import { GROUPS, NAV, isCurrent, type NavGroup } from "@/components/site/nav";
import s from "@/components/site/chrome.module.css";

function Dropdown({ group, pathname }: { group: NavGroup; pathname: string }) {
  const label = useNavLabel();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div ref={ref} className={s.group}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus(); } }}>
      <button ref={button} type="button" className={s.link} aria-expanded={open} aria-controls={`menu-${group.id}`}
        data-current={group.links.some(l => isCurrent(pathname, l.href)) || undefined} onClick={() => setOpen(!open)}>
        {group.label}<ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id={`menu-${group.id}`} className={s.menu} data-open={open || undefined}>
        <ul>
          {group.links.map(l => (
            <li key={l.href}>
              <Link href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                {label(l)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname() ?? "/";
  const { user } = useAuth();
  const brand = useBrand();
  const label = useNavLabel();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let y = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      setScrolled(now > 16);
      // ينسحب الشريط مع القراءة نزولًا ويعود مع أول صعود. التركيز والقائمة المفتوحة يبقيانه
      if (Math.abs(now - y) > 6) {
        const busy = bar.current?.matches(":focus-within") || bar.current?.querySelector("[data-open]");
        setAway(now > y && now > 480 && !busy);
        y = now;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = sheet.current;
    if (!el || !open) return;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    // عند الانتقال إلى عرض الحاسوب تُغلق القائمة حتى لا تبقى الصفحة مقفلة
    const wide = matchMedia("(min-width: 78rem)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    return () => { el.close(); document.documentElement.style.overflow = ""; wide.removeEventListener("change", close); };
  }, [open]);

  if (pathname.startsWith("/dashboard")) return null;

  const account = user
    ? [{ href: "/account", label: "حسابي", Icon: UserCircle }, { href: "/dashboard", label: "لوحة التحكم", Icon: LayoutDashboard }]
    : [{ href: "/register", label: "تسجيل", Icon: UserPlus }, { href: "/login", label: "دخول", Icon: LogIn }];
  const current = (href: string) => isCurrent(pathname, href) ? "page" as const : undefined;

  const clear = pathname === "/" && !scrolled;

  return (
    <div className={s.chrome} style={brand}>
      <a href="#content" className={s.skip}>تخطَّ إلى المحتوى</a>
      <header ref={bar} className={s.bar} data-clear={clear || undefined} data-scrolled={scrolled || undefined} data-away={away || undefined}>
        <div className={s.inner}>
          <Link href="/" className={s.logo} aria-label="جمعية ألهمني، الصفحة الرئيسية">
            <img src={clear ? "/logo-wide-white.png" : "/logo.png"} alt="" width={639} height={270} />
          </Link>
          <nav className={s.desktop} aria-label="القائمة الرئيسية">
            {NAV.map(item => "links" in item
              ? <Dropdown key={item.id} group={item} pathname={pathname} />
              : <Link key={item.href} href={item.href} className={s.link} aria-current={current(item.href)}>{item.label}</Link>)}
          </nav>
          <div className={s.actions}>
            {account.map(a => <Link key={a.href} href={a.href} className={s.account}><a.Icon size={18} aria-hidden="true" /> {a.label}</Link>)}
            <Link href="/donate" className={s.donate} aria-current={current("/donate")}><Heart size={17} fill="currentColor" aria-hidden="true" /> تبرع</Link>
            <button type="button" className={s.toggle} aria-label="فتح القائمة" aria-expanded={open} onClick={() => setOpen(true)}>
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={sheet} className={s.sheet} aria-label="القائمة" onClose={() => setOpen(false)}>
        {open && (
          <>
            <div className={s.sheetTop}>
              <img src="/logo-wide-white.png" alt="ألهمني" width={639} height={270} />
              <button type="button" className={s.toggle} aria-label="إغلاق القائمة" onClick={() => setOpen(false)}><X size={24} aria-hidden="true" /></button>
            </div>
            <nav className={s.sheetNav} aria-label="قائمة الجوال" onClick={e => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
              <ul className={s.sheetMain}>
                {NAV.map(i => "links" in i ? null : <li key={i.href}><Link href={i.href} aria-current={current(i.href)}>{i.label}</Link></li>)}
              </ul>
              {GROUPS.map(g => (
                <section key={g.id} aria-labelledby={`sheet-${g.id}`}>
                  <h2 id={`sheet-${g.id}`}>{g.label}</h2>
                  <ul>{g.links.map(l => <li key={l.href}><Link href={l.href} aria-current={current(l.href)}>{label(l)}</Link></li>)}</ul>
                </section>
              ))}
              <div className={s.sheetFoot}>
                <Link href="/donate" className={s.donate}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع</Link>
                {account.map(a => <Link key={a.href} href={a.href} className={s.account}><a.Icon size={18} aria-hidden="true" /> {a.label}</Link>)}
              </div>
            </nav>
          </>
        )}
      </dialog>
    </div>
  );
}
