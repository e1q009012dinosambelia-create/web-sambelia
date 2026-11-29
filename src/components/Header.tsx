"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dict, Lang } from "@/lib/i18n";

type Props = { siteName: string; logo?: string; logoSize?: string; showName?: boolean; mode: string; lang: Lang; t: Dict["nav"] };

const Logo = () => (
  <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="currentColor" />
    <path d="M9 44 23 26l8 9 10-15 14 24z" fill="#e9b84f" />
    <path d="M9 50q11.5-6 23 0t23 0v5H9z" fill="#7cd0d9" />
  </svg>
);

export default function Header({ siteName, logo = "", logoSize = "40", showName = true, mode, lang, t }: Props) {
  const path = usePathname() || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);

  // Menu utama tidak dikurangi: Founder & Info dikelompokkan di bawah "Tentang Kami" agar header lebih lega
  const MAIN: [string, string][] = [
    ["/", t.home],
    ["/destinasi", t.destinations],
    ["/paket", t.packages],
    ["/investasi", t.invest],
  ];
  const ABOUT: [string, string][] = [
    ["/founder", t.founder],
    ["/info", t.faq],
    ["/info#kontak", t.contact],
  ];
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("#")[0]));
  const aboutActive = ABOUT.some(([h]) => isActive(h));

  useEffect(() => {
    try {
      // pilihan pengunjung hanya dipakai bila admin memilih mode "otomatis"
      const th = localStorage.getItem("theme");
      if (mode === "auto" && (th === "dark" || th === "light")) document.documentElement.dataset.theme = th;
    } catch {}
  }, [mode]);
  useEffect(() => { setOpen(false); setAbout(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!about) return;
    const close = (e: MouseEvent) => { if (!aboutRef.current?.contains(e.target as Node)) setAbout(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAbout(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [about]);

  const toggleTheme = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    r.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };

  const setLang = (l: Lang) => {
    if (l === lang) return;
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const LangSwitch = (
    <div className="lang-switch" role="group" aria-label={t.lang}>
      {(["id", "en"] as Lang[]).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );

  return (
    <header className={"top" + (scrolled ? " scrolled" : "")}>
      <div className="wrap">
        <nav aria-label="Menu utama">
          <Link className="logo" href="/" aria-label={siteName}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="logo-img" src={logo} alt={showName ? "" : siteName}
                style={{ height: `${Math.min(80, Math.max(24, Number(logoSize) || 40))}px` }} />
            ) : <Logo />}
            {showName && <span>{siteName}</span>}
          </Link>

          <div className="links">
            {MAIN.map(([href, label]) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}>{label}</Link>
            ))}
            <div className="dd" ref={aboutRef}>
              <button type="button" className={"dd-btn" + (aboutActive ? " on" : "")} aria-expanded={about}
                aria-haspopup="true" onClick={() => setAbout(!about)}>
                {t.about} <span aria-hidden="true">▾</span>
              </button>
              {about && (
                <div className="dd-menu" role="menu">
                  {ABOUT.map(([href, label]) => (
                    <Link key={href} href={href} role="menuitem" aria-current={isActive(href) && !href.includes("#") ? "page" : undefined}>{label}</Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="nav-tools">
            {LangSwitch}
            {mode === "auto" && (
              <button className="icon theme-btn" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor" />
                </svg>
              </button>
            )}
            <Link className="btn cta" href="/paket">{t.book}</Link>
            <button className="icon menu-btn" onClick={() => setOpen(!open)} aria-expanded={open}
              aria-controls="mobile-menu" aria-label={open ? t.close : t.menu}>
              {open ? "✕" : "☰"}
            </button>
          </div>
        </nav>
      </div>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="wrap">
            {[...MAIN, ...ABOUT].map(([href, label]) => (
              <Link key={href} href={href} aria-current={isActive(href) && !href.includes("#") ? "page" : undefined}>{label}</Link>
            ))}
            <div className="mobile-tools">
              {LangSwitch}
              {mode === "auto" && (
                <button className="icon theme-btn" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor" /></svg>
                </button>
              )}
            </div>
            <Link className="btn cta-full" href="/paket">{t.book}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
