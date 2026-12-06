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
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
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

// ---------- OMBAK: noise lembut yang mengalun naik-turun seperti ombak memecah di pantai ----------
function waves(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const buf = noiseBuffer(ctx, 6);
  const stops: Stopper[] = [];
  const bed = loopNoise(ctx, buf);
  const bedF = ctx.createBiquadFilter(); bedF.type = "lowpass"; bedF.frequency.value = 380;
  const bedG = ctx.createGain(); bedG.gain.value = 0.16;
  bed.connect(bedF).connect(bedG).connect(out); bed.start();
  stops.push(() => bed.stop());
  [0, 1].forEach((layer) => {
    const src = loopNoise(ctx, buf);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 300; f.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.value = 0.0001;
    const pan = ctx.createStereoPanner(); pan.pan.value = layer ? 0.35 : -0.35;
    src.connect(f).connect(g).connect(pan).connect(out); src.start();
    stops.push(() => src.stop());
    stops.push(every(ctx, 7, 11, (t) => {
      const t0 = t + layer * 3.5 + Math.random();
      const peak = 0.55 + Math.random() * 0.35;
      g.gain.cancelScheduledValues(t0);
      g.gain.setTargetAtTime(peak, t0, 1.1);          // ombak datang
      g.gain.setTargetAtTime(0.05, t0 + 2.6, 1.6);    // pecah & surut
      f.frequency.cancelScheduledValues(t0);
      f.frequency.setTargetAtTime(1600 + Math.random() * 900, t0, 1.0);
      f.frequency.setTargetAtTime(320, t0 + 2.4, 1.8);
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

// ---------- SERULING: melodi pentatonik lembut ala suling bambu, dengan gema ----------
function flute(ctx: BaseAudioContext, out: AudioNode, until?: number): Stopper {
  const stops: Stopper[] = [];
  const rv = reverb(ctx, 4.5, 2.2); const wet = ctx.createGain(); wet.gain.value = 0.55;
  rv.connect(wet).connect(out);
  const dry = ctx.createGain(); dry.gain.value = 0.7; dry.connect(out);
  const breath = noiseBuffer(ctx, 2, false);
  // nada dasar D, tangga nada pentatonik (D E F# A B)
  const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];
  // dengung rendah sangat pelan sebagai alas (seperti angin di lembah)
  const drone = ctx.createOscillator(); drone.type = "sine"; drone.frequency.value = 146.83;
  const dg = ctx.createGain(); dg.gain.value = 0.035;
  drone.connect(dg).connect(rv); drone.start(); stops.push(() => drone.stop());

  const note = (t: number, f: number, dur: number, v: number) => {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12); // sedikit "naik" di awal seperti tiupan
    const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 2; // warna suara (oktaf lembut)
    const vib = ctx.createOscillator(); vib.frequency.value = 5 + Math.random();
    const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.008, t + dur * 0.6);
    vib.connect(vg).connect(o.frequency);
    const g = ctx.createGain(); const g2 = ctx.createGain(); g2.gain.value = 0.12;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.14);
    g.gain.linearRampToValueAtTime(v * 0.85, t + Math.max(0.2, dur - 0.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    o.connect(g); o2.connect(g2).connect(g);
    // desah napas
    const b = ctx.createBufferSource(); b.buffer = breath;
    const bf = ctx.createBiquadFilter(); bf.type = "bandpass"; bf.frequency.value = f * 2; bf.Q.value = 3;
    const bgn = ctx.createGain(); bgn.gain.setValueAtTime(0.0001, t); bgn.gain.linearRampToValueAtTime(v * 0.35, t + 0.06); bgn.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    b.connect(bf).connect(bgn).connect(g);
    g.connect(dry); g.connect(rv);
    [o, o2, vib].forEach((x) => { x.start(t); x.stop(t + dur + 0.5); });
    b.start(t, Math.random(), 0.5);
  };
  let idx = 3;
  stops.push(every(ctx, 4.5, 7.5, (t) => {
    // satu frasa: 3–6 nada bergerak bertahap, diakhiri nada panjang
    let tt = t;
    const n = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(scale.length - 1, idx + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      const last = i === n - 1;
      const dur = last ? 1.8 + Math.random() * 1.2 : 0.35 + Math.random() * 0.55;
      note(tt, scale[idx], dur, 0.16);
      tt += dur + (last ? 0 : 0.05);
    }
    if (Math.random() < 0.3) idx = 3; // kembali ke nada tengah
  }, until));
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
