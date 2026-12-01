"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, RefreshCw, Send, X } from "lucide-react";
import { useCms } from "@/lib/cms-context";
import s from "@/components/site/chrome.module.css";

interface Message { role: "user" | "assistant"; content: string }

const WELCOME: Message = {
  role: "assistant",
  content: "مرحبًا بك! أنا ملهم، مساعدك الذكي.\nيسعدني الإجابة على استفساراتك ومساعدتك في الوصول إلى ما تبحث عنه.\n\nيمكنك سؤالي عن برامج الجمعية، فرص التطوع، التبرع، أو أي استفسار آخر.",
};

const SUGGESTED = [
  "ما هي رؤية ومهمة جمعية ألهمني؟",
  "كيف يمكنني التطوع في الجمعية؟",
  "ما هي برامج الجمعية الحالية؟",
  "كيف أتبرع لدعم الجمعية؟",
  "كيف أتواصل مع الجمعية؟",
  "وش أوقات العمل؟",
];

/** مسارات الموقع داخل الرد تصبح روابط. */
const withLinks = (text: string) => text.split(/(\/(?:volunteer|projects|donate|contact|governance|news|about|services|partners|impact|reports|board|policies|announcements)\b)/g)
  .map((part, i) => i % 2 ? <Link key={i} href={part}><bdi dir="ltr">{part}</bdi></Link> : part);

export default function ChatPanel({ open, onClose, onMessage }: { open: boolean; onClose: () => void; onMessage: () => void }) {
  const { botRules } = useCms();
  const [min, setMin] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggest, setSuggest] = useState(true);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const visible = useRef(true);

  useEffect(() => {
    visible.current = open && !min;
    if (visible.current) box.current?.focus();
  }, [open, min]);

  useEffect(() => {
    if (messages.length > 1) log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, busy]);

  const send = async (text = input) => {
    const content = text.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setSuggest(false);
    setBusy(true);
    let reply: string;
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, sessionId, rules: botRules }),
      });
      const data = await res.json();
      reply = data.message || data.error || "عذرًا، حدث خطأ.";
    } catch {
      reply = "تعذّر الاتصال. تحقق من اتصالك ثم أعد المحاولة.";
    }
    setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    setBusy(false);
    if (!visible.current) onMessage();
  };

  const reset = () => { setMessages([WELCOME]); setSuggest(true); setInput(""); box.current?.focus(); };

  return (
    <div role="dialog" aria-label="المساعد ملهم" className={s.panel} hidden={!open} data-min={min || undefined}
      onKeyDown={e => { if (e.key === "Escape") onClose(); }}>
      <div className={s.panelTop}>
        <img src="/images/bot-avatar.webp" alt="" width={40} height={40} />
        <p>ملهم<span>المساعد الذكي لألهمني</span></p>
        <button type="button" onClick={reset} aria-label="محادثة جديدة"><RefreshCw size={18} aria-hidden="true" /></button>
        <button type="button" onClick={() => setMin(!min)} aria-label={min ? "توسيع" : "تصغير"}>
          {min ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
        </button>
        <button type="button" onClick={onClose} aria-label="إغلاق"><X size={20} aria-hidden="true" /></button>
      </div>
      {!min && (
        <>
          <div ref={log} className={s.log} role="log" aria-live="polite" tabIndex={0} aria-label="المحادثة">
            {messages.map((m, i) => (
              <div key={i} className={s.msg} data-me={m.role === "user" || undefined}>{m.role === "user" ? m.content : withLinks(m.content)}</div>
            ))}
            {busy && <div className={`${s.msg} ${s.typing}`} aria-label="ملهم يكتب"><i /><i /><i /></div>}
            {suggest && (
              <div className={s.suggest}>
                {SUGGESTED.map(q => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}
              </div>
            )}
          </div>
          <form className={s.compose} onSubmit={e => { e.preventDefault(); send(); }}>
            <div>
              <textarea ref={box} value={input} rows={1} aria-label="رسالتك إلى ملهم" placeholder="اكتب رسالتك"
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
              <button type="submit" disabled={!input.trim() || busy} aria-label="إرسال"><Send size={18} aria-hidden="true" style={{ transform: "scaleX(-1)" }} /></button>
            </div>
            <div className={s.composeFoot}>
              <span>مدعوم بالذكاء الاصطناعي</span>
              <button type="button" aria-expanded={suggest} onClick={() => setSuggest(!suggest)}>أسئلة شائعة</button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
