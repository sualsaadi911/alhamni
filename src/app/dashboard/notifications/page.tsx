"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTasks } from "@/lib/tasks-context";
import { useVolunteerApplications } from "@/lib/volunteer-applications-context";
import { useServices } from "@/lib/services-context";
import { useReports } from "@/lib/reports-context";

// الإشعارات تُستخرج من البيانات الفعلية؛ حالة "مقروء" تفضيل محلي لكل متصفح
const READ_KEY = "alhamni_read_notifications";

export default function NotificationsPage() {
  const { profile } = useAuth();
  const { tasks } = useTasks();
  const { applications } = useVolunteerApplications();
  const { requests } = useServices();
  const { state: { reports } } = useReports();
  const [read, setRead] = useState<string[]>([]);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    try { setRead(JSON.parse(localStorage.getItem(READ_KEY) || "[]")); } catch { /* تفضيل اختياري */ }
  }, []);

  if (!profile) return null;

  const items = [
    ...tasks.filter(t => t.assignedTo === profile.uid && t.status !== "completed").map(t => {
      const late = !!now && new Date(t.dueDate).getTime() < now;
      return { id: `task-${t.id}-${late}`, title: late ? "مهمة متأخرة" : "مهمة مسندة إليك", body: t.title, date: t.createdAt, href: "/dashboard/tasks" };
    }),
    ...applications.filter(a => a.status === "قيد المراجعة").map(a =>
      ({ id: `app-${a.id}`, title: "طلب تطوع جديد", body: a.name, date: a.date, href: "/dashboard/volunteers" })),
    ...requests.filter(r => r.status === "pending").map(r =>
      ({ id: `req-${r.id}`, title: "طلب خدمة جديد", body: `${r.name} · ${r.serviceTitle}`, date: r.createdAt ?? "", href: "/dashboard/services" })),
    ...reports.filter(r => r.status === "new").map(r =>
      ({ id: `rep-${r.id}`, title: "بلاغ جديد", body: r.trackingId, date: r.timestamp, href: "/dashboard/reports" })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const unread = items.filter(i => !read.includes(i.id));
  const mark = (ids: string[]) => {
    const next = Array.from(new Set([...read, ...ids])).slice(-500);
    setRead(next);
    try { localStorage.setItem(READ_KEY, JSON.stringify(next)); } catch { /* تفضيل اختياري */ }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-primary-700">الإشعارات</h1>
          <p className="text-gray-400 mt-1">{unread.length ? `لديك ${unread.length} إشعارات غير مقروءة` : "كل الإشعارات مقروءة"}</p>
        </div>
        {unread.length > 0 && (
          <button onClick={() => mark(unread.map(i => i.id))} className="btn-outline flex items-center gap-2 text-sm">
            <Check size={16} /> تعليم الكل كمقروء
          </button>
        )}
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-primary-50 overflow-hidden divide-y divide-gray-50">
        {!items.length && (
          <div className="py-20 text-center">
            <Bell size={48} className="mx-auto mb-4 text-primary-200" />
            <p className="text-gray-400 font-medium">لا توجد إشعارات</p>
          </div>
        )}
        {items.map(i => (
          <Link key={i.id} href={i.href} onClick={() => mark([i.id])}
            className={`block p-5 hover:bg-gray-50 ${read.includes(i.id) ? "" : "bg-primary-50/30"}`}>
            <p className="font-semibold text-sm text-gray-900">{i.title}</p>
            <p className="text-sm text-gray-500 mt-0.5">{i.body}</p>
            {i.date && <p className="text-xs text-gray-400 mt-2">{new Date(i.date).toLocaleString("ar-SA")}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
