import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/pages/Service";
import { activeServiceIds, findService } from "@/lib/public-cms";

interface Props { params: Promise<{ id: string }> }

export const generateStaticParams = async () => (await activeServiceIds()).map(id => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = decodeURIComponent((await params).id);
  const { title, description } = await findService(id);
  return { alternates: { canonical: `/services/${encodeURIComponent(id)}` }, title: title ?? "خدماتنا", description };
}

export default async function Page({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  if ((await findService(id)).missing) notFound();
  return <View id={id} />;
}
