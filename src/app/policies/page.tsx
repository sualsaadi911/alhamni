import type { Metadata } from "next";
import View from "@/components/pages/Policies";

export const metadata: Metadata = {
  alternates: { canonical: "/policies" },
  title: "اللوائح والسياسات",
  description: "اللوائح والسياسات التي تعمل بها جمعية ألهمني.",
};

export default function Page() {
  return <View />;
}
