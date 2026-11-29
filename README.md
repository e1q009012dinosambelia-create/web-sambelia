# Sambelia Journeys (full-stack)

Stack: Next.js 14 (App Router, TypeScript) + Prisma + PostgreSQL (Supabase). Sesi admin memakai cookie JWT (jose), kata sandi di-hash bcrypt.

## Halaman
Publik: `/` beranda · `/destinasi` · `/destinasi/[slug]` detail · `/investasi` (11 desa, simulator, form investor) · `/paket` (paket + form pemesanan) · `/founder` · `/info`
Admin: `/admin/login` · `/admin` ringkasan · pemesanan · pertanyaan investor · kelola destinasi, desa, paket · Founder · Tampilan & teks (warna, huruf, mode, teks beranda, kontak, FAQ)

## Menjalankan di komputer
1. Isi file `.env` (lihat `.env.example`).
2. `npm install`
3. `npx prisma migrate deploy` lalu `npx prisma generate`
4. `npm run db:seed` (akun admin + 7 destinasi, 11 desa, 5 paket; data yang sudah ada tidak ditimpa)
5. `npm run dev` lalu buka http://localhost:3000

## Upload foto & video
Isi `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` di `.env` (dan di Vercel). Bucket publik `media` dibuat otomatis saat upload pertama. Batas 50 MB per file.

## Editor teks
Kolom teks panjang di admin memakai editor berformat (rata kiri/tengah/kanan/kiri-kanan, huruf, ukuran, tebal, miring, warna, judul, daftar, link). HTML dibersihkan dengan `sanitize-html` sebelum tampil.

## Dua bahasa (ID/EN)
Pengunjung memilih bahasa lewat tombol ID | EN di header (disimpan di cookie `lang`). Teks antarmuka ada di `src/lib/i18n.ts`.
Konten database punya kolom terjemahan `en` (destinasi, desa, paket) dan pengaturan berakhiran `En`; bila kosong, teks Indonesia yang tampil.
Isi terjemahan awal: `npm run db:seed-en` (hanya mengisi yang kosong).

## SEO & analitik
`/sitemap.xml` dan `/robots.txt` otomatis. Isi `SITE_URL` (misalnya https://sambelia.com) di Vercel setelah domain aktif.
Google Analytics 4: isi Measurement ID di Admin → Tampilan & teks → Analitik.

## Struktur
- `src/app/(site)/` halaman publik · `src/app/admin/` dashboard admin · `src/app/api/` API
- `src/components/` komponen (header, footer, form, editor admin) · `src/app/globals.css` tampilan
- `prisma/schema.prisma` skema database · `prisma/migrations/` migrasi · `prisma/seed.ts` data awal

## Deploy
Push ke GitHub, impor di Vercel, isi environment variable (DATABASE_URL memakai Transaction pooler port 6543 + `?pgbouncer=true`), lalu hubungkan domain.

## Tahap berikutnya
- Notifikasi email/WhatsApp otomatis saat ada pemesanan, pembayaran online (Midtrans/Xendit)
- Dua bahasa (ID/EN), analitik, pembatasan percobaan login
