import type { Metadata } from "next";
import View from "@/components/pages/Donate";

export const metadata: Metadata = {
  alternates: { canonical: "/donate" },
  title: "التبرع",
  description: "ادعم برامج جمعية ألهمني لتنمية القدرات الشبابية، وسجّل رغبتك في التبرع لتمكين الشباب.",
};

export default function Page() {
  return <View />;
}
