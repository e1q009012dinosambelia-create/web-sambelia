"use client";
import { useState } from "react";
import { fill, type Dict } from "@/lib/i18n";

// [batas bawah, batas atas] pertumbuhan per tahun, urutan sama dengan nama sektor di kamus
const RATES: [number, number][] = [[0.08, 0.14], [0.1, 0.18], [0.12, 0.2], [0.07, 0.12], [0.07, 0.11]];
const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function Simulator({ t }: { t: Dict["sim"] }) {
  const [s, setS] = useState(0);
  const [modal, setModal] = useState(250);
  const [tahun, setTahun] = useState(5);
  const r = RATES[s];
  const m = Math.max(0, modal || 0) * 1e6;
  const y = Math.min(30, Math.max(1, tahun || 1));

  return (
    <div className="sim">
      <div>
        <h2 style={{ fontSize: 22, marginBottom: 6 }}>{t.title}</h2>
        <label htmlFor="s1">{t.sector}</label>
        <select id="s1" value={s} onChange={(e) => setS(+e.target.value)}>
          {t.sectors.map((x, i) => <option key={x} value={i}>{x}</option>)}
        </select>
        <label htmlFor="s2">{t.capital}</label>
        <input id="s2" type="number" min={10} inputMode="numeric" value={modal} onChange={(e) => setModal(+e.target.value)} />
        <label htmlFor="s3">{t.years}</label>
        <input id="s3" type="number" min={1} max={15} inputMode="numeric" value={tahun} onChange={(e) => setTahun(+e.target.value)} />
      </div>
      <div aria-live="polite">
        <span className="lbl">{t.result}</span>
        <div className="res">{rp(m * Math.pow(1 + r[0], y))} – {rp(m * Math.pow(1 + r[1], y))}</div>
        <small>{fill(t.note, { a: Math.round(r[0] * 100), b: Math.round(r[1] * 100) })}</small>
      </div>
    </div>
  );
}
