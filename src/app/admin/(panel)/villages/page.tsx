import { db } from "@/lib/db";
import ResourceEditor, { type Field } from "@/components/ResourceEditor";

export const dynamic = "force-dynamic";

const FIELDS: Field[] = [
  { key: "name", label: "Nama desa", type: "text", required: true },
  { key: "slug", label: "Slug", type: "text", hint: "Kosongkan agar dibuat otomatis dari nama." },
  { key: "tagline", label: "Karakter desa (satu kalimat)", type: "text", required: true },
  { key: "en.tagline", label: "EN · Village character (one sentence)", type: "text" },
  { key: "potentials", label: "Potensi investasi", type: "potentials",
    hint: "Potensi tanpa judul tidak disimpan. Urutan di sini sama dengan urutan di website." },
  { key: "published", label: "Tampilkan di website", type: "bool" },
];

export default async function Villages() {
  const items = await db.village.findMany({ orderBy: { id: "asc" } });
  return (
    <>
      <h1>Desa</h1>
      <p className="sub">Kelola data 11 desa dan potensi investasinya di halaman Investasi Desa.</p>
      <ResourceEditor resource="villages" noun="desa" subtitleKey="tagline" summaryKey="tagline" quickAdd={{ label: "+ Potensi", field: "potentials" }} fields={FIELDS} items={JSON.parse(JSON.stringify(items))} />
    </>
  );
}
