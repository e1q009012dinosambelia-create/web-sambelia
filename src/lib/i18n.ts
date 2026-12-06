// Kamus dua bahasa (Indonesia / English) untuk semua teks antarmuka website.
// Aman dipakai di server maupun browser. Konten dari database diterjemahkan lewat kolom "en".

export type Lang = "id" | "en";
export const LANGS: Lang[] = ["id", "en"];
export const asLang = (v: unknown): Lang => (v === "en" ? "en" : "id");

const id = {
  nav: {
    home: "Beranda", destinations: "Destinasi", experiences: "Pengalaman", allExperiences: "Semua pengalaman", packages: "Paket Tour", invest: "Investasi", tagline: "Lombok Timur",
    about: "Tentang Kami", founder: "Founder", faq: "Info & FAQ", contact: "Kontak",
    book: "Pesan Perjalanan", menu: "Menu", close: "Tutup", theme: "Ganti tampilan terang/gelap", lang: "Bahasa",
  },
  hero: { location: "Sambelia · Lombok Timur · NTB" },
  search: {
    title: "Cari paket perjalanan", interest: "Minat", anyInterest: "Semua minat", date: "Tanggal berangkat",
    flexible: "Tanggal fleksibel", pax: "Peserta", paxDown: "Kurangi peserta", paxUp: "Tambah peserta",
    duration: "Durasi", anyDuration: "Semua durasi", d1: "1 hari", d23: "2–3 hari", d4: "4 hari atau lebih",
    submit: "Cari paket", searching: "Mencari…", dateHint: "Boleh dikosongkan bila tanggal belum pasti.",
    interests: { beach: "Pantai & gili", hike: "Pendakian & savana", culture: "Budaya & kuliner", invest: "Kunjungan investor" },
  },
  home: {
    featuredPackages: "Paket unggulan", featuredPackagesSub: "Harga per orang. Konfirmasi ketersediaan lewat WhatsApp.",
    seeAllPackages: "Lihat semua paket", aboutCta: "Jelajahi destinasi Sambelia", quickFacts: "Fakta singkat",
    mapTitle: "Lokasi Sambelia di Lombok", mapOpen: "Buka peta besar",
    experiences: "Pilih pengalaman Anda", experiencesSub: "Mulai dari jenis perjalanan yang paling Anda sukai.",
    featuredDest: "Destinasi unggulan", seeAllDest: "Semua destinasi", testimonials: "Kata tamu kami",
    investorTag: "Untuk investor", investorTitle: "Peluang usaha di 11 desa Sambelia",
    investorText: "Lihat potensi tiap desa, coba simulator imbal hasil, dan ajukan pertemuan dengan pemerintah desa.",
    investorCta: "Lihat peluang investasi", bookCta: "Book Now", seeDetail: "Lihat detail",
  },
  dest: {
    all: "Semua", empty: "Belum ada destinasi. Tambahkan lewat dashboard admin.", seeDetail: "Lihat detail",
    back: "Semua destinasi", about: "Tentang destinasi", gallery: "Galeri", photoSoon: "Foto segera ditambahkan",
    info: "Informasi", location: "Lokasi", hours: "Jam buka", ticket: "Tiket", bestTime: "Waktu terbaik", tips: "Tips",
    soon: "Segera dilengkapi", descSoon: "Deskripsi lengkap destinasi ini akan segera ditambahkan.", seePackages: "Lihat paket tour",
  },
  pkg: {
    all: "Semua", sambelia: "Sambelia", around: "Sambelia & sekitar", itinerary: "Rencana perjalanan",
    includes: "Termasuk", excludes: "Tidak termasuk", group: "Kapasitas grup", perPerson: "/ orang",
    empty: "Belum ada paket yang cocok dengan pencarian Anda.", emptyAlt: "Lihat semua paket",
    filtered: "Hasil pencarian", clear: "Hapus filter", termsTitle: "Ketentuan booking & pembatalan",
    paymentTitle: "Cara pembayaran", bookNow: "Book Now",
  },
  booking: {
    title: "Book now", name: "Nama lengkap", phone: "No. WhatsApp", email: "Email (opsional)", package: "Paket",
    pax: "Peserta", date: "Tanggal berangkat", flexible: "Tanggal saya fleksibel (±3 hari)", notes: "Catatan",
    notesPh: "Kebutuhan khusus, penjemputan, dll.", estimate: "Estimasi total", people: "orang",
    estimateNote: "Harga final dikonfirmasi lewat WhatsApp.", submit: "Book Now", sending: "Mengirim…",
    err: "Gagal mengirim. Periksa nama (min. 2 huruf), nomor WhatsApp (min. 8 angka), dan tanggal, lalu coba lagi.",
    doneTitle: "Pemesanan terkirim",
    doneText: "Terima kasih, {name}. Permintaan paket {pkg} untuk {pax} orang sudah kami terima. Kami akan mengonfirmasi ketersediaan dan harga final lewat WhatsApp.",
    wa: "Lanjutkan chat di WhatsApp", flexNote: "Tanggal fleksibel (±3 hari)",
    waMsg: "Halo, saya {name}. Saya ingin memesan paket {pkg} untuk {pax} orang, berangkat {date}.",
    agree: "Dengan mengirim formulir ini, Anda menyetujui", and: "dan",
  },
  addons: {
    eyebrow: "Langkah 2 dari 3", title: "Lengkapi perjalanan Anda",
    intro: "Tambahkan makan dan aktivitas pilihan. Semua opsional, harga per orang kecuali disebut lain, dan dikonfirmasi bersama pemesanan Anda.",
    step1: "Detail pemesanan", step2: "Tambahan", step3: "Konfirmasi",
    meals: "Makan", mealsSub: "Hidangan lokal yang dimasak segar oleh warga.",
    activities: "Aktivitas tambahan", activitiesSub: "Pengalaman ekstra untuk membuat perjalanan lebih berkesan.",
    perPerson: "/ orang", perGroup: "/ unit", add: "Tambahkan", added: "Ditambahkan", remove: "Hapus", qty: "Jumlah",
    summary: "Ringkasan pemesanan", edit: "Ubah detail", guests: "peserta", date: "Berangkat", flexible: "fleksibel ±3 hari",
    tour: "Paket", extras: "Tambahan", noExtras: "Belum ada tambahan dipilih.", total: "Estimasi total",
    confirm: "Konfirmasi pemesanan", skip: "Lanjut tanpa tambahan", sending: "Mengirim…",
    note: "Belum ada pembayaran sekarang. Kami mengonfirmasi ketersediaan dan harga final lewat WhatsApp.",
    missing: "Detail pemesanan tidak ditemukan. Silakan isi form pemesanan terlebih dahulu.", back: "Kembali ke Paket Tour",
    waExtras: "Tambahan",
  },
  inquiry: {
    title: "Minta profil investasi Desa {v}", name: "Nama", phone: "No. WhatsApp", email: "Email (opsional)",
    budget: "Perkiraan modal (juta Rp)", sector: "Sektor yang diminati", other: "Lainnya", message: "Pesan (opsional)",
    submit: "Kirim permintaan", sending: "Mengirim…",
    err: "Gagal mengirim. Periksa nama (min. 2 huruf) dan nomor WhatsApp (min. 8 angka), lalu coba lagi.",
    doneTitle: "Terima kasih, {name}.", doneText: "Permintaan profil investasi Desa {v} sudah kami terima. Tim kami akan menghubungi Anda.",
    wa: "Percepat lewat WhatsApp",
    waMsg: "Halo, saya {name}. Saya tertarik berinvestasi di Desa {v}, Sambelia. Mohon profil investasinya.",
  },
  sim: {
    title: "Simulator imbal hasil ilustratif", sector: "Sektor", capital: "Modal awal (juta rupiah)", years: "Jangka waktu (tahun)",
    result: "Estimasi nilai akhir",
    note: "Asumsi pertumbuhan {a}–{b}% per tahun. Angka hipotetis, bukan janji hasil, belum memperhitungkan pajak dan risiko usaha.",
    sectors: ["Agrowisata & homestay", "Wisata bahari", "Budidaya laut", "Pertanian & pengolahan", "Energi surya"],
  },
  invest: {
    village: "Desa", disclaimer: "Data awal untuk diskusi, belum merupakan studi kelayakan.",
    empty: "Belum ada data desa. Tambahkan lewat dashboard admin.", photoSoon: "Foto potensi segera ditambahkan", villages: "Daftar desa",
  },
  info: {
    more: "Belum menemukan jawabannya? Hubungi kami lewat", or: "atau", contactTitle: "Kontak kami",
    address: "Sambelia, Kabupaten Lombok Timur, Nusa Tenggara Barat, Indonesia", whatsapp: "Chat WhatsApp", email: "Kirim email",
  },
  footer: {
    explore: "Jelajahi", contact: "Kontak", bookingForm: "Form pemesanan", faq: "Pertanyaan umum",
    privacy: "Kebijakan Privasi", terms: "Syarat & Ketentuan",
    disclaimer: "Data destinasi, harga, dan simulasi bersifat ilustratif dan bukan jaminan hasil.",
  },
  legal: { privacy: "Kebijakan Privasi", terms: "Syarat & Ketentuan" },
  cats: {} as Record<string, string>,
  scope: { SAMBELIA: "Sambelia", SEKITAR: "Sambelia & sekitar" } as Record<string, string>,
};

export type Dict = typeof id;

const en: Dict = {
  nav: {
    home: "Home", destinations: "Destinations", experiences: "Experiences", allExperiences: "All experiences", packages: "Packages", invest: "Investment", tagline: "Lombok Timur",
    about: "About", founder: "Founder", faq: "Info & FAQ", contact: "Contact",
    book: "Book a Journey", menu: "Menu", close: "Close", theme: "Switch light/dark mode", lang: "Language",
  },
  hero: { location: "Sambelia · East Lombok · Indonesia" },
  search: {
    title: "Find a tour", interest: "Interest", anyInterest: "Any interest", date: "Departure date",
    flexible: "Flexible dates", pax: "Guests", paxDown: "Fewer guests", paxUp: "More guests",
    duration: "Duration", anyDuration: "Any duration", d1: "1 day", d23: "2–3 days", d4: "4 days or more",
    submit: "Search tours", searching: "Searching…", dateHint: "Leave empty if your dates are not fixed yet.",
    interests: { beach: "Beaches & islands", hike: "Hiking & savanna", culture: "Culture & food", invest: "Investor visit" },
  },
  home: {
    featuredPackages: "Featured tours", featuredPackagesSub: "Prices per person. Availability is confirmed via WhatsApp.",
    seeAllPackages: "See all tours", aboutCta: "Explore Sambelia's destinations", quickFacts: "Quick facts",
    mapTitle: "Where Sambelia is on Lombok", mapOpen: "Open larger map",
    experiences: "Choose your experience", experiencesSub: "Start with the kind of trip you enjoy most.",
    featuredDest: "Featured destinations", seeAllDest: "All destinations", testimonials: "What our guests say",
    investorTag: "For investors", investorTitle: "Business opportunities in Sambelia's 11 villages",
    investorText: "See each village's potential, try the return simulator, and request a meeting with the village government.",
    investorCta: "View investment opportunities", bookCta: "Book Now", seeDetail: "View details",
  },
  dest: {
    all: "All", empty: "No destinations yet. Add them from the admin dashboard.", seeDetail: "View details",
    back: "All destinations", about: "About this destination", gallery: "Gallery", photoSoon: "Photos coming soon",
    info: "Information", location: "Location", hours: "Opening hours", ticket: "Ticket", bestTime: "Best time", tips: "Tips",
    soon: "Coming soon", descSoon: "A full description of this destination is coming soon.", seePackages: "View tour packages",
  },
  pkg: {
    all: "All", sambelia: "Sambelia", around: "Sambelia & surroundings", itinerary: "Itinerary",
    includes: "Includes", excludes: "Not included", group: "Group size", perPerson: "/ person",
    empty: "No tours match your search yet.", emptyAlt: "See all tours",
    filtered: "Search results", clear: "Clear filters", termsTitle: "Booking & cancellation terms",
    paymentTitle: "How to pay", bookNow: "Book Now",
  },
  booking: {
    title: "Book now", name: "Full name", phone: "WhatsApp number", email: "Email (optional)", package: "Tour",
    pax: "Guests", date: "Departure date", flexible: "My dates are flexible (±3 days)", notes: "Notes",
    notesPh: "Special needs, pick-up location, etc.", estimate: "Estimated total", people: "guests",
    estimateNote: "The final price is confirmed via WhatsApp.", submit: "Book Now", sending: "Sending…",
    err: "Could not send. Check your name (at least 2 letters), WhatsApp number (at least 8 digits) and date, then try again.",
    doneTitle: "Booking request sent",
    doneText: "Thank you, {name}. We have received your request for {pkg} for {pax} guests. We will confirm availability and the final price via WhatsApp.",
    wa: "Continue on WhatsApp", flexNote: "Flexible dates (±3 days)",
    waMsg: "Hello, I'm {name}. I would like to book {pkg} for {pax} guests, departing {date}.",
    agree: "By sending this form you agree to the", and: "and",
  },
  addons: {
    eyebrow: "Step 2 of 3", title: "Complete your journey",
    intro: "Add meals and activities of your choice. Everything is optional, prices are per person unless stated, and confirmed together with your booking.",
    step1: "Booking details", step2: "Add-ons", step3: "Confirm",
    meals: "Meals", mealsSub: "Local dishes cooked fresh by villagers.",
    activities: "Extra activities", activitiesSub: "Extra experiences to make your trip unforgettable.",
    perPerson: "/ person", perGroup: "/ unit", add: "Add", added: "Added", remove: "Remove", qty: "Quantity",
    summary: "Booking summary", edit: "Edit details", guests: "guests", date: "Departure", flexible: "flexible ±3 days",
    tour: "Tour", extras: "Add-ons", noExtras: "No add-ons selected yet.", total: "Estimated total",
    confirm: "Confirm booking", skip: "Continue without add-ons", sending: "Sending…",
    note: "No payment now. We confirm availability and the final price via WhatsApp.",
    missing: "Booking details not found. Please fill in the booking form first.", back: "Back to Tour Packages",
    waExtras: "Add-ons",
  },
  inquiry: {
    title: "Request the investment profile of {v} village", name: "Name", phone: "WhatsApp number", email: "Email (optional)",
    budget: "Estimated capital (million IDR)", sector: "Sector of interest", other: "Other", message: "Message (optional)",
    submit: "Send request", sending: "Sending…",
    err: "Could not send. Check your name (at least 2 letters) and WhatsApp number (at least 8 digits), then try again.",
    doneTitle: "Thank you, {name}.", doneText: "We have received your request for the investment profile of {v} village. Our team will contact you.",
    wa: "Speed it up on WhatsApp",
    waMsg: "Hello, I'm {name}. I'm interested in investing in {v} village, Sambelia. Could you send the investment profile?",
  },
  sim: {
    title: "Illustrative return simulator", sector: "Sector", capital: "Initial capital (million IDR)", years: "Period (years)",
    result: "Estimated final value",
    note: "Assumes {a}–{b}% growth per year. Hypothetical figures, not a promised return, before tax and business risk.",
    sectors: ["Agritourism & homestay", "Marine tourism", "Mariculture", "Farming & processing", "Solar energy"],
  },
  invest: {
    village: "Village", disclaimer: "Early data for discussion, not a feasibility study.",
    empty: "No village data yet. Add it from the admin dashboard.", photoSoon: "Photos coming soon", villages: "Villages",
  },
  info: {
    more: "Didn't find your answer? Contact us on", or: "or", contactTitle: "Contact us",
    address: "Sambelia, East Lombok Regency, West Nusa Tenggara, Indonesia", whatsapp: "Chat on WhatsApp", email: "Send an email",
  },
  footer: {
    explore: "Explore", contact: "Contact", bookingForm: "Booking form", faq: "FAQ",
    privacy: "Privacy Policy", terms: "Terms & Conditions",
    disclaimer: "Destination data, prices and simulations are illustrative and not a guarantee of results.",
  },
  legal: { privacy: "Privacy Policy", terms: "Terms & Conditions" },
  cats: { "Pantai & gili": "Beaches & islands", "Pendakian & savana": "Hiking & savanna", "Budaya & kuliner": "Culture & food", "Desa & homestay": "Village & homestay", "Air terjun & hutan": "Waterfalls & forest" },
  scope: { SAMBELIA: "Sambelia", SEKITAR: "Sambelia & surroundings" },
};

export const DICTS: Record<Lang, Dict> = { id, en };
export const dict = (lang: Lang) => DICTS[lang];

// Isi {nama} di dalam kalimat
export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? String(v[k]) : `{${k}}`));

// Nama kategori/sektor dalam bahasa yang dipilih
export const catLabel = (lang: Lang, c: string) => (lang === "en" ? DICTS.en.cats[c] ?? c : c);
const SECTOR_EN: Record<string, string> = {
  Pariwisata: "Tourism", Pertanian: "Agriculture", Kelautan: "Marine", Perdagangan: "Trade",
  Infrastruktur: "Infrastructure", Energi: "Energy", "Industri kreatif": "Creative industry",
};
export const sectorLabel = (lang: Lang, s: string, en?: string) =>
  lang === "en" ? (en && en.trim()) || SECTOR_EN[s] || s : s;

const hasText = (v: unknown) => typeof v === "string" && v.replace(/<[^>]+>/g, "").trim() !== "";

// Pilih teks bahasa Inggris bila tersedia, selain itu pakai bahasa Indonesia
export const pickText = (lang: Lang, idVal: string, enVal: unknown) => (lang === "en" && hasText(enVal) ? String(enVal) : idVal);
export const pickList = (lang: Lang, idVal: string[], enVal: unknown) =>
  lang === "en" && Array.isArray(enVal) && enVal.some((x) => typeof x === "string" && x.trim()) ? (enVal as string[]) : idVal;

// Pengaturan: kunci "heroTitle" punya pasangan "heroTitleEn"
export const pickSetting = <T extends Record<string, string>>(s: T, key: string, lang: Lang) =>
  pickText(lang, s[key] ?? "", s[key + "En"]);

// Objek "en" dari database (Json) menjadi Record yang aman dibaca
export const enOf = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
