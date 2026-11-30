// ===== Tambahan pemesanan (add-on): makan & aktivitas =====
// Diatur admin di Pengaturan → "Booking: tambahan". Satu baris per item:
//   kategori | nama | harga | satuan | keterangan | foto (opsional)
// kategori: makan / aktivitas      satuan: orang / grup
// Versi bahasa Inggris (addonsEn) cukup berisi: nama | keterangan, urutannya sama.

export type Addon = {
  id: string; cat: "meal" | "activity"; name: string; desc: string;
  price: number; unit: "person" | "group"; img: string;
};

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").slice(0, 60);

// Foto bawaan untuk aktivitas, dipilih dari kata kunci nama
function guessImg(name: string) {
  const n = name.toLowerCase();
  if (/snorkel|diving|selam|gili|boat|perahu|pantai|beach|island|mancing|fish/.test(n)) return "/img/exp-2.jpg";
  if (/trek|hik|daki|savana|savanna|sunrise|rinjani|bukit/.test(n)) return "/img/exp-1.jpg";
  if (/tenun|nenun|weav|masak|cook|budaya|culture|kerajinan|craft/.test(n)) return "/img/exp-3.jpg";
  if (/desa|village|sawah|homestay|sepeda|bike|motor/.test(n)) return "/img/exp-4.jpg";
  return "";
}

export function parseAddons(raw: string, rawEn = "", lang: "id" | "en" = "id"): Addon[] {
  const en = rawEn.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("|").map((x) => x.trim()));
  const seen = new Set<string>();
  return raw.split("\n").map((l) => l.trim()).filter(Boolean).flatMap((l, i) => {
    const [c = "", name = "", price = "", unit = "", desc = "", img = ""] = l.split("|").map((x) => x.trim());
    const p = Number(price.replace(/[^\d]/g, ""));
    if (!name || !price.replace(/[^\d]/g, "") || !Number.isFinite(p)) return [];
    let id = slug(name) || `item-${i}`;
    while (seen.has(id)) id += "-2";
    seen.add(id);
    const e = en[i] ?? [];
    return [{
      id,
      cat: /akt|activ/i.test(c) ? "activity" as const : "meal" as const,
      name: lang === "en" && e[0] ? e[0] : name,
      desc: lang === "en" && e[1] ? e[1] : desc,
      price: p,
      unit: /grup|group|unit|motor|per\s*(kendaraan|vehicle)/i.test(unit) ? "group" as const : "person" as const,
      img: /^https?:\/\/[^\s"'()<>\\]+$/.test(img) ? img : guessImg(name),
    }];
  });
}

export const ADDONS_DEFAULT =
  "makan | Sarapan | 50000 | orang | Nasi goreng atau menu lokal, kopi atau teh Lombok\n" +
  "makan | Makan siang | 85000 | orang | Ikan bakar segar, plecing kangkung, dan sambal Sasak\n" +
  "makan | Makan malam | 120000 | orang | Makan malam BBQ seafood di tepi pantai\n" +
  "aktivitas | Snorkeling di gili | 150000 | orang | Perahu dan alat snorkel ke spot karang terbaik\n" +
  "aktivitas | Trekking matahari terbit di savana | 200000 | orang | Pendakian pagi bersama pemandu lokal\n" +
  "aktivitas | Kelas memasak Sasak | 175000 | orang | Belajar memasak bersama ibu-ibu desa\n" +
  "aktivitas | Belajar menenun | 125000 | orang | Mencoba tenun ikat bersama pengrajin\n" +
  "aktivitas | Sewa motor | 100000 | grup | Per motor per hari, termasuk helm";

export const ADDONS_DEFAULT_EN =
  "Breakfast | Fried rice or local menu, Lombok coffee or tea\n" +
  "Lunch | Fresh grilled fish, plecing kangkung and Sasak sambal\n" +
  "Dinner | Seafood BBQ dinner on the beach\n" +
  "Snorkelling at the islets | Boat and snorkel gear to the best coral spots\n" +
  "Savanna sunrise trek | Morning hike with a local guide\n" +
  "Sasak cooking class | Cook with women from the village\n" +
  "Weaving workshop | Try ikat weaving with local artisans\n" +
  "Scooter rental | Per scooter per day, helmet included";
