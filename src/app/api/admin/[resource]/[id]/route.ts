import { NextResponse } from "next/server";
import { models } from "@/lib/models";

type P = { params: { resource: string; id: string } };

export async function PATCH(req: Request, { params }: P) {
  const m = models[params.resource];
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(await m.update({ where: { id: params.id }, data: await req.json() }));
}

export async function DELETE(_: Request, { params }: P) {
  const m = models[params.resource];
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await m.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
