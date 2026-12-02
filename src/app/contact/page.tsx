import type { Metadata } from "next";
import View from "@/components/pages/Contact";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "قنوات التواصل مع جمعية ألهمني ونموذج الرسائل.",
};

export default function Page() {
  return <View />;
}
