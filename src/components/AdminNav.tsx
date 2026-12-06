"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const Ico = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Sidebar melayang berbentuk pil gelap dengan ikon; nama menu muncul sebagai tooltip
// Foto alam untuk kartu menu di HP (selaras dengan tampilan website)
const PIC: Record<string, string> = {
  "/admin": "/img/hero-1.jpg", "/admin/bookings": "/img/exp-2.jpg", "/admin/inquiries": "/img/exp-4.jpg",
  "/admin/destinations": "/img/video.jpg", "/admin/villages": "/img/exp-4.jpg", "/admin/packages": "/img/exp-1.jpg",
  "/admin/founder": "/img/why.jpg", "/admin/pages": "/img/hero-1.jpg", "/admin/settings": "/img/exp-3.jpg",
};

export default function AdminNav({ alerts = 0 }: { alerts?: number }) {
  const path = usePathname() || "";
  const router = useRouter();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <aside className="side" aria-label="Menu admin">
      <Link className="side-logo" href="/admin" aria-label="Sambelia Admin">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 16 9 8l3.5 4L16 7l5 9M2 19.5c3-1.6 5-1.6 8 0s5 1.6 8 0 3.5-1 4-1" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Link>
      <nav className="side-nav">
        {ADMIN_NAV.map((n) => {
          const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={on ? "on" : ""} aria-label={n.label} aria-current={on ? "page" : undefined}>
              <Ico d={n.icon} />
              {n.href === "/admin/bookings" && alerts > 0 && <i className="side-dot" aria-hidden="true" />}
              <span className="tip">{n.label}</span>
            </Link>
          );
        })}
      </nav>
      {/* HP: tombol "Menu" membuka semua menu sebagai kartu foto */}
      <button type="button" className="side-more" onClick={() => setMore(!more)} aria-expanded={more} aria-label="Semua menu">
        <Ico d="M4 6h16M4 12h16M4 18h10" />
        <span className="side-more-t">Menu</span>
      </button>
      {more && (
        <div className="adm-sheet" role="dialog" aria-label="Semua menu admin">
          <div className="adm-sheet-h"><b>Menu admin</b><button type="button" onClick={() => setMore(false)} aria-label="Tutup">✕</button></div>
          <div className="adm-sheet-grid">
            {ADMIN_NAV.map((n) => {
              const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={"asc" + (on ? " on" : "")} style={{ backgroundImage: `url("${PIC[n.href]}")` }}>
                  <span className="asc-i"><Ico d={n.icon} size={16} /></span>
                  <span className="asc-t">{n.label}</span>
                </Link>
              );
            })}
            <Link href="/" target="_blank" className="asc" style={{ backgroundImage: 'url("/img/why.jpg")' }}>
              <span className="asc-i"><Ico d="M14 4h6v6M20 4l-9 9" size={16} /></span><span className="asc-t">Lihat website ↗</span>
            </Link>
            <button type="button" className="asc out" onClick={logout}>
              <span className="asc-i"><Ico d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4" size={16} /></span><span className="asc-t">Keluar</span>
            </button>
          </div>
        </div>
      )}
      <div className="sp" />
      <Link href="/" target="_blank" aria-label="Lihat website" className="side-ext">
        <Ico d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
        <span className="tip">Lihat website ↗</span>
      </Link>
      <button type="button" onClick={logout} aria-label="Keluar" className="side-ext">
        <Ico d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4" />
        <span className="tip">Keluar</span>
      </button>
    </aside>
  );
}
