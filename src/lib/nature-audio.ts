// ===== Suara alam untuk website (dibuat langsung di browser, tanpa file audio) =====
// Burung, ombak, hujan, dan seruling disintesis dengan Web Audio API sehingga ringan dan tanpa hak cipta.
// Bila admin mengunggah rekaman sendiri, rekaman itu yang diputar.

export type SoundKey = "birds" | "waves" | "rain" | "flute";
export const SOUND_KEYS: SoundKey[] = ["birds", "waves", "rain", "flute"];

type Stopper = () => void;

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

// ---------- OMBAK: desiran air yang lembut menyapu pasir (tanpa debur & tanpa gemuruh) ----------
function waves(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const buf = noiseBuffer(ctx, 6);
  const stops: Stopper[] = [];
  // desir halus yang selalu ada, seperti air tipis di bibir pantai
  const bed = loopNoise(ctx, buf);
  const bh = ctx.createBiquadFilter(); bh.type = "highpass"; bh.frequency.value = 500;
  const bl = ctx.createBiquadFilter(); bl.type = "lowpass"; bl.frequency.value = 2600;
  const bg = ctx.createGain(); bg.gain.value = 0.11;
  bed.connect(bh).connect(bl).connect(bg).connect(out); bed.start();
  stops.push(() => bed.stop());
  [0, 1, 2].forEach((layer) => {
    // tiap lapisan = satu sapuan air "sshhh…" yang naik dan turun perlahan
    const src = loopNoise(ctx, buf);
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 450;
    const bp = ctx.createBiquadFilter(); bp.type = "lowpass"; bp.frequency.value = 1200; bp.Q.value = 0.3;
    const g = ctx.createGain(); g.gain.value = 0.0001;
    const pan = ctx.createStereoPanner(); pan.pan.value = [-0.45, 0.45, 0][layer];
    src.connect(hp).connect(bp).connect(g).connect(pan).connect(out); src.start();
    stops.push(() => src.stop());
    stops.push(every(ctx, 8, 12, (t) => {
      const t0 = t + layer * 3.3 + Math.random() * 1.5;
      const peak = 0.3 + Math.random() * 0.12;
      g.gain.cancelScheduledValues(t0);
      g.gain.setTargetAtTime(peak, t0, 1.6);           // desir datang pelan
      g.gain.setTargetAtTime(0.008, t0 + 3.8, 2.2);    // lalu menghilang lembut
      bp.frequency.cancelScheduledValues(t0);
      bp.frequency.setTargetAtTime(2400 + Math.random() * 600, t0, 1.6);
      bp.frequency.setTargetAtTime(1100, t0 + 3.6, 2.4);
    }, until));
  });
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

// ---------- SERULING: melodi suling yang manis & menenangkan, diiringi petikan kecapi lembut ----------
// Melodi tetap (tidak acak) dalam tangga nada pentatonik G mayor, tempo pelan, dengan iringan akor G – Em – C – D.
const NOTE: Record<string, number> = {
  G3: 196.0, A3: 220.0, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
  C3: 130.81, D3: 146.83, E3: 164.81, Fs3: 185.0,
};
const PHRASES: { mel: [string, number][]; chord: string[] }[] = [
  { mel: [["D5", 1], ["E5", 1], ["G5", 2], ["E5", 1], ["D5", 1], ["B4", 2]], chord: ["G3", "B3", "D4", "G4"] },
  { mel: [["G4", 1], ["A4", 1], ["B4", 1], ["D5", 1], ["B4", 2], ["A4", 2]], chord: ["E3", "G3", "B3", "E4"] },
  { mel: [["E5", 1.5], ["D5", 0.5], ["B4", 1], ["A4", 1], ["G4", 2], ["A4", 2]], chord: ["C3", "G3", "C4", "E4"] },
  { mel: [["B4", 1], ["A4", 1], ["G4", 1], ["A4", 1], ["B4", 2], ["D5", 2]], chord: ["D3", "A3", "D4", "Fs4"] },
  { mel: [["D5", 1], ["G5", 1], ["E5", 2], ["D5", 1], ["E5", 1], ["D5", 2]], chord: ["G3", "B3", "D4", "G4"] },
  { mel: [["B4", 1], ["D5", 1], ["E5", 1], ["D5", 1], ["B4", 2], ["G4", 2]], chord: ["E3", "G3", "B3", "E4"] },
  { mel: [["A4", 1], ["B4", 1], ["D5", 1.5], ["B4", 0.5], ["A4", 2], ["G4", 2]], chord: ["C3", "G3", "C4", "E4"] },
  { mel: [["A4", 1], ["B4", 0.5], ["A4", 0.5], ["G4", 4], ["G4", 0]], chord: ["D3", "A3", "D4", "Fs4"] },
];

function flute(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const BEAT = 60 / 63; // tempo pelan
  const stops: Stopper[] = [];
  const rv = reverb(ctx, 3.2, 3); const wet = ctx.createGain(); wet.gain.value = 0.32;
  rv.connect(wet).connect(out);
  const dry = ctx.createGain(); dry.gain.value = 0.85; dry.connect(out);
  const fluteNote = (t: number, f: number, dur: number, v: number) => {
    if (dur <= 0) return;
    const g = ctx.createGain();
    const parts: [number, number][] = [[1, 1], [2, 0.1], [3, 0.035]]; // nada dasar + harmonik lembut
    const oscs = parts.map(([mul, amp]) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f * mul;
      const a = ctx.createGain(); a.gain.value = amp; o.connect(a).connect(g); return o;
    });
    // vibrato halus yang baru muncul setelah nada tertahan sebentar
    const vib = ctx.createOscillator(); vib.frequency.value = 4.8;
    const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + 0.35); vg.gain.linearRampToValueAtTime(f * 0.0045, t + Math.max(0.6, dur * 0.7));
    vib.connect(vg); oscs.forEach((o) => vg.connect(o.frequency));
    const end = t + dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.09);
    g.gain.linearRampToValueAtTime(v * 0.8, t + Math.max(0.15, dur * 0.85));
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.28);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4200;
    g.connect(lp); lp.connect(dry); lp.connect(rv);
    [...oscs, vib].forEach((x) => { x.start(t); x.stop(end + 0.35); });
  };

  // petikan kecapi: nada segitiga yang cepat meredup
  const pluck = (t: number, f: number, v: number) => {
    const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(1700, t); lp.frequency.exponentialRampToValueAtTime(600, t + 1.2);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(lp).connect(g); g.connect(dry); g.connect(rv);
    o.start(t); o.stop(t + 2.3);
  };
  // alas akor yang sangat lembut
  const pad = (t: number, notes: string[], dur: number) => {
    notes.slice(0, 3).forEach((n) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = NOTE[n];
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.018, t + 1.5); g.gain.setValueAtTime(0.018, t + dur - 0.5); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1);
      o.connect(g).connect(rv); o.start(t); o.stop(t + dur + 1.1);
    });
  };

  const playPhrase = (t: number, p: (typeof PHRASES)[number]) => {
    const beats = p.mel.reduce((n, [, b]) => n + b, 0);
    const len = (beats + 1) * BEAT; // + satu ketukan jeda napas
    pad(t, p.chord, len);
    // arpeggio kecapi naik-turun, satu petikan tiap ketukan
    const arp = [0, 1, 2, 3, 2, 1];
    for (let i = 0; i < beats + 1; i++) pluck(t + i * BEAT, NOTE[p.chord[arp[i % arp.length]]] * 2, i % 4 === 0 ? 0.075 : 0.05);
    let tt = t;
    for (const [n, b] of p.mel) { fluteNote(tt, NOTE[n], b * BEAT * 0.96, 0.15); tt += b * BEAT; }
    return len;
  };

  let i = 0;
  let next = ctx.currentTime + 0.4;
  const horizon = until ?? Infinity;
  if (Number.isFinite(horizon)) {
    while (next < horizon) next += playPhrase(next, PHRASES[i++ % PHRASES.length]);
    return () => undefined;
  }
  let alive = true;
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    if (!alive) return;
    while (next < ctx.currentTime + 2) next += playPhrase(next, PHRASES[i++ % PHRASES.length]);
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

  /** dipanggil saat pengunjung pertama kali mengetuk/klik: aktifkan suara yang tertahan */
  async resume() {
    if (this.ctx && this.ctx.state === "suspended") await this.ctx.resume().catch(() => undefined);
    if (this.el && this.el.paused) await this.el.play().catch(() => undefined);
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
      await el.play().catch(() => undefined);
      const target = this.vol; let v = 0;
      const fade = setInterval(() => { v += 0.05; if (!this.el || this.el !== el) return clearInterval(fade); el.volume = Math.min(target, v); if (v >= target) clearInterval(fade); }, 80);
      return;
    }
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    const ctx = this.ctx;
    if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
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
