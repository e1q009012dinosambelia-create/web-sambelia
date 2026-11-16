import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SETTING_KEYS, SITE_DEFAULTS, FOUNDER_DEFAULTS, PAGES_DEFAULTS } from "@/lib/settings";

const ALLOWED: Record<string, string[]> = {
  site: Object.keys(SITE_DEFAULTS),
  founder: Object.keys(FOUNDER_DEFAULTS),
  pages: Object.keys(PAGES_DEFAULTS),
};

// Halaman ini dilindungi login admin lewat middleware (/api/admin/*)
export async function PUT(req: Request, { params }: { params: { key: string } }) {
  if (!(SETTING_KEYS as readonly string[]).includes(params.key))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const value: Record<string, string> = {};
  for (const k of ALLOWED[params.key]) {
    const v = (body as Record<string, unknown>)[k];
    if (typeof v === "string") value[k] = v.slice(0, 20000);
  }
  await db.setting.upsert({ where: { key: params.key }, create: { key: params.key, value }, update: { value } });
  return NextResponse.json({ ok: true });
}
