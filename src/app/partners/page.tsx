import type { Metadata } from "next";
import View from "@/components/pages/Partners";

export const metadata: Metadata = {
  alternates: { canonical: "/partners" },
  title: "الشركاء",
  description: "شركاء جمعية ألهمني وداعموها، وكيف تبدأ شراكة.",
};

export default function Page() {
  return <View />;
}
