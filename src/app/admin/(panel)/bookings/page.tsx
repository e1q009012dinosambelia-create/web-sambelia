import { db } from "@/lib/db";
import { rupiah } from "@/lib/site";
import { BOOKING_STATUS, tgl, waNum } from "@/lib/labels";
import StatusSelect from "@/components/StatusSelect";

export const dynamic = "force-dynamic";

export default async function Bookings() {
  const rows = await db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { package: true } });
  return (
    <>
      <h1>Pemesanan</h1>
      <p className="sub">Semua pemesanan dari form Paket Tour. Ubah status setelah Anda menghubungi tamu.</p>
      {rows.length === 0 ? <div className="empty">Belum ada pemesanan.</div> : (
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Masuk</th><th>Tamu</th><th>Paket</th><th>Peserta</th><th>Estimasi</th><th>Catatan</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>{tgl(b.createdAt)}</td>
                  <td>
                    {b.name}
                    <small><a href={`https://wa.me/${waNum(b.phone)}`} target="_blank" rel="noopener">{b.phone}</a></small>
                    {b.email && <small>{b.email}</small>}
                  </td>
                  <td>{b.package.name}<small>Berangkat {tgl(b.startDate)}</small></td>
                  <td>{b.pax}</td>
                  <td>{rupiah(b.package.priceIdr * b.pax)}</td>
                  <td style={{ maxWidth: 260 }}>{b.notes || "–"}</td>
                  <td><StatusSelect resource="bookings" id={b.id} value={b.status} options={BOOKING_STATUS} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
