import type { Metadata } from "next";
import View from "@/components/pages/About";

export const metadata: Metadata = {
  title: "من نحن",
  description: "رؤية جمعية ألهمني ورسالتها وقيمها وأهدافها ورحلتها منذ ٢٠٢٠.",
};

export default function Page() {
  return <View />;
}
