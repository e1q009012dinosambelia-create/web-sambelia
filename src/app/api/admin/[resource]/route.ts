import { NextResponse } from "next/server";
import { models } from "@/lib/models";

export async function GET(_: Request, { params }: { params: { resource: string } }) {
  const m = models[params.resource];
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(await m.findMany({ orderBy: { id: "desc" }, take: 500 }));
}

export async function POST(req: Request, { params }: { params: { resource: string } }) {
  const m = models[params.resource];
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(await m.create({ data: await req.json() }), { status: 201 });
}
