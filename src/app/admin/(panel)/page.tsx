import Link from "next/link";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/site";
import { BOOKING_STATUS, tgl } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [newB, newI, dest, vil, pkg, latest] = await Promise.all([
    db.booking.count({ where: { status: "NEW" } }),
    db.investorInquiry.count({ where: { status: "NEW" } }),
    db.destination.count(),
    db.village.count(),
    db.package.count(),
    db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { package: true } }),
  ]);
  const st = Object.fromEntries(BOOKING_STATUS);

  return (
    <>
      <h1>Ringkasan</h1>
      <p className="sub">Pantau pemesanan dan pertanyaan investor yang masuk dari website.</p>
      <div className="kpis">
        <Link className="kpi" href="/admin/bookings"><b>{newB}</b><span>Pemesanan baru</span></Link>
        <Link className="kpi" href="/admin/inquiries"><b>{newI}</b><span>Pertanyaan investor baru</span></Link>
        <Link className="kpi" href="/admin/destinations"><b>{dest}</b><span>Destinasi</span></Link>
        <Link className="kpi" href="/admin/villages"><b>{vil}</b><span>Desa</span></Link>
        <Link className="kpi" href="/admin/packages"><b>{pkg}</b><span>Paket tour</span></Link>
      </div>
      <h2 style={{ fontSize: 20, marginBottom: 12 }}>Pemesanan terbaru</h2>
      {latest.length === 0 ? (
        <div className="empty">Belum ada pemesanan. Coba kirim form di halaman Paket Tour untuk menguji.</div>
      ) : (
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Masuk</th><th>Nama</th><th>Paket</th><th>Peserta</th><th>Estimasi</th><th>Status</th></tr></thead>
            <tbody>
              {latest.map((b) => (
                <tr key={b.id}>
                  <td>{tgl(b.createdAt)}</td>
                  <td>{b.name}<small>{b.phone}</small></td>
                  <td>{b.package.name}<small>Berangkat {tgl(b.startDate)}</small></td>
                  <td>{b.pax}</td>
                  <td>{rupiah(b.package.priceIdr * b.pax)}</td>
                  <td>{st[b.status] ?? b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
