import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/pages/Article";
import { SnapshotProvider } from "@/components/site/data";
import { newsArticles } from "@/lib/data/news";
import { findNews, loadPublic } from "@/lib/public-cms";

interface Props { params: Promise<{ id: string }> }

export const generateStaticParams = async () =>
  ((await loadPublic("news"))?.news ?? newsArticles).map(n => ({ id: n.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { item } = await findNews(decodeURIComponent((await params).id));
  return item
    ? { title: item.title, description: item.summary, openGraph: { type: "article", title: item.title, description: item.summary } }
    : { title: "الأخبار" };
}

export default async function Page({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  const { data, missing } = await findNews(id);
  if (missing) notFound();
  return <SnapshotProvider data={data}><View id={id} /></SnapshotProvider>;
}
