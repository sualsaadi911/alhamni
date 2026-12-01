"use client";
import { motion } from "framer-motion";

/** حركة الدخول الأصلية للصفحات الداخلية، نُقلت من app/template.tsx دون تغيير. */
export default function InternalTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.8 }}
    >
      {children}
    </motion.div>
  );
}
