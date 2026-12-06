import { db } from "@/lib/db";
import ResourceEditor, { type Field } from "@/components/ResourceEditor";

export const dynamic = "force-dynamic";

const FIELDS: Field[] = [
  { key: "name", label: "Nama paket", type: "text", required: true },
  { key: "slug", label: "Slug", type: "text", hint: "Kosongkan agar dibuat otomatis dari nama." },
  { key: "scope", label: "Wilayah", type: "select", options: [["SAMBELIA", "Sambelia"], ["SEKITAR", "Sambelia & sekitar"]] },
  { key: "duration", label: "Durasi", type: "text", required: true, hint: "Contoh: 3 hari 2 malam" },
  { key: "priceIdr", label: "Harga per orang (Rp)", type: "number", required: true, hint: "Angka saja, contoh: 650000" },
  { key: "includes", label: "Termasuk (satu per baris)", type: "lines" },
  { key: "excludes", label: "Tidak termasuk (satu per baris)", type: "lines", hint: "Contoh: Tiket pesawat, Pengeluaran pribadi, Tip pemandu" },
  { key: "groupSize", label: "Kapasitas grup", type: "text", nullable: true, hint: "Contoh: 2–10 orang" },
  { key: "itinerary", label: "Rencana perjalanan (satu per baris)", type: "lines" },
  { key: "photos", label: "Foto", type: "media-lines", hint: "Foto pertama tampil di kartu paket." },
  { key: "en.name", label: "EN · Tour name", type: "text" },
  { key: "en.duration", label: "EN · Duration", type: "text", hint: "Example: 3 days 2 nights" },
  { key: "en.groupSize", label: "EN · Group size", type: "text" },
  { key: "en.includes", label: "EN · Includes (one per line)", type: "lines" },
  { key: "en.excludes", label: "EN · Not included (one per line)", type: "lines" },
  { key: "en.itinerary", label: "EN · Itinerary (one per line)", type: "lines" },
  { key: "published", label: "Tampilkan di website", type: "bool" },
];

export default async function Packages() {
  const items = await db.package.findMany({ orderBy: { id: "asc" } });
  return (
    <>
      <h1>Paket tour</h1>
      <p className="sub">Kelola paket, harga, dan itinerari yang tampil di halaman Paket Tour.</p>
      <ResourceEditor resource="packages" noun="paket" subtitleKey="duration" groupKey="scope" summaryKey="duration" fields={FIELDS} items={JSON.parse(JSON.stringify(items))} />
    </>
  );
}
