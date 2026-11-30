// ===== Pemandangan alam bergerak (gaya parallax berlapis) =====
// Setiap halaman punya pemandangan sendiri, digambar sebagai beberapa lapisan SVG.
// Lapisan jauh bergerak pelan, lapisan dekat bergerak cepat saat halaman digulir.
// Bila admin memasang foto/video banner, pemandangan ini otomatis diganti foto/video tersebut.

export type SceneKey = "beranda" | "destinasi" | "paket" | "investasi" | "founder" | "info";
export const SCENE_KEYS: SceneKey[] = ["beranda", "destinasi", "paket", "investasi", "founder", "info"];

const W = 1600;
const H = 900;
const n = (v: number) => Math.round(v * 10) / 10;

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Peak = { x: number; h: number; w: number; sharp?: boolean };

// Garis punggung bukit yang alami (gabungan beberapa gelombang) + puncak gunung opsional
function ridgePts(seed: number, base: number, amp: number, peaks: Peak[] = [], freq = 1): [number, number][] {
  const r = rng(seed);
  const waves = [0, 1, 2, 3].map((i) => ({
    a: (amp / (i + 1)) * (0.6 + r() * 0.6),
    f: (freq * (i + 1) * (0.8 + r() * 0.6) * Math.PI * 2) / W,
    p: r() * Math.PI * 2,
  }));
  const pts: [number, number][] = [];
  for (let x = -80; x <= W + 80; x += 16) {
    let y = base;
    for (const w of waves) y += w.a * Math.sin(w.f * x + w.p);
    for (const k of peaks) {
      const d = Math.abs(x - k.x) / k.w;
      y -= k.sharp ? k.h * Math.max(0, 1 - d) ** 1.35 : k.h * Math.exp(-d * d);
    }
    pts.push([x, y]);
  }
  return pts;
}

function ridge(seed: number, base: number, amp: number, fill: string, peaks: Peak[] = [], freq = 1, extra = "") {
  const p = ridgePts(seed, base, amp, peaks, freq);
  return `<path d="M-80 ${H + 60}L${p.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="${fill}"${extra}/>`;
}

// tinggi punggung bukit di titik x (untuk menaruh pohon/rumah tepat di atasnya)
function yAt(p: [number, number][], x: number) {
  const i = Math.max(0, Math.min(p.length - 2, Math.floor((x + 80) / 16)));
  const [x0, y0] = p[i];
  const [x1, y1] = p[i + 1];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
}

function palm(x: number, y: number, h: number, lean: number, c: string, sway = true) {
  const tx = x + lean;
  const ty = y - h;
  const L = h * 0.55;
  const leaves = [188, 212, 240, 268, 300, 328, 352].map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const len = L * (i === 3 ? 0.7 : 1);
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.45 + len * 0.42;
    const mx = tx + Math.cos(a) * len * 0.5;
    const my = ty + Math.sin(a) * len * 0.3 - len * 0.1;
    const dx = ex - tx;
    const dy = ey - ty;
    const d = Math.hypot(dx, dy) || 1;
    const w = len * 0.13;
    const px = (-dy / d) * w;
    const py = (dx / d) * w;
    return `M${n(tx)} ${n(ty)}Q${n(mx + px)} ${n(my + py)} ${n(ex)} ${n(ey)}Q${n(mx - px)} ${n(my - py)} ${n(tx)} ${n(ty)}Z`;
  });
  return `<g${sway ? ` class="sc-sway" style="animation-delay:-${n((x % 7) * 0.9)}s"` : ""}><path d="M${n(x - h * 0.025)} ${n(y)}Q${n(x + lean * 0.15)} ${n(y - h * 0.5)} ${n(tx)} ${n(ty)}Q${n(x + lean * 0.15 + h * 0.03)} ${n(y - h * 0.5)} ${n(x + h * 0.025)} ${n(y)}Z" fill="${c}"/><path d="${leaves.join("")}" fill="${c}"/></g>`;
}

function roundTree(x: number, y: number, h: number, c: string) {
  const r = h * 0.32;
  return `<g fill="${c}"><rect x="${n(x - h * 0.03)}" y="${n(y - h * 0.5)}" width="${n(h * 0.06)}" height="${n(h * 0.5)}"/><circle cx="${n(x)}" cy="${n(y - h * 0.72)}" r="${n(r)}"/><circle cx="${n(x - r * 0.8)}" cy="${n(y - h * 0.55)}" r="${n(r * 0.75)}"/><circle cx="${n(x + r * 0.85)}" cy="${n(y - h * 0.57)}" r="${n(r * 0.7)}"/></g>`;
}

function pine(x: number, y: number, h: number, c: string) {
  const w = h * 0.36;
  return `<path fill="${c}" d="M${n(x)} ${n(y - h)}L${n(x + w * 0.55)} ${n(y - h * 0.62)}H${n(x + w * 0.3)}L${n(x + w * 0.8)} ${n(y - h * 0.3)}H${n(x + w * 0.45)}L${n(x + w)} ${n(y - h * 0.05)}H${n(x + w * 0.08)}V${n(y)}H${n(x - w * 0.08)}V${n(y - h * 0.05)}H${n(x - w)}L${n(x - w * 0.45)} ${n(y - h * 0.3)}H${n(x - w * 0.8)}L${n(x - w * 0.3)} ${n(y - h * 0.62)}H${n(x - w * 0.55)}Z"/>`;
}

function acacia(x: number, y: number, h: number, c: string) {
  return `<g fill="${c}"><path d="M${n(x - 3)} ${n(y)}L${n(x - 2)} ${n(y - h * 0.55)}L${n(x - h * 0.28)} ${n(y - h * 0.82)}L${n(x - h * 0.24)} ${n(y - h * 0.86)}L${n(x)} ${n(y - h * 0.62)}L${n(x + h * 0.26)} ${n(y - h * 0.88)}L${n(x + h * 0.3)} ${n(y - h * 0.84)}L${n(x + 3)} ${n(y - h * 0.52)}L${n(x + 3)} ${n(y)}Z"/><ellipse cx="${n(x)}" cy="${n(y - h * 0.9)}" rx="${n(h * 0.62)}" ry="${n(h * 0.13)}"/><ellipse cx="${n(x - h * 0.2)}" cy="${n(y - h * 0.98)}" rx="${n(h * 0.34)}" ry="${n(h * 0.1)}"/></g>`;
}

// Lumbung khas Sasak: atap tinggi melengkung di atas tiang
function lumbung(x: number, y: number, s: number, c: string, roof: string) {
  return `<g><path fill="${c}" d="M${n(x - s * 0.36)} ${n(y)}h${n(s * 0.06)}v${n(-s * 0.42)}h${n(s * 0.6)}v${n(s * 0.42)}h${n(s * 0.06)}v${n(-s * 0.5)}h${n(-s * 0.72)}Z"/><path fill="${roof}" d="M${n(x - s * 0.58)} ${n(y - s * 0.44)}Q${n(x - s * 0.5)} ${n(y - s * 1.35)} ${n(x)} ${n(y - s * 1.55)}Q${n(x + s * 0.5)} ${n(y - s * 1.35)} ${n(x + s * 0.58)} ${n(y - s * 0.44)}Z"/></g>`;
}

function boat(x: number, y: number, s: number, c: string, sail: string, dur: number) {
  return `<g class="sc-boat" style="animation-duration:${dur}s"><g class="sc-bob"><path fill="${c}" d="M${n(x - s)} ${n(y - s * 0.12)}Q${n(x)} ${n(y + s * 0.22)} ${n(x + s)} ${n(y - s * 0.12)}Q${n(x)} ${n(y + s * 0.04)} ${n(x - s)} ${n(y - s * 0.12)}Z"/><path stroke="${c}" stroke-width="${n(s * 0.04)}" fill="none" d="M${n(x - s * 0.7)} ${n(y + s * 0.12)}h${n(s * 1.4)}M${n(x - s * 0.5)} ${n(y)}v${n(s * 0.12)}M${n(x + s * 0.5)} ${n(y)}v${n(s * 0.12)}"/><path fill="${sail}" d="M${n(x - s * 0.05)} ${n(y - s * 0.08)}L${n(x + s * 0.05)} ${n(y - s * 1.05)}L${n(x + s * 0.62)} ${n(y - s * 0.16)}Z"/></g></g>`;
}

function cloud(x: number, y: number, s: number, c: string, op: number, dur: number, delay: number) {
  return `<g class="sc-cloud" style="animation-duration:${dur}s;animation-delay:-${delay}s" opacity="${op}" fill="${c}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(s * 1.3)}" ry="${n(s * 0.32)}"/><circle cx="${n(x - s * 0.45)}" cy="${n(y - s * 0.18)}" r="${n(s * 0.36)}"/><circle cx="${n(x + s * 0.1)}" cy="${n(y - s * 0.34)}" r="${n(s * 0.5)}"/><circle cx="${n(x + s * 0.6)}" cy="${n(y - s * 0.12)}" r="${n(s * 0.32)}"/></g>`;
}

function birds(x: number, y: number, k: number, c: string, dur: number, delay = 0) {
  const r = rng(x + y);
  let g = "";
  for (let i = 0; i < k; i++) {
    const bx = x + i * 34 + r() * 20;
    const by = y + (i % 2) * 18 + r() * 14;
    const s = 9 + r() * 6;
    g += `<path class="sc-flap" style="animation-delay:-${n(r())}s" d="M${n(bx - s)} ${n(by - s * 0.3)}Q${n(bx - s * 0.4)} ${n(by - s * 0.55)} ${n(bx)} ${n(by)}Q${n(bx + s * 0.4)} ${n(by - s * 0.55)} ${n(bx + s)} ${n(by - s * 0.3)}"/>`;
  }
  return `<g class="sc-birds" style="animation-duration:${dur}s;animation-delay:-${delay}s" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round">${g}</g>`;
}

function sun(id: string, x: number, y: number, r: number, core: string, glow: string) {
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${glow}" stop-opacity=".9"/><stop offset=".35" stop-color="${glow}" stop-opacity=".35"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><circle class="sc-glow" cx="${x}" cy="${y}" r="${r * 5}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${core}"/>`;
}

function water(id: string, y0: number, top: string, bottom: string, sunX: number, glint: string, seed: number) {
  const r = rng(seed);
  let lines = "";
  for (let i = 0; i < 46; i++) {
    const yy = y0 + 6 + (r() ** 1.6) * (H - y0 - 10);
    const near = Math.abs(r() - 0.5) < 0.22;
    const xx = near ? sunX + (r() - 0.5) * (40 + (yy - y0) * 0.9) : r() * W;
    const w = 14 + r() * (near ? 70 : 120) * (0.4 + (yy - y0) / (H - y0));
    lines += `<rect class="sc-shim" style="animation-delay:-${n(r() * 4)}s" x="${n(xx - w / 2)}" y="${n(yy)}" width="${n(w)}" height="${n(1.5 + (yy - y0) / 140)}" rx="2" fill="${glint}" opacity="${near ? 0.85 : 0.35}"/>`;
  }
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect x="-80" y="${y0}" width="${W + 160}" height="${H - y0 + 60}" fill="url(#${id})"/>${lines}`;
}

function stars(k: number, maxY: number, seed: number) {
  const r = rng(seed);
  let g = "";
  for (let i = 0; i < k; i++) {
    g += `<circle class="sc-twinkle" style="animation-delay:-${n(r() * 5)}s" cx="${n(r() * W)}" cy="${n(r() * maxY)}" r="${n(0.6 + r() * 1.6)}" fill="#fff"/>`;
  }
  return g;
}

function mist(id: string, y: number, c: string, op: number, k: number, seed: number) {
  const r = rng(seed);
  let g = `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`;
  for (let i = 0; i < k; i++) {
    g += `<ellipse class="sc-mist" style="animation-delay:-${n(r() * 20)}s;animation-duration:${n(18 + r() * 14)}s" cx="${n(r() * W)}" cy="${n(y + (r() - 0.5) * 40)}" rx="${n(220 + r() * 260)}" ry="${n(26 + r() * 30)}" fill="url(#${id})"/>`;
  }
  return g;
}

function grass(x0: number, x1: number, p: [number, number][], c: string, seed: number, hMax = 26) {
  const r = rng(seed);
  let d = "";
  for (let x = x0; x < x1; x += 7 + r() * 9) {
    const y = yAt(p, x) + 2;
    const h = 8 + r() * hMax;
    const lean = (r() - 0.5) * 12;
    d += `M${n(x - 2)} ${n(y)}Q${n(x + lean * 0.3)} ${n(y - h * 0.6)} ${n(x + lean)} ${n(y - h)}Q${n(x + lean * 0.3 + 1)} ${n(y - h * 0.5)} ${n(x + 2)} ${n(y)}Z`;
  }
  return `<path class="sc-grass" fill="${c}" d="${d}"/>`;
}

function waterfall(x: number, yTop: number, yBot: number, w: number, c: string) {
  let lines = "";
  for (let i = 0; i < 7; i++) {
    const lx = x - w / 2 + (w / 7) * (i + 0.5);
    lines += `<path class="sc-fall" style="animation-delay:-${n(i * 0.23)}s" d="M${n(lx)} ${yTop}V${yBot}" stroke="#fff" stroke-width="${n(w / 10)}" stroke-dasharray="18 26" opacity=".75"/>`;
  }
  return `<rect x="${n(x - w / 2)}" y="${yTop}" width="${w}" height="${yBot - yTop}" fill="${c}"/>${lines}<ellipse class="sc-glow" cx="${x}" cy="${yBot}" rx="${n(w * 2.2)}" ry="${n(w * 0.55)}" fill="#fff" opacity=".55"/>`;
}

function fireflies(k: number, yMin: number, yMax: number, seed: number) {
  const r = rng(seed);
  let g = "";
  for (let i = 0; i < k; i++) {
    g += `<circle class="sc-fly" style="animation-delay:-${n(r() * 8)}s;animation-duration:${n(6 + r() * 6)}s" cx="${n(r() * W)}" cy="${n(yMin + r() * (yMax - yMin))}" r="${n(1.6 + r() * 1.8)}" fill="#ffe9a3"/>`;
  }
  return g;
}

type Layer = { speed: number; depth: number; svg: string };
type Scene = { sky: string; ground: string; layers: Layer[] };

const sky = (stops: string[]) =>
  `linear-gradient(180deg,${stops.map((c, i) => `${c} ${Math.round((i / (stops.length - 1)) * 100)}%`).join(",")})`;

function build(key: SceneKey): Scene {
  switch (key) {
    // Fajar di laut: Rinjani, gili, perahu jukung, pantai berpohon kelapa
    case "beranda": {
      const front = ridgePts(11, 830, 18, [], 0.8);
      const near = ridgePts(12, 980, 10, [{ x: 1520, h: 330, w: 320 }], 1);
      return {
        sky: sky(["#14213d", "#3d3a6b", "#a4508b", "#f08a5d", "#f9c784"]),
        ground: "#0f1d24",
        layers: [
          { speed: 0.92, depth: 4, svg: sun("bSun", 560, 548, 46, "#fff3d1", "#ffd28a") + cloud(300, 210, 90, "#f7b7a3", 0.55, 120, 10) + cloud(1200, 150, 120, "#f4a28c", 0.45, 150, 70) + cloud(700, 300, 70, "#ffd5b8", 0.5, 100, 40) + birds(500, 330, 5, "#2a2540", 60, 5) },
          { speed: 0.8, depth: 8, svg: ridge(13, 585, 10, "#7c5a8a", [{ x: 980, h: 300, w: 330, sharp: true }, { x: 1180, h: 140, w: 220 }]) + ridge(14, 600, 8, "#6a4c7b", [{ x: 320, h: 70, w: 260 }]) },
          { speed: 0.62, depth: 14, svg: water("bSea", 598, "#e48c6a", "#1f3b55", 560, "#ffe2b0", 3) + `<path d="M180 610q60-38 130-4q40-14 70 4z" fill="#2c3f4c"/><path d="M560 606q40-22 90 0z" fill="#33485a"/>` + palm(250, 604, 46, 6, "#2c3f4c", false) + palm(275, 606, 38, -5, "#2c3f4c", false) + boat(980, 690, 34, "#1d2a35", "#f3e1c3", 70) + boat(420, 740, 26, "#1d2a35", "#f6d3a8", 95) },
          { speed: 0.34, depth: 24, svg: `<path d="${"M-80 " + (H + 60)}L${near.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#1d3440"/>` + palm(1300, yAt(near, 1300), 230, -40, "#1d3440") + palm(1440, yAt(near, 1440), 290, 30, "#1d3440") + palm(1540, yAt(near, 1540), 200, -20, "#1d3440") },
          { speed: 0, depth: 40, svg: `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#0f1d24"/>` + palm(90, yAt(front, 90), 420, 70, "#0f1d24") + palm(210, yAt(front, 210), 330, -30, "#0f1d24") + grass(0, W, front, "#0f1d24", 5, 18) },
        ],
      };
    }
    // Pantai tropis siang menjelang sore: laut toska, pulau, pasir, daun tropis
    case "destinasi": {
      const sand = ridgePts(21, 760, 14, [], 0.7);
      const front = ridgePts(22, 860, 10, [], 0.6);
      return {
        sky: sky(["#0b3954", "#1b6a8c", "#5fb3c9", "#bfe3e6", "#fde4b0"]),
        ground: "#0d2a26",
        layers: [
          { speed: 0.92, depth: 4, svg: sun("dSun", 1260, 250, 40, "#fffbe8", "#fff1c1") + cloud(260, 220, 110, "#ffffff", 0.75, 140, 20) + cloud(900, 160, 80, "#ffffff", 0.6, 110, 60) + cloud(1400, 330, 130, "#ffffff", 0.5, 170, 100) + birds(380, 300, 4, "#24465a", 55, 20) },
          { speed: 0.78, depth: 8, svg: ridge(23, 620, 8, "#5f8f9c", [{ x: 300, h: 120, w: 240 }, { x: 1100, h: 60, w: 200 }]) },
          { speed: 0.6, depth: 14, svg: water("dSea", 615, "#7fd6d0", "#0f7c8c", 1260, "#ffffff", 8) + `<path d="M820 628q70-60 150-8q50-24 100 8z" fill="#2e6b5e"/>` + palm(900, 612, 60, 8, "#2e6b5e", false) + palm(940, 618, 48, -6, "#2e6b5e", false) + boat(560, 700, 30, "#16404a", "#ffffff", 80) },
          { speed: 0.34, depth: 24, svg: `<path d="M-80 ${H + 60}L${sand.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#f2d9a6"/><path d="M-80 ${n(yAt(sand, -80) - 6)}L${sand.map(([x, y]) => `${x} ${n(y - 6)}`).join("L")}" stroke="#ffffff" stroke-width="5" fill="none" class="sc-shim" opacity=".8"/>` + palm(1280, yAt(sand, 1280), 300, -60, "#1f4d40") + palm(1380, yAt(sand, 1380), 240, 30, "#1f4d40") },
          { speed: 0, depth: 40, svg: `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#0d2a26"/>` + palm(-10, yAt(front, 0), 520, 140, "#0d2a26") + `<g class="sc-sway" fill="#0d2a26"><path d="M1600 520q-160 40-230 170q90-40 140-20q-60 50-90 140q70-60 180-60z"/><path d="M1600 640q-120 0-200 90q70-10 120 10q-40 40-50 100h130z"/></g>` + grass(0, W, front, "#0d2a26", 9, 22) },
        ],
      };
    }
    // Savana senja di kaki Rinjani: bukit bergelombang, pohon savana
    case "paket": {
      const h3 = ridgePts(33, 690, 34, [], 1.2);
      const h4 = ridgePts(34, 780, 28, [], 0.9);
      const front = ridgePts(35, 860, 16, [], 0.7);
      return {
        sky: sky(["#2b2350", "#5b3a68", "#c0607a", "#f2a65a", "#f7d488"]),
        ground: "#1d140f",
        layers: [
          { speed: 0.92, depth: 4, svg: sun("pSun", 1120, 520, 70, "#fff0c2", "#ffc46b") + cloud(320, 180, 120, "#f2a07b", 0.5, 150, 30) + cloud(1000, 260, 80, "#ffc08a", 0.45, 120, 80) + birds(700, 360, 6, "#2b2350", 65, 30) },
          { speed: 0.82, depth: 6, svg: ridge(31, 560, 12, "#8a5a7a", [{ x: 640, h: 260, w: 380, sharp: true }]) },
          { speed: 0.66, depth: 12, svg: ridge(32, 620, 26, "#a8625f", [], 1.4) + `<g opacity=".8">${acacia(1340, 600, 70, "#7a4752")}${acacia(420, 615, 50, "#7a4752")}</g>` },
          { speed: 0.48, depth: 18, svg: `<path d="M-80 ${H + 60}L${h3.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#b8743f"/>` + acacia(260, yAt(h3, 260), 150, "#5d3a2a") + acacia(1440, yAt(h3, 1440), 120, "#5d3a2a") },
          { speed: 0.26, depth: 26, svg: `<path d="M-80 ${H + 60}L${h4.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#6b4024"/>` + acacia(980, yAt(h4, 980), 220, "#3c2418") + grass(0, W, h4, "#6b4024", 3, 20) },
          { speed: 0, depth: 40, svg: `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#1d140f"/>` + grass(0, W, front, "#1d140f", 7, 40) },
        ],
      };
    }
    // Pagi di sawah terasering desa: lumbung Sasak, kabut, gunung
    case "investasi": {
      const t = [0, 1, 2, 3].map((i) => ridgePts(41 + i, 640 + i * 62, 22 - i * 3, [], 1.1 + i * 0.2));
      const greens = ["#7fae6a", "#5f9654", "#467d42", "#2f6234"];
      const edge = ["#b6d98f", "#9ccc7c", "#86ba68", "#6aa152"];
      const terr = (i: number) =>
        `<path d="M-80 ${H + 60}L${t[i].map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="${greens[i]}"/><path d="M${t[i].map(([x, y]) => `${x} ${n(y + 1)}`).join("L")}" stroke="${edge[i]}" stroke-width="3" fill="none"/>` +
        `<path d="M${t[i].map(([x, y]) => `${x} ${n(y + 26)}`).join("L")}" stroke="${edge[i]}" stroke-width="2" fill="none" opacity=".45"/>`;
      const front = ridgePts(49, 865, 12, [], 0.7);
      return {
        sky: sky(["#14425a", "#2f7a87", "#7fb7a4", "#d9e7c4", "#f6e7b5"]),
        ground: "#163a22",
        layers: [
          { speed: 0.92, depth: 4, svg: sun("iSun", 380, 330, 38, "#fffbe6", "#fff0b8") + cloud(1100, 200, 120, "#ffffff", 0.6, 160, 40) + cloud(600, 140, 80, "#ffffff", 0.5, 120, 10) + birds(1000, 300, 5, "#1f4b4b", 60, 15) },
          { speed: 0.8, depth: 8, svg: ridge(40, 590, 10, "#6f9a9a", [{ x: 1000, h: 280, w: 360, sharp: true }]) + mist("iM1", 585, "#ffffff", 0.7, 6, 1) },
          { speed: 0.62, depth: 12, svg: terr(0) + lumbung(1180, yAt(t[0], 1180) + 4, 46, "#5b4030", "#9c7a4a") + lumbung(1250, yAt(t[0], 1250) + 4, 38, "#5b4030", "#9c7a4a") + palm(1340, yAt(t[0], 1340), 110, 10, "#3f6a3a", false) },
          { speed: 0.46, depth: 18, svg: terr(1) + mist("iM2", 690, "#ffffff", 0.55, 5, 2) },
          { speed: 0.28, depth: 26, svg: terr(2) + lumbung(320, yAt(t[2], 320) + 6, 90, "#4a3122", "#8a6236") + palm(470, yAt(t[2], 470), 240, -25, "#244c27") + palm(1460, yAt(t[2], 1460), 200, 20, "#244c27") },
          { speed: 0, depth: 40, svg: terr(3) + `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#163a22"/>` + grass(0, W, front, "#163a22", 4, 30) },
        ],
      };
    }
    // Senja ungu di danau: bintang, bulan, pantulan gunung, kunang-kunang
    case "founder": {
      const mtn = ridgePts(51, 600, 14, [{ x: 520, h: 240, w: 300, sharp: true }, { x: 1200, h: 160, w: 260 }]);
      const front = ridgePts(53, 840, 14, [], 0.7);
      const mtnD = `M-80 600L${mtn.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} 600Z`;
      return {
        sky: sky(["#0d0b26", "#2a1f4f", "#69386b", "#c65f6b", "#f09a6b"]),
        ground: "#0a0f1a",
        layers: [
          { speed: 0.94, depth: 3, svg: stars(90, 420, 4) + `<circle cx="1260" cy="170" r="34" fill="#fbeed2"/>` + cloud(400, 300, 120, "#8a4a78", 0.4, 170, 50) },
          { speed: 0.78, depth: 8, svg: `<path d="${mtnD}" fill="#3a2a55"/><rect x="-80" y="600" width="${W + 160}" height="360" fill="#2b2148"/><path d="${mtnD}" fill="#4a3566" opacity=".55" transform="translate(0 1200) scale(1 -1)"/>` + `<g class="sc-shim">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${380 + i * 140}" y="${640 + i * 22}" width="${90 + i * 20}" height="2" fill="#f09a6b" opacity=".5"/>`).join("")}</g>` },
          { speed: 0.42, depth: 18, svg: ridge(52, 720, 30, "#1b1a33", [], 1.3) + [140, 210, 1290, 1360, 1430].map((x, i) => pine(x, 720 + (i % 2) * 10, 150 + (i % 3) * 30, "#1b1a33")).join("") },
          { speed: 0, depth: 40, svg: `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#0a0f1a"/>` + [40, 120, 1480, 1560].map((x, i) => pine(x, yAt(front, x), 300 + (i % 2) * 90, "#0a0f1a")).join("") + fireflies(26, 560, 860, 6) + grass(0, W, front, "#0a0f1a", 11, 24) },
        ],
      };
    }
    // Air terjun di hutan tropis: tebing, kabut, kanopi berlapis
    case "info":
    default: {
      const f1 = ridgePts(61, 700, 26, [], 1.6);
      const f2 = ridgePts(62, 780, 22, [], 1.4);
      const front = ridgePts(63, 862, 12, [], 0.8);
      const trees = (p: [number, number][], seed: number, h: number, c: string, step: number) => {
        const r = rng(seed);
        let g = "";
        for (let x = -40; x < W + 40; x += step + r() * step * 0.6) g += roundTree(x, yAt(p, x) + 10, h * (0.7 + r() * 0.6), c);
        return g;
      };
      return {
        sky: sky(["#0f3b3a", "#2d6e66", "#7fb8a2", "#cfe8cf", "#eef7e4"]),
        ground: "#0b2318",
        layers: [
          { speed: 0.92, depth: 4, svg: cloud(300, 180, 110, "#ffffff", 0.55, 150, 30) + cloud(1200, 240, 140, "#ffffff", 0.45, 180, 90) + birds(900, 260, 4, "#1d4a44", 55, 25) },
          { speed: 0.78, depth: 8, svg: ridge(64, 900, 12, "#5c8c7c", [{ x: 770, h: 590, w: 240 }, { x: 560, h: 260, w: 160 }]) + waterfall(770, 318, 640, 46, "#d7f1ec") + mist("fM1", 640, "#ffffff", 0.8, 5, 3) },
          { speed: 0.56, depth: 14, svg: `<path d="M-80 ${H + 60}L${f1.map(([x, y]) => `${x} ${n(Math.abs(x - 770) < 150 ? y + 40 : y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#3f7a5e"/>` + trees(f1, 7, 120, "#3f7a5e", 90) + mist("fM2", 720, "#ffffff", 0.5, 4, 5) },
          { speed: 0.3, depth: 24, svg: `<path d="M-80 ${H + 60}L${f2.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#225640"/>` + trees(f2.filter(([x]) => Math.abs(x - 770) > 200), 9, 190, "#225640", 120) },
          { speed: 0, depth: 40, svg: `<path d="M-80 ${H + 60}L${front.map(([x, y]) => `${x} ${n(y)}`).join("L")}L${W + 80} ${H + 60}Z" fill="#0b2318"/>` + `<g class="sc-sway" fill="#0b2318"><path d="M0 560q150 60 200 220q-70-60-130-50q50 60 50 170H0z"/><path d="M1600 600q-170 40-230 200q80-50 140-30q-40 50-40 130h130z"/></g>` + grass(0, W, front, "#0b2318", 13, 34) },
        ],
      };
    }
  }
}

const cacheMap = new Map<SceneKey, { html: string; ground: string; sky: string }>();

// Menghasilkan HTML pemandangan (lapisan langit + lapisan SVG) untuk satu halaman
export function renderScene(key: SceneKey) {
  const hit = cacheMap.get(key);
  if (hit) return hit;
  const s = build(key);
  const html =
    `<div class="sc-l sc-sky" data-speed="0.96" data-depth="0" style="background:${s.sky}"></div>` +
    s.layers
      .map((l) => `<div class="sc-l" data-speed="${l.speed}" data-depth="${l.depth}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" focusable="false">${l.svg}</svg></div>`)
      .join("");
  const out = { html, ground: s.ground, sky: s.sky };
  cacheMap.set(key, out);
  return out;
}
