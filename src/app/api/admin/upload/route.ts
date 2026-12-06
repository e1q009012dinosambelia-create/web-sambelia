import { NextResponse } from "next/server";

// Membuat link upload sekali pakai ke Supabase Storage.
// File dikirim langsung dari browser ke Supabase, sehingga video besar tidak melewati server website.
const BUCKET = "media";
const MAX = 50 * 1024 * 1024; // batas paket gratis Supabase: 50 MB per file
let bucketReady = false;

export async function POST(req: Request) {
  const base = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key)
    return NextResponse.json(
      { error: "Upload belum aktif. Isi SUPABASE_URL dan SUPABASE_SECRET_KEY di file .env, lalu jalankan ulang npm run dev." },
      { status: 500 },
    );

  const b = (await req.json().catch(() => null)) as { name?: string; type?: string; size?: number; folder?: string } | null;
  const type = String(b?.type ?? "");
  const size = Number(b?.size ?? 0);
  if (!/^(image|video|audio)\/[\w.+-]+$/.test(type)) return NextResponse.json({ error: "Hanya file gambar, video, atau audio." }, { status: 400 });
  if (size > MAX) return NextResponse.json({ error: "Ukuran file maksimal 50 MB." }, { status: 400 });

  const folder = /^[a-z0-9-]{1,30}$/.test(String(b?.folder ?? "")) ? String(b?.folder) : "umum";
  const fromName = String(b?.name ?? "").split(".").pop() ?? "";
  const ext = (fromName.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5)) || type.split("/")[1].replace(/[^a-z0-9]/g, "").slice(0, 5);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  if (!bucketReady) {
    // Buat bucket publik "media" bila belum ada (bila sudah ada, Supabase membalas error yang aman diabaikan)
    const r = await fetch(`${base}/storage/v1/bucket`, {
      method: "POST", headers, body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
    }).catch(() => null);
    if (r && (r.ok || r.status === 400 || r.status === 409)) bucketReady = true;
  }

  const res = await fetch(`${base}/storage/v1/object/upload/sign/${BUCKET}/${path}`, { method: "POST", headers, body: "{}" }).catch(() => null);
  if (!res || !res.ok) {
    const t = res ? await res.text().catch(() => "") : "tidak terhubung";
    return NextResponse.json({ error: `Supabase menolak upload. Periksa SUPABASE_URL dan SUPABASE_SECRET_KEY. (${t.slice(0, 160)})` }, { status: 502 });
  }
  const d = (await res.json()) as { url?: string };
  if (!d.url) return NextResponse.json({ error: "Supabase tidak mengembalikan link upload." }, { status: 502 });

  return NextResponse.json({
    uploadUrl: `${base}/storage/v1${d.url}`,
    publicUrl: `${base}/storage/v1/object/public/${BUCKET}/${path}`,
  });
}
