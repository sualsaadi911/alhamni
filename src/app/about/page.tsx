import type { Metadata } from "next";
import View from "@/components/pages/About";

export const metadata: Metadata = {
  title: "عن المبادرة",
  description: "قصة مبادرة ألهمني ورؤيتها ورسالتها وأهدافها ورحلتها منذ ٢٠٢٠.",
};

export default function Page() {
  return <View />;
}
