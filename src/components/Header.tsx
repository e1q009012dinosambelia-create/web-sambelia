"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Dict, Lang } from "@/lib/i18n";

type Props = { exp?: [string, string][]; siteName: string; logo?: string; logoSize?: string; showName?: boolean; mode: string; lang: Lang; t: Dict["nav"] };

// Logo garis: gunung + matahari + ombak
const Logo = () => (
  <svg className="logo-mark" viewBox="0 0 80 56" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 34 24 12l8 9 10-12 18 25" stroke="var(--gold2,#e7b45a)" strokeWidth="3.4" />
    <path d="M24 12l-3 9 5-3 3 4 3-1" stroke="var(--gold2,#e7b45a)" strokeWidth="2.2" />
    <path d="M2 41c6-4 12-4 18 0s12 4 18 0 12-4 18 0 12 4 18 0" stroke="currentColor" strokeWidth="3" />
    <path d="M8 49c5-3 10-3 15 0s10 3 15 0 10-3 15 0 10 3 15 0" stroke="currentColor" strokeWidth="3" />
  </svg>
);

// Foto alam kecil untuk setiap menu (lingkaran di menu atas, kartu di menu HP & "Tentang Kami")
const PIC: Record<string, [string, string]> = {
  "/": ["/img/hero-1.jpg", "62% 40%"],
  "/destinasi": ["/img/exp-2.jpg", "center"],
  "/paket": ["/img/exp-1.jpg", "center"],
  "/investasi": ["/img/exp-4.jpg", "center"],
  "/founder": ["/img/why.jpg", "22% 40%"],
  "/info": ["/img/video.jpg", "70% 50%"],
  "/info#kontak": ["/img/hero-1.jpg", "96% 60%"],
  about: ["/img/exp-3.jpg", "center"],
};
const Pic = ({ k, cls = "nv-pic" }: { k: string; cls?: string }) => (
  <span className={cls} aria-hidden="true" style={{ backgroundImage: `url("${PIC[k]?.[0] ?? PIC["/"][0]}")`, backgroundPosition: PIC[k]?.[1] ?? "center" }} />
);
const SUB: Record<string, [string, string]> = {
  "/founder": ["Cerita di balik Sambelia", "The story behind Sambelia"],
  "/info": ["Pertanyaan yang sering diajukan", "Frequently asked questions"],
  "/info#kontak": ["WhatsApp, email & lokasi", "WhatsApp, email & location"],
};

const Chev = () => (
  <svg className="chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function Header({ exp = [], siteName, logo = "", logoSize = "40", showName = true, mode, lang, t }: Props) {
  const path = usePathname() || "/";
  const sp = useSearchParams();
  const qs = sp?.toString() ?? "";
  const here = path + (qs ? "?" + qs.replace(/\+/g, "%20") : "");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState(false);
  const [xp, setXp] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const xpRef = useRef<HTMLDivElement>(null);
  // Menu turun: terbuka saat disorot mouse (desktop) dan saat diketuk (HP/tablet)
  const hover = (set: (v: boolean) => void) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") set(true); },
    onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === "mouse") set(false); },
  });
  const tap = (set: (fn: (v: boolean) => boolean) => void) => (e: React.MouseEvent) => {
    // klik mouse saat menu sudah terbuka karena disorot: biarkan tetap terbuka
    if (e.detail > 0 && window.matchMedia("(hover: hover)").matches) set(() => true);
    else set((v) => !v);
  };
  const langRef = useRef<HTMLDivElement>(null);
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
  const xpActive = exp.some(([, h]) => here === h);

  useEffect(() => {
    try {
      // pilihan pengunjung hanya dipakai bila admin memilih mode "otomatis"
      const th = localStorage.getItem("theme");
      if (mode === "auto" && (th === "dark" || th === "light")) document.documentElement.dataset.theme = th;
    } catch {}
  }, [mode]);
  useEffect(() => { setOpen(false); setAbout(false); setXp(false); setLangOpen(false); }, [path, qs]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!about && !xp && !langOpen) return;
    const close = (e: MouseEvent) => {
      const n = e.target as Node;
      if (!aboutRef.current?.contains(n)) setAbout(false);
      if (!xpRef.current?.contains(n)) setXp(false);
      if (!langRef.current?.contains(n)) setLangOpen(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAbout(false); setXp(false); setLangOpen(false); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [about, xp, langOpen]);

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
                style={{ height: `${Math.round(Math.min(64, Math.max(24, Number(logoSize) || 40)) * 1.4)}px` }} />
            ) : <Logo />}
            {showName && <span className="logo-name">{siteName}</span>}
            {showName && <span className="logo-tag">{t.tagline}</span>}
          </Link>

          <div className="links">
            {MAIN.slice(0, 2).map(([href, label]) => (
              <Link key={href} href={href} className="nv" aria-current={isActive(href) ? "page" : undefined}><Pic k={href} /><span>{label}</span></Link>
            ))}
            {exp.length > 0 && (
              <div className="dd" ref={xpRef} {...hover(setXp)}>
                <button type="button" className={"dd-btn" + (xpActive ? " on" : "")} aria-expanded={xp} aria-haspopup="true" onClick={tap(setXp)}>
                  {t.experiences} <Chev />
                </button>
                {xp && (
                  <div className="dd-menu" role="menu">
                    <Link href="/#pengalaman" role="menuitem" className="dd-all" onClick={() => setXp(false)}>{t.allExperiences}</Link>
                    {exp.map(([label, href]) => (
                      <Link key={label} href={href} role="menuitem" onClick={() => setXp(false)}
                        aria-current={here === href ? "page" : undefined}>{label}</Link>
                    ))}
                  </div>
                )}
              </div>
            )}
            {MAIN.slice(2).map(([href, label]) => (
              <Link key={href} href={href} className="nv" aria-current={isActive(href) ? "page" : undefined}><Pic k={href} /><span>{label}</span></Link>
            ))}
            <div className="dd" ref={aboutRef} {...hover(setAbout)}>
              <button type="button" className={"dd-btn nv" + (aboutActive ? " on" : "")} aria-expanded={about}
                aria-haspopup="true" onClick={tap(setAbout)}>
                <Pic k="about" /><span>{t.about}</span> <Chev />
              </button>
              {about && (
                <div className="dd-cards" role="menu">
                  {ABOUT.map(([href, label]) => (
                    <Link key={href} href={href} role="menuitem" className="nc" onClick={() => setAbout(false)}
                      aria-current={isActive(href) && !href.includes("#") ? "page" : undefined}>
                      <Pic k={href} cls="nc-pic" />
                      <span className="nc-t"><b>{label}</b><small>{SUB[href]?.[lang === "en" ? 1 : 0]}</small></span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="nav-tools">
            <div className="dd lang-dd" ref={langRef}>
              <button type="button" className="dd-btn" aria-expanded={langOpen} aria-haspopup="true" aria-label={t.lang}
                onClick={() => setLangOpen(!langOpen)}>{lang.toUpperCase()} <Chev /></button>
              {langOpen && (
                <div className="dd-menu" role="menu">
                  <button type="button" role="menuitem" aria-current={lang === "id" ? "true" : undefined} onClick={() => { setLangOpen(false); setLang("id"); }}>ID · Bahasa Indonesia</button>
                  <button type="button" role="menuitem" aria-current={lang === "en" ? "true" : undefined} onClick={() => { setLangOpen(false); setLang("en"); }}>EN · English</button>
                </div>
              )}
            </div>
            {mode === "auto" && (
              <button className="icon theme-btn" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor" />
                </svg>
              </button>
            )}
            <Link className="btn cta" href="/paket">{t.book} <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Link>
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
            <div className="mm-grid">
              {[...MAIN, ...ABOUT].map(([href, label], i) => (
                <Link key={href + label} href={href} className="mm-card" onClick={() => setOpen(false)} style={{ animationDelay: `${i * 40}ms` }}
                  aria-current={isActive(href) && !href.includes("#") ? "page" : undefined}>
                  <Pic k={href} cls="mm-pic" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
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
