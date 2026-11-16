"use client";
import { useState } from "react";

const SECTORS: [string, number, number][] = [
  ["Agrowisata & homestay", 0.08, 0.14],
  ["Wisata bahari", 0.1, 0.18],
  ["Budidaya laut", 0.12, 0.2],
  ["Pertanian & pengolahan", 0.07, 0.12],
  ["Energi surya", 0.07, 0.11],
];
const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function Simulator() {
  const [s, setS] = useState(0);
  const [modal, setModal] = useState(250);
  const [tahun, setTahun] = useState(5);
  const sec = SECTORS[s];
  const m = Math.max(0, modal || 0) * 1e6;
  const y = Math.max(1, tahun || 1);

  return (
    <div className="sim">
      <div>
        <h2 style={{ fontSize: 22, marginBottom: 6 }}>Simulator imbal hasil ilustratif</h2>
        <label htmlFor="s1">Sektor</label>
        <select id="s1" value={s} onChange={(e) => setS(+e.target.value)}>
          {SECTORS.map((x, i) => <option key={x[0]} value={i}>{x[0]}</option>)}
        </select>
        <label htmlFor="s2">Modal awal (juta rupiah)</label>
        <input id="s2" type="number" min={10} value={modal} onChange={(e) => setModal(+e.target.value)} />
        <label htmlFor="s3">Jangka waktu (tahun)</label>
        <input id="s3" type="number" min={1} max={15} value={tahun} onChange={(e) => setTahun(+e.target.value)} />
      </div>
      <div>
        <label>Estimasi nilai akhir</label>
        <div className="res">{rp(m * Math.pow(1 + sec[1], y))} – {rp(m * Math.pow(1 + sec[2], y))}</div>
        <small>
          Asumsi pertumbuhan {Math.round(sec[1] * 100)}–{Math.round(sec[2] * 100)}% per tahun. Angka hipotetis, bukan janji
          hasil, belum memperhitungkan pajak dan risiko usaha.
        </small>
      </div>
    </div>
  );
}
