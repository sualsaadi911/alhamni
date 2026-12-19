import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProgramView } from "@/components/pages/Org";
import { PROGRAMS } from "@/components/site/org";
import { resolveOrg } from "@/components/site/org-content";
import { loadPublic } from "@/lib/public-cms";

interface Props { params: Promise<{ slug: string }> }

export const generateStaticParams = () => PROGRAMS.map(p => ({ slug: p.slug }));
/** الروابط ثابتة من org.ts، والعنوان والوصف كما عدّلهما مدير المحتوى. */
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return resolveOrg((await loadPublic("settings"))?.settings?.org).programs.find(p => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { alternates: { canonical: p.href }, title: p.title, description: p.desc } : { title: "برامجنا" };
}

export default async function Page({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  return <ProgramView slug={p.slug} />;
}
