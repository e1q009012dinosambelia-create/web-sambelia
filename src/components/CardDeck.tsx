"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";

// ===== Menu kartu bertumpuk =====
// 1) Tertutup: tumpukan kartu kecil (tombol menu).
// 2) Diklik: kartu-kartu "berdiri" dan menyebar (kipas di layar lebar, kisi di HP).
// 3) Kartu dipilih: kartu itu melayang ke tengah, yang lain jatuh, lalu halaman yang dipilih dibuka.

export type DeckItem = { href: string; label: string; sub?: string; img: string; pos?: string; icon?: string; current?: boolean; external?: boolean };

type Slot = { x: number; y: number; r: number; w: number; h: number };
type Props = {
  items: DeckItem[];
  label: string;           // teks di tombol, misalnya "Menu"
  currentLabel?: string;   // nama halaman yang sedang dibuka
  title?: string;          // judul di atas kartu yang berdiri
  closeLabel?: string;
  footer?: React.ReactNode; // isi tambahan di bawah kartu (bahasa, tombol pesan, keluar, dll.)
  variant?: "site" | "admin";
  compact?: boolean;       // tombol tumpukan tanpa teks (untuk sidebar sempit)
};

function layout(n: number, W: number, H: number): { slots: Slot[]; fly: Slot } {
  const fan = W >= 900;
  if (fan) {
    // kipas: kartu tegak berjajar dengan sedikit lengkung
    const w = Math.min(190, Math.max(112, (W - 220) / (n * 0.72)));
    const h = w * 1.42;
    const span = Math.min(w * 0.86, (W - 240 - w) / Math.max(1, n - 1));
    const tilt = Math.min(3.2, 26 / n);
    const m = (n - 1) / 2;
    const slots = Array.from({ length: n }, (_, i) => {
      const d = i - m;
      return { x: W / 2 - w / 2 + d * span, y: H / 2 - h / 2 + Math.abs(d) * Math.abs(d) * tilt + 10, r: d * tilt, w, h };
    });
    const fw = Math.min(320, W * 0.3);
    return { slots, fly: { x: W / 2 - fw / 2, y: H / 2 - (fw * 1.42) / 2 - 10, r: 0, w: fw, h: fw * 1.42 } };
  }
  // HP/tablet: kisi 2 kolom kartu tegak
  const cols = W >= 600 ? 3 : 2;
  const gap = 12;
  const w = (Math.min(W, 560) - 32 - gap * (cols - 1)) / cols;
  const rows = Math.ceil(n / cols);
  // tinggi kartu menyesuaikan layar supaya semua kartu muat di antara judul dan tombol bawah
  const h = Math.max(96, Math.min(w * 1.18, (H - 96 - 100) / rows - gap));
  const top = Math.max(90, (H - 100 - rows * (h + gap)) / 2 + 45);
  const left = (W - (cols * w + (cols - 1) * gap)) / 2;
  const slots = Array.from({ length: n }, (_, i) => ({
    x: left + (i % cols) * (w + gap), y: top + Math.floor(i / cols) * (h + gap), r: 0, w, h,
  }));
  const fw = Math.min(W - 64, 300);
  return { slots, fly: { x: W / 2 - fw / 2, y: H / 2 - (fw * 1.3) / 2, r: 0, w: fw, h: fw * 1.3 } };
}

export default function CardDeck({ items, label, currentLabel, title, closeLabel = "Tutup", footer, variant = "site", compact }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"stack" | "stand" | "leaving">("stack");
  const [picked, setPicked] = useState<number | null>(null);
  const [geo, setGeo] = useState<{ slots: Slot[]; fly: Slot; origin: Slot } | null>(null);
  const [mounted, setMounted] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  const reduce = useRef(false);

  useEffect(() => { setMounted(true); reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);

  const measure = useCallback(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const r = btn.current?.getBoundingClientRect();
    const ow = 60;
    const origin: Slot = r ? { x: r.left + r.width / 2 - ow / 2, y: r.top + r.height / 2 - (ow * 1.4) / 2, r: -8, w: ow, h: ow * 1.4 } : { x: W / 2, y: 20, r: 0, w: ow, h: ow * 1.4 };
    setGeo({ ...layout(items.length, W, H), origin });
  }, [items.length]);

  const show = () => {
    measure();
    setPicked(null);
    setPhase("stack");
    setOpen(true);
    // satu bingkai kemudian kartu "berdiri" dari tumpukan menuju posisinya
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("stand")));
  };
  const hide = useCallback(() => {
    setPhase("stack");
    setTimeout(() => { setOpen(false); setPicked(null); }, reduce.current ? 0 : 420);
  }, []);

  // tutup setelah pindah halaman
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => { setOpen(false); setPicked(null); setPhase("stack"); }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    const rs = () => measure();
    document.addEventListener("keydown", k);
    window.addEventListener("resize", rs);
    document.documentElement.classList.add("deck-open");
    setTimeout(() => first.current?.focus({ preventScroll: true }), 300);
    return () => { document.removeEventListener("keydown", k); window.removeEventListener("resize", rs); document.documentElement.classList.remove("deck-open"); };
  }, [open, hide, measure]);

  const choose = (e: React.MouseEvent, i: number) => {
    const it = items[i];
    if (it.external || e.metaKey || e.ctrlKey) return; // biarkan browser yang membuka
    e.preventDefault();
    setPicked(i);
    setPhase("leaving");
    const wait = reduce.current ? 0 : 650;
    setTimeout(() => {
      const [p, hash] = it.href.split("#");
      if ((p || "/") === path) {
        if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        hide();
      } else router.push(it.href);
    }, wait);
  };

  const cur = items.find((x) => x.current);
  const stackPics = [cur, ...items.filter((x) => x !== cur)].filter(Boolean).slice(0, 3) as DeckItem[];

  const place = (s: Slot, extra = "") => ({
    width: s.w, height: s.h,
    transform: `translate3d(${s.x}px,${s.y}px,0) rotate(${s.r}deg)${extra}`,
  });

  return (
    <>
      <button ref={btn} type="button" className={"deck-btn " + variant + (compact ? " compact" : "")} onClick={() => (open ? hide() : show())}
        aria-expanded={open} aria-haspopup="dialog" aria-label={`${label}${currentLabel ? ": " + currentLabel : ""}`}>
        <span className="deck-stack" aria-hidden="true">
          {stackPics.map((p, i) => (
            <i key={p.href} style={{ backgroundImage: `url("${p.img}")`, backgroundPosition: p.pos ?? "center", ["--i" as string]: String(i) }} />
          ))}
        </span>
        {!compact && (
          <span className="deck-txt"><b>{label}</b>{currentLabel && <small>{currentLabel}</small>}</span>
        )}
      </button>

      {mounted && open && geo && createPortal(
        <div className={"deck-layer " + variant + " " + phase} role="dialog" aria-modal="true" aria-label={title ?? label}
          onClick={(e) => { if (e.target === e.currentTarget) hide(); }}>
          {title && <div className="deck-title">{title}</div>}
          <button type="button" className="deck-x" onClick={hide} aria-label={closeLabel}>✕</button>
          {items.map((it, i) => {
            const s = geo.slots[i];
            const stacked = phase === "stack";
            const isPicked = picked === i;
            const style = stacked
              ? { ...place({ ...geo.origin, r: -8 + i * 3 }, " rotateX(55deg) scale(.6)"), opacity: 0, transitionDelay: `${(items.length - i) * 18}ms` }
              : isPicked
                ? { ...place(geo.fly, " translateZ(0) scale(1)"), zIndex: 50 }
                : phase === "leaving"
                  ? { ...place({ ...s, y: s.y + 90 }, " rotateX(25deg) scale(.92)"), opacity: 0, transitionDelay: `${Math.abs(i - (picked ?? 0)) * 25}ms` }
                  : { ...place(s), transitionDelay: `${i * 45}ms` };
            return (
              <a key={it.href + it.label} ref={i === 0 ? first : undefined} href={it.href}
                target={it.external ? "_blank" : undefined} rel={it.external ? "noopener" : undefined}
                className={"deck-card" + (it.current ? " cur" : "") + (isPicked ? " picked" : "")}
                style={style} onClick={(e) => choose(e, i)} aria-current={it.current ? "page" : undefined}>
                <span className="dc-img" style={{ backgroundImage: `url("${it.img}")`, backgroundPosition: it.pos ?? "center" }} />
                <span className="dc-num">{String(i + 1).padStart(2, "0")}</span>
                {it.icon && (
                  <span className="dc-ic"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={it.icon} stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                )}
                <span className="dc-t"><b>{it.label}</b>{it.sub && <small>{it.sub}</small>}</span>
              </a>
            );
          })}
          {footer && <div className="deck-foot">{footer}</div>}
        </div>,
        document.body,
      )}
    </>
  );
}
