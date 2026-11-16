import { db } from "@/lib/db";
import { INQUIRY_STATUS, tgl, waNum } from "@/lib/labels";
import StatusSelect from "@/components/StatusSelect";

export const dynamic = "force-dynamic";

export default async function Inquiries() {
  const rows = await db.investorInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { village: true } });
  return (
    <>
      <h1>Pertanyaan investor</h1>
      <p className="sub">Permintaan profil investasi dari halaman Investasi Desa.</p>
      {rows.length === 0 ? <div className="empty">Belum ada pertanyaan investor.</div> : (
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Masuk</th><th>Calon investor</th><th>Desa</th><th>Sektor</th><th>Modal</th><th>Pesan</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((q) => (
                <tr key={q.id}>
                  <td>{tgl(q.createdAt)}</td>
                  <td>
                    {q.name}
                    <small><a href={`https://wa.me/${waNum(q.phone)}`} target="_blank" rel="noopener">{q.phone}</a></small>
                    {q.email && <small>{q.email}</small>}
                  </td>
                  <td>{q.village?.name ?? "–"}</td>
                  <td>{q.sector || "–"}</td>
                  <td>{q.budgetIdrM != null ? `Rp ${q.budgetIdrM.toLocaleString("id-ID")} jt` : "–"}</td>
                  <td style={{ maxWidth: 280 }}>{q.message || "–"}</td>
                  <td><StatusSelect resource="inquiries" id={q.id} value={q.status} options={INQUIRY_STATUS} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
