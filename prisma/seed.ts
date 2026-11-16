import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// [nama, kategori, ringkasan]
const DESTINATIONS: [string, string, string][] = [
  ["Gili Petagan", "Pantai & gili", "Gili kecil dengan pasir putih dan snorkeling dangkal, ditempuh dengan perahu dari pesisir."],
  ["Gili Lampu", "Pantai & gili", "Pulau karang yang sepi untuk piknik, memancing, dan melihat matahari terbit."],
  ["Pantai Obel-Obel", "Pantai & gili", "Garis pantai panjang dengan perahu nelayan dan kuliner ikan segar."],
  ["Savana Lereng Timur Rinjani", "Pendakian & savana", "Hamparan padang rumput di kaki Rinjani, cocok untuk trekking ringan dan fotografi."],
  ["Jalur Rinjani via Sembalun", "Pendakian & savana", "Akses pendakian populer dari kecamatan tetangga, dengan pemandu dan porter lokal."],
  ["Kampung Nelayan & Pasar Ikan", "Budaya & kuliner", "Lihat pelelangan pagi, olah ikan bakar, dan ngobrol dengan keluarga nelayan."],
  ["Kebun Tembakau & Pertanian", "Budaya & kuliner", "Kunjungi lahan warga dan pelajari proses panen sesuai musim."],
];

// [nama, karakter, [[judul, deskripsi, sektor], ...]]
const VILLAGES: [string, string, [string, string, string][]][] = [
  ["Sambelia", "Pusat kecamatan dan jasa", [["Perdagangan & jasa", "Pusat pasar dan layanan untuk wilayah sekitar.", "Perdagangan"], ["Penginapan", "Kebutuhan hunian wisatawan yang singgah.", "Pariwisata"], ["Pengolahan hasil tani", "Pengemasan dan distribusi produk desa sekitar.", "Pertanian"]]],
  ["Belanting", "Pertanian dan lereng Rinjani", [["Agrowisata kebun", "Kunjungan petik hasil kebun dan edukasi.", "Pariwisata"], ["Pengolahan hasil kebun", "Produk olahan bernilai tambah.", "Pertanian"], ["Jalur trekking ringan", "Pemandu lokal dan fasilitas dasar.", "Pariwisata"]]],
  ["Labuhan Pandan", "Pesisir dan gili", [["Wisata bahari", "Perahu, snorkeling, dan paket gili.", "Pariwisata"], ["Budidaya laut", "Rumput laut dan perikanan budidaya.", "Kelautan"], ["Homestay pesisir", "Penginapan keluarga dengan standar layanan.", "Pariwisata"]]],
  ["Obel-Obel", "Pantai dan perikanan", [["Kuliner pantai", "Rumah makan ikan bakar dan kafe tepi laut.", "Pariwisata"], ["Perikanan tangkap", "Cold storage dan rantai dingin hasil laut.", "Kelautan"], ["Pelabuhan perahu wisata", "Tambatan dan layanan penumpang.", "Infrastruktur"]]],
  ["Padak Guar", "Pertanian dan agrobisnis", [["Hortikultura", "Budidaya sayur dan buah untuk pasar kota.", "Pertanian"], ["Gudang & logistik", "Penyimpanan dan distribusi hasil panen.", "Infrastruktur"], ["Energi surya skala desa", "Penerangan dan irigasi hemat energi.", "Energi"]]],
  ["Sugian", "Peternakan dan lahan kering", [["Peternakan terpadu", "Sapi dan kambing dengan pakan terkelola.", "Pertanian"], ["Pengolahan pakan", "Pakan fermentasi dari limbah tani.", "Pertanian"], ["Wisata edukasi tani", "Paket kunjungan sekolah dan keluarga.", "Pariwisata"]]],
  ["Senanggalih", "Lahan kering dan komoditas", [["Komoditas unggulan", "Pengolahan jagung, kacang, dan hasil lahan kering.", "Pertanian"], ["Koperasi desa", "Pembiayaan dan pemasaran bersama.", "Perdagangan"], ["Energi surya", "Pompa air tenaga surya untuk lahan.", "Energi"]]],
  ["Madayin", "Perkampungan dan kerajinan", [["Kerajinan lokal", "Produk khas desa untuk suvenir wisatawan.", "Perdagangan"], ["Desa wisata budaya", "Pertunjukan, kuliner, dan kelas masak.", "Pariwisata"], ["Homestay desa", "Penginapan berbasis rumah warga.", "Pariwisata"]]],
  ["Bagik Manis", "Pertanian dan permukiman", [["Hortikultura & palawija", "Budidaya sayur dan tanaman pangan untuk pasar sekitar.", "Pertanian"], ["Pengolahan hasil tani", "Pengemasan dan produk olahan bernilai tambah.", "Pertanian"], ["Homestay desa", "Penginapan berbasis rumah warga untuk wisatawan.", "Pariwisata"]]],
  ["Dadap", "Pesisir dan perikanan", [["Wisata pantai & kuliner", "Warung ikan bakar dan fasilitas tepi pantai.", "Pariwisata"], ["Perikanan tangkap", "Cold storage dan pengolahan ikan.", "Kelautan"], ["Tambatan perahu", "Layanan perahu nelayan dan wisata.", "Infrastruktur"]]],
  ["Dara Kunci", "Lahan kering dan wisata alam", [["Wisata alam & trekking", "Jalur jalan kaki dengan pemandu lokal.", "Pariwisata"], ["Peternakan terpadu", "Sapi dan kambing dengan pakan terkelola.", "Pertanian"], ["Energi surya", "Pompa air dan penerangan tenaga surya.", "Energi"]]],
];

type Pkg = { name: string; scope: "SAMBELIA" | "SEKITAR"; duration: string; priceIdr: number; includes: string[]; itinerary: string[] };
const PACKAGES: Pkg[] = [
  { name: "Sambelia Day Escape", scope: "SAMBELIA", duration: "1 hari", priceIdr: 650000,
    includes: ["Penjemputan", "Perahu ke gili", "Makan siang ikan", "Pemandu"],
    itinerary: ["07.00 Penjemputan hotel di Sambelia atau Labuhan Pandan", "09.00 Perahu ke Gili Petagan, snorkeling", "12.30 Makan siang di kampung nelayan", "15.00 Savana sore dan sunset"] },
  { name: "Sambelia Coast & Village", scope: "SAMBELIA", duration: "3 hari 2 malam", priceIdr: 2450000,
    includes: ["Homestay 2 malam", "Semua makan", "Perahu", "Kelas masak", "Pemandu"],
    itinerary: ["Hari 1: Tiba, pantai Obel-Obel, makan malam bersama warga", "Hari 2: Gili Petagan dan Gili Lampu, kunjungan budidaya laut", "Hari 3: Kebun desa, belanja kerajinan, pulang"] },
  { name: "Rinjani Foothills Trek", scope: "SEKITAR", duration: "3 hari 2 malam", priceIdr: 3200000,
    includes: ["Pemandu & porter", "Tenda & makan", "Transport Sambelia–Sembalun", "Izin masuk"],
    itinerary: ["Hari 1: Sambelia ke Sembalun, trekking savana", "Hari 2: Bukit dan jalur punggungan, kemah", "Hari 3: Turun dan kembali ke Sambelia"] },
  { name: "Lombok Northeast Loop", scope: "SEKITAR", duration: "5 hari 4 malam", priceIdr: 5800000,
    includes: ["Hotel & homestay", "Transport pribadi", "Perahu", "Pemandu", "Sarapan & makan terjadwal"],
    itinerary: ["Hari 1: Bandara, Selong, tiba di Sambelia", "Hari 2–3: Pesisir Sambelia dan gili", "Hari 4: Sembalun, Bukit Selong dan agrowisata", "Hari 5: Tetebatu, sawah bertingkat, pulang"] },
  { name: "Investor Discovery Tour", scope: "SAMBELIA", duration: "2 hari 1 malam", priceIdr: 1900000,
    includes: ["Pertemuan pemerintah desa", "Kunjungan lokasi", "Dokumen profil desa", "Transport"],
    itinerary: ["Hari 1: Presentasi potensi desa, kunjungan lokasi usaha", "Hari 2: Diskusi dengan koperasi dan pelaku usaha, tindak lanjut"] },
];

async function main() {
  const email = process.env.ADMIN_EMAIL, pw = process.env.ADMIN_PASSWORD;
  if (!email || !pw) throw new Error("ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di file .env");

  // Akun admin: dibuat bila belum ada (kata sandi admin yang sudah ada tidak diubah)
  await db.admin.upsert({ where: { email }, update: {}, create: { email, passwordHash: await bcrypt.hash(pw, 12) } });

  // Data contoh: hanya ditambahkan bila belum ada, sehingga perubahan lewat admin tidak tertimpa
  for (const [name, category, summary] of DESTINATIONS) {
    await db.destination.upsert({ where: { slug: slug(name) }, update: {}, create: { slug: slug(name), name, category, summary } });
  }
  for (const [name, tagline, pots] of VILLAGES) {
    const potentials = pots.map(([judul, deskripsi, sektor]) => ({ judul, deskripsi, sektor }));
    await db.village.upsert({ where: { slug: slug(name) }, update: {}, create: { slug: slug(name), name, tagline, potentials } });
  }
  for (const p of PACKAGES) {
    await db.package.upsert({ where: { slug: slug(p.name) }, update: {}, create: { slug: slug(p.name), ...p } });
  }
  console.log(`Seed selesai untuk ${email}: ${DESTINATIONS.length} destinasi, ${VILLAGES.length} desa, ${PACKAGES.length} paket.`);
}
main().finally(() => db.$disconnect());
