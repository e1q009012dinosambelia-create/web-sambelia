"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { NatureAudio, SOUND_KEYS, type SoundKey } from "@/lib/nature-audio";

type Props = {
  lang: "id" | "en";
  defaultKey: SoundKey;
  /** "auto": coba langsung berbunyi saat web dibuka; "tap": mulai saat ketukan pertama; "manual": hanya lewat tombol */
  mode: "auto" | "tap" | "manual";
  urls: Partial<Record<SoundKey, string>>;
};

const TXT = {
  id: {
    title: "Suara alam Sambelia", sub: "Pilih suasana untuk menemani Anda menjelajah.",
    birds: "Kicau burung", waves: "Desir ombak", rain: "Rintik hujan", flute: "Suling Lombok",
    play: "Putar", pause: "Jeda", vol: "Volume", open: "Suara alam", close: "Tutup",
    invite: "Jelajahi Sambelia dengan suara alam?", yes: "Putar", no: "Nanti saja",
    started: "Suara alam diputar · ketuk ikon musik untuk mengganti atau mematikan",
    tapHint: "Ketuk di mana saja untuk mendengar suara alam",
  },
  en: {
    title: "Sounds of Sambelia", sub: "Choose a mood to accompany your journey.",
    birds: "Birdsong", waves: "Gentle waves", rain: "Gentle rain", flute: "Lombok flute",
    play: "Play", pause: "Pause", vol: "Volume", open: "Nature sounds", close: "Close",
    invite: "Explore Sambelia with sounds of nature?", yes: "Play", no: "Not now",
    started: "Nature sounds playing · tap the music icon to change or turn off",
    tapHint: "Tap anywhere to hear the sounds of nature",
  },
};

const ICON: Record<SoundKey, string> = {
  birds: "M4 13c3 0 5-2 6-5 1 2 3 3 5 3l5-3-2 4c0 4-4 7-9 7H4l3-3c-2 0-3-1-3-3Zm11-6h.01",
  waves: "M2 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M7 7c1.5-2 4-3 6-2",
  rain: "M7 15a4 4 0 0 1-.6-8 5 5 0 0 1 9.7-1A4 4 0 0 1 17 15H7Zm1 3-1 2m5-2-1 2m5-2-1 2",
  flute: "M3 18 18 3l3 3L6 21l-3-3Zm7-5h.01M13 10h.01M16 7h.01",
};

const KEY = "sj-sound";
type Pref = { key: SoundKey; on: boolean; vol: number; asked?: boolean };
const loadPref = (): Partial<Pref> => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const savePref = (p: Partial<Pref>) => { try { localStorage.setItem(KEY, JSON.stringify({ ...loadPref(), ...p })); } catch {} };

// Tombol & panel suara alam (burung, ombak, hujan, seruling) yang melayang di pojok kiri bawah
export default function NatureSound({ lang, defaultKey, mode, urls }: Props) {
  const t = TXT[lang];
  const eng = useRef<NatureAudio | null>(null);
  const [cur, setCur] = useState<SoundKey>(defaultKey);
  const [on, setOn] = useState(false);
  const [vol, setVol] = useState(0.5);
  const [panel, setPanel] = useState(false);
  const [invite, setInvite] = useState(false);
  const [toast, setToast] = useState<"" | "started" | "hint">("");
  const wasOn = useRef(false);
  const volRef = useRef(0.5);
  const box = useRef<HTMLDivElement>(null);

  const engine = () => (eng.current ??= new NatureAudio(urls));

  const start = useCallback((k: SoundKey) => {
    const e = engine();
    e.unlock(); // bila dipanggil dari ketukan, ini langsung membuka izin suara (penting untuk iPhone)
    e.setVolume(volRef.current ?? 0.5);
    void e.play(k);
    setCur(k); setOn(true); setInvite(false);
    savePref({ key: k, on: true, asked: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const stop = useCallback(() => {
    eng.current?.halt();
    setOn(false);
    savePref({ on: false, asked: true });
  }, []);

  // Muat pilihan pengunjung sebelumnya; tawarkan suara alam pada kunjungan pertama
  useEffect(() => {
    const p = loadPref();
    if (p.key && SOUND_KEYS.includes(p.key)) setCur(p.key);
    if (typeof p.vol === "number") { setVol(p.vol); volRef.current = p.vol; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const k = p.key && SOUND_KEYS.includes(p.key) ? p.key : defaultKey;
    const wants = mode !== "manual" && !reduce && p.on !== false;
    let tm: ReturnType<typeof setTimeout> | undefined;
    let t2: ReturnType<typeof setTimeout> | undefined;
    const flash = (what: "started" | "hint", ms: number) => { setToast(what); clearTimeout(t2); t2 = setTimeout(() => setToast(""), ms); };

    if (wants && mode === "auto") {
      // Coba langsung berbunyi saat web dibuka. Bila browser menahan suara, suara mulai pada ketukan pertama.
      start(k);
      tm = setTimeout(() => {
        if (eng.current?.audible) flash("started", 4500);
        else flash("hint", 8000);
      }, 900);
    } else if (!p.asked && mode !== "manual") {
      tm = setTimeout(() => setInvite(true), 1600);
    }

    const first = (e: Event) => {
      if (box.current?.contains(e.target as Node)) return; // klik di panel suara diurus sendiri
      if ((e.target as HTMLElement)?.closest?.("video, iframe, .vmodal")) return;
      if (!wants) { remove(); return; }
      const en = eng.current;
      if (en?.playing) {
        // suara sudah disiapkan tapi ditahan browser: buka izinnya SEKARANG (di dalam ketukan)
        en.unlock();
        setTimeout(() => { if (en.audible) { remove(); flash("started", 4000); } }, 350);
        return;
      }
      remove();
      start(k);
      flash("started", 4500);
    };
    // iPhone memberi izin suara pada "touchend"/"click" (bukan saat jari baru menyentuh), jadi dengarkan keduanya
    const EV = ["pointerup", "touchend", "click", "keydown"] as const;
    const remove = () => EV.forEach((n) => window.removeEventListener(n, first, true));
    EV.forEach((n) => window.addEventListener(n, first, true));
    return () => { if (tm) clearTimeout(tm); if (t2) clearTimeout(t2); remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Jeda saat tab disembunyikan atau video cerita diputar; lanjut lagi setelahnya
  useEffect(() => {
    const pauseFor = () => { if (eng.current?.playing) { wasOn.current = true; eng.current.halt(0.4); setOn(false); } };
    const resume = () => { if (wasOn.current) { wasOn.current = false; start(cur); } };
    const vis = () => (document.hidden ? pauseFor() : resume());
    const vid = (e: Event) => ((e as CustomEvent<boolean>).detail ? pauseFor() : resume());
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("sj-video", vid);
    return () => { document.removeEventListener("visibilitychange", vis); window.removeEventListener("sj-video", vid); };
  }, [cur, start]);

  useEffect(() => {
    if (!panel) return;
    const c = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setPanel(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPanel(false); };
    document.addEventListener("mousedown", c); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", c); document.removeEventListener("keydown", k); };
  }, [panel]);

  const changeVol = (v: number) => { setVol(v); volRef.current = v; eng.current?.setVolume(v); savePref({ vol: v }); };

  return (
    <div className={"ns" + (on ? " on" : "")} ref={box}>
      {invite && !on && (
        <div className="ns-invite" role="dialog" aria-label={t.invite}>
          <p>{t.invite}</p>
          <div className="ns-pick">
            {SOUND_KEYS.map((k) => (
              <button key={k} type="button" onClick={() => start(k)} title={t[k]}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={ICON[k]} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{t[k]}</span>
              </button>
            ))}
          </div>
          <button type="button" className="ns-no" onClick={() => { setInvite(false); savePref({ asked: true, on: false }); }}>{t.no}</button>
        </div>
      )}
      {toast && <div className="ns-toast" role="status">{toast === "hint" ? t.tapHint : t.started}</div>}

      {panel && (
        <div className="ns-panel" role="dialog" aria-label={t.title}>
          <div className="ns-h"><b>{t.title}</b><small>{t.sub}</small></div>
          <div className="ns-opts" role="radiogroup" aria-label={t.title}>
            {SOUND_KEYS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={on && cur === k} className={on && cur === k ? "sel" : ""}
                onClick={() => (on && cur === k ? stop() : start(k))}>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={ICON[k]} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{t[k]}</span>
                {on && cur === k && <i className="ns-eq" aria-hidden="true"><b /><b /><b /></i>}
              </button>
            ))}
          </div>
          <div className="ns-ctl">
            <button type="button" className="ns-play" onClick={() => (on ? stop() : start(cur))} aria-label={on ? t.pause : t.play}>
              {on
                ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>}
            </button>
            <label className="ns-vol">
              <span className="sr-only">{t.vol}</span>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10H4Zm12-1a4 4 0 0 1 0 6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => changeVol(Number(e.target.value))} />
            </label>
          </div>
        </div>
      )}

      <button type="button" className="ns-btn" onClick={() => { setPanel(!panel); setInvite(false); savePref({ asked: true }); }}
        aria-expanded={panel} aria-label={t.open}>
        {on ? <i className="ns-eq big" aria-hidden="true"><b /><b /><b /><b /></i>
          : <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </button>
    </div>
  );
}
