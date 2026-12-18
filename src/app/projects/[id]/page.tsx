import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/pages/Project";
import { SnapshotProvider } from "@/components/site/data";
import { projects } from "@/lib/data/projects";
import { findProject, loadPublic } from "@/lib/public-cms";

interface Props { params: Promise<{ id: string }> }

export const generateStaticParams = async () =>
  ((await loadPublic("projects"))?.projects ?? projects).map(p => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = decodeURIComponent((await params).id);
  const { item } = await findProject(id);
  return item ? { alternates: { canonical: `/projects/${encodeURIComponent(id)}` }, title: item.title, description: item.desc } : { title: "المشاريع" };
}

export default async function Page({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  const { data, missing } = await findProject(id);
  if (missing) notFound();
  return <SnapshotProvider data={data}><View id={id} /></SnapshotProvider>;
}
