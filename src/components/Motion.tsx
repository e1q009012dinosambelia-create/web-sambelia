"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Efek gerak website:
// 1) Parallax: isi banner, grafik gunung, foto/video banner dan background halaman bergerak dengan kecepatan berbeda saat digulir.
// 2) Muncul saat digulir: bagian & kartu muncul halus (fade + naik) ketika masuk layar.
// 3) Garis loading tipis di atas saat berpindah halaman.
// Semua efek dimatikan otomatis bila pengunjung mengaktifkan "kurangi gerakan" di perangkatnya.
const REVEAL = [
  ".sec-head", ".card", ".pkc", ".exp-item", ".facts > *", ".about-txt", ".map-box", ".quote",
  ".investor-band", ".search", ".xp-txt", ".xp-card", ".why-txt", ".why-video", ".contact-box", ".fd", ".tl li", ".dg > *", ".gal img", ".terms-box", ".chips", ".panel", ".info", ".faq details", ".vl a", ".fbox", ".empty",
].join(",");

// elemen yang fotonya ikut bergerak pelan saat digulir
const PV = ".card .art, .xp-card, .dh, .why-photo, .contact-box, .investor-band, .fd .av, .pot .has-photo, .terms-box";

export default function Motion() {
  const path = usePathname();

  // Parallax: banner pemandangan berlapis + gerak halus mengikuti mouse (desktop)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    let raf = 0;
    let mx = 0; // posisi mouse sekarang (-1..1), dihaluskan
    let tx = 0; // posisi mouse tujuan
    const run = () => {
      raf = 0;
      mx += (tx - mx) * 0.08;
      const y = window.scrollY;
      const h = window.innerHeight;
      document.querySelectorAll<HTMLElement>(".hero, .phero, .hx").forEach((el) => {
        const top = el.offsetTop;
        const p = Math.max(0, y - top);
        if (p > el.offsetHeight + 200) return;
        el.style.setProperty("--py", String(p));
        el.style.setProperty("--fade", String(Math.max(0, 1 - p / (el.offsetHeight * 0.9))));
        el.querySelectorAll<HTMLElement>(".sc-l").forEach((l) => {
          const sp = Number(l.dataset.speed) || 0;
          const d = Number(l.dataset.depth) || 0;
          l.style.transform = `translate3d(${(-mx * d).toFixed(1)}px,${(p * sp).toFixed(1)}px,0)`;
        });
      });
      // Parallax gambar: foto di kartu & bagian bergeser pelan berlawanan arah gulir (dikurangi di HP)
      const k = h < 760 || window.innerWidth < 760 ? 0.5 : 1;
      document.querySelectorAll<HTMLElement>(PV).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > h + 120) return;
        const c = (r.top + r.height / 2 - h / 2) / h;
        el.style.setProperty("--pv", `${(c * -46 * k).toFixed(1)}px`);
      });
      document.querySelectorAll<HTMLElement>(".pbg").forEach((el) => {
        el.style.setProperty("--by", String(Math.min(y, h * 3)));
      });
      if (Math.abs(tx - mx) > 0.002) raf = requestAnimationFrame(run);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(run); };
    const onMouse = (e: MouseEvent) => { tx = (e.clientX / window.innerWidth) * 2 - 1; kick(); };
    run();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    if (fine) window.addEventListener("mousemove", onMouse, { passive: true });
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("mousemove", onMouse);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [path]);

  // Muncul saat digulir
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(REVEAL)).filter((el) => !el.classList.contains("rv"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) return; // sudah terlihat: jangan disembunyikan
      // jeda bertahap untuk kartu yang berdampingan
      const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = `${(sib % 4) * 80}ms`;
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [path]);

  // Garis loading saat berpindah halaman
  useEffect(() => {
    document.documentElement.classList.remove("nav-go");
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      document.documentElement.classList.add("nav-go");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [path]);

  return <div className="nav-bar" aria-hidden="true" />;
}
