import { db } from "@/lib/db";
import ResourceEditor, { type Field } from "@/components/ResourceEditor";

export const dynamic = "force-dynamic";

const FIELDS: Field[] = [
  { key: "name", label: "Nama destinasi", type: "text", required: true },
  { key: "slug", label: "Slug (alamat halaman)", type: "text", hint: "Contoh: gili-petagan → /destinasi/gili-petagan. Kosongkan agar dibuat otomatis dari nama." },
  { key: "category", label: "Kategori", type: "select", options: [["Pantai & gili", "Pantai & gili"], ["Pendakian & savana", "Pendakian & savana"], ["Budaya & kuliner", "Budaya & kuliner"], ["Desa & homestay", "Desa & homestay"], ["Air terjun & hutan", "Air terjun & hutan"]], hint: "Kategori ini juga menjadi kartu \"Pengalaman\" di Beranda (4 kategori terbanyak)." },
  { key: "summary", label: "Ringkasan singkat (tampil di kartu)", type: "text", required: true },
  { key: "description", label: "Deskripsi lengkap", type: "rich" },
  { key: "photos", label: "Foto", type: "media-lines", hint: "Upload satu per satu, atau tempel link foto (satu per baris). Foto pertama menjadi sampul kartu dan banner halaman detail." },
  { key: "location", label: "Lokasi", type: "text", nullable: true },
  { key: "hours", label: "Jam buka", type: "text", nullable: true },
  { key: "ticket", label: "Tiket", type: "text", nullable: true },
  { key: "bestTime", label: "Waktu terbaik", type: "text", nullable: true },
  { key: "tips", label: "Tips", type: "text", nullable: true },
  { key: "en.name", label: "EN · Name", type: "text" },
  { key: "en.summary", label: "EN · Short summary", type: "text" },
  { key: "en.description", label: "EN · Full description", type: "rich" },
  { key: "en.location", label: "EN · Location", type: "text" },
  { key: "en.hours", label: "EN · Opening hours", type: "text" },
  { key: "en.ticket", label: "EN · Ticket", type: "text" },
  { key: "en.bestTime", label: "EN · Best time", type: "text" },
  { key: "en.tips", label: "EN · Tips", type: "text" },
  { key: "published", label: "Tampilkan di website", type: "bool" },
];

export default async function Destinations() {
  const items = await db.destination.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <>
      <h1>Destinasi</h1>
      <p className="sub">Kelola destinasi wisata. Setiap destinasi otomatis punya halaman detail sendiri.</p>
      <ResourceEditor resource="destinations" noun="destinasi" subtitleKey="category" groupKey="category" summaryKey="summary" fields={FIELDS} items={JSON.parse(JSON.stringify(items))} />
    </>
  );
}
