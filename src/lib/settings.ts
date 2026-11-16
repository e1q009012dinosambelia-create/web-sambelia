import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { db } from "@/lib/db";

import { HEADING_FONTS, BODY_FONTS, ALL_FONTS, stripTags } from "@/lib/rich-shared";
export { HEADING_FONTS, BODY_FONTS };

// ===== Nilai bawaan pengaturan website =====
export const SITE_DEFAULTS = {
  siteName: "Sambelia Journeys",
  colorPrimary: "#0e4a55",
  colorPrimary2: "#14707e",
  colorAccent: "#d49a1f",
  colorBg: "#f3f7f6",
  heroTop: "#0a2f38",
  heroMid: "#14707e",
  heroBottom: "#e9b84f",
  fontHeading: "Bricolage Grotesque",
  fontBody: "Figtree",
  mode: "auto",
  heroMedia: "gradient",
  heroImage: "",
  heroVideo: "",
  heroShade: "45",
  heroTitle: "Lombok Timur yang belum ramai, justru paling jujur.",
  heroText:
    "Sambelia berada di kaki timur Gunung Rinjani, menghadap Laut Flores. Pantai sepi, gili tak berpenghuni, savana, dan desa dengan peluang usaha nyata.",
  heroButton1: "Lihat paket tour",
  heroButton2: "Jelajahi peluang investasi",
  aboutTitle: "Mengenal Sambelia",
  aboutText:
    "Kecamatan di pesisir timur laut Pulau Lombok, Kabupaten Lombok Timur, Nusa Tenggara Barat. Jalur darat menghubungkan Sambelia ke Sembalun, Rinjani, dan Selong. Destinasinya masih tenang, sehingga cocok untuk wisatawan yang ingin lebih dekat dengan alam dan warga.",
  stats:
    "11 desa | dengan karakter ekonomi berbeda\nPesisir + lereng | laut, savana, dan hutan Rinjani\nDekat Sembalun | akses pendakian dan agrowisata\nSepanjang tahun | musim terbaik umumnya Mei–Oktober",
  whatsapp: process.env.WHATSAPP_NUMBER || "6281932167754",
  email: "info@coastallombok.com",
  footerText: "Wisata, investasi, dan pengalaman lokal di Sambelia, Lombok Timur, Nusa Tenggara Barat.",
  faq:
    "Bagaimana menuju Sambelia? | Dari Bandara Internasional Lombok, perjalanan darat ke Sambelia umumnya sekitar 2,5–3,5 jam tergantung rute dan lalu lintas. Kami menyediakan penjemputan.\n" +
    "Kapan waktu terbaik berkunjung? | Musim kemarau, kira-kira Mei hingga Oktober, paling nyaman untuk pantai dan pendakian.\n" +
    "Apakah investor asing bisa berinvestasi? | Ketentuan kepemilikan dan perizinan bergantung pada jenis usaha dan regulasi yang berlaku. Konsultasikan dengan dinas penanaman modal dan notaris sebelum menyetor dana.\n" +
    "Apakah harga sudah final? | Harga di website adalah harga awal. Penawaran final dikonfirmasi setelah tanggal dan jumlah peserta jelas.\n" +
    "Bagaimana cara membayar? | Setelah pemesanan dikonfirmasi lewat WhatsApp, kami mengirim rincian pembayaran. Jangan mentransfer dana sebelum menerima konfirmasi resmi dari kami.",
};
export type SiteSettings = typeof SITE_DEFAULTS;

// ===== Nilai bawaan profil Founder =====
export const FOUNDER_DEFAULTS = {
  name: "Dino Sas Apriadi",
  role: "Founder, Sambelia Journeys",
  photoUrl: "",
  bio: "Profesional pariwisata di Lombok. Saat ini Manager di Gili Amor Boutique Resort, Gili Trawangan, dan mengelola beberapa hotel serta restoran.",
  aboutTitle: "Tentang Sambelia Journeys",
  aboutText:
    "Sambelia Journeys dibuat untuk memperkenalkan Sambelia kepada wisatawan, membuka peluang investasi di tiap desa, dan menyediakan paket tour yang menghubungkan Sambelia dengan kawasan sekitarnya.\n\nPesan lengkap dari founder segera ditambahkan.",
  careerTitle: "Perjalanan karier",
  career:
    "Operational Manager, Gili Amor Boutique Resort | 2015 – 2019, Gili Trawangan. Sempat merangkap Marketing Manager (2017 – 2019).\n" +
    "HR Manager, Ayom Suite Mataram | Desember 2022 – sekarang\n" +
    "Sales Manager, Gili Amor Boutique Resort | Maret 2023 – sekarang\n" +
    "Manajemen hotel dan restoran | Mengelola beberapa hotel dan restoran di bidang pariwisata",
  expertiseTitle: "Bidang keahlian",
  expertise:
    "Perhotelan | Operasional dan manajemen hotel\nPemasaran & penjualan | Promosi dan kemitraan wisata\nSumber daya manusia | Pengelolaan tim layanan",
  contactButton: "Hubungi founder",
  waMessage: "Halo Pak Dino, saya ingin bertanya tentang Sambelia Journeys.",
};
export type FounderSettings = typeof FOUNDER_DEFAULTS;

// ===== Banner tiap halaman =====
export const PAGE_LIST: [string, string][] = [
  ["destinasi", "Destinasi"],
  ["investasi", "Investasi Desa"],
  ["paket", "Paket Tour"],
  ["founder", "Founder"],
  ["info", "Info & FAQ"],
];
const banner = (title: string, intro: string, a: string, b: string) => ({ title, intro, media: "gradient", image: "", video: "", shade: "40", colorA: a, colorB: b });
const PAGE_BANNERS: Record<string, ReturnType<typeof banner>> = {
  destinasi: banner("Destinasi pilihan",
    "Pantai sepi, gili tak berpenghuni, savana di kaki Rinjani, dan kampung nelayan yang ramah. Pilih jenis perjalanan, lalu klik destinasi untuk melihat cerita, foto, dan informasi kunjungannya.",
    "#0b3d4a", "#3fa7b5"),
  investasi: banner("Investasi desa di Sambelia",
    "Pilih desa untuk melihat potensi unggulannya. Gunakan simulator untuk gambaran awal, lalu ajukan permintaan profil investasi dan pertemuan dengan pemerintah desa.",
    "#4d3810", "#d49a1f"),
  paket: banner("Paket tour",
    "Paket Sambelia dan kombinasi dengan kawasan sekitar. Harga per orang, minimal 2 peserta. Harga final dikonfirmasi setelah tanggal dan jumlah peserta jelas.",
    "#1f3b2a", "#7fae63"),
  founder: banner("Di balik Sambelia Journeys",
    "Kenali orang yang membangun Sambelia Journeys dan perjalanannya di dunia pariwisata Lombok.",
    "#4a2a1e", "#c98b3a"),
  info: banner("Pertanyaan umum",
    "Akses menuju Sambelia, musim terbaik berkunjung, perizinan investasi, dan cara pemesanan.",
    "#0a2f38", "#14707e"),
};
// ===== Background penuh tiap halaman =====
export const BG_PAGES: [string, string][] = [["beranda", "Beranda"], ...PAGE_LIST];
const bg = (a: string, b: string) => ({
  bg: "gradient", bgImage: "", bgVideo: "", bgColorA: a, bgColorB: b, bgShade: "0", bgTone: "light", bgCard: "glass",
});
const PAGE_BGS: Record<string, ReturnType<typeof bg>> = {
  beranda: bg("#dff0ee", "#f5e6c8"),
  destinasi: bg("#d7eef0", "#f3e7cf"),
  investasi: bg("#f4e6c4", "#e3efe6"),
  paket: bg("#dcebd5", "#f3e3c6"),
  founder: bg("#f1e1d3", "#dbe9ea"),
  info: bg("#dbe9ec", "#efe3d0"),
};
export type PageBg = ReturnType<typeof bg>;

// disimpan datar: destinasiTitle, destinasiIntro, ..., destinasiBg, destinasiBgImage, ...
const flat = (o: Record<string, Record<string, string>>) =>
  Object.entries(o).flatMap(([pg, b]) => Object.entries(b).map(([k, v]) => [pg + k[0].toUpperCase() + k.slice(1), v]));
export const PAGES_DEFAULTS: Record<string, string> = Object.fromEntries([...flat(PAGE_BANNERS), ...flat(PAGE_BGS)]);
export type Banner = ReturnType<typeof banner>;

export const SETTING_KEYS = ["site", "founder", "pages"] as const;

// Satu permintaan halaman memanggil pengaturan dari banyak tempat (layout, menu, footer, banner, background).
// cache() membuat tiap kunci hanya diambil SEKALI per permintaan, bukan berkali-kali ke database.
const fetchSetting = cache(async (key: string): Promise<unknown> => {
  try {
    const row = await db.setting.findUnique({ where: { key } });
    return row?.value ?? null;
  } catch {
    return null; // tabel belum ada atau database tidak terjangkau
  }
});

async function read<T extends Record<string, string>>(key: string, defaults: T): Promise<T> {
  noStore(); // selalu ambil data terbaru, jangan disimpan saat build
  try {
    const v = (await fetchSetting(key)) as Record<string, unknown> | null | undefined;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const out: Record<string, string> = { ...defaults };
      for (const k of Object.keys(defaults)) if (typeof v[k] === "string") out[k] = v[k] as string;
      return out as T;
    }
  } catch {
    // tabel belum ada atau database tidak terjangkau: pakai nilai bawaan
  }
  return defaults;
}

export const getSite = () => read("site", SITE_DEFAULTS);
export const getFounder = () => read("founder", FOUNDER_DEFAULTS);

export const getPagesAll = () => read("pages", PAGES_DEFAULTS);

export async function getPageBg(page: string): Promise<PageBg> {
  const all = await read("pages", PAGES_DEFAULTS);
  const g = (k: string) => all[page + k] ?? "";
  return {
    bg: g("Bg"), bgImage: g("BgImage"), bgVideo: g("BgVideo"), bgColorA: g("BgColorA"), bgColorB: g("BgColorB"),
    bgShade: g("BgShade"), bgTone: g("BgTone"), bgCard: g("BgCard"),
  };
}

export async function getBanner(page: string): Promise<Banner> {
  const all = await read("pages", PAGES_DEFAULTS);
  const g = (k: string) => all[page + k] ?? "";
  return {
    title: stripTags(g("Title")) ? g("Title") : PAGES_DEFAULTS[page + "Title"] ?? "",
    intro: g("Intro"), media: g("Media"), image: g("Image"), video: g("Video"),
    shade: g("Shade"), colorA: g("ColorA"), colorB: g("ColorB"),
  };
}

// "Judul | keterangan" per baris -> [{a, b}]
export const pairs = (s: string) =>
  s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf("|");
    return i < 0 ? { a: l, b: "" } : { a: l.slice(0, i).trim(), b: l.slice(i + 1).trim() };
  });

export const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const HEX = /^#[0-9a-fA-F]{6}$/;
export const safeColor = (v: string, fallback: string) => (HEX.test(v) ? v : fallback);

export function themeCss(s: SiteSettings) {
  const D = SITE_DEFAULTS;
  const fh = s.fontHeading in HEADING_FONTS ? s.fontHeading : D.fontHeading;
  const fb = s.fontBody in BODY_FONTS ? s.fontBody : D.fontBody;
  // :root polos hanya menimpa tampilan terang; aturan mode gelap di globals.css lebih kuat
  return (
    `:root{--sea:${safeColor(s.colorPrimary, D.colorPrimary)};--sea2:${safeColor(s.colorPrimary2, D.colorPrimary2)};` +
    `--gold:${safeColor(s.colorAccent, D.colorAccent)};--bg:${safeColor(s.colorBg, D.colorBg)};` +
    `--h1:${safeColor(s.heroTop, D.heroTop)};--h2:${safeColor(s.heroMid, D.heroMid)};--h3:${safeColor(s.heroBottom, D.heroBottom)};` +
    `--fh:"${fh}";--fb:"${fb}"}`
  );
}

export function fontsHref() {
  // Memuat semua huruf pilihan (file huruf hanya diunduh browser bila benar-benar dipakai di halaman)
  const all: Record<string, string> = { ...BODY_FONTS, ...HEADING_FONTS };
  const parts = ALL_FONTS.map((n) => "family=" + n.replace(/ /g, "+") + (all[n] ? ":" + all[n] : ""));
  return `https://fonts.googleapis.com/css2?${parts.join("&")}&display=swap`;
}

// Hanya izinkan link http(s) tanpa karakter yang bisa merusak CSS/HTML
export const safeUrl = (v: string) => (/^https?:\/\/[^\s"'()<>\\]+$/.test(v.trim()) ? v.trim() : "");

export const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
};
