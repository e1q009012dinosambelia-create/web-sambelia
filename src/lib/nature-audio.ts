// ===== Suara alam untuk website (dibuat langsung di browser, tanpa file audio) =====
// Burung, ombak, hujan, dan seruling disintesis dengan Web Audio API sehingga ringan dan tanpa hak cipta.
// Bila admin mengunggah rekaman sendiri, rekaman itu yang diputar.

export type SoundKey = "birds" | "waves" | "rain" | "flute";
export const SOUND_KEYS: SoundKey[] = ["birds", "waves", "rain", "flute"];

type Stopper = () => void;

// 0,5 detik suara senyap (WAV 8 kHz) — dipakai agar iPhone tetap membunyikan suara saat tombol senyap aktif
const SILENT_WAV = (() => {
  if (typeof window === "undefined") return "";
  const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
  b.fill(128, 44);
  let s = ""; b.forEach((x) => { s += String.fromCharCode(x); });
  return "data:audio/wav;base64," + btoa(s);
})();

function noiseBuffer(ctx: BaseAudioContext, seconds = 4, pink = true) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (!pink) { d[i] = w * 0.5; continue; }
      // pink noise (Paul Kellet) — lebih lembut dan alami dibanding white noise
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  }
  return buf;
}

function reverb(ctx: BaseAudioContext, seconds = 3.2, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    // gema lembut: noise yang diredam (tanpa desis tajam) dan masuk perlahan, seperti ruang alam terbuka
    let y = 0;
    const fadeIn = ctx.sampleRate * 0.02;
    for (let i = 0; i < len; i++) {
      y = y * 0.82 + (Math.random() * 2 - 1) * 0.18;
      d[i] = y * 3 * Math.pow(1 - i / len, decay) * Math.min(1, i / fadeIn);
    }
  }
  const c = ctx.createConvolver();
  c.buffer = buf;
  return c;
}

function loopNoise(ctx: BaseAudioContext, buf: AudioBuffer) {
  const s = ctx.createBufferSource();
  s.buffer = buf; s.loop = true;
  s.loopStart = Math.random() * 0.5;
  return s;
}

// Penjadwal sederhana: memanggil fn berulang dengan jeda acak, berhenti saat stop()
function every(ctx: BaseAudioContext, minS: number, maxS: number, fn: (t: number) => void, until = Infinity) {
  if (Number.isFinite(until)) {
    // mode uji (OfflineAudioContext): jadwalkan semuanya sekaligus
    for (let t = 0.3; t < until; t += minS + Math.random() * (maxS - minS)) fn(t);
    return () => undefined;
  }
  let alive = true;
  let next = ctx.currentTime + 0.3;
  const tick = () => {
    if (!alive) return;
    while (next < ctx.currentTime + 1.5 && next < until) {
      fn(next);
      next += minS + Math.random() * (maxS - minS);
    }
    if (next < until) timer = setTimeout(tick, 400);
  };
  let timer: ReturnType<typeof setTimeout> = setTimeout(tick, 0);
  return () => { alive = false; clearTimeout(timer); };
}

// ---------- OMBAK: desiran air yang lembut, satu sapuan lalu hening sejenak (ada jeda) ----------
function waves(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const buf = noiseBuffer(ctx, 6);
  const stops: Stopper[] = [];
  // latar desir yang sangat tipis supaya jeda tidak terasa "mati"
  const bed = loopNoise(ctx, buf);
  const bh = ctx.createBiquadFilter(); bh.type = "highpass"; bh.frequency.value = 600;
  const bl = ctx.createBiquadFilter(); bl.type = "lowpass"; bl.frequency.value = 2000;
  const bg = ctx.createGain(); bg.gain.value = 0.025;
  bed.connect(bh).connect(bl).connect(bg).connect(out); bed.start();
  stops.push(() => bed.stop());
  // satu sumber sapuan yang bergantian kiri–kanan, tidak pernah menumpuk
  const src = loopNoise(ctx, buf);
  const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 420;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1000; lp.Q.value = 0.3;
  const g = ctx.createGain(); g.gain.value = 0.0001;
  const pan = ctx.createStereoPanner(); pan.pan.value = 0;
  src.connect(hp).connect(lp).connect(g).connect(pan).connect(out); src.start();
  stops.push(() => src.stop());
  let side = 1;
  stops.push(every(ctx, 10, 13, (t0) => {
    side = -side;
    const peak = 0.55 + Math.random() * 0.12;
    pan.pan.setTargetAtTime(side * (0.2 + Math.random() * 0.25), t0, 1);
    g.gain.cancelScheduledValues(t0);
    g.gain.setTargetAtTime(peak, t0, 1.2);             // sapuan datang (± 2,5 detik)
    g.gain.setTargetAtTime(0.0001, t0 + 2.8, 1.0);      // menghilang lembut, lalu hening ± 5 detik
    lp.frequency.cancelScheduledValues(t0);
    lp.frequency.setTargetAtTime(2300 + Math.random() * 500, t0, 1.2);
    lp.frequency.setTargetAtTime(900, t0 + 2.6, 1.2);
  }, until));
  return () => stops.forEach((s) => s());
}

// ---------- HUJAN: desis halus + tetes air acak ----------
function rain(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const buf = noiseBuffer(ctx, 4);
  const white = noiseBuffer(ctx, 1, false);
  const stops: Stopper[] = [];
  const src = loopNoise(ctx, buf);
  const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500;
  const g = ctx.createGain(); g.gain.value = 0.42;
  src.connect(hp).connect(lp).connect(g).connect(out); src.start();
  stops.push(() => src.stop());
  const low = loopNoise(ctx, buf);
  const lf = ctx.createBiquadFilter(); lf.type = "lowpass"; lf.frequency.value = 220;
  const lg = ctx.createGain(); lg.gain.value = 0.22;
  low.connect(lf).connect(lg).connect(out); low.start();
  stops.push(() => low.stop());
  stops.push(every(ctx, 0.025, 0.11, (t) => {
    const d = ctx.createBufferSource(); d.buffer = white;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800 + Math.random() * 4200; bp.Q.value = 6 + Math.random() * 8;
    const dg = ctx.createGain(); const v = 0.05 + Math.random() * 0.25;
    dg.gain.setValueAtTime(v, t); dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.05);
    const p = ctx.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8;
    d.connect(bp).connect(dg).connect(p).connect(out);
    d.start(t, Math.random() * 0.8, 0.09);
  }, until));
  return () => stops.forEach((s) => s());
}

// ---------- BURUNG: kicau beberapa jenis burung dengan gema hutan ----------
function birds(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const stops: Stopper[] = [];
  const rv = reverb(ctx, 2.4, 3); const wet = ctx.createGain(); wet.gain.value = 0.35;
  rv.connect(wet).connect(out);
  const dry = ctx.createGain(); dry.gain.value = 0.8; dry.connect(out);
  // latar hutan tipis (angin daun)
  const bed = loopNoise(ctx, noiseBuffer(ctx, 5));
  const bf = ctx.createBiquadFilter(); bf.type = "bandpass"; bf.frequency.value = 900; bf.Q.value = 0.5;
  const bg = ctx.createGain(); bg.gain.value = 0.09;
  bed.connect(bf).connect(bg).connect(out); bed.start(); stops.push(() => bed.stop());

  const chirp = (t: number, f0: number, f1: number, dur: number, vol: number, pan: number) => {
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    o.connect(g).connect(p); p.connect(dry); p.connect(rv);
    o.start(t); o.stop(t + dur + 0.02);
  };
  // pola kicau: trill cepat, siulan naik-turun, dan "cuit-cuit"
  const songs = [
    (t: number, pan: number, v: number) => { const base = 3200 + Math.random() * 1200; for (let i = 0; i < 6 + Math.floor(Math.random() * 6); i++) chirp(t + i * 0.07, base, base * 1.35, 0.05, v, pan); },
    (t: number, pan: number, v: number) => { const b = 1800 + Math.random() * 700; chirp(t, b, b * 1.6, 0.22, v, pan); chirp(t + 0.28, b * 1.6, b * 1.1, 0.3, v * 0.9, pan); },
    (t: number, pan: number, v: number) => { const b = 4200 + Math.random() * 1500; for (let i = 0; i < 3; i++) chirp(t + i * 0.16, b * 1.2, b * 0.8, 0.09, v, pan); },
    (t: number, pan: number, v: number) => { const b = 2400 + Math.random() * 600; chirp(t, b, b * 0.75, 0.35, v * 0.8, pan); chirp(t + 0.45, b * 0.9, b * 1.25, 0.12, v * 0.7, pan); chirp(t + 0.6, b * 1.25, b * 0.9, 0.12, v * 0.7, pan); },
  ];
  stops.push(every(ctx, 0.6, 2.6, (t) => {
    const song = songs[Math.floor(Math.random() * songs.length)];
    song(t, Math.random() * 1.6 - 0.8, 0.18 + Math.random() * 0.22);
  }, until));
  return () => stops.forEach((s) => s());
}

// ---------- SERULING: suling bambu khas Lombok (Sasak) ----------
// Tangga nada pelog (1 2 3 5 6), dimainkan mengalir (legato) dengan luncuran nada, hiasan cengkok,
// getar napas pada nada panjang, dan gong lembut sebagai penanda frasa seperti iringan gamelan Sasak.
const PELOG: Record<string, number> = {
  E4: 329.63, F4: 349.23, A4: 440.0, Bb4: 466.16, C5: 523.25, E5: 659.25, F5: 698.46, A5: 880.0,
};
const SULING: [string, number][][] = [
  [["E5", 1], ["F5", 0.5], ["E5", 0.5], ["C5", 1], ["A4", 3]],
  [["A4", 0.5], ["C5", 0.5], ["E5", 2], ["F5", 0.5], ["E5", 0.5], ["C5", 0.5], ["Bb4", 0.5], ["A4", 3]],
  [["F5", 1], ["A5", 2], ["F5", 0.5], ["E5", 0.5], ["C5", 1], ["E5", 3]],
  [["C5", 0.5], ["Bb4", 0.5], ["A4", 1], ["F4", 1], ["E4", 0.5], ["F4", 0.5], ["A4", 4]],
  [["A4", 1], ["C5", 1], ["E5", 1.5], ["C5", 0.5], ["Bb4", 1], ["A4", 3]],
  [["E5", 0.5], ["F5", 0.5], ["A5", 1], ["F5", 1], ["E5", 1], ["C5", 1], ["E5", 3]],
];

function flute(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const BEAT = 60 / 54; // pelan, mengalir
  const stops: Stopper[] = [];
  const rv = reverb(ctx, 3.4, 3.2); const wet = ctx.createGain(); wet.gain.value = 0.3;
  rv.connect(wet).connect(out);
  const dry = ctx.createGain(); dry.gain.value = 0.9; dry.connect(out);
  const air = noiseBuffer(ctx, 4, false);

  // satu frasa = satu tiupan panjang: nada meluncur dari satu ke berikutnya seperti suling sungguhan
  const phrase = (t0: number, notes: [string, number][]) => {
    const total = notes.reduce((n, [, b]) => n + b, 0) * BEAT;
    const end = t0 + total;
    const o = ctx.createOscillator(); o.type = "sine";
    const h2 = ctx.createOscillator(); h2.type = "sine";
    const h3 = ctx.createOscillator(); h3.type = "sine";
    const a2 = ctx.createGain(); a2.gain.value = 0.16; const a3 = ctx.createGain(); a3.gain.value = 0.05;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t0);
    o.connect(g); h2.connect(a2).connect(g); h3.connect(a3).connect(g);
    // desah udara bambu yang ikut terdengar sepanjang tiupan
    const n = ctx.createBufferSource(); n.buffer = air; n.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.Q.value = 1.2;
    const ng = ctx.createGain(); ng.gain.value = 0.05;
    n.connect(nf).connect(ng).connect(g);
    // getar napas (vibrato) yang menguat pada nada panjang
    const vib = ctx.createOscillator(); vib.frequency.value = 5.4;
    const vd = ctx.createGain(); vd.gain.value = 0;
    vib.connect(vd);
    vd.connect(o.frequency);
    const m2 = ctx.createGain(); m2.gain.value = 2; vd.connect(m2).connect(h2.frequency);
    const m3 = ctx.createGain(); m3.gain.value = 3; vd.connect(m3).connect(h3.frequency);

    let t = t0;
    notes.forEach(([name, beats], i) => {
      const f = PELOG[name];
      const dur = beats * BEAT;
      const setF = (hz: number, at: number, glide: number) => {
        [o.frequency, h2.frequency, h3.frequency].forEach((p, k) => {
          if (i === 0 && at === t0) p.setValueAtTime(hz * (k + 1), at);
          else p.setTargetAtTime(hz * (k + 1), at, glide);
        });
        nf.frequency.setTargetAtTime(hz * 2, at, 0.05);
      };
      // cengkok: hiasan cepat dari nada atas sebelum nada panjang
      if (dur >= 2 * BEAT && i > 0) { setF(f * 1.12, t, 0.015); setF(f, t + 0.09, 0.025); }
      else setF(f, t, i === 0 ? 0 : 0.03);
      // artikulasi: sedikit turun di sela nada, lalu tiupan penuh
      const v = 0.1 * (dur >= 2 * BEAT ? 1 : 0.88);
      if (i === 0) g.gain.linearRampToValueAtTime(v, t + 0.18);
      else { g.gain.setTargetAtTime(v * 0.55, t - 0.02, 0.01); g.gain.setTargetAtTime(v, t + 0.04, 0.04); }
      // vibrato hanya pada nada panjang, muncul setelah sebentar
      vd.gain.setTargetAtTime(0, t, 0.05);
      if (dur >= 1.5 * BEAT) vd.gain.setTargetAtTime(f * 0.009, t + 0.45, 0.25);
      t += dur;
    });
    g.gain.setTargetAtTime(0, end - 0.25, 0.22);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3800;
    g.connect(lp); lp.connect(dry); lp.connect(rv);
    [o, h2, h3, vib, n].forEach((x) => { x.start(t0); x.stop(end + 1.5); });
    return total;
  };

  // gong lembut di awal frasa, seperti gamelan Sasak dari kejauhan
  const gong = (t: number) => {
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.03); g.gain.setTargetAtTime(0, t + 0.1, 2.2);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600;
    [[98, 1], [99.3, 0.8], [196.5, 0.35], [271, 0.15]].forEach(([f, a]) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const og = ctx.createGain(); og.gain.value = a; o.connect(og).connect(g);
      o.start(t); o.stop(t + 9);
    });
    g.connect(lp); lp.connect(dry); lp.connect(rv);
  };

  let i = 0;
  let next = ctx.currentTime + 0.5;
  const play = (t: number) => {
    if (i % 2 === 0) gong(t);
    const len = phrase(t + 0.25, SULING[i % SULING.length]);
    i++;
    return len + 0.25 + BEAT * (1 + Math.random() * 0.8); // jeda napas antar frasa
  };
  const horizon = until ?? Infinity;
  if (Number.isFinite(horizon)) {
    while (next < horizon) next += play(next);
    return () => undefined;
  }
  let alive = true;
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    if (!alive) return;
    while (next < ctx.currentTime + 2) next += play(next);
    timer = setTimeout(tick, 500);
  };
  tick();
  stops.push(() => { alive = false; clearTimeout(timer); });
  return () => stops.forEach((s) => s());
}

const SYNTH: Record<SoundKey, (ctx: BaseAudioContext, out: AudioNode, until?: number) => Stopper> = { birds, waves, rain, flute };

export class NatureAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private stop: Stopper | null = null;
  private el: HTMLAudioElement | null = null;
  private vol = 0.5;
  current: SoundKey | null = null;

  constructor(private urls: Partial<Record<SoundKey, string>> = {}) {}

  get playing() { return this.current !== null; }

  /** true bila suara benar-benar berbunyi (browser sudah mengizinkan) */
  get audible() {
    if (this.el) return !this.el.paused;
    return !!this.ctx && this.ctx.state === "running" && this.current !== null;
  }

  private keepAlive: HTMLAudioElement | null = null;

  private makeCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    return this.ctx;
  }

  /**
   * Harus dipanggil LANGSUNG di dalam ketukan/klik pengunjung (tanpa menunggu).
   * - iPhone/iPad hanya mengizinkan suara yang dinyalakan dari ketukan.
   * - Di iPhone, suara Web Audio dibisukan oleh tombol senyap (silent). Memutar audio senyap lewat elemen <audio>
   *   membuat iPhone memperlakukan suara website sebagai "musik", sehingga tetap terdengar.
   */
  unlock() {
    try {
      const ctx = this.makeCtx();
      if (ctx.state !== "running") void ctx.resume().catch(() => undefined);
      if (!this.keepAlive) {
        const a = new Audio(SILENT_WAV);
        a.loop = true; a.setAttribute("playsinline", ""); a.volume = 0.01;
        this.keepAlive = a;
      }
      void this.keepAlive.play().catch(() => undefined);
      if (this.el && this.el.paused) void this.el.play().catch(() => undefined);
    } catch { /* abaikan */ }
  }

  /** dipanggil saat pengunjung pertama kali mengetuk/klik: aktifkan suara yang tertahan */
  async resume() {
    this.unlock();
    if (this.ctx && this.ctx.state === "suspended") await this.ctx.resume().catch(() => undefined);
  }

  setVolume(v: number) {
    this.vol = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.vol * 0.9, this.ctx.currentTime, 0.2);
    if (this.el) this.el.volume = this.vol;
  }

  async play(key: SoundKey) {
    this.halt(0.8);
    this.current = key;
    const url = this.urls[key];
    if (url) {
      // rekaman milik admin
      const el = new Audio(url);
      el.loop = true; el.volume = 0; el.preload = "auto";
      this.el = el;
      void el.play().catch(() => undefined);
      const target = this.vol; let v = 0;
      const fade = setInterval(() => { v += 0.05; if (!this.el || this.el !== el) return clearInterval(fade); el.volume = Math.min(target, v); if (v >= target) clearInterval(fade); }, 80);
      return;
    }
    const ctx = this.makeCtx();
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined); // jangan ditunggu: di iPhone bisa tertahan sampai ketukan
    const comp = ctx.createDynamicsCompressor();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.0002, this.vol * 0.9), ctx.currentTime + 2.5); // masuk perlahan
    master.connect(comp).connect(ctx.destination);
    this.master = master;
    this.stop = SYNTH[key](ctx, master);
  }

  halt(fade = 0.8) {
    const { ctx, master, stop, el } = this;
    if (ctx && master && stop) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, fade / 3);
      setTimeout(() => { stop(); master.disconnect(); }, fade * 1000 + 200);
    }
    if (el) {
      let v = el.volume;
      const f = setInterval(() => { v -= 0.06; el.volume = Math.max(0, v); if (v <= 0) { clearInterval(f); el.pause(); } }, 60);
    }
    this.keepAlive?.pause();
    this.stop = null; this.master = null; this.el = null; this.current = null;
  }
}

// Untuk uji coba: merender suara ke buffer tanpa memutar (OfflineAudioContext)
export async function renderSample(key: SoundKey, seconds = 8) {
  const ctx = new OfflineAudioContext(2, 44100 * seconds, 44100);
  const g = ctx.createGain(); g.gain.value = 0.9; g.connect(ctx.destination);
  SYNTH[key](ctx, g, seconds);
  return ctx.startRendering();
}
