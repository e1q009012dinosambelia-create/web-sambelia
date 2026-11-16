import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { sign } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? "").trim();
  const password = String(body?.password ?? "");

  let a;
  try {
    // huruf besar/kecil pada email tidak dibedakan (Dino@... sama dengan dino@...)
    a = await db.admin.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  } catch {
    return NextResponse.json(
      { error: "Server tidak bisa terhubung ke database. Periksa DATABASE_URL di Vercel, lalu Redeploy." },
      { status: 500 },
    );
  }
  if (!process.env.AUTH_SECRET)
    return NextResponse.json({ error: "AUTH_SECRET belum diisi di Environment Variables Vercel." }, { status: 500 });
  if (!a || !(await bcrypt.compare(password, a.passwordHash)))
    return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("adm", await sign(a.id), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 43200,
  });
  return res;
}
