"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV: [string, string][] = [
  ["/admin", "Ringkasan"],
  ["/admin/bookings", "Pemesanan"],
  ["/admin/inquiries", "Pertanyaan investor"],
  ["/admin/destinations", "Destinasi"],
  ["/admin/villages", "Desa"],
  ["/admin/packages", "Paket tour"],
  ["/admin/founder", "Founder"],
  ["/admin/pages", "Banner & background"],
  ["/admin/settings", "Tampilan & teks"],
];

export default function AdminNav() {
  const path = usePathname() || "";
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <aside className="side">
      <Link className="logo" href="/admin">Sambelia Admin</Link>
      {NAV.map(([href, label]) => {
        const on = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return <Link key={href} href={href} className={on ? "on" : ""}>{label}</Link>;
      })}
      <Link href="/" target="_blank">Lihat website ↗</Link>
      <div className="sp" />
      <button onClick={logout}>Keluar</button>
    </aside>
  );
}
