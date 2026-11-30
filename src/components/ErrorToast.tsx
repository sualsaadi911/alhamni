"use client";
import { useEffect, useState } from "react";

export default function ErrorToast() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(""), 8000);
    };
    window.addEventListener("app-error", show);
    return () => { window.removeEventListener("app-error", show); clearTimeout(timer); };
  }, []);
  if (!msg) return null;
  return (
    <div role="alert" className="fixed top-24 inset-x-4 mx-auto max-w-md z-[100] bg-red-600 text-white text-sm font-bold rounded-2xl px-5 py-4 shadow-xl text-center">
      {msg}
    </div>
  );
}
