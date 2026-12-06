// Pengaturan umum website
export const WA = process.env.WHATSAPP_NUMBER || "6281932167754";
export const EMAIL = "info@coastallombok.com";

export const waLink = (text: string, number: string = WA) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const rupiah = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Warna latar kartu destinasi bila belum ada foto
const GRAD: Record<string, [string, string]> = {
  "Pantai & gili": ["#14707e", "#7cd0d9"],
  "Pendakian & savana": ["#8a6a1e", "#d49a1f"],
  "Budaya & kuliner": ["#7a3f2b", "#e6b440"],
};
// Foto bawaan per kategori, dipakai bila destinasi belum punya foto sendiri
export const categoryPhoto = (category: string) => {
  const c = category.toLowerCase();
  if (/pantai|gili|laut|beach|island|bahari|snorkel/.test(c)) return "/img/exp-2.jpg";
  if (/daki|savana|hik|gunung|bukit|trek|alam|air terjun/.test(c)) return "/img/exp-1.jpg";
  if (/budaya|kuliner|culture|food|tenun|adat/.test(c)) return "/img/exp-3.jpg";
  if (/desa|village|sawah|homestay|agro/.test(c)) return "/img/exp-4.jpg";
  return "/img/hero-1.jpg";
};

export const coverBg = (category: string, photos: string[]) => {
  if (photos && photos[0]) return `url("${photos[0]}") center/cover`;
  return `url("${categoryPhoto(category)}") center/cover`;
  const g = GRAD[category] ?? ["#0e4a55", "#4fb3bf"];
  return `linear-gradient(135deg, ${g[0]}, ${g[1]})`;
};

export type Potential = {
  judul: string; deskripsi: string; sektor: string; photos: string[];
  judulEn: string; deskripsiEn: string; sektorEn: string;
};
export const asPotentials = (v: unknown): Potential[] =>
  Array.isArray(v)
    ? v.filter((p) => p && typeof p === "object").map((p: any) => ({
        judul: String(p.judul ?? ""), deskripsi: String(p.deskripsi ?? ""), sektor: String(p.sektor ?? ""),
        photos: Array.isArray(p.photos) ? p.photos.filter((u: unknown) => typeof u === "string" && /^https?:\/\//.test(u)) : [],
        judulEn: String(p.judulEn ?? ""), deskripsiEn: String(p.deskripsiEn ?? ""), sektorEn: String(p.sektorEn ?? ""),
      }))
    : [];

// Jumlah hari dari teks durasi ("3 hari 2 malam", "2 days 1 night") -> 3 / 2
export const durationDays = (d: string) => {
  const m = d.match(/\d+/);
  return m ? Number(m[0]) : 0;
};
export const matchDuration = (d: string, filter: string) => {
  const n = durationDays(d);
  if (filter === "1") return n === 1;
  if (filter === "2-3") return n >= 2 && n <= 3;
  if (filter === "4") return n >= 4;
  return true;
};

// Pencocokan minat dengan isi paket (nama, termasuk, itinerari)
const INTEREST: Record<string, RegExp> = {
  pantai: /gili|pantai|perahu|snorkel|bahari|beach|island|islet|boat|coast/i,
  pendakian: /rinjani|trek|savana|sembalun|bukit|hike|hiking|ridge|savanna/i,
  budaya: /desa|village|budaya|kuliner|masak|kerajinan|craft|nelayan|fishing|market|cooking|warga/i,
  investor: /investor|investasi|investment/i,
};
export const matchInterest = (text: string, minat: string) => (INTEREST[minat] ? INTEREST[minat].test(text) : true);

export const SCOPE_LABEL: Record<string, string> = { SAMBELIA: "Sambelia", SEKITAR: "Sambelia & sekitar" };

// Alamat utama website (untuk SEO, sitemap, link bagikan).
// Isi SITE_URL di Vercel bila sudah memakai domain sendiri, misalnya https://sambelia.com
export const siteUrl = () => {
  const u = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return u.replace(/\/+$/, "");
};
