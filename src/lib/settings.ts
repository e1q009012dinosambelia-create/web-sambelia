import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { db } from "@/lib/db";

import { HEADING_FONTS, BODY_FONTS, ALL_FONTS, stripTags } from "@/lib/rich-shared";
import { ADDONS_DEFAULT, ADDONS_DEFAULT_EN } from "@/lib/addons";
export { HEADING_FONTS, BODY_FONTS };

// ===== Nilai bawaan pengaturan website =====
export const SITE_DEFAULTS = {
  siteName: "Sambelia Journeys",
  logoImage: "",
  logoSize: "40",
  logoShowName: "yes",
  favicon: "",
  colorPrimary: "#0e4a55",
  colorPrimary2: "#14707e",
  colorAccent: "#d49a1f",
  colorBg: "#f3f7f6",
  heroTop: "#0a2f38",
  heroMid: "#14707e",
  heroBottom: "#e9b84f",
  fontHeading: "Cormorant Garamond",
  fontBody: "Figtree",
  mode: "auto",
  heroMedia: "gradient",
  heroImage: "",
  heroImage2: "",
  heroImage3: "",
  heroImage4: "",
  heroEyebrow: "Temukan Sambelia",
  heroEyebrowEn: "Discover Sambelia",
  heroVideo: "",
  heroShade: "45",
  heroTitle: "Permata Tersembunyi di Lombok Timur",
  heroTitleEn: "The Hidden Gem of East Lombok",
  heroText: "Alam yang autentik, budaya yang hidup, dan pengalaman bersama masyarakat di jantung Lombok Timur.",
  heroTextEn: "Authentic nature, living culture, and real community experiences in the heart of Lombok Timur.",
  heroButton1: "Jelajahi Pengalaman",
  heroButton1En: "Explore Experiences",
  heroButton2: "Tonton Cerita Kami",
  heroButton2En: "Watch Our Story",
  heroButton2Link: "/destinasi",
  heroBadges: "Alam & Petualangan\nBudaya & Masyarakat\nInvestasi Desa\nPariwisata Berkelanjutan",
  heroBadgesEn: "Nature & Adventure\nCulture & Community\nVillage Investment\nSustainable Tourism",
  expEyebrow: "Jelajahi pengalaman kami",
  expEyebrowEn: "Explore our experiences",
  expTitle: "Lebih dari Sekadar Perjalanan, Ini Perjalanan Lokal",
  expTitleEn: "More Than a Trip, It\u2019s a Local Journey",
  expText: "Dari petualangan gunung hingga perjumpaan budaya, Sambelia Journeys menghubungkan Anda dengan Lombok Timur yang sesungguhnya: warganya, alamnya, dan peluangnya.",
  expTextEn: "From mountain adventures to cultural encounters, Sambelia Journeys connects you with the real Lombok Timur \u2014 its people, nature, and opportunities.",
  exp1Title: "Pendakian & Jalur Alam", exp1TitleEn: "Hiking & Nature Trails", exp1Image: "", exp1Link: "/destinasi?kategori=Pendakian%20%26%20savana",
  exp2Title: "Pengalaman Bahari", exp2TitleEn: "Marine Experience", exp2Image: "", exp2Link: "/destinasi?kategori=Pantai%20%26%20gili",
  exp3Title: "Budaya & Kehidupan Lokal", exp3TitleEn: "Culture & Local Life", exp3Image: "", exp3Link: "/destinasi?kategori=Budaya%20%26%20kuliner",
  exp4Title: "Wisata Desa & Homestay", exp4TitleEn: "Village Tour & Homestay", exp4Image: "", exp4Link: "/investasi",
  whyEyebrow: "Mengapa Sambelia Journeys?",
  whyEyebrowEn: "Why Sambelia Journeys?",
  whyTitle: "Autentik, Kolaboratif, dan Berdampak",
  whyTitleEn: "Authentic, Collaborative and Impactful",
  whyPoints: "Dikurasi oleh ahli lokal\nManfaat langsung bagi masyarakat setempat\nPerjalanan berkelanjutan dan bertanggung jawab\nPeluang terbuka untuk investasi desa",
  whyPointsEn: "Curated by local experts\nDirect benefit for local communities\nSustainable and responsible travel\nOpen opportunities for village investment",
  whyImage: "",
  videoUrl: "",
  videoThumb: "",
  videoTitle: "Kenali Sambelia dalam 2 Menit",
  videoTitleEn: "Discover Sambelia in 2 Minutes",
  videoDuration: "02:14",
  addons: ADDONS_DEFAULT,
  soundOn: "yes",
  soundDefault: "birds",
  soundAuto: "auto",
  soundBirds: "",
  soundWaves: "",
  soundRain: "",
  soundFlute: "",
  addonsEn: ADDONS_DEFAULT_EN,
  aboutTitle: "Mengenal Sambelia",
  aboutTitleEn: "Getting to know Sambelia",
  aboutText:
    "Sambelia adalah kecamatan di pesisir timur laut Pulau Lombok, Kabupaten Lombok Timur, Nusa Tenggara Barat. Di satu sisi ada laut dan gili-gili kecil, di sisi lain lereng Gunung Rinjani.\n\nDestinasinya masih tenang, cocok untuk wisatawan yang ingin lebih dekat dengan alam dan kehidupan warga. Jalur darat menghubungkan Sambelia ke Sembalun, Rinjani, dan Selong.",
  aboutTextEn:
    "Sambelia is a district on the north-east coast of Lombok, in East Lombok Regency, West Nusa Tenggara. On one side lie the sea and small islets, on the other the slopes of Mount Rinjani.\n\nIts destinations are still quiet, ideal for travellers who want to be close to nature and local life. Roads link Sambelia to Sembalun, Rinjani and Selong.",
  stats:
    "11 desa | dengan karakter ekonomi berbeda\nPesisir + lereng | laut, savana, dan hutan Rinjani\n2,5–3,5 jam | perjalanan darat dari Bandara Lombok\nMei–Oktober | musim terbaik untuk pantai dan pendakian",
  statsEn:
    "11 villages | each with its own economy\nCoast + slopes | sea, savanna and Rinjani forest\n2.5–3.5 hours | by road from Lombok Airport\nMay–October | best season for beaches and hiking",
  whatsapp: process.env.WHATSAPP_NUMBER || "6281932167754",
  email: "info@coastallombok.com",
  footerText: "Wisata, investasi, dan pengalaman lokal di Sambelia, Lombok Timur, Nusa Tenggara Barat.",
  footerTextEn: "Travel, investment and local experiences in Sambelia, East Lombok, West Nusa Tenggara, Indonesia.",
  faq:
    "Bagaimana menuju Sambelia? | Dari Bandara Internasional Lombok, perjalanan darat ke Sambelia umumnya sekitar 2,5–3,5 jam tergantung rute dan lalu lintas. Kami menyediakan penjemputan.\n" +
    "Kapan waktu terbaik berkunjung? | Musim kemarau, kira-kira Mei hingga Oktober, paling nyaman untuk pantai dan pendakian.\n" +
    "Apakah investor asing bisa berinvestasi? | Ketentuan kepemilikan dan perizinan bergantung pada jenis usaha dan regulasi yang berlaku. Konsultasikan dengan dinas penanaman modal dan notaris sebelum menyetor dana.\n" +
    "Apakah harga sudah final? | Harga di website adalah harga awal. Penawaran final dikonfirmasi setelah tanggal dan jumlah peserta jelas.\n" +
    "Bagaimana cara membayar? | Setelah pemesanan dikonfirmasi lewat WhatsApp, kami mengirim rincian pembayaran. Jangan mentransfer dana sebelum menerima konfirmasi resmi dari kami.",
  faqEn:
    "How do I get to Sambelia? | From Lombok International Airport the drive to Sambelia usually takes about 2.5–3.5 hours, depending on the route and traffic. We offer pick-up.\n" +
    "When is the best time to visit? | The dry season, roughly May to October, is the most comfortable for beaches and hiking.\n" +
    "Can foreign investors invest? | Ownership and licensing rules depend on the type of business and current regulations. Consult the investment office and a notary before transferring any funds.\n" +
    "Are the prices final? | Website prices are starting prices. The final offer is confirmed once dates and group size are clear.\n" +
    "How do I pay? | After your booking is confirmed on WhatsApp we send the payment details. Do not transfer money before receiving official confirmation from us.",
  bookingTerms:
    "Pemesanan baru berlaku setelah kami konfirmasi lewat WhatsApp atau email.\n\nPembatalan lebih dari 7 hari sebelum keberangkatan: uang muka dikembalikan penuh. Pembatalan 3–7 hari sebelumnya: uang muka dikembalikan 50%. Kurang dari 3 hari: uang muka tidak dapat dikembalikan.\n\nBila perjalanan dibatalkan karena cuaca buruk atau alasan keselamatan, kami tawarkan tanggal pengganti atau pengembalian dana penuh.",
  bookingTermsEn:
    "A booking is only valid once we confirm it via WhatsApp or email.\n\nCancellation more than 7 days before departure: full refund of the deposit. 3–7 days before: 50% of the deposit refunded. Less than 3 days: the deposit is non-refundable.\n\nIf a trip is cancelled because of bad weather or safety reasons, we offer a new date or a full refund.",
  paymentInfo:
    "Setelah konfirmasi, kami mengirim rincian pembayaran resmi. Uang muka 30% untuk mengamankan tanggal, pelunasan paling lambat pada hari keberangkatan. Pembayaran lewat transfer bank atau QRIS.",
  paymentInfoEn:
    "After confirmation we send official payment details. A 30% deposit secures your date; the balance is due on the day of departure at the latest. Payment by bank transfer or QRIS.",
  testimonials: "",
  testimonialsEn: "",
  privacyText:
    "Kami mengumpulkan data yang Anda isi di formulir (nama, nomor WhatsApp, email, dan catatan) hanya untuk memproses pemesanan atau permintaan informasi investasi Anda.\n\nData disimpan di penyedia database kami dan tidak dijual atau dibagikan kepada pihak lain, kecuali kepada mitra perjalanan yang terlibat langsung dalam pemesanan Anda (misalnya pemandu atau penyedia transportasi).\n\nAnda dapat meminta data Anda dilihat, diperbaiki, atau dihapus dengan menghubungi kami lewat email atau WhatsApp yang tercantum di website ini.",
  privacyTextEn:
    "We collect the data you enter in our forms (name, WhatsApp number, email and notes) only to process your booking or investment enquiry.\n\nYour data is stored with our database provider and is not sold or shared with others, except with travel partners directly involved in your booking (such as guides or transport providers).\n\nYou can ask to see, correct or delete your data by contacting us via the email or WhatsApp number shown on this website.",
  termsText:
    "Harga di website adalah harga awal per orang dan dapat berubah. Harga final, ketersediaan, dan rincian perjalanan dikonfirmasi sebelum pembayaran.\n\nRencana perjalanan dapat disesuaikan karena cuaca, kondisi laut, atau alasan keselamatan. Peserta wajib mengikuti arahan pemandu selama kegiatan.\n\nInformasi investasi di website ini bersifat awal dan ilustratif, bukan penawaran investasi atau jaminan hasil. Lakukan pemeriksaan dan konsultasi profesional sebelum mengambil keputusan.",
  termsTextEn:
    "Website prices are starting prices per person and may change. The final price, availability and trip details are confirmed before payment.\n\nItineraries may be adjusted because of weather, sea conditions or safety. Guests must follow their guide's instructions during activities.\n\nInvestment information on this website is preliminary and illustrative, not an investment offer or a guarantee of returns. Do your own checks and seek professional advice before deciding.",
  gaId: "",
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
  roleEn: "Founder, Sambelia Journeys",
  bioEn: "Tourism professional in Lombok. Currently a manager at Gili Amor Boutique Resort, Gili Trawangan, and manages several hotels and restaurants.",
  aboutTitleEn: "About Sambelia Journeys",
  aboutTextEn:
    "Sambelia Journeys was created to introduce Sambelia to travellers, open investment opportunities in each village, and offer tours connecting Sambelia with the surrounding area.\n\nA full message from the founder is coming soon.",
  careerTitleEn: "Career",
  careerEn:
    "Operational Manager, Gili Amor Boutique Resort | 2015 – 2019, Gili Trawangan. Also Marketing Manager (2017 – 2019).\n" +
    "HR Manager, Ayom Suite Mataram | December 2022 – present\n" +
    "Sales Manager, Gili Amor Boutique Resort | March 2023 – present\n" +
    "Hotel and restaurant management | Manages several hotels and restaurants in tourism",
  expertiseTitleEn: "Areas of expertise",
  expertiseEn:
    "Hospitality | Hotel operations and management\nMarketing & sales | Promotion and travel partnerships\nHuman resources | Service team management",
  contactButtonEn: "Contact the founder",
  waMessageEn: "Hello Mr Dino, I have a question about Sambelia Journeys.",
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
const banner = (title: string, intro: string, a: string, b: string, titleEn = "", introEn = "") =>
  ({ title, intro, titleEn, introEn, media: "gradient", image: "", video: "", shade: "40", colorA: a, colorB: b });
const PAGE_BANNERS: Record<string, ReturnType<typeof banner>> = {
  destinasi: banner("Destinasi pilihan",
    "Pantai sepi, gili tak berpenghuni, savana di kaki Rinjani, dan kampung nelayan yang ramah. Pilih jenis perjalanan, lalu klik destinasi untuk melihat cerita, foto, dan informasi kunjungannya.",
    "#0b3d4a", "#3fa7b5", "Featured destinations",
    "Quiet beaches, uninhabited islets, savanna at the foot of Rinjani and friendly fishing villages. Pick a type of trip, then open a destination for its story, photos and visitor information."),
  investasi: banner("Investasi desa di Sambelia",
    "Pilih desa untuk melihat potensi unggulannya. Gunakan simulator untuk gambaran awal, lalu ajukan permintaan profil investasi dan pertemuan dengan pemerintah desa.",
    "#4d3810", "#d49a1f", "Village investment in Sambelia",
    "Choose a village to see its main opportunities. Use the simulator for a first estimate, then request an investment profile and a meeting with the village government."),
  paket: banner("Paket tour",
    "Paket Sambelia dan kombinasi dengan kawasan sekitar. Harga per orang, minimal 2 peserta. Harga final dikonfirmasi setelah tanggal dan jumlah peserta jelas.",
    "#1f3b2a", "#7fae63", "Tour packages",
    "Tours in Sambelia and combined with nearby areas. Prices per person, minimum 2 guests. The final price is confirmed once dates and group size are clear."),
  founder: banner("Di balik Sambelia Journeys",
    "Kenali orang yang membangun Sambelia Journeys dan perjalanannya di dunia pariwisata Lombok.",
    "#4a2a1e", "#c98b3a", "Behind Sambelia Journeys",
    "Meet the person who built Sambelia Journeys and his journey in Lombok's tourism industry."),
  info: banner("Pertanyaan umum",
    "Akses menuju Sambelia, musim terbaik berkunjung, perizinan investasi, dan cara pemesanan.",
    "#0a2f38", "#14707e", "Frequently asked questions",
    "Getting to Sambelia, the best time to visit, investment permits and how to book."),
};
// ===== Background penuh tiap halaman =====
export const BG_PAGES: [string, string][] = [["beranda", "Beranda"], ...PAGE_LIST];
const bg = (a: string, b: string) => ({
  bg: "gradient", bgImage: "", bgVideo: "", bgColorA: a, bgColorB: b, bgShade: "0", bgTone: "light", bgCard: "glass",
});
const PAGE_BGS: Record<string, ReturnType<typeof bg>> = {
  beranda: bg("#f8f4ec", "#efe6d3"),
  destinasi: bg("#f6f2e9", "#e8efe9"),
  investasi: bg("#f8f3e6", "#e9eee4"),
  paket: bg("#f7f3ea", "#ece6d6"),
  founder: bg("#f8f4ec", "#ede4d4"),
  info: bg("#f5f2ea", "#e6eeec"),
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

export async function getBanner(page: string, lang: "id" | "en" = "id"): Promise<Banner> {
  const all = await read("pages", PAGES_DEFAULTS);
  const g = (k: string) => all[page + k] ?? "";
  // judul kosong -> pakai bawaan; bahasa Inggris kosong -> pakai bahasa Indonesia
  const or = (k: string) => (stripTags(g(k)) ? g(k) : PAGES_DEFAULTS[page + k] ?? "");
  const title = lang === "en" && stripTags(g("TitleEn")) ? g("TitleEn") : or("Title");
  const intro = lang === "en" && stripTags(g("IntroEn")) ? g("IntroEn") : g("Intro");
  return {
    title, intro, titleEn: g("TitleEn"), introEn: g("IntroEn"), media: g("Media"), image: g("Image"), video: g("Video"),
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
export const safeUrl = (v: string) => (/^https?:\/\/[^\s"'()<>\\]+$/.test(v.trim()) || /^\/img\/[\w./-]+$/.test(v.trim()) ? v.trim() : "");

export const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
};
