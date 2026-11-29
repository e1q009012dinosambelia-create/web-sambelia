// Mengisi terjemahan bahasa Inggris dan detail paket untuk data awal.
// Aman dijalankan berulang: hanya mengisi kolom yang masih kosong, tidak menimpa isian Anda.
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
const empty = (v: unknown) => v == null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0);
// gabungkan: nilai lama dipertahankan, hanya yang kosong diisi
const merge = (old: unknown, add: Record<string, unknown>) => {
  const o = isObj(old) ? { ...old } : {};
  for (const [k, v] of Object.entries(add)) if (empty(o[k])) o[k] = v;
  return o;
};

const DEST: Record<string, { name: string; summary: string }> = {
  "gili-petagan": { name: "Gili Petagan", summary: "A small islet with white sand and shallow snorkelling, reached by boat from the coast." },
  "gili-lampu": { name: "Gili Lampu", summary: "A quiet coral island for picnics, fishing and sunrise views." },
  "pantai-obel-obel": { name: "Obel-Obel Beach", summary: "A long shoreline with fishing boats and fresh seafood." },
  "savana-lereng-timur-rinjani": { name: "Rinjani East Slope Savanna", summary: "Rolling grassland at the foot of Rinjani, great for easy treks and photography." },
  "jalur-rinjani-via-sembalun": { name: "Rinjani Trail via Sembalun", summary: "A popular climbing route from the neighbouring district, with local guides and porters." },
  "kampung-nelayan-pasar-ikan": { name: "Fishing Village & Fish Market", summary: "Watch the morning fish auction, grill fresh catch and chat with fishing families." },
  "kebun-tembakau-pertanian": { name: "Tobacco Farms & Agriculture", summary: "Visit local farms and learn how harvests work through the seasons." },
};

const VIL: Record<string, { tagline: string; pots: Record<string, [string, string]> }> = {
  sambelia: { tagline: "District centre and services", pots: {
    "Perdagangan & jasa": ["Trade & services", "Market hub and services for surrounding areas."],
    "Penginapan": ["Accommodation", "Lodging demand from travellers passing through."],
    "Pengolahan hasil tani": ["Farm produce processing", "Packaging and distribution of products from nearby villages."] } },
  belanting: { tagline: "Farming and Rinjani slopes", pots: {
    "Agrowisata kebun": ["Farm agritourism", "Pick-your-own visits and education."],
    "Pengolahan hasil kebun": ["Farm produce processing", "Value-added processed products."],
    "Jalur trekking ringan": ["Easy trekking trails", "Local guides and basic facilities."] } },
  "labuhan-pandan": { tagline: "Coast and islets", pots: {
    "Wisata bahari": ["Marine tourism", "Boats, snorkelling and island packages."],
    "Budidaya laut": ["Mariculture", "Seaweed and aquaculture."],
    "Homestay pesisir": ["Coastal homestays", "Family lodging with proper service standards."] } },
  "obel-obel": { tagline: "Beach and fisheries", pots: {
    "Kuliner pantai": ["Beach dining", "Grilled-fish restaurants and seaside cafés."],
    "Perikanan tangkap": ["Capture fisheries", "Cold storage and a cold chain for seafood."],
    "Pelabuhan perahu wisata": ["Tourist boat harbour", "Moorings and passenger services."] } },
  "padak-guar": { tagline: "Farming and agribusiness", pots: {
    "Hortikultura": ["Horticulture", "Vegetables and fruit for city markets."],
    "Gudang & logistik": ["Warehousing & logistics", "Storage and distribution of harvests."],
    "Energi surya skala desa": ["Village-scale solar", "Energy-efficient lighting and irrigation."] } },
  sugian: { tagline: "Livestock and dry land", pots: {
    "Peternakan terpadu": ["Integrated livestock", "Cattle and goats with managed feed."],
    "Pengolahan pakan": ["Feed processing", "Fermented feed from farm waste."],
    "Wisata edukasi tani": ["Farm education tours", "Visit packages for schools and families."] } },
  senanggalih: { tagline: "Dry land and commodities", pots: {
    "Komoditas unggulan": ["Key commodities", "Processing of corn, peanuts and dry-land crops."],
    "Koperasi desa": ["Village cooperative", "Shared financing and marketing."],
    "Energi surya": ["Solar energy", "Solar water pumps for farmland."] } },
  madayin: { tagline: "Villages and crafts", pots: {
    "Kerajinan lokal": ["Local crafts", "Signature village products as souvenirs."],
    "Desa wisata budaya": ["Cultural village tourism", "Performances, food and cooking classes."],
    "Homestay desa": ["Village homestays", "Lodging in local homes."] } },
  "bagik-manis": { tagline: "Farming and settlements", pots: {
    "Hortikultura & palawija": ["Horticulture & field crops", "Vegetables and food crops for nearby markets."],
    "Pengolahan hasil tani": ["Farm produce processing", "Packaging and value-added products."],
    "Homestay desa": ["Village homestays", "Lodging in local homes for travellers."] } },
  dadap: { tagline: "Coast and fisheries", pots: {
    "Wisata pantai & kuliner": ["Beach tourism & food", "Grilled-fish stalls and beach facilities."],
    "Perikanan tangkap": ["Capture fisheries", "Cold storage and fish processing."],
    "Tambatan perahu": ["Boat moorings", "Services for fishing and tourist boats."] } },
  "dara-kunci": { tagline: "Dry land and nature tourism", pots: {
    "Wisata alam & trekking": ["Nature tourism & trekking", "Walking trails with local guides."],
    "Peternakan terpadu": ["Integrated livestock", "Cattle and goats with managed feed."],
    "Energi surya": ["Solar energy", "Solar water pumps and lighting."] } },
};

type P = { id: { excludes: string[]; groupSize: string }; en: Record<string, unknown> };
const PKG: Record<string, P> = {
  "sambelia-day-escape": {
    id: { excludes: ["Tiket pesawat", "Pengeluaran pribadi", "Tip pemandu"], groupSize: "2–10 orang" },
    en: { name: "Sambelia Day Escape", duration: "1 day", groupSize: "2–10 guests",
      includes: ["Pick-up", "Boat to the islet", "Fish lunch", "Guide"],
      excludes: ["Flights", "Personal expenses", "Guide tips"],
      itinerary: ["07:00 Hotel pick-up in Sambelia or Labuhan Pandan", "09:00 Boat to Gili Petagan, snorkelling", "12:30 Lunch in the fishing village", "15:00 Afternoon savanna and sunset"] },
  },
  "sambelia-coast-village": {
    id: { excludes: ["Tiket pesawat", "Pengeluaran pribadi", "Tip pemandu"], groupSize: "2–8 orang" },
    en: { name: "Sambelia Coast & Village", duration: "3 days 2 nights", groupSize: "2–8 guests",
      includes: ["Homestay 2 nights", "All meals", "Boat", "Cooking class", "Guide"],
      excludes: ["Flights", "Personal expenses", "Guide tips"],
      itinerary: ["Day 1: Arrival, Obel-Obel beach, dinner with locals", "Day 2: Gili Petagan and Gili Lampu, mariculture visit", "Day 3: Village farms, craft shopping, departure"] },
  },
  "rinjani-foothills-trek": {
    id: { excludes: ["Tiket pesawat", "Perlengkapan pribadi (sepatu, jaket)", "Tip pemandu & porter"], groupSize: "2–8 orang" },
    en: { name: "Rinjani Foothills Trek", duration: "3 days 2 nights", groupSize: "2–8 guests",
      includes: ["Guide & porters", "Tents & meals", "Sambelia–Sembalun transport", "Entry permits"],
      excludes: ["Flights", "Personal gear (shoes, jacket)", "Guide & porter tips"],
      itinerary: ["Day 1: Sambelia to Sembalun, savanna trek", "Day 2: Hills and ridge trail, camping", "Day 3: Descent and return to Sambelia"] },
  },
  "lombok-northeast-loop": {
    id: { excludes: ["Tiket pesawat", "Makan di luar jadwal", "Pengeluaran pribadi"], groupSize: "2–6 orang" },
    en: { name: "Lombok Northeast Loop", duration: "5 days 4 nights", groupSize: "2–6 guests",
      includes: ["Hotels & homestays", "Private transport", "Boat", "Guide", "Breakfast & scheduled meals"],
      excludes: ["Flights", "Unscheduled meals", "Personal expenses"],
      itinerary: ["Day 1: Airport, Selong, arrive in Sambelia", "Days 2–3: Sambelia coast and islets", "Day 4: Sembalun, Selong Hill and agritourism", "Day 5: Tetebatu rice terraces, departure"] },
  },
  "investor-discovery-tour": {
    id: { excludes: ["Tiket pesawat", "Biaya notaris & perizinan"], groupSize: "1–6 orang" },
    en: { name: "Investor Discovery Tour", duration: "2 days 1 night", groupSize: "1–6 guests",
      includes: ["Meetings with village government", "Site visits", "Village profile documents", "Transport"],
      excludes: ["Flights", "Notary & permit fees"],
      itinerary: ["Day 1: Village potential presentation, business site visits", "Day 2: Talks with cooperatives and local businesses, follow-up"] },
  },
};

async function main() {
  let n = 0;
  for (const [slug, en] of Object.entries(DEST)) {
    const d = await db.destination.findUnique({ where: { slug } });
    if (d) { await db.destination.update({ where: { slug }, data: { en: merge(d.en, en) } }); n++; }
  }
  for (const [slug, v] of Object.entries(VIL)) {
    const row = await db.village.findUnique({ where: { slug } });
    if (!row) continue;
    const pots = Array.isArray(row.potentials) ? (row.potentials as any[]) : [];
    const potentials = pots.map((p) => {
      const tr = p && v.pots[p.judul];
      if (!tr) return p;
      return { ...p, judulEn: p.judulEn || tr[0], deskripsiEn: p.deskripsiEn || tr[1] };
    });
    await db.village.update({ where: { slug }, data: { potentials, en: merge(row.en, { tagline: v.tagline }) } });
    n++;
  }
  for (const [slug, p] of Object.entries(PKG)) {
    const row = await db.package.findUnique({ where: { slug } });
    if (!row) continue;
    await db.package.update({
      where: { slug },
      data: {
        excludes: row.excludes && row.excludes.length ? row.excludes : p.id.excludes,
        groupSize: row.groupSize || p.id.groupSize,
        en: merge(row.en, p.en),
      },
    });
    n++;
  }
  console.log(`Terjemahan & detail selesai diisi untuk ${n} data.`);
}
main().finally(() => db.$disconnect());
