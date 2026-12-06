"use client";
import { useEffect, useState } from "react";

// Tombol "Tonton cerita kami" + jendela video. Mendukung link YouTube, Vimeo, atau file MP4.
function embed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return { type: "iframe" as const, src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return { type: "iframe" as const, src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1` };
  return { type: "video" as const, src: url };
}

export default function StoryVideo({ url, className, children, label, closeLabel }: {
  url: string; className?: string; children: React.ReactNode; label: string; closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("sj-video", { detail: open })); // jeda suara alam selama video diputar
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);
  const e = embed(url);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={label}>{children}</button>
      {open && (
        <div className="vmodal" role="dialog" aria-modal="true" aria-label={label} onClick={() => setOpen(false)}>
          <div className="vmodal-box" onClick={(ev) => ev.stopPropagation()}>
            <button type="button" className="vmodal-x" onClick={() => setOpen(false)} aria-label={closeLabel}>✕</button>
            {e.type === "iframe"
              ? <iframe src={e.src} title={label} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
              : <video src={e.src} controls autoPlay playsInline />}
          </div>
        </div>
      )}
    </>
  );
}
