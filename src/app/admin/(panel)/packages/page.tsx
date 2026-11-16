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
  { key: "itinerary", label: "Rencana perjalanan (satu per baris)", type: "lines" },
  { key: "photos", label: "Foto", type: "media-lines", hint: "Foto pertama tampil di kartu paket." },
  { key: "published", label: "Tampilkan di website", type: "bool" },
];

export default async function Packages() {
  const items = await db.package.findMany({ orderBy: { id: "asc" } });
  return (
    <>
      <h1>Paket tour</h1>
      <p className="sub">Kelola paket, harga, dan itinerari yang tampil di halaman Paket Tour.</p>
      <ResourceEditor resource="packages" noun="paket" subtitleKey="duration" fields={FIELDS} items={JSON.parse(JSON.stringify(items))} />
    </>
  );
}
