import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/pages/Service";
import { activeServiceIds, findService } from "@/lib/public-cms";

interface Props { params: Promise<{ id: string }> }

export const generateStaticParams = async () => (await activeServiceIds()).map(id => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = await findService(decodeURIComponent((await params).id));
  return { title: title ?? "خدماتنا", description };
}

export default async function Page({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  if ((await findService(id)).missing) notFound();
  return <View id={id} />;
}
