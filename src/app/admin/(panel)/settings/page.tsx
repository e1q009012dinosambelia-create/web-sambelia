import SettingsForm, { type Section } from "@/components/SettingsForm";
import { getSite, SITE_DEFAULTS, HEADING_FONTS, BODY_FONTS } from "@/lib/settings";

export const dynamic = "force-dynamic";

const opts = (o: Record<string, string>): [string, string][] => Object.keys(o).map((k) => [k, k]);
const PAIRS = "Satu baris per item, format: Judul | keterangan";

const SECTIONS: Section[] = [
  { title: "Identitas", fields: [{ key: "siteName", label: "Nama website", type: "text", hint: "Tampil di logo, judul tab browser, dan footer." }] },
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
    title: "Beranda",
    fields: [
      { key: "heroTitle", label: "Judul besar", type: "rich" },
      { key: "heroText", label: "Teks di bawah judul", type: "rich" },
      { key: "heroButton1", label: "Tulisan tombol pertama (ke Paket Tour)", type: "text" },
      { key: "heroButton2", label: "Tulisan tombol kedua (ke Investasi Desa)", type: "text" },
      { key: "aboutTitle", label: "Judul bagian perkenalan", type: "text" },
      { key: "aboutText", label: "Isi bagian perkenalan", type: "rich" },
      { key: "stats", label: "Kotak statistik", type: "pairs", hint: PAIRS + ". Contoh: 11 desa | dengan karakter ekonomi berbeda" },
    ],
  },
  {
    title: "Kontak & footer",
    fields: [
      { key: "whatsapp", label: "Nomor WhatsApp", type: "text", hint: "Format internasional tanpa + dan spasi, contoh: 6281932167754" },
      { key: "email", label: "Email", type: "text" },
      { key: "footerText", label: "Teks footer (juga dipakai sebagai deskripsi website di Google)", type: "rich" },
    ],
  },
  { title: "Pertanyaan umum (FAQ)", fields: [{ key: "faq", label: "Daftar pertanyaan", type: "pairs", hint: "Satu baris per pertanyaan, format: Pertanyaan? | Jawaban" }] },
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
