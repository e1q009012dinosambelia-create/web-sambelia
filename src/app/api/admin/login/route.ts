import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { sign } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const a = await db.admin.findUnique({ where: { email: String(email ?? "") } });
  if (!a || !(await bcrypt.compare(String(password ?? ""), a.passwordHash)))
    return NextResponse.json({ error: "Email atau kata sandi salah" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("adm", await sign(a.id), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 43200,
  });
  return res;
}
