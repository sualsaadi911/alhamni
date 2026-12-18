import type { Metadata } from "next";
import View from "@/components/pages/About";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "من نحن",
  description: "رؤية جمعية ألهمني ورسالتها وقيمها وأهدافها ورحلتها منذ 2020.",
};

export default function Page() {
  return <View />;
}
