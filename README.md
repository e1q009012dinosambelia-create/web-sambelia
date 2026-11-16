# Sambelia Journeys (full-stack)

Stack: Next.js 14 (App Router, TypeScript) + Prisma + PostgreSQL. Sesi admin memakai cookie JWT (jose), kata sandi di-hash bcrypt.

## Menjalankan
1. Buat database PostgreSQL gratis di Neon atau Supabase, salin connection string.
2. `cp .env.example .env` lalu isi semua nilainya.
3. `npm install`
4. `npx prisma migrate dev --name init`
5. `npm run db:seed` (membuat akun admin dan contoh data)
6. `npm run dev`

## Deploy
Push ke GitHub, impor di Vercel, isi environment variable yang sama, lalu jalankan `npm run db:deploy` sekali. Hubungkan domain coastallombok.com di pengaturan Vercel.

## Sudah ada (tahap 1)
- Skema database: destinasi, desa, paket, pemesanan, pertanyaan investor, admin
- API publik: `POST /api/bookings`, `POST /api/inquiries` (validasi zod)
- API admin terlindungi login: `/api/admin/{destinations|villages|packages|bookings|inquiries}` (list, tambah, ubah, hapus)

## Tahap berikutnya
2. Halaman publik (porting desain website saat ini ke Next.js, data dari database, SEO)
3. Dashboard admin: login, CRUD, unggah foto (Supabase Storage atau Cloudinary), rekap pemesanan
4. Notifikasi email (Resend) dan WhatsApp, pembayaran online (Midtrans atau Xendit)
5. Dua bahasa (ID/EN), analitik, pembatasan laju login, backup database
