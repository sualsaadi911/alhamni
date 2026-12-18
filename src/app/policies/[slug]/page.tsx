import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/pages/Policy";
import { POLICIES } from "@/components/pages/policies-data";

interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = false;
export const generateStaticParams = () => POLICIES.flatMap(p => p.slug ? [{ slug: p.slug }] : []);

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return POLICIES.find(p => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const policy = await find(params);
  return { alternates: policy?.slug ? { canonical: `/policies/${policy.slug}` } : undefined, title: policy?.title, description: policy?.content };
}

export default async function Page({ params }: Props) {
  const policy = await find(params);
  if (!policy) notFound();
  return <View policy={policy} />;
}
