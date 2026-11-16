import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const S = z.object({
  packageSlug: z.string(),
  name: z.string().min(2).max(80),
  phone: z.string().min(8).max(20),
  email: z.string().email().optional().or(z.literal("")),
  pax: z.coerce.number().int().min(1).max(50),
  startDate: z.coerce.date(),
  notes: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  const d = S.safeParse(await req.json());
  if (!d.success) return NextResponse.json({ error: d.error.flatten() }, { status: 400 });
  const p = await db.package.findUnique({ where: { slug: d.data.packageSlug } });
  if (!p || !p.published) return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });
  const { packageSlug, ...rest } = d.data;
  const b = await db.booking.create({ data: { ...rest, email: rest.email || null, packageId: p.id } });
  return NextResponse.json({ id: b.id }, { status: 201 });
}
