"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS: [string, string][] = [
  ["/", "Beranda"],
  ["/destinasi", "Destinasi"],
  ["/investasi", "Investasi Desa"],
  ["/paket", "Paket Tour"],
  ["/founder", "Founder"],
  ["/info", "Info"],
];

export default function Header({ siteName, mode }: { siteName: string; mode: string }) {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      // pilihan pengunjung hanya dipakai bila admin memilih mode "otomatis"
      const t = localStorage.getItem("theme");
      if (mode === "auto" && (t === "dark" || t === "light")) document.documentElement.dataset.theme = t;
    } catch {}
  }, [mode]);
  useEffect(() => setOpen(false), [path]);

  const toggleTheme = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    r.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };

  return (
    <header className="top">
      <div className="wrap">
        <nav>
          <Link className="logo" href="/">{siteName}</Link>
          <div className={"links" + (open ? " open" : "")}>
            {LINKS.map(([href, label]) => {
              const active = href === "/" ? path === "/" : path.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>
              );
            })}
          </div>
          <button className="icon menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Buka menu">☰</button>
          {mode === "auto" && (
            <button className="icon" onClick={toggleTheme} aria-label="Ganti tema terang atau gelap">◐</button>
          )}
          <Link className="btn cta" href="/paket">Pesan paket</Link>
        </nav>
      </div>
    </header>
  );
}
