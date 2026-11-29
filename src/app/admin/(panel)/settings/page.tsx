import SettingsForm, { type Section } from "@/components/SettingsForm";
import { getSite, SITE_DEFAULTS, HEADING_FONTS, BODY_FONTS } from "@/lib/settings";

export const dynamic = "force-dynamic";

const opts = (o: Record<string, string>): [string, string][] => Object.keys(o).map((k) => [k, k]);
const PAIRS = "Satu baris per item, format: Judul | keterangan";

const SECTIONS: Section[] = [
  {
    title: "Identitas & logo",
    note: "Kosongkan foto logo untuk memakai logo gunung-laut bawaan.",
    fields: [
      { key: "siteName", label: "Nama website", type: "text", hint: "Tampil di samping logo, judul tab browser, dan footer." },
      { key: "logoImage", label: "Logo (upload gambar)", type: "media", accept: "image/*",
        hint: "Disarankan PNG/SVG dengan latar transparan. Logo persegi atau mendatar sama-sama bisa." },
      { key: "logoSize", label: "Tinggi logo di header", type: "select",
        options: [["32", "Kecil"], ["40", "Sedang"], ["52", "Besar"], ["64", "Sangat besar"]] },
      { key: "logoShowName", label: "Tampilkan nama website di samping logo?", type: "select",
        options: [["yes", "Ya, logo + nama"], ["no", "Tidak, logo saja (cocok jika nama sudah ada di gambar logo)"]] },
      { key: "favicon", label: "Ikon tab browser (favicon)", type: "media", accept: "image/*",
        hint: "Gambar persegi, misalnya 512×512 piksel. Kosongkan untuk memakai logo di atas." },
    ],
  },
  {
    title: "Warna",
    note: "Warna ini dipakai pada tampilan terang. Tampilan gelap memakai palet gelap bawaan agar teks tetap mudah dibaca.",
    fields: [
      { key: "colorPrimary", label: "Warna utama (logo, judul angka, footer, tombol pilihan aktif)", type: "color" },
      { key: "colorPrimary2", label: "Warna kedua (garis fokus, teks sukses)", type: "color" },
      { key: "colorAccent", label: "Warna tombol", type: "color" },
      { key: "colorBg", label: "Warna latar halaman", type: "color" },
      { key: "heroTop", label: "Banner beranda: warna atas", type: "color" },
      { key: "heroMid", label: "Banner beranda: warna tengah", type: "color" },
      { key: "heroBottom", label: "Banner beranda: warna bawah", type: "color" },
    ],
  },
  {
    title: "Banner beranda",
    note: "Pilih latar banner paling atas di Beranda: warna gradasi, foto, atau video. Video diputar otomatis tanpa suara.",
    fields: [
      { key: "heroMedia", label: "Jenis latar banner", type: "select",
        options: [["gradient", "Warna gradasi (atur di bagian Warna)"], ["image", "Foto"], ["video", "Video"]] },
      { key: "heroImage", label: "Foto banner", type: "media", accept: "image/*",
        hint: "Foto lebar (landscape), minimal 1600 piksel. Untuk mode video, foto ini tampil selama video dimuat." },
      { key: "heroVideo", label: "Video banner", type: "media", accept: "video/*",
        hint: "Format MP4, maksimal 50 MB. Agar website tetap cepat, idealnya 10–30 detik dan di bawah 15 MB." },
      { key: "heroShade", label: "Lapisan gelap di atas foto/video (agar tulisan terbaca)", type: "select",
        options: [["0", "Tanpa lapisan"], ["20", "Tipis"], ["35", "Sedang"], ["45", "Agak gelap"], ["60", "Gelap"], ["75", "Sangat gelap"]] },
    ],
  },
  {
    title: "Huruf & mode",
    fields: [
      { key: "fontHeading", label: "Huruf judul", type: "select", options: opts(HEADING_FONTS) },
      { key: "fontBody", label: "Huruf isi teks", type: "select", options: opts(BODY_FONTS) },
      { key: "mode", label: "Mode tampilan", type: "select",
        options: [["auto", "Otomatis (ikut perangkat, pengunjung bisa ganti)"], ["light", "Selalu terang"], ["dark", "Selalu gelap"]] },
    ],
  },
  {
    title: "Beranda: hero",
    note: "Kolom berlabel EN untuk pengunjung yang memilih bahasa Inggris. Bila dikosongkan, teks bahasa Indonesia yang tampil.",
    fields: [
      { key: "heroTitle", label: "Judul besar (sebutkan Sambelia / Lombok Timur)", type: "rich" },
      { key: "heroTitleEn", label: "EN · Judul besar", type: "rich" },
      { key: "heroText", label: "Teks di bawah judul", type: "rich" },
      { key: "heroTextEn", label: "EN · Teks di bawah judul", type: "rich" },
      { key: "heroButton1", label: "Tombol utama (ke Paket Tour)", type: "text" },
      { key: "heroButton1En", label: "EN · Tombol utama", type: "text" },
      { key: "heroButton2", label: "Tombol kedua", type: "text" },
      { key: "heroButton2En", label: "EN · Tombol kedua", type: "text" },
      { key: "heroButton2Link", label: "Tombol kedua menuju", type: "select",
        options: [["/destinasi", "Halaman Destinasi (disarankan untuk wisatawan)"], ["/investasi", "Halaman Investasi Desa"]] },
      { key: "heroBadges", label: "Poin kepercayaan di bawah tombol", type: "textarea", hint: "Satu poin per baris, maksimal 3–4 poin. Tulis hanya yang benar-benar Anda layani." },
      { key: "heroBadgesEn", label: "EN · Poin kepercayaan", type: "textarea" },
    ],
  },
  {
    title: "Beranda: Mengenal Sambelia",
    fields: [
      { key: "aboutTitle", label: "Judul bagian perkenalan", type: "text" },
      { key: "aboutTitleEn", label: "EN · Judul", type: "text" },
      { key: "aboutText", label: "Isi (2–3 paragraf pendek)", type: "rich" },
      { key: "aboutTextEn", label: "EN · Isi", type: "rich" },
      { key: "stats", label: "Fakta singkat", type: "pairs", hint: PAIRS + ". Contoh: 2,5–3,5 jam | perjalanan darat dari Bandara Lombok" },
      { key: "statsEn", label: "EN · Fakta singkat", type: "pairs" },
    ],
  },
  {
    title: "Testimoni tamu",
    note: "Bagian testimoni di Beranda hanya muncul bila diisi. Gunakan ulasan asli dan minta izin tamu terlebih dahulu.",
    fields: [
      { key: "testimonials", label: "Testimoni", type: "pairs", hint: "Satu baris per tamu, format: Nama, asal | Isi ulasan" },
      { key: "testimonialsEn", label: "EN · Testimoni", type: "pairs" },
    ],
  },
  {
    title: "Booking: ketentuan & pembayaran",
    note: "Tampil di halaman Paket Tour, di bawah daftar paket.",
    fields: [
      { key: "bookingTerms", label: "Ketentuan booking & pembatalan", type: "rich" },
      { key: "bookingTermsEn", label: "EN · Ketentuan booking & pembatalan", type: "rich" },
      { key: "paymentInfo", label: "Cara pembayaran", type: "rich" },
      { key: "paymentInfoEn", label: "EN · Cara pembayaran", type: "rich" },
    ],
  },
  {
    title: "Kontak & footer",
    fields: [
      { key: "whatsapp", label: "Nomor WhatsApp", type: "text", hint: "Format internasional tanpa + dan spasi, contoh: 6281932167754" },
      { key: "email", label: "Email", type: "text" },
      { key: "footerText", label: "Teks footer (juga deskripsi website di Google)", type: "rich" },
      { key: "footerTextEn", label: "EN · Teks footer", type: "rich" },
    ],
  },
  {
    title: "Pertanyaan umum (FAQ)",
    fields: [
      { key: "faq", label: "Daftar pertanyaan", type: "pairs", hint: "Satu baris per pertanyaan, format: Pertanyaan? | Jawaban" },
      { key: "faqEn", label: "EN · Daftar pertanyaan", type: "pairs" },
    ],
  },
  {
    title: "Halaman legal",
    note: "Isi bawaan adalah contoh umum. Sesuaikan dengan cara kerja bisnis Anda; bila perlu minta pendapat ahli hukum.",
    fields: [
      { key: "privacyText", label: "Kebijakan Privasi", type: "rich" },
      { key: "privacyTextEn", label: "EN · Privacy Policy", type: "rich" },
      { key: "termsText", label: "Syarat & Ketentuan", type: "rich" },
      { key: "termsTextEn", label: "EN · Terms & Conditions", type: "rich" },
    ],
  },
  {
    title: "Analitik",
    fields: [
      { key: "gaId", label: "Google Analytics 4: Measurement ID", type: "text",
        hint: "Format G-XXXXXXXXXX (dari analytics.google.com → Admin → Data streams). Kosongkan untuk menonaktifkan. Event yang tercatat: pencarian paket, booking terkirim, permintaan investor, klik WhatsApp." },
    ],
  },
];

export default async function Settings() {
  const values = await getSite();
  return (
    <>
      <h1>Tampilan & teks</h1>
      <p className="sub">Ubah banner, warna, huruf, dan teks utama website. Perubahan langsung berlaku setelah disimpan.</p>
      <SettingsForm settingKey="site" sections={SECTIONS} values={values} defaults={SITE_DEFAULTS} />
    </>
  );
}
