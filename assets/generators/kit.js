// Grand Dead Aua – Asset-Kit
// Gemeinsame Bausteine für prozedurale 3D-Assets: eigene Texturen (Farbe + Normal-Map),
// Material-Buckets (Geometrie pro Material zusammengeführt = wenige Draw-Calls),
// Wände mit Öffnungen, Walmdächer und Hilfsfunktionen.
// Läuft im Browser (Canvas für Texturen) mit three.js >= r150.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);

/* ------------------------------------------------------------------ Zufall & Rauschen */
export function rng(seed = 1) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = t => t * t * (3 - 2 * t);
// kachelbares Value-Noise mit Periode p (in Gitterzellen)
export function vnoise(x, y, p, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  const w = (a, n) => ((a % n) + n) % n;
  const a = hash2(w(xi, p), w(yi, p), s), b = hash2(w(xi + 1, p), w(yi, p), s);
  const c = hash2(w(xi, p), w(yi + 1, p), s), d = hash2(w(xi + 1, p), w(yi + 1, p), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// fBm, u/v in [0,1) – kachelbar
export function fbm(u, v, base = 4, oct = 5, s = 0) {
  let sum = 0, amp = 0.5, norm = 0, f = base;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(u * f, v * f, f, s + i * 17); norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}
// 3D-Rauschen für Geometrie-Verformung (nicht kachelbar, positionsbasiert)
export function noise3(x, y, z, s = 0) {
  const n = (a, b) => vnoise(a, b, 1 << 20, s);
  return (n(x + z * 0.7, y) + n(y + 31.4, z - x * 0.3) + n(z + 11.1, x + 5.7)) / 3;
}

/* ------------------------------------------------------------------ Texturen */
export class TexPainter {
  constructor(w, h = w) {
    this.w = w; this.h = h;
    this.col = new Float32Array(w * h * 4); // RGBA 0..1
    this.hgt = new Float32Array(w * h);     // Höhe 0..1
    this.col.fill(1);
  }
  each(fn) { // fn(u,v,x,y) -> {r,g,b,a?,h?}
    const { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = fn((x + 0.5) / w, (y + 0.5) / h, x, y); const i = y * w + x;
      if (!o) continue;
      if (o.r !== undefined) { this.col[i * 4] = o.r; this.col[i * 4 + 1] = o.g; this.col[i * 4 + 2] = o.b; }
      if (o.a !== undefined) this.col[i * 4 + 3] = o.a;
      if (o.h !== undefined) this.hgt[i] = o.h;
    }
    return this;
  }
  _canvas(data) {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < data.length; i++) img.data[i] = Math.max(0, Math.min(255, Math.round(data[i] * 255)));
    ctx.putImageData(img, 0, 0); return c;
  }
  colorTexture(alpha = false) {
    const t = new THREE.CanvasTexture(this._canvas(this.col));
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    t.userData.mimeType = alpha ? 'image/png' : 'image/jpeg';
    return t;
  }
  normalTexture(strength = 2) {
    const { w, h, hgt } = this, out = new Float32Array(w * h * 4);
    const H = (x, y) => hgt[((y + h) % h) * w + ((x + w) % w)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
      // Canvas-y zeigt nach unten, Textur-v nach oben (flipY) -> dy invertieren
      const n = V3(-dx, dy, 1).normalize(); const i = (y * w + x) * 4;
      out[i] = n.x * 0.5 + 0.5; out[i + 1] = n.y * 0.5 + 0.5; out[i + 2] = n.z * 0.5 + 0.5; out[i + 3] = 1;
    }
    const t = new THREE.CanvasTexture(this._canvas(out));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg';
    return t;
  }
}
export const hex = c => { const o = new THREE.Color(c); o.convertSRGBToLinear(); return o; };
export const srgb = (c) => { const o = new THREE.Color(c); return [o.r, o.g, o.b]; };
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const mix = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------ Materialien */
// opts: tile (Meter pro Texturwiederholung für Box-Projektion) oder keepUV
export function material(name, opts) {
  const { tile = 1, keepUV = false, physical = false, ...p } = opts;
  const m = new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ name, ...p });
  m.userData.tile = tile; m.userData.keepUV = keepUV;
  return m;
}

/* ------------------------------------------------------------------ Geometrie-Buckets */
const _n = V3(), _a = V3(), _b = V3(), _c = V3();
// Welt-/lokale Box-Projektion: UV in Metern / tile
export function boxUV(g, tile) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    _a.fromBufferAttribute(p, i); _b.fromBufferAttribute(p, i + 1); _c.fromBufferAttribute(p, i + 2);
    _n.subVectors(_c, _b).cross(_a.clone().sub(_b));
    const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z);
    for (let k = 0; k < 3; k++) {
      const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k);
      let u, v;
      if (ay >= ax && ay >= az) { u = x; v = -z; } else if (ax >= az) { u = _n.x > 0 ? -z : z; v = y; } else { u = _n.z > 0 ? x : -x; v = y; }
      uv[(i + k) * 2] = u / tile; uv[(i + k) * 2 + 1] = v / tile;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Builder {
  constructor(mats) { this.mats = mats; this.b = new Map(); this.tris = 0; }
  put(geo, mat, matrix) {
    if (!this.mats[mat]) throw new Error('Material fehlt: ' + mat);
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.clearGroups();
    if (matrix) g.applyMatrix4(matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    const m = this.mats[mat];
    if (!m.userData.keepUV || !g.attributes.uv) boxUV(g, m.userData.tile);
    if (!this.b.has(mat)) this.b.set(mat, []);
    this.b.get(mat).push(g);
    return g;
  }
  // fertige Meshes, je Material eines
  build(prefix) {
    const out = [];
    for (const [mat, list] of this.b) {
      const merged = mergeGeometries(list, false);
      list.forEach(x => x.dispose());
      const g = mergeVertices(merged, 1e-4); merged.dispose();
      const m = new THREE.Mesh(g, this.mats[mat]);
      m.name = `${prefix}_${mat}`;
      const transparent = this.mats[mat].transparent || this.mats[mat].alphaTest > 0;
      m.castShadow = !this.mats[mat].transparent; m.receiveShadow = true;
      if (transparent) m.renderOrder = 1;
      this.tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      out.push(m);
    }
    return out;
  }
}

/* ------------------------------------------------------------------ Transformationen */
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V3(sx, sy, sz));
}
export const mul = (...ms) => ms.reduce((a, b) => a.clone().multiply(b));
// Matrix, die die lokale Y-Achse auf die Strecke a->b legt (Mitte)
export function along(a, b) {
  const d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return { m: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1)), len };
}
// Rahmen aus Achsen (X entlang, Y oben, Z = X × Y)
export function frame(origin, xAxis, yAxis) {
  const z = xAxis.clone().cross(yAxis);
  return new THREE.Matrix4().makeBasis(xAxis, yAxis, z).setPosition(origin);
}

/* ------------------------------------------------------------------ Formen */
export function openingPath(o, inset = 0, PathCls = THREE.Path) {
  const p = new PathCls();
  if (o.round) { p.absarc(o.u, o.v, o.r - inset, 0, Math.PI * 2, false); return p; }
  const l = o.u - o.w / 2 + inset, r = o.u + o.w / 2 - inset, b = o.v + inset, t = o.v + o.h - inset;
  if (o.arch) {
    const rr = o.w / 2 - inset, cy = o.v + o.h - o.w / 2;
    p.moveTo(l, b); p.lineTo(r, b); p.lineTo(r, cy); p.absarc(o.u, cy, rr, 0, Math.PI, false); p.lineTo(l, b);
  } else { p.moveTo(l, b); p.lineTo(r, b); p.lineTo(r, t); p.lineTo(l, t); p.lineTo(l, b); }
  return p;
}
export function ringShape(o, width, inset = 0) {
  const s = openingPath(o, inset, THREE.Shape);
  s.holes.push(openingPath(o, inset + width));
  return s;
}
export function extrude(shape, depth, curveSegments = 20) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments });
}
// Höhe der Öffnungsoberkante an Position u (für Sprossen im Bogen)
export function openingTop(o, u, inset = 0) {
  if (!o.arch) return o.v + o.h - inset;
  const r = o.w / 2 - inset, cy = o.v + o.h - o.w / 2, dx = u - o.u;
  return Math.abs(dx) >= r ? cy : cy + Math.sqrt(r * r - dx * dx);
}

/* ------------------------------------------------------------------ Wand mit Öffnungen */
// p0 -> p1 im Grundriss [x,z]; Außenseite zeigt nach (p1-p0) × oben. Außenfläche liegt auf der Linie.
export function wall(B, { p0, p1, y0, h, t = 0.3, open = [], mat = 'stucco' }) {
  const dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz);
  const F = frame(V3(p0[0], y0, p0[1]), V3(dx / L, 0, dz / L), UP);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(L, 0); s.lineTo(L, h); s.lineTo(0, h); s.lineTo(0, 0);
  for (const o of open) s.holes.push(openingPath(o));
  const g = extrude(s, t, 24); g.translate(0, 0, -t);
  B.put(g, mat, F);
  return { F, L, t, y0, h };
}

/* ------------------------------------------------------------------ Walmdach */
export function hipRoof(B, { x0, x1, z0, z1, y, pitch = 22, over = 0.55, tileW = 0.9, tileH = 1.05,
  roofMat = 'roof', capMat = 'ridge', soffitMat = 'soffit', fasciaMat = 'trimWood', tailMat = 'beam', tails = true, thick = 0.14 }) {
  const tn = Math.tan(pitch * Math.PI / 180);
  const ax = x0 - over, bx = x1 + over, az = z0 - over, bz = z1 + over, W = bx - ax, D = bz - az;
  const ye = y - over * tn, yr = ye + Math.min(W, D) / 2 * tn;
  const c = { fl: V3(ax, ye, bz), fr: V3(bx, ye, bz), br: V3(bx, ye, az), bl: V3(ax, ye, az) };
  let faces, r0, r1;
  if (W >= D) {
    r0 = V3(ax + D / 2, yr, (az + bz) / 2); r1 = V3(bx - D / 2, yr, (az + bz) / 2);
    faces = [[c.fl, c.fr, r1, r0], [c.fr, c.br, r1], [c.br, c.bl, r0, r1], [c.bl, c.fl, r0]];
  } else {
    r0 = V3((ax + bx) / 2, yr, az + W / 2); r1 = V3((ax + bx) / 2, yr, bz - W / 2);
    faces = [[c.fl, c.fr, r1], [c.fr, c.br, r0, r1], [c.br, c.bl, r0], [c.bl, c.fl, r1, r0]];
  }
  const pos = [], uv = [], spos = [];
  for (const f of faces) {
    const p0 = f[0], e = f[1].clone().sub(p0).normalize();
    const n = f[1].clone().sub(p0).cross(f[2].clone().sub(p0)).normalize();
    const sl = n.clone().cross(e).normalize();
    const tri = (a, b, cc) => {
      for (const p of [a, b, cc]) {
        pos.push(p.x, p.y, p.z);
        const d = p.clone().sub(p0); uv.push(d.dot(e) / tileW, d.dot(sl) / tileH);
      }
      for (const p of [a, cc, b]) spos.push(p.x, p.y - thick, p.z); // Unterseite, umgekehrt
    };
    tri(f[0], f[1], f[2]); if (f.length === 4) tri(f[0], f[2], f[3]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); B.put(g, roofMat);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3));
  sg.computeVertexNormals(); B.put(sg, soffitMat);
  // First- und Gratziegel
  const cap = (a, b) => {
    const { m, len } = along(a, b);
    const cg = new THREE.CylinderGeometry(0.11, 0.11, len, 10, 1, true);
    const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * len / 0.42);
    B.put(cg, capMat, mul(T(0, 0.03, 0), m));
  };
  if (r0.distanceTo(r1) > 0.01) cap(r0, r1);
  if (W >= D) { cap(c.fl, r0); cap(c.bl, r0); cap(c.fr, r1); cap(c.br, r1); }
  else { cap(c.fl, r1); cap(c.fr, r1); cap(c.bl, r0); cap(c.br, r0); }
  // Traufe: Stirnbrett, Ziegel-Traufrolle, Sparrenköpfe
  const edges = [[c.fl, c.fr], [c.fr, c.br], [c.br, c.bl], [c.bl, c.fl]];
  for (const [a, b] of edges) {
    const L = a.distanceTo(b), e = b.clone().sub(a).normalize(), o = e.clone().cross(UP).normalize();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const F = frame(mid, e, UP);
    B.put(new THREE.BoxGeometry(L + 0.02, 0.2, 0.05), fasciaMat, mul(F, T(0, -thick / 2 - 0.02, -0.02)));
    if (tails && over > 0.3) {
      const dir = o.clone().multiplyScalar(over).add(V3(0, ye - y, 0)).normalize();
      const Y = dir.clone().cross(e);
      for (let t = over + 0.35; t < L - over - 0.3; t += 0.6) {
        const p = a.clone().add(e.clone().multiplyScalar(t)).add(o.clone().multiplyScalar(-over / 2 + 0.02));
        p.y = (y + ye) / 2 - thick - 0.07;
        const M = new THREE.Matrix4().makeBasis(e, Y, dir).setPosition(p);
        B.put(new THREE.BoxGeometry(0.08, 0.14, over + 0.08), tailMat, M);
      }
    }
  }
  return { ye, yr };
}

/* ------------------------------------------------------------------ verformte Kugel (Büsche, Kronen) */
export function blob(r, detail = 2, amp = 0.25, seed = 0, sx = 1, sy = 1, sz = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position, v = V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = noise3(v.x * 2.2 + seed, v.y * 2.2, v.z * 2.2, seed);
    v.multiplyScalar(1 + (n - 0.5) * 2 * amp); v.x *= sx; v.y *= sy; v.z *= sz;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  const m = mergeVertices(g); m.computeVertexNormals();
  return m;
}
// Box mit Rundung durch Rauschen (Hecken)
export function hedgeBox(w, h, d, seed = 0, amp = 0.08) {
  const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 4), Math.ceil(h * 4), Math.ceil(d * 4));
  const p = g.attributes.position, v = V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // Kanten runden
    const k = 0.18;
    const cx = Math.sign(v.x) * Math.max(0, Math.abs(v.x) - (w / 2 - k)), cy = Math.max(0, v.y - (h / 2 - k)), cz = Math.sign(v.z) * Math.max(0, Math.abs(v.z) - (d / 2 - k));
    const c2 = Math.hypot(cx, cy, cz);
    if (c2 > k) { const f = k / c2; v.x -= cx * (1 - f); v.y -= cy * (1 - f); v.z -= cz * (1 - f); }
    const n = noise3(v.x * 3 + seed, v.y * 3, v.z * 3, seed) - 0.5;
    const len = v.length() || 1; v.addScaledVector(v.clone().divideScalar(len), n * amp * 2);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.translate(0, h / 2, 0);
  return g;
}
