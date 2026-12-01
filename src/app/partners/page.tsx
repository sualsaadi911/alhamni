import type { Metadata } from "next";
import View from "@/components/pages/Partners";

export const metadata: Metadata = {
  title: "الشركاء",
  description: "شركاء مبادرة ألهمني وداعموها، وكيف تبدأ شراكة.",
};

export default function Page() {
  return <View />;
}
