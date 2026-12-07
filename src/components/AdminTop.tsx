"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ADMIN_NAV, navLabel } from "@/lib/admin-nav";
import { Ico } from "@/components/AdminNav";
import CardDeck, { type DeckItem } from "@/components/CardDeck";

// Bilah atas: jejak halaman, jam langsung, pencarian cepat (⌘K), notifikasi, dan profil admin
export default function AdminTop({ email, newBookings, newInquiries }: { email: string; newBookings: number; newInquiries: number }) {
  const path = usePathname() || "/admin";
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sel, setSel] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  const prof = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); inp.current?.focus(); setOpen(true); }
      if (e.key === "Escape") { setOpen(false); setMenu(false); inp.current?.blur(); }
    };
    const c = (e: MouseEvent) => { if (!prof.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("keydown", k);
    document.addEventListener("mousedown", c);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, []);
  useEffect(() => { setOpen(false); setMenu(false); setQ(""); }, [path]);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ADMIN_NAV.filter((n) => !s || n.label.toLowerCase().includes(s));
  }, [q]);
  useEffect(() => setSel(0), [q]);

  const name = (email.split("@")[0] || "Admin").replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
  const alerts = newBookings + newInquiries;
  const go = (href: string) => { setOpen(false); router.push(href); };

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }

  // Menu admin sebagai kartu bertumpuk (foto alam, sama seperti website)
  const PIC: Record<string, string> = {
    "/admin": "/img/hero-1.jpg", "/admin/bookings": "/img/exp-2.jpg", "/admin/inquiries": "/img/exp-4.jpg",
    "/admin/destinations": "/img/video.jpg", "/admin/villages": "/img/exp-4.jpg", "/admin/packages": "/img/exp-1.jpg",
    "/admin/founder": "/img/why.jpg", "/admin/pages": "/img/hero-1.jpg", "/admin/settings": "/img/exp-3.jpg",
  };
  const SUBA: Record<string, string> = {
    "/admin": "Angka & grafik hari ini", "/admin/bookings": newBookings ? `${newBookings} pemesanan baru` : "Semua pemesanan tamu",
    "/admin/inquiries": newInquiries ? `${newInquiries} pertanyaan baru` : "Calon investor desa", "/admin/destinations": "Pantai, gili, savana & budaya",
    "/admin/villages": "Desa & potensinya", "/admin/packages": "Harga, jadwal & itinerary", "/admin/founder": "Profil pendiri",
    "/admin/pages": "Foto & latar setiap halaman", "/admin/settings": "Teks, logo, warna & suara",
  };
  const deck: DeckItem[] = [
    ...ADMIN_NAV.map((n) => ({
      href: n.href, label: n.label, sub: SUBA[n.href], img: PIC[n.href] ?? "/img/hero-1.jpg", icon: n.icon,
      current: n.href === "/admin" ? path === "/admin" : path.startsWith(n.href),
    })),
    { href: "/", label: "Lihat website", sub: "Buka di tab baru", img: "/img/why.jpg", pos: "22% 40%", external: true, icon: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" },
  ];

  return (
    <header className="atop">
      <div className="crumb">
        <CardDeck items={deck} label="Menu" currentLabel={navLabel(path)} title="Menu admin" variant="admin"
          footer={<button type="button" className="btn alt" onClick={logout}>Keluar</button>} />
        <span className="pill-crumb"><b>Sambelia</b><span aria-hidden="true">›</span>{navLabel(path)}</span>
        {now && (
          <span className="clock"><i aria-hidden="true" />
            {now.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}
            <b>{now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</b>
          </span>
        )}
      </div>
      <div className="atools">
        <div className="asearch">
          <Ico d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4" size={17} />
          <input ref={inp} value={q} placeholder="Cari menu, misalnya: paket, desa…" aria-label="Cari menu admin"
            onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === "Enter" && hits[sel]) go(hits[sel].href);
            }} />
          <kbd>⌘K</kbd>
          {open && hits.length > 0 && (
            <ul className="apal" role="listbox">
              {hits.map((h, i) => (
                <li key={h.href} role="option" aria-selected={i === sel}>
                  <button type="button" onMouseDown={(e) => { e.preventDefault(); go(h.href); }} onMouseEnter={() => setSel(i)}>
                    <Ico d={h.icon} size={17} />{h.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link href={newBookings || !newInquiries ? "/admin/bookings" : "/admin/inquiries"} className="abell"
          aria-label={`${alerts} pemesanan/pertanyaan baru`}>
          <Ico d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4a2 2 0 0 0 4 0" />
          {alerts > 0 && <span>{alerts > 99 ? "99+" : alerts}</span>}
        </Link>
        <div className="aprof" ref={prof}>
          <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="true">
            <span className="av">{name.slice(0, 1)}</span>
            <span className="who"><b>{name}</b><small>Administrator</small></span>
            <Ico d="m6 9 6 6 6-6" size={15} />
          </button>
          {menu && (
            <div className="amenu" role="menu">
              <small>{email}</small>
              <Link href="/" target="_blank" role="menuitem">Lihat website ↗</Link>
              <Link href="/admin/settings" role="menuitem">Tampilan & teks</Link>
              <button type="button" role="menuitem" onClick={logout}>Keluar</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
