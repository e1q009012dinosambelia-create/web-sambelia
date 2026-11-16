import { NextRequest, NextResponse } from "next/server";
import { verify } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p === "/admin/login" || p === "/api/admin/login") return NextResponse.next();
  const t = req.cookies.get("adm")?.value;
  if (t && (await verify(t))) return NextResponse.next();
  return p.startsWith("/api")
    ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    : NextResponse.redirect(new URL("/admin/login", req.url));
}
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
