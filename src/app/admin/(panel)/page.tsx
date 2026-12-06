import Link from "next/link";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/site";
import { BOOKING_STATUS, tgl } from "@/lib/labels";
import CountUp from "@/components/CountUp";
import ReportButton from "@/components/ReportButton";
import { Ico } from "@/components/AdminNav";
import { cookies } from "next/headers";
import { verify } from "@/lib/auth";

export const dynamic = "force-dynamic";

const DAY = 86_400_000;
const STATUS_COLOR: Record<string, string> = { NEW: "#c8892b", CONFIRMED: "#14707e", PAID: "#2f7a55", CANCELLED: "#c0504d" };

// Grafik garis halus (path kurva) untuk kartu gelap
function linePath(vals: number[], w: number, h: number) {
  const max = Math.max(1, ...vals);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 6 - (v / max) * (h - 18)] as const);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const cx = (x0 + x1) / 2;
    d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  }
  return { d, area: `${d} L${w} ${h} L0 ${h} Z`, last: pts[pts.length - 1] };
}

function Ring({ value, total, color, label, sub }: { value: number; total: number; color: string; label: string; sub: string }) {
  const r = 30; const c = 2 * Math.PI * r; const p = total ? Math.min(1, value / total) : 0;
  return (
    <div className="ring-card">
      <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r={r} className="ring-bg" />
        <circle cx="40" cy="40" r={r} className="ring-fg" stroke={color} strokeDasharray={c} style={{ ["--off" as string]: String(c * (1 - p)), ["--c" as string]: String(c) }} />
        <text x="40" y="45" textAnchor="middle">{Math.round(p * 100)}%</text>
      </svg>
      <div><b>{label}</b><span>{sub}</span></div>
    </div>
  );
}

export default async function Dashboard() {
  const now = new Date();
  // Waktu Lombok (WITA) untuk sapaan dan pengelompokan per hari
  const TZ = "Asia/Makassar";
  const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
  const since = new Date(now.getTime() - 14 * DAY);
  const tok = cookies().get("adm")?.value;
  const sess = tok ? await verify(tok) : null;
  const me = sess?.sub ? await db.admin.findUnique({ where: { id: String(sess.sub) }, select: { email: true } }).catch(() => null) : null;
  const name = ((me?.email ?? "admin").split("@")[0] || "Admin").replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [newB, newI, destAll, destPub, vil, pkgAll, pkgPub, recent, byStatus, month, latest, forReport] = await Promise.all([
    db.booking.count({ where: { status: "NEW" } }),
    db.investorInquiry.count({ where: { status: "NEW" } }),
    db.destination.count(), db.destination.count({ where: { published: true } }),
    db.village.count(),
    db.package.count(), db.package.count({ where: { published: true } }),
    db.booking.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    db.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    db.booking.findMany({ where: { createdAt: { gte: monthStart }, status: { in: ["CONFIRMED", "PAID"] } }, select: { pax: true, package: { select: { priceIdr: true } } } }),
    db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { package: true } }),
    db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 500, include: { package: true } }),
  ]);
  const st = Object.fromEntries(BOOKING_STATUS);

  // pemesanan per hari, 14 hari terakhir
  const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(now.getTime() - (13 - i) * DAY)));
  const perDay = days.map((k) => recent.filter((b) => dayKey(b.createdAt) === k).length);
  const today = perDay[13]; const week = perDay.slice(7).reduce((a, b) => a + b, 0); const two = perDay.reduce((a, b) => a + b, 0);
  const chart = linePath(perDay, 320, 110);
  const revenue = month.reduce((n, b) => n + b.pax * b.package.priceIdr, 0);
  const guests = month.reduce((n, b) => n + b.pax, 0);
  const totalB = byStatus.reduce((n, s) => n + s._count._all, 0);
  const statusCount = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));

  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: TZ }).format(now)) % 24;
  const greet = h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam";

  const rows = forReport.map((b) => ({
    masuk: tgl(b.createdAt), nama: b.name, whatsapp: b.phone, email: b.email ?? "", paket: b.package.name,
    berangkat: tgl(b.startDate), peserta: b.pax, estimasi: b.package.priceIdr * b.pax, status: st[b.status] ?? b.status,
  }));

  const stats = [
    { href: "/admin/bookings", label: "Pemesanan baru", value: newB, icon: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z", tint: "violet", note: `${week} masuk dalam 7 hari terakhir` },
    { href: "/admin/inquiries", label: "Pertanyaan investor", value: newI, icon: "M4 19V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 3Z", tint: "sky", note: "belum dibalas" },
    { href: "/admin/bookings", label: "Estimasi pendapatan", value: revenue, money: true, icon: "M4 7h16v10H4zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM7 10v4M17 10v4", tint: "green", note: "dikonfirmasi & lunas bulan ini" },
    { href: "/admin/bookings", label: "Tamu bulan ini", value: guests, icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M21 20a6 6 0 0 0-3.5-5.5", tint: "amber", note: "peserta dari pemesanan terkonfirmasi" },
  ];

  return (
    <>
      <section className="dash-hero">
        <div className="dh-l">
          <span className="dh-eyebrow">Sambelia Journeys · Admin</span>
          <p className="dh-pill"><i aria-hidden="true" />{newB > 0 ? `${newB} pemesanan baru menunggu` : "Semua pemesanan sudah ditangani"}<span>{greet}, ini ringkasan website Anda hari ini</span></p>
          <h1>Selamat datang kembali,<br /><em>{name}</em></h1>
          <div className="dh-act">
            <Link href="/" target="_blank" className="apill">Lihat website ↗</Link>
            <ReportButton rows={rows} />
          </div>
        </div>
        <Link href="/admin/bookings" className="live">
          <div className="live-h"><span className="live-dot">LIVE</span><b>Pemesanan masuk</b><small>14 hari terakhir</small></div>
          <svg viewBox="0 0 320 110" preserveAspectRatio="none" className="live-chart" aria-label="Grafik pemesanan 14 hari terakhir">
            <defs>
              <linearGradient id="lc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e7b45a" stopOpacity=".45" /><stop offset="1" stopColor="#e7b45a" stopOpacity="0" /></linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((y) => <line key={y} x1="0" x2="320" y1={110 * y} y2={110 * y} className="grid-l" />)}
            <path d={chart.area} fill="url(#lc)" className="live-area" />
            <path d={chart.d} className="live-line" pathLength={1} />
            <circle cx={chart.last[0]} cy={chart.last[1]} r="4" className="live-pt" />
          </svg>
          <div className="live-f">
            <div><small>Hari ini</small><b><CountUp to={today} /></b></div>
            <div><small>7 hari</small><b><CountUp to={week} /></b></div>
            <div><small>14 hari</small><b><CountUp to={two} /></b></div>
          </div>
        </Link>
      </section>

      <div className="stat-grid">
        {stats.map((s, i) => (
          <Link key={s.label} href={s.href} className="stat" style={{ animationDelay: `${0.08 * i + 0.1}s` }}>
            <span className={"chipi " + s.tint}><Ico d={s.icon} size={17} /></span>
            <span className="stat-l">{s.label}</span>
            <b>{s.money ? <CountUp to={s.value} prefix="Rp " compact /> : <CountUp to={s.value} />}</b>
            <small>{s.note}</small>
          </Link>
        ))}
      </div>

      <section className="glance">
        <div className="sec-t">
          <h2>Konten website <em>sekilas</em></h2>
          <p>{destAll} destinasi · {vil} desa · {pkgAll} paket · {totalB} pemesanan</p>
        </div>
        <div className="ring-grid">
          <Ring value={destPub} total={destAll} color="#14707e" label="Destinasi tampil" sub={`${destPub} dari ${destAll} dipublikasikan`} />
          <Ring value={pkgPub} total={pkgAll} color="#c8892b" label="Paket tampil" sub={`${pkgPub} dari ${pkgAll} dipublikasikan`} />
          <Ring value={(statusCount.CONFIRMED ?? 0) + (statusCount.PAID ?? 0)} total={totalB} color="#2f7a55" label="Pemesanan terkonfirmasi" sub="dikonfirmasi + lunas dari semua pemesanan" />
          <div className="ring-card stack">
            <b>Status pemesanan</b>
            <div className="stackbar" aria-hidden="true">
              {BOOKING_STATUS.map(([k]) => (statusCount[k] ?? 0) > 0 && (
                <span key={k} style={{ flex: statusCount[k], background: STATUS_COLOR[k] }} />
              ))}
              {totalB === 0 && <span style={{ flex: 1, background: "rgba(80,90,140,.15)" }} />}
            </div>
            <ul>
              {BOOKING_STATUS.map(([k, l]) => <li key={k}><i style={{ background: STATUS_COLOR[k] }} />{l}<b>{statusCount[k] ?? 0}</b></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="glance">
        <div className="sec-t">
          <h2>Pemesanan <em>terbaru</em></h2>
          <Link href="/admin/bookings" className="apill sm">Lihat semua →</Link>
        </div>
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
                    <td><span className="who-c"><i>{b.name.slice(0, 1).toUpperCase()}</i><span>{b.name}<small>{b.phone}</small></span></span></td>
                    <td>{b.package.name}<small>Berangkat {tgl(b.startDate)}</small></td>
                    <td>{b.pax}</td>
                    <td>{rupiah(b.package.priceIdr * b.pax)}</td>
                    <td><span className="badge" style={{ ["--b" as string]: STATUS_COLOR[b.status] ?? "#888" }}>{st[b.status] ?? b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
