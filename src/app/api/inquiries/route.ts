import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const S = z.object({
  villageSlug: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20).regex(/^[+\d\s().-]+$/),
  email: z.string().trim().email().optional().or(z.literal("")),
  sector: z.string().max(80).optional(),
  budgetIdrM: z.coerce.number().int().min(0).optional(),
  message: z.string().max(2000).optional(),
  source: z.string().max(120).optional(),
  website: z.string().optional(), // jebakan bot
});

export async function POST(req: Request) {
  const d = S.safeParse(await req.json().catch(() => null));
  if (!d.success) return NextResponse.json({ error: d.error.flatten() }, { status: 400 });
  if (d.data.website) return NextResponse.json({ id: "ok" }, { status: 201 });
  const { villageSlug, source, website, message, ...rest } = d.data;
  const v = villageSlug ? await db.village.findUnique({ where: { slug: villageSlug } }) : null;
  const q = await db.investorInquiry.create({
    data: {
      ...rest,
      email: rest.email || null,
      message: [message?.trim(), source ? `[Sumber: ${source}]` : ""].filter(Boolean).join("\n") || null,
      villageId: v?.id ?? null,
    },
  });
  return NextResponse.json({ id: q.id }, { status: 201 });
}
