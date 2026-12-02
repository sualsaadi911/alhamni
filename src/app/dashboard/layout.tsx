"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  // إغلاق الدرج عند الانتقال لصفحة أخرى
  useEffect(() => { setNavOpen(false); }, [pathname]);
  useEffect(() => {
    if (!navOpen) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setNavOpen(false); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [navOpen]);

  useEffect(() => {
    if (loading) return;
    if (!user) router.push("/login");
    else if (user.role === "member") router.push("/account");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
          <p className="text-primary-500 font-semibold">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role === "member") return null;

  return (
    <div className="flex min-h-screen bg-gray-50" style={{ direction: "rtl" }}>
      <DashboardSidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-16 px-3 bg-white/95 backdrop-blur border-b border-primary-100">
          <button type="button" onClick={() => setNavOpen(true)} aria-label="فتح القائمة" aria-expanded={navOpen} aria-controls="dash-nav"
            className="grid place-items-center w-11 h-11 rounded-xl text-primary-700 hover:bg-primary-50"><Menu size={24} /></button>
          <Link href="/dashboard" aria-label="لوحة التحكم"><img src="/logo.png" alt="ألهمني" className="h-12 w-36 object-contain" /></Link>
        </header>
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
