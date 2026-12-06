"use client";
// Unduh laporan pemesanan sebagai file CSV (bisa dibuka di Excel / Google Sheets)
type Row = { masuk: string; nama: string; whatsapp: string; email: string; paket: string; berangkat: string; peserta: number; estimasi: number; status: string };

export default function ReportButton({ rows }: { rows: Row[] }) {
  function download() {
    const head = ["Masuk", "Nama", "WhatsApp", "Email", "Paket", "Berangkat", "Peserta", "Estimasi (Rp)", "Status"];
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [head, ...rows.map((r) => [r.masuk, r.nama, r.whatsapp, r.email, r.paket, r.berangkat, r.peserta, r.estimasi, r.status])]
      .map((l) => l.map(esc).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-pemesanan-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <button type="button" className="apill" onClick={download}>
      Unduh laporan
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
