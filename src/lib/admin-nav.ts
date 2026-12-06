// Daftar menu admin (dipakai sidebar, bilah atas, dan pencarian cepat ⌘K)
export const ADMIN_NAV: { href: string; label: string; icon: string }[] = [
  { href: "/admin", label: "Ringkasan", icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" },
  { href: "/admin/bookings", label: "Pemesanan", icon: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm4 9 2 2 4-4" },
  { href: "/admin/inquiries", label: "Pertanyaan investor", icon: "M4 19V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 3Zm5-9h6M9 13h4" },
  { href: "/admin/destinations", label: "Destinasi", icon: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  { href: "/admin/villages", label: "Desa", icon: "M3 20h18M5 20V10l7-5 7 5v10M10 20v-5h4v5" },
  { href: "/admin/packages", label: "Paket tour", icon: "M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8Zm5 0V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M4 13h16" },
  { href: "/admin/founder", label: "Founder", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" },
  { href: "/admin/pages", label: "Banner & background", icon: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9h.01" },
  { href: "/admin/settings", label: "Tampilan & teks", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7.6 7.6 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z" },
];
export const navLabel = (path: string) =>
  ADMIN_NAV.find((n) => (n.href === "/admin" ? path === "/admin" : path.startsWith(n.href)))?.label ?? "Ringkasan";
