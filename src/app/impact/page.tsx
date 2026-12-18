import type { Metadata } from "next";
import View from "@/components/pages/Impact";

export const metadata: Metadata = {
  alternates: { canonical: "/impact" },
  title: "إثبات الأثر",
  description: "محتوى موثق من فعاليات الجمعية وإصداراتها ومستفيديها.",
};

export default function Page() {
  return <View />;
}
