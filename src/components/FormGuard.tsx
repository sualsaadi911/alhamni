"use client";
import { useEffect, useRef } from "react";
import { FormError } from "@/lib/validation";

/** حقل مصيدة + حد أدنى لزمن التعبئة ضد البرامج الآلية */
export function useFormGuard() {
  const started = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  useEffect(() => { started.current = Date.now(); }, []);
  const check = () => {
    if (trap.current?.value) throw new FormError("تعذّر قبول الطلب");
    if (Date.now() - started.current < 2500) throw new FormError("انتظر ثوانٍ ثم أعد الإرسال");
  };
  const field = (
    <div aria-hidden="true" className="absolute w-px h-px overflow-hidden" style={{ clipPath: "inset(50%)" }}>
      <input ref={trap} type="text" tabIndex={-1} autoComplete="off" aria-label="اتركه فارغاً" />
    </div>
  );
  return { check, field };
}
