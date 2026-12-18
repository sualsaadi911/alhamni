import type { Metadata } from "next";
import View from "@/components/pages/Services";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "خدماتنا",
  description: "الخدمات التي يقدمها فريق ألهمني وكيفية طلبها.",
};

export default function Page() {
  return <View />;
}
