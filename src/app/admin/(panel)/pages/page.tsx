import SettingsForm, { type Section, type SField } from "@/components/SettingsForm";
import { getPagesAll, PAGES_DEFAULTS, PAGE_LIST, BG_PAGES } from "@/lib/settings";

export const dynamic = "force-dynamic";

const SHADES: [string, string][] = [["0", "Tanpa lapisan"], ["20", "Tipis"], ["30", "Sedang"], ["40", "Agak tebal"], ["55", "Tebal"], ["70", "Sangat tebal"]];

const bgFields = (k: string): SField[] => [
  { key: `${k}Bg`, label: "Jenis background", type: "select",
    options: [["gradient", "Gradasi dua warna"], ["color", "Warna polos (warna pertama)"], ["image", "Foto"], ["video", "Video"]] },
  { key: `${k}BgImage`, label: "Foto background", type: "media", accept: "image/*",
    hint: "Foto besar minimal 1920 piksel. Untuk mode video, foto ini tampil selama video dimuat." },
  { key: `${k}BgVideo`, label: "Video background", type: "media", accept: "video/*",
    hint: "MP4, idealnya 10–30 detik dan di bawah 15 MB. Diputar tanpa suara dan berulang." },
  { key: `${k}BgColorA`, label: "Warna pertama", type: "color" },
  { key: `${k}BgColorB`, label: "Warna kedua (untuk gradasi)", type: "color" },
  { key: `${k}BgTone`, label: "Warna teks halaman", type: "select",
    options: [["light", "Teks gelap (untuk background terang)"], ["dark", "Teks terang (untuk background gelap/foto gelap)"]],
    hint: "Untuk foto pemandangan biasanya pilih teks terang, lalu atur lapisan di bawah agar tulisan jelas." },
  { key: `${k}BgShade`, label: "Lapisan penyamar di atas background", type: "select", options: SHADES,
    hint: "Teks terang memakai lapisan gelap; teks gelap memakai lapisan putih tipis." },
  { key: `${k}BgCard`, label: "Gaya kartu & kotak", type: "select",
    options: [["glass", "Kaca transparan (background terlihat di balik kartu)"], ["solid", "Solid (kartu tidak tembus pandang)"]] },
];

const bannerFields = (k: string): SField[] => [
  { key: `${k}Title`, label: "Judul", type: "rich" },
  { key: `${k}TitleEn`, label: "EN · Judul", type: "rich" },
  { key: `${k}Intro`, label: "Teks pembuka", type: "rich" },
  { key: `${k}IntroEn`, label: "EN · Teks pembuka", type: "rich" },
  { key: `${k}Media`, label: "Latar banner", type: "select",
    options: [["none", "Tanpa latar (menyatu dengan background halaman)"], ["gradient", "Foto sinematik bawaan (parallax)"], ["scene", "Ilustrasi pemandangan bergerak"], ["image", "Foto sendiri"], ["video", "Video"]] },
  { key: `${k}Image`, label: "Foto banner", type: "media", accept: "image/*" },
  { key: `${k}Video`, label: "Video banner", type: "media", accept: "video/*" },
  { key: `${k}Shade`, label: "Lapisan gelap di atas foto/video banner", type: "select", options: SHADES },
  { key: `${k}ColorA`, label: "Gradasi banner: warna pertama", type: "color" },
  { key: `${k}ColorB`, label: "Gradasi banner: warna kedua", type: "color" },
];

const hasBanner = new Set(PAGE_LIST.map(([k]) => k));
const SECTIONS: Section[] = BG_PAGES.flatMap(([k, name]) => {
  const out: Section[] = [{
    id: `bg-${k}`, title: `${name}: background halaman`,
    note: k === "beranda"
      ? "Background di belakang seluruh Beranda. Banner besar Beranda diatur di menu Tampilan & teks."
      : k === "destinasi" ? "Dipakai juga di halaman detail setiap destinasi." : undefined,
    fields: bgFields(k),
  }];
  if (hasBanner.has(k)) out.push({ id: `banner-${k}`, title: `${name}: banner judul`, fields: bannerFields(k) });
  return out;
});

export default async function PagesAdmin() {
  const values = await getPagesAll();
  return (
    <>
      <h1>Banner & background</h1>
      <p className="sub">Atur background penuh dan banner judul untuk setiap halaman. Lompat ke halaman:</p>
      <div className="chips">
        {BG_PAGES.map(([k, name]) => <a key={k} className="chip" href={`#bg-${k}`}>{name}</a>)}
      </div>
      <SettingsForm settingKey="pages" sections={SECTIONS} values={values} defaults={PAGES_DEFAULTS} />
    </>
  );
}
