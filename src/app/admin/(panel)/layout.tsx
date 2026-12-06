import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminNav from "@/components/AdminNav";
import AdminTop from "@/components/AdminTop";
import { db } from "@/lib/db";
import { verify } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const tok = cookies().get("adm")?.value;
  const sess = tok ? await verify(tok) : null;
  const [admin, newBookings, newInquiries] = await Promise.all([
    sess?.sub ? db.admin.findUnique({ where: { id: String(sess.sub) }, select: { email: true } }).catch(() => null) : null,
    db.booking.count({ where: { status: "NEW" } }).catch(() => 0),
    db.investorInquiry.count({ where: { status: "NEW" } }).catch(() => 0),
  ]);
  return (
    <div className="adm">
      {/* huruf yang sama dengan website: Cormorant Garamond (judul) & Figtree (teks) */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Figtree:wght@400;500;600;700&display=swap" />
      <div className="adm-glow" aria-hidden="true" />
      <AdminNav alerts={newBookings} />
      <div className="main">
        <AdminTop email={admin?.email ?? "admin"} newBookings={newBookings} newInquiries={newInquiries} />
        {children}
      </div>
    </div>
  );
}
