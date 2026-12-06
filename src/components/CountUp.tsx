"use client";
import { useEffect, useRef, useState } from "react";

// Angka yang menghitung naik saat pertama tampil
export default function CountUp({ to, prefix = "", suffix = "", ms = 1200, compact = false }: {
  to: number; prefix?: string; suffix?: string; ms?: number; compact?: boolean;
}) {
  const [v, setV] = useState(0);
  const started = useRef(false);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    const run = () => {
      if (started.current) return;
      started.current = true;
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && run());
    if (el.current) io.observe(el.current);
    return () => io.disconnect();
  }, [to, ms]);
  const txt = compact && v >= 1_000_000
    ? (v / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt"
    : v.toLocaleString("id-ID");
  return <span ref={el} className="cu">{prefix}{txt}{suffix}</span>;
}
