"use client";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { DocLink } from "@/components/Official";

const PAGES: Record<string, { title: string; doc: string; text: string }> = {
  "conflict-of-interest": {
    title: "سياسة تضارب المصالح", doc: "conflictPolicy",
    text: "يلتزم جميع أعضاء الفريق القيادي بالإفصاح عن أي تضارب محتمل في المصالح. يُحظر التصويت في أي قرار يتعلق بمصلحة شخصية.",
  },
  privacy: {
    title: "سياسة الخصوصية وحماية البيانات", doc: "privacyPolicy",
    text: "تلتزم المبادرة بحماية البيانات الشخصية وفق اللوائح المعمول بها. لا تُشارك أي بيانات مع جهات خارجية دون موافقة صريحة. يحق لكل شخص طلب الاطلاع على بياناته أو تعديلها.",
  },
};

export default function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = Object.hasOwn(PAGES, slug) ? PAGES[slug] : undefined;
  if (!page) return notFound();
  return (
    <div>
      <div className="page-hero">
        <div className="container relative"><h1 className="page-hero-title">{page.title}</h1></div>
      </div>
      <section className="section container max-w-3xl">
        <div className="card p-8">
          <p className="leading-loose text-slate-700 mb-6">{page.text}</p>
          <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-slate-100">
            <b className="text-sm text-slate-500">النص الكامل المعتمد:</b> <DocLink docKey={page.doc} />
          </div>
        </div>
        <Link href="/policies" className="inline-block mt-6 text-sm font-bold text-primary-600">كل السياسات</Link>
      </section>
    </div>
  );
}
