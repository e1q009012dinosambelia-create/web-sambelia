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
export const coverBg = (category: string, photos: string[]) => {
  if (photos && photos[0]) return `url("${photos[0]}") center/cover`;
  const g = GRAD[category] ?? ["#0e4a55", "#4fb3bf"];
  return `linear-gradient(135deg, ${g[0]}, ${g[1]})`;
};

export type Potential = { judul: string; deskripsi: string; sektor: string; photos: string[] };
export const asPotentials = (v: unknown): Potential[] =>
  Array.isArray(v)
    ? v.filter((p) => p && typeof p === "object").map((p: any) => ({
        judul: String(p.judul ?? ""), deskripsi: String(p.deskripsi ?? ""), sektor: String(p.sektor ?? ""),
        photos: Array.isArray(p.photos) ? p.photos.filter((u: unknown) => typeof u === "string" && /^https?:\/\//.test(u)) : [],
      }))
    : [];

export const SCOPE_LABEL: Record<string, string> = { SAMBELIA: "Sambelia", SEKITAR: "Sambelia & sekitar" };
