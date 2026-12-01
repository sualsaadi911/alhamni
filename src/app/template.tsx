"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { isInternal } from "@/components/site/nav";
import { session } from "@/components/site/session";

const InternalTransition = dynamic(() => import("@/components/InternalTransition"));

/** الموقع العام ينتقل بـViewTransition. الصفحات الداخلية تحتفظ بحركتها السابقة كما هي. */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => { session.navigated = true; }, []);
  if (isInternal(pathname)) return <InternalTransition>{children}</InternalTransition>;
  return <>{children}</>;
}
