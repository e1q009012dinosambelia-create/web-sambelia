"use client";
import { useEffect, useState } from "react";

export type Slide = { kind: "image" | "video"; src: string; poster?: string; focus?: string };

// Latar banner Beranda: beberapa foto (atau video) yang berganti halus, dengan penanda 01–04 di kanan.
export default function HeroSlides({ slides, label }: { slides: Slide[]; label: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);

  return (
    <>
      <div className="hx-media" aria-hidden="true">
        {slides.map((s, k) => (
          <div key={k} className={"hx-slide" + (k === i ? " on" : "")}>
            {s.kind === "video" ? (
              <div className="hx-vid" dangerouslySetInnerHTML={{
                __html: `<video src="${s.src}"${s.poster ? ` poster="${s.poster}"` : ""} autoplay muted loop playsinline preload="metadata"></video>`,
              }} />
            ) : (
              <div className="hx-img" style={{ backgroundImage: `url("${s.src}")`, backgroundPosition: s.focus || "center" }} />
            )}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <ol className="hx-dots" aria-label={label} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {slides.map((_, k) => (
            <li key={k}>
              <button type="button" aria-current={k === i ? "true" : undefined} aria-label={`${label} ${k + 1}`} onClick={() => setI(k)}>
                {String(k + 1).padStart(2, "0")}<span aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
