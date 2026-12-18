import type { Metadata } from "next";
import View from "@/components/pages/Reports";

export const metadata: Metadata = {
  alternates: { canonical: "/reports" },
  title: "التقارير السنوية",
  description: "التقارير السنوية لجمعية ألهمني ومؤشرات الأداء المعتمدة.",
};

export default function Page() {
  return <View />;
}
