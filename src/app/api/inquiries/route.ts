import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const S = z.object({
  villageSlug: z.string().optional(),
  name: z.string().min(2).max(80),
  phone: z.string().min(8).max(20),
  email: z.string().email().optional().or(z.literal("")),
  sector: z.string().max(80).optional(),
  budgetIdrM: z.coerce.number().int().min(0).optional(),
  message: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  const d = S.safeParse(await req.json());
  if (!d.success) return NextResponse.json({ error: d.error.flatten() }, { status: 400 });
  const { villageSlug, ...rest } = d.data;
  const v = villageSlug ? await db.village.findUnique({ where: { slug: villageSlug } }) : null;
  const q = await db.investorInquiry.create({
    data: { ...rest, email: rest.email || null, villageId: v?.id ?? null },
  });
  return NextResponse.json({ id: q.id }, { status: 201 });
}
