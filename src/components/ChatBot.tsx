"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useBrand } from "@/components/site/data";
import s from "@/components/site/chrome.module.css";

/** نافذة المحادثة تُحمّل عند أول فتح فقط. */
const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

export default function ChatBot() {
  const brand = useBrand();
  const [used, setUsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const home = usePathname() === "/";
  const [top, setTop] = useState(true);

  // في الشاشة الأولى من الرئيسية يتنحى الزر عن الحشوات، ويبقى متاحًا بلوحة المفاتيح
  useEffect(() => {
    if (!home) return;
    const onScroll = () => setTop(window.scrollY < 160);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  const close = () => { setOpen(false); button.current?.focus(); };

  return (
    <div className={s.chat} style={brand}>
      <button ref={button} type="button" className={s.launch} data-away={(home && top && !open) || undefined} aria-expanded={open} onClick={() => { setUsed(true); setUnread(false); setOpen(!open); }}>
        {open ? <X size={36} aria-hidden="true" /> : <img src="/images/bot-avatar.webp" alt="" width={36} height={36} />}
        <span>{open ? "إغلاق المساعد" : "اسأل ملهم"}</span>
        {unread && !open && <span className={s.unread}><span className={s.srOnly}>رسالة جديدة</span></span>}
      </button>
      {used && <ChatPanel open={open} onClose={close} onMessage={() => setUnread(true)} />}
    </div>
  );
}
