import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const S = z.object({
  packageSlug: z.string(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20).regex(/^[+\d\s().-]+$/),
  email: z.string().trim().email().optional().or(z.literal("")),
  pax: z.coerce.number().int().min(1).max(50),
  startDate: z.coerce.date(),
  notes: z.string().max(1000).optional(),
  flexible: z.boolean().optional(),
  source: z.string().max(120).optional(),
  website: z.string().optional(), // jebakan bot: manusia tidak melihat kolom ini
});

export async function POST(req: Request) {
  const d = S.safeParse(await req.json().catch(() => null));
  if (!d.success) return NextResponse.json({ error: d.error.flatten() }, { status: 400 });
  // bot mengisi kolom tersembunyi: balas "berhasil" tanpa menyimpan
  if (d.data.website) return NextResponse.json({ id: "ok" }, { status: 201 });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (d.data.startDate < new Date(today.getTime() - 86400000))
    return NextResponse.json({ error: "Tanggal berangkat sudah lewat" }, { status: 400 });

  const p = await db.package.findUnique({ where: { slug: d.data.packageSlug } });
  if (!p || !p.published) return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });

  const { packageSlug, flexible, source, website, notes, ...rest } = d.data;
  const extra = [flexible ? "[Tanggal fleksibel ±3 hari]" : "", source ? `[Sumber: ${source}]` : ""].filter(Boolean).join(" ");
  const b = await db.booking.create({
    data: { ...rest, email: rest.email || null, notes: [notes?.trim(), extra].filter(Boolean).join("\n") || null, packageId: p.id },
  });
  return NextResponse.json({ id: b.id }, { status: 201 });
}
