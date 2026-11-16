"use client";
import { useEffect, useRef } from "react";
import { ALL_FONTS, toHtml } from "@/lib/rich-shared";

type Props = { id?: string; value: string; onChange: (html: string) => void; minHeight?: number };

const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
);
const ALIGN: [string, string, string][] = [
  ["justifyLeft", "Rata kiri", "M2 3h12M2 6.5h8M2 10h12M2 13.5h8"],
  ["justifyCenter", "Rata tengah", "M2 3h12M4 6.5h8M2 10h12M4 13.5h8"],
  ["justifyRight", "Rata kanan", "M2 3h12M6 6.5h8M2 10h12M6 13.5h8"],
  ["justifyFull", "Rata kiri-kanan", "M2 3h12M2 6.5h12M2 10h12M2 13.5h12"],
];
const SIZES: [string, string][] = [["2", "Kecil"], ["3", "Normal"], ["4", "Besar"], ["5", "Lebih besar"], ["6", "Sangat besar"]];
const BLOCKS: [string, string][] = [["p", "Paragraf"], ["h2", "Judul besar"], ["h3", "Judul kecil"], ["blockquote", "Kutipan"]];

export default function RichEditor({ id, value, onChange, minHeight = 130 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const range = useRef<Range | null>(null);

  // Isi editor hanya diganti bila nilainya berubah dari luar (misalnya tombol "Kembalikan bawaan")
  useEffect(() => {
    const el = ref.current;
    if (el && value !== last.current) {
      el.innerHTML = toHtml(value);
      last.current = value;
    }
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const html = el.innerHTML === "<br>" ? "" : el.innerHTML;
    last.current = html;
    onChange(html);
  };

  const save = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && ref.current?.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
  };

  const exec = (cmd: string, arg?: string) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (range.current && sel) { sel.removeAllRanges(); sel.addRange(range.current); }
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(cmd, false, arg);
    save();
    emit();
  };

  const btn = (cmd: string, title: string, label: React.ReactNode, arg?: string) => (
    <button type="button" title={title} aria-label={title}
      onMouseDown={(e) => { e.preventDefault(); exec(cmd, arg); }}>{label}</button>
  );

  return (
    <div className="rte">
      <div className="rte-bar" role="toolbar" aria-label="Format teks">
        <select aria-label="Jenis paragraf" value="" onChange={(e) => { if (e.target.value) exec("formatBlock", `<${e.target.value}>`); }}>
          <option value="">Gaya…</option>
          {BLOCKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="Huruf" value="" onChange={(e) => { if (e.target.value) exec("fontName", e.target.value); }}>
          <option value="">Huruf…</option>
          {ALL_FONTS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
        </select>
        <select aria-label="Ukuran huruf" value="" onChange={(e) => { if (e.target.value) exec("fontSize", e.target.value); }}>
          <option value="">Ukuran…</option>
          {SIZES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <span className="sep" />
        {btn("bold", "Tebal", <b>B</b>)}
        {btn("italic", "Miring", <i>I</i>)}
        {btn("underline", "Garis bawah", <u>U</u>)}
        {btn("strikeThrough", "Coret", <s>S</s>)}
        <label className="rte-color" title="Warna teks">
          <span aria-hidden="true">A</span>
          <input type="color" aria-label="Warna teks" onChange={(e) => exec("foreColor", e.target.value)} />
        </label>
        <span className="sep" />
        {ALIGN.map(([cmd, t, d]) => <span key={cmd}>{btn(cmd, t, <Icon d={d} />)}</span>)}
        <span className="sep" />
        {btn("insertUnorderedList", "Daftar poin", "• ≡")}
        {btn("insertOrderedList", "Daftar nomor", "1. ≡")}
        <button type="button" title="Sisipkan link" aria-label="Sisipkan link"
          onMouseDown={(e) => {
            e.preventDefault(); save();
            const url = window.prompt("Alamat link (contoh: https://wa.me/62819...)");
            if (url) exec("createLink", url);
          }}>🔗</button>
        {btn("removeFormat", "Hapus format", "⌫ format")}
        <span className="sep" />
        {btn("undo", "Urungkan", "↶")}
        {btn("redo", "Ulangi", "↷")}
      </div>
      <div
        id={id}
        ref={ref}
        className="rte-area rt"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        style={{ minHeight }}
        onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
        onInput={emit}
        onKeyUp={save}
        onMouseUp={save}
        onBlur={() => { save(); emit(); }}
        onPaste={(e) => {
          // tempel sebagai teks biasa agar format dari Word/website lain tidak ikut berantakan
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
      />
      <div className="hint" style={{ padding: "0 10px 8px" }}>Tekan Enter untuk paragraf baru, Shift + Enter untuk pindah baris tanpa paragraf baru.</div>
    </div>
  );
}
