import type { Metadata } from "next";
import View from "@/components/pages/Contact";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "تواصل معنا",
  description: "تواصل مع جمعية ألهمني لتنمية القدرات الشبابية: قنوات التواصل الرسمية ونموذج لإرسال رسالتك.",
};

export default function Page() {
  return <View />;
}
