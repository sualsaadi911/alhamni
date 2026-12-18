import type { Metadata } from "next";
import View from "@/components/pages/Report";

export const metadata: Metadata = {
  alternates: { canonical: "/governance/report" },
  title: "الإبلاغ عن مخالفة",
  description: "بلّغ عن مخالفة إدارية أو مالية أو أخلاقية، باسمك أو دون ذكره.",
};

export default function Page() {
  return <View />;
}
