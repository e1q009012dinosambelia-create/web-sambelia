import SettingsForm, { type Section } from "@/components/SettingsForm";
import { getFounder, FOUNDER_DEFAULTS } from "@/lib/settings";

export const dynamic = "force-dynamic";

const SECTIONS: Section[] = [
  {
    title: "Profil",
    fields: [
      { key: "name", label: "Nama", type: "text" },
      { key: "role", label: "Jabatan", type: "text" },
      { key: "roleEn", label: "EN · Jabatan", type: "text" },
      { key: "photoUrl", label: "Foto founder", type: "media", accept: "image/*",
        hint: "Foto persegi (kotak) paling bagus, misalnya 600 × 600 piksel. Kosongkan untuk menampilkan inisial nama." },
      { key: "bio", label: "Bio singkat", type: "rich" },
      { key: "bioEn", label: "EN · Bio singkat", type: "rich" },
    ],
  },
  {
    title: "Cerita",
    fields: [
      { key: "aboutTitle", label: "Judul", type: "text" },
      { key: "aboutTitleEn", label: "EN · Judul", type: "text" },
      { key: "aboutText", label: "Isi", type: "rich" },
      { key: "aboutTextEn", label: "EN · Isi", type: "rich" },
    ],
  },
  {
    title: "Perjalanan karier",
    fields: [
      { key: "careerTitle", label: "Judul", type: "text" },
      { key: "careerTitleEn", label: "EN · Judul", type: "text" },
      { key: "career", label: "Riwayat", type: "pairs",
        hint: "Satu baris per jabatan, format: Jabatan, Tempat | Periode dan keterangan" },
      { key: "careerEn", label: "EN · Riwayat", type: "pairs" },
    ],
  },
  {
    title: "Bidang keahlian & kontak",
    fields: [
      { key: "expertiseTitle", label: "Judul", type: "text" },
      { key: "expertiseTitleEn", label: "EN · Judul", type: "text" },
      { key: "expertise", label: "Keahlian", type: "pairs", hint: "Satu baris per bidang, format: Bidang | keterangan" },
      { key: "expertiseEn", label: "EN · Keahlian", type: "pairs" },
      { key: "contactButton", label: "Tulisan tombol kontak", type: "text" },
      { key: "contactButtonEn", label: "EN · Tulisan tombol kontak", type: "text" },
      { key: "waMessage", label: "Pesan WhatsApp otomatis saat tombol diklik", type: "textarea" },
      { key: "waMessageEn", label: "EN · Pesan WhatsApp", type: "textarea" },
    ],
  },
];

export default async function FounderAdmin() {
  const values = await getFounder();
  return (
    <>
      <h1>Founder</h1>
      <p className="sub">Atur isi halaman Founder di website.</p>
      <SettingsForm settingKey="founder" sections={SECTIONS} values={values} defaults={FOUNDER_DEFAULTS} />
    </>
  );
}
