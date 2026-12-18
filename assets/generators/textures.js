// Grand Dead Aua – eigene, prozedural gemalte Texturen (keine Fremddateien).
// Jede Funktion liefert { map, normalMap? } als three.js-Texturen.
import * as THREE from 'three';
import { TexPainter, fbm, vnoise, rng, srgb, clamp01, mix } from './kit.js';

const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const frac = x => x - Math.floor(x);
const cell = (x, y, s) => { // Zufallswert pro Zelle
  let h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(s | 0, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const tint = (c, k) => ({ r: c[0] * k, g: c[1] * k, b: c[2] * k });

/** Kalkputz (Stucco) – leicht wolkig, Kellenstruktur */
export function stucco(base = '#efe6d6', size = 512, seed = 3) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const cloud = fbm(u, v, 3, 4, seed), trowel = fbm(u, v, 10, 4, seed + 9), grain = fbm(u, v, 64, 2, seed + 4);
    const k = 0.93 + (cloud - 0.5) * 0.12 + (grain - 0.5) * 0.08;
    const dirt = sstep(0.62, 0.8, fbm(u, v, 2, 3, seed + 40)) * 0.06;
    return { ...tint(c, k - dirt), h: trowel * 0.6 + grain * 0.4 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(3) };
}

/** Mönch-Nonne-Tonziegel (spanisch), 4 Spalten × 3 Reihen pro Kachel */
export function barrelTiles(size = 1024, seed = 11) {
  const P = new TexPainter(size), cols = 4, rows = 3;
  P.each((u, vv) => {
    const v = 1 - vv; // Textur-v (0 = Traufe)
    const cu = u * cols, cv = v * rows, ci = Math.floor(cu), cj = Math.floor(cv), fx = frac(cu), fy = frac(cv);
    const prof = Math.pow(Math.abs(Math.cos(Math.PI * fx)), 0.7); // Wölbung (1 = Mönch oben, 0 = Rinne)
    const isCap = prof > 0.5;
    const r = cell(ci * 2 + (isCap ? 1 : 0), cj, seed);
    const base = [0.70 + (r - 0.5) * 0.16, 0.36 + (cell(ci, cj, seed + 1) - 0.5) * 0.1, 0.21 + (r - 0.5) * 0.06];
    if (r > 0.9) { base[0] *= 0.78; base[1] *= 0.72; base[2] *= 0.7; } // gebrannte, dunkle Ziegel
    const n = fbm(u, v, 16, 4, seed + 5), spots = sstep(0.68, 0.78, fbm(u, v, 24, 3, seed + 7));
    let k = (0.62 + 0.42 * prof) * (0.92 + (n - 0.5) * 0.25);
    const lip = sstep(0.86, 0.97, fy);       // Schatten unter der nächsten Reihe
    k *= 1 - lip * 0.55;
    const edge = 1 - sstep(0.0, 0.05, fy);    // Unterkante hell
    k *= 1 + edge * 0.12;
    const col = { r: base[0] * k, g: base[1] * k, b: base[2] * k };
    // Flechten / Kalkspuren
    col.r = mix(col.r, 0.62, spots * 0.35); col.g = mix(col.g, 0.6, spots * 0.35); col.b = mix(col.b, 0.5, spots * 0.35);
    return { ...col, h: prof * 0.7 + (1 - fy) * 0.18 - lip * 0.25 + n * 0.05 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(6) };
}

/** Firstziegel (Querbänder alle 0,42 m) */
export function ridgeTiles(size = 256, seed = 2) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const fy = frac(v), n = fbm(u, v, 8, 4, seed), r = cell(Math.floor(v), 0, seed);
    const k = (0.85 + (n - 0.5) * 0.3) * (1 - sstep(0.88, 0.98, fy) * 0.5);
    return { r: (0.66 + r * 0.08) * k, g: 0.33 * k, b: 0.2 * k, h: 1 - sstep(0.85, 1, fy) };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(4) };
}

/** Holzmaserung (Balken, Sparren, Untersicht) */
export function wood(base = '#6b4429', size = 512, seed = 21) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const warp = fbm(u, v, 3, 4, seed) * 5;
    const ring = frac(v * 14 + warp + fbm(u, v, 8, 2, seed + 3) * 0.6);
    const grain = sstep(0.0, 0.5, ring) * (1 - sstep(0.6, 1, ring));
    const fiber = fbm(u * 0.2, v * 6, 32, 2, seed + 8);
    const k = 0.75 + grain * 0.25 + (fiber - 0.5) * 0.2;
    return { ...tint(c, k), h: grain * 0.5 + fiber * 0.5 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(2) };
}

/** Senkrechte Bretter mit Fugen (Türen, Garagentor) – 4 Bretter pro Kachel */
export function planks(base = '#5a3520', size = 512, seed = 31) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const bu = u * 4, bi = Math.floor(bu), fx = frac(bu);
    const r = cell(bi, 0, seed);
    const warp = fbm(u, v, 3, 3, seed + bi) * 3;
    const ring = frac(u * 30 + warp + r * 5);
    const grain = sstep(0.0, 0.45, ring) * (1 - sstep(0.55, 1, ring));
    const seam = sstep(0.0, 0.03, fx) * (1 - sstep(0.97, 1, fx));
    const k = (0.78 + grain * 0.22 + (r - 0.5) * 0.16) * (0.35 + 0.65 * seam);
    return { ...tint(c, k), h: seam * 0.8 + grain * 0.2 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(5) };
}

/** Beton (Einfahrt, Gehweg, Bordstein) */
export function concrete(base = '#c9c4ba', size = 512, seed = 41) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const n = fbm(u, v, 4, 5, seed), g = fbm(u, v, 96, 2, seed + 2), stain = sstep(0.6, 0.85, fbm(u, v, 2, 3, seed + 6));
    const pore = vnoise(u * 180, v * 180, 180, seed + 9) > 0.93 ? 0.75 : 1;
    const k = (0.9 + (n - 0.5) * 0.14 + (g - 0.5) * 0.12 - stain * 0.08) * pore;
    return { ...tint(c, k), h: g * 0.7 + (pore < 1 ? 0 : 0.3) };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(1.5) };
}

/** Asphalt */
export function asphalt(size = 512, seed = 51) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const n = fbm(u, v, 6, 4, seed), agg = vnoise(u * 220, v * 220, 220, seed + 1);
    const k = 0.2 + (n - 0.5) * 0.05 + (agg > 0.8 ? (agg - 0.8) * 0.9 : 0);
    return { r: k, g: k, b: k * 1.04, h: agg };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(2) };
}

/** Sandstein-Pflaster im Läuferverband (Kachel 1,2 m: 4 × 8 Steine) */
export function pavers(size = 512, seed = 61) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const row = Math.floor(v * 8), off = row % 2 ? 0.5 : 0, cu = u * 4 + off, ci = Math.floor(cu);
    const fx = frac(cu), fy = frac(v * 8), r = cell(ci % 4, row, seed);
    const j = Math.min(sstep(0, 0.04, fx), sstep(0, 0.04, 1 - fx), sstep(0, 0.08, fy), sstep(0, 0.08, 1 - fy));
    const n = fbm(u, v, 12, 4, seed + 3);
    const stone = [0.78 + (r - 0.5) * 0.12, 0.68 + (r - 0.5) * 0.1, 0.55 + (r - 0.5) * 0.1];
    const k = (0.9 + (n - 0.5) * 0.2);
    const sand = [0.55, 0.5, 0.42];
    return { r: mix(sand[0], stone[0] * k, j), g: mix(sand[1], stone[1] * k, j), b: mix(sand[2], stone[2] * k, j), h: j * 0.8 + n * 0.2 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(4) };
}

/** Saltillo-Terrakottafliesen (Kachel 1,2 m: 4 × 4) */
export function saltillo(size = 512, seed = 71) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const ci = Math.floor(u * 4), cj = Math.floor(v * 4), fx = frac(u * 4), fy = frac(v * 4), r = cell(ci, cj, seed);
    const j = Math.min(sstep(0, 0.035, fx), sstep(0, 0.035, 1 - fx), sstep(0, 0.035, fy), sstep(0, 0.035, 1 - fy));
    const n = fbm(u, v, 8, 4, seed + 1), blot = sstep(0.55, 0.75, fbm(u, v, 6, 3, seed + ci * 3 + cj));
    const k = 0.88 + (n - 0.5) * 0.2 - blot * 0.12;
    const t = [(0.74 + r * 0.08) * k, (0.42 + r * 0.05) * k, 0.26 * k];
    return { r: mix(0.6, t[0], j), g: mix(0.57, t[1], j), b: mix(0.52, t[2], j), h: j * 0.7 + n * 0.3 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(3) };
}

/** Rasen (kalifornisch, leicht trocken) */
export function grass(size = 1024, seed = 81) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const big = fbm(u, v, 3, 4, seed), blade = fbm(u, v * 0.5, 128, 2, seed + 2), mid = fbm(u, v, 24, 3, seed + 3);
    const dry = sstep(0.58, 0.78, big);
    const g = [mix(0.22, 0.42, dry), mix(0.40, 0.42, dry), mix(0.13, 0.2, dry)];
    const k = 0.7 + blade * 0.45 + (mid - 0.5) * 0.2;
    return { ...tint(g, k), h: blade };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(4) };
}

/** Rindenmulch für Beete */
export function mulch(size = 512, seed = 91) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const a = fbm(u * 1, v * 3, 24, 3, seed), b = fbm(u * 3, v, 24, 3, seed + 1), n = Math.max(a, b);
    const k = 0.4 + n * 0.55;
    return { r: 0.42 * k, g: 0.26 * k, b: 0.16 * k, h: n };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(5) };
}

/** Laub (Hecken, Büsche) */
export function foliage(base = '#3f6b2a', size = 512, seed = 101) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const l1 = vnoise(u * 60, v * 60, 60, seed), l2 = vnoise(u * 110, v * 110, 110, seed + 1);
    const leaf = Math.max(l1, l2 * 0.95), gap = sstep(0.35, 0.5, leaf);
    const k = (0.35 + gap * 0.75) * (0.9 + (fbm(u, v, 4, 3, seed + 3) - 0.5) * 0.4);
    return { ...tint(c, k), h: leaf };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(6) };
}

/** Poolmosaik (Glasmosaik 2,5 cm) */
export function poolMosaic(size = 512, seed = 111) {
  const P = new TexPainter(size), n = 24;
  P.each((u, v) => {
    const ci = Math.floor(u * n), cj = Math.floor(v * n), fx = frac(u * n), fy = frac(v * n), r = cell(ci, cj, seed);
    const j = Math.min(sstep(0, 0.1, fx), sstep(0, 0.1, 1 - fx), sstep(0, 0.1, fy), sstep(0, 0.1, 1 - fy));
    const t = [0.05 + r * 0.12, 0.35 + r * 0.25, 0.55 + r * 0.25];
    return { r: mix(0.85, t[0], j), g: mix(0.87, t[1], j), b: mix(0.86, t[2], j), h: j };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(3) };
}

/** Palmenstamm: Fasern + Blattnarben-Ringe (v in Metern, u rundum) */
export function palmTrunk(size = 512, seed = 121) {
  const P = new TexPainter(size / 2, size);
  P.each((u, vv) => {
    const v = 1 - vv;
    const fiber = fbm(u * 8, v, 16, 3, seed), ringP = frac(v * 9 + fbm(u, v, 4, 2, seed + 1) * 0.4);
    const ring = sstep(0.75, 0.92, ringP) * (1 - sstep(0.92, 1, ringP));
    const k = (0.62 + fiber * 0.35) * (1 - ring * 0.45);
    return { r: 0.56 * k, g: 0.5 * k, b: 0.42 * k, h: fiber * 0.4 + (1 - ring) * 0.6 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(4) };
}

/** Rock aus vertrockneten Wedeln (Washingtonia), mit ausgefranster Unterkante */
export function deadFronds(size = 512, seed = 131) {
  const P = new TexPainter(size);
  P.each((u, vv) => {
    const v = 1 - vv;
    const strand = fbm(u * 1, v * 0.1, 48, 3, seed), cut = 0.12 + vnoise(u * 90, 0, 90, seed + 2) * 0.3;
    const k = 0.45 + strand * 0.6;
    return { r: 0.62 * k, g: 0.5 * k, b: 0.33 * k, a: v > cut ? 1 : 0, h: strand };
  });
  return { map: P.colorTexture(true), normalMap: P.normalTexture(4) };
}

/** Fächerpalmenblatt (radial, mit Alpha) */
export function fanLeaf(size = 512, seed = 141) {
  const P = new TexPainter(size);
  P.each((u, vv) => {
    const x = u - 0.5, y = (1 - vv) - 0.5, r = Math.hypot(x, y) * 2, a = Math.atan2(y, x);
    if (r > 1) return { r: 0, g: 0, b: 0, a: 0, h: 0 };
    const seg = frac(a / (Math.PI * 2) * 64), d = Math.abs(seg - 0.5) * 2;
    const split = 0.5, tipR = 0.93 + vnoise(a * 10.2, 0, 64, seed) * 0.07;
    let alpha = 1;
    if (r > split) alpha = d < 1 - sstep(split, tipR, r) * 0.85 ? 1 : 0;
    if (r > tipR) alpha = 0;
    const yellow = sstep(0.75, 1, r) * 0.3;
    const k = 0.75 + (1 - d) * 0.3 - r * 0.15;
    return { r: mix(0.22, 0.45, yellow) * k, g: mix(0.42, 0.42, yellow) * k, b: 0.17 * k, a: alpha, h: 1 - d };
  });
  return { map: P.colorTexture(true), normalMap: P.normalTexture(3) };
}

/** Fiederblatt (Königspalme, Paradiesvogel-artige Wedel) */
export function pinnateLeaf(size = 512, seed = 151) {
  const P = new TexPainter(size);
  P.each((u, vv) => {
    const v = 1 - vv, d = Math.abs(u - 0.5) * 2;
    if (d < 0.03) return { r: 0.45, g: 0.48, b: 0.22, a: 1, h: 1 };
    const reach = Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.05)), 0.6) * 0.97;
    const phase = frac(v * 46 - d * 2.2), on = phase < 0.42 && d < reach;
    const k = 0.7 + (1 - Math.abs(phase / 0.42 - 0.5) * 2) * 0.35;
    return { r: 0.2 * k, g: 0.4 * k, b: 0.15 * k, a: on ? 1 : 0, h: on ? 1 - Math.abs(phase / 0.42 - 0.5) * 2 : 0 };
  });
  return { map: P.colorTexture(true), normalMap: P.normalTexture(3) };
}

/** Stoff (Vorhänge, Polster, Sonnenschirm) */
export function fabric(base = '#e9e0cf', size = 256, seed = 161) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const w = (Math.sin(u * Math.PI * 2 * 64) * Math.sin(v * Math.PI * 2 * 64)) * 0.5 + 0.5;
    const k = 0.88 + w * 0.12 + (fbm(u, v, 8, 2, seed) - 0.5) * 0.08;
    return { ...tint(c, k), h: w };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(1.5) };
}

/** Basketballnetz (Rauten, Alpha) */
export function net(size = 256) {
  const P = new TexPainter(size);
  P.each((u, v) => {
    const a = frac(u * 12 + v * 4), b = frac(u * 12 - v * 4);
    const on = a < 0.12 || b < 0.12;
    return { r: 0.95, g: 0.95, b: 0.95, a: on ? 1 : 0 };
  });
  return { map: P.colorTexture(true) };
}

/** Hausnummer als handbemalte Talavera-Fliese */
export function numberTile(text = '1427') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#1d3f8f'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 228);
  g.strokeStyle = '#d8a128'; g.lineWidth = 5; g.strokeRect(32, 32, 448, 192);
  g.fillStyle = '#1d3f8f';
  for (const [x, y] of [[48, 48], [464, 48], [48, 208], [464, 208]]) {
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 6, 3, a, 0, Math.PI * 2); } g.fill();
  }
  g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg';
  return { map: t };
}

/** Lüftungsgitter der Klimaanlage / Metallrippen */
export function grille(size = 256) {
  const P = new TexPainter(size);
  P.each((u, v) => { const s = frac(u * 40); const on = s < 0.5; return { r: on ? 0.55 : 0.2, g: on ? 0.56 : 0.2, b: on ? 0.57 : 0.21, h: on ? 1 : 0 }; });
  return { map: P.colorTexture(), normalMap: P.normalTexture(4) };
}

/** Kies / Decomposed Granite */
export function gravel(base = '#c9ab84', size = 512, seed = 171) {
  const c = srgb(base), P = new TexPainter(size);
  P.each((u, v) => {
    const a = vnoise(u * 140, v * 140, 140, seed), b = vnoise(u * 60, v * 60, 60, seed + 1), n = fbm(u, v, 4, 3, seed + 2);
    const stone = Math.max(a, b * 0.9), k = 0.72 + stone * 0.38 + (n - 0.5) * 0.15;
    const r = cell(Math.floor(u * 140), Math.floor(v * 140), seed);
    const tintK = r > 0.85 ? 0.75 : r < 0.08 ? 1.12 : 1;
    return { ...tint(c, k * tintK), h: stone };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(5) };
}

/** Bruchstein-Mauerwerk (Stützmauern, Torpfeiler) – Kachel 2 m */
export function fieldstone(size = 1024, seed = 181) {
  const P = new TexPainter(size), N = 9, pts = [];
  const R = rng(seed);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([(i + 0.15 + R() * 0.7) / N, (j + 0.15 + R() * 0.7) / N, R()]);
  P.each((u, v) => {
    let d1 = 9, d2 = 9, id = 0;
    const ci = Math.floor(u * N), cj = Math.floor(v * N);
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      const i = ci + ox, j = cj + oy, wi = (i + N) % N, wj = (j + N) % N, [px, py, r] = pts[wj * N + wi];
      const dx = u - (px + (i - wi) / N), dy = (v - (py + (j - wj) / N)) * 1.35, d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; id = r; } else if (d < d2) d2 = d;
    }
    const edge = Math.sqrt(d2) - Math.sqrt(d1), mortar = 1 - sstep(0.006, 0.02, edge);
    const n = fbm(u, v, 12, 4, seed + 3);
    const st = [0.62 + id * 0.18, 0.55 + id * 0.15, 0.45 + id * 0.12], k = 0.8 + (n - 0.5) * 0.4;
    return { r: mix(st[0] * k, 0.72, mortar), g: mix(st[1] * k, 0.69, mortar), b: mix(st[2] * k, 0.63, mortar), h: (1 - mortar) * (0.6 + Math.min(edge * 6, 0.4)) + n * 0.1 };
  });
  return { map: P.colorTexture(), normalMap: P.normalTexture(7) };
}

/** Bananenblatt (ganzrandig mit Einrissen) */
export function bananaLeaf(size = 512, seed = 191) {
  const P = new TexPainter(size);
  P.each((u, vv) => {
    const v = 1 - vv, d = Math.abs(u - 0.5) * 2, w = Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.02)), 0.55);
    const vein = frac(v * 38 - d * 1.5), tear = vnoise(v * 30, 0, 30, seed) > 0.72 && d > 0.3 && Math.abs(vein - 0.5) < 0.06;
    const on = d < w * 0.97 && !tear;
    if (d < 0.025) return { r: 0.55, g: 0.66, b: 0.3, a: 1, h: 1 };
    const k = 0.75 + (1 - Math.abs(vein - 0.5) * 2) * 0.12 + (1 - d) * 0.15, brown = sstep(0.85, 1, d / Math.max(w, 0.01)) * 0.3;
    return { r: mix(0.25, 0.5, brown) * k, g: mix(0.52, 0.42, brown) * k, b: 0.16 * k, a: on ? 1 : 0, h: vein };
  });
  return { map: P.colorTexture(true), normalMap: P.normalTexture(2) };
}

/** Schild mit eingelegten Buchstaben (Eingang der Wohnanlage) */
export function signPlate(text = 'AUA HEIGHTS', sub = 'PRIVATE COMMUNITY · EST. 2026') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#d9c7a4'); grd.addColorStop(1, '#c4ae86');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#8a6b3e'; g.lineWidth = 6; g.strokeRect(18, 18, 988, 220);
  g.fillStyle = '#2b2219'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 118px Georgia, serif'; g.fillText(text, 512, 112);
  g.font = '34px Georgia, serif'; g.fillText(sub, 512, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg';
  return { map: t };
}

export { rng };
