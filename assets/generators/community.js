// Grand Dead Aua – Asset: erhöhte, bewachte Wohnanlage "Aua Heights" (Los Angeles)
// Plateau 4 m über Gelände mit Bruchstein-Stützmauern, Rampe, Torhaus mit Schranken und
// schmiedeeisernen Toren, Palmenallee, Wendehammer mit Brunnen, Tennisplatz und Park.
// Sechs Häuser aus house_la.js, jedes mit eigener Fassadenfarbe, Gartenstil und Ausstattung.
//
// Koordinaten: Meter, Y oben. Boulevard läuft entlang X (z = 0), Einfahrt im Westen (-X).
// Plateau: x -52..60, z -40..40, Oberkante y = 4. Rampe: x -86..-52.
import * as THREE from 'three';
import { Builder, material, T, mul, V3, hipRoof, blob, hedgeBox, rng, extrude } from './kit.js';
import * as TX from './textures.js';
import { buildHouseLA, createHouseLib } from './house_la.js';

export const PL = 4;                 // Plateauhöhe
const X0 = -52, X1 = 60, Z0 = -40, Z1 = 40;
const ROAD = 4.2, WALK = 6.0;        // Fahrbahnrand / Grundstücksgrenze (|z|)
const CUL = { x: 48, r: 10, island: 4.5 };

export const HOUSES = [
  // Nordseite (Blick nach +Z)
  { slot: [-37, 'N'], houseNumber: '101', seed: 11, garden: 'lawn' },
  { slot: [-12, 'N'], houseNumber: '103', seed: 23, garden: 'desert', mirror: true, stucco: 0xf3dcc0, roofTint: 0xd9c2b0, door: 0x3f7472, frame: 0x3a2a1e, balcony: false, pool: { x0: -5.5, x1: 0.5, z0: -15, z1: -12 } },
  { slot: [13, 'N'], houseNumber: '105', seed: 37, garden: 'tropical', stucco: 0xfbd5cc, garageDoor: 0xfff6ee, trim: 0xf2e6d8, frontWall: true, hoop: false, pool: { x0: -7.5, x1: 2.6, z0: -14.4, z1: -12.2 } },
  // Südseite (Blick nach -Z)
  { slot: [-37, 'S'], houseNumber: '102', seed: 41, garden: 'mediterranean', stucco: 0xf6e8c6, chimney: false, frontWall: true, hoop: false, door: 0x4a3326 },
  { slot: [-12, 'S'], houseNumber: '104', seed: 53, garden: 'lawn', mirror: true, stucco: 0xf8d8b8, trim: 0xd4c0a0, pergola: false, roofTint: 0xf0d8c8, pool: { x0: -3.5, x1: 2.8, z0: -16.2, z1: -11.4 } },
  { slot: [13, 'S'], houseNumber: '106', seed: 67, garden: 'desert', stucco: 0xfdfbf6, frame: 0x2f4536, door: 0x2f4536, garageDoor: 0xe8e2d6, mirror: true, hoop: false },
];

export function buildCommunity() {
  const R = rng(4711), rr = (a, b) => a + (b - a) * R();
  const lib = createHouseLib();
  const stoneT = TX.fieldstone(), signT = TX.signPlate('AUA HEIGHTS', 'PRIVATE GATED COMMUNITY');
  const M = {
    ...lib.base,
    fieldstone: material('FieldstoneWall', { ...stoneT, roughness: 0.95, tile: 2.4 }),
    sign: material('SignPlate', { ...signT, roughness: 0.6, keepUV: true }),
    court: material('CourtSurface', { ...lib.base.concrete.map ? { map: lib.base.concrete.map } : {}, color: 0x4f8f6a, roughness: 0.85, tile: 3 }),
    courtOut: material('CourtSurfaceOuter', { map: lib.base.concrete.map, color: 0x6c7fa6, roughness: 0.85, tile: 3 }),
    courtLine: material('CourtLine', { color: 0xf4f4f0, roughness: 0.7 }),
    chainLink: material('ChainLinkFence', { map: lib.base.net.map, color: 0x3a4a3a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.5, tile: 1.0 }),
    stuccoW: lib.derive('stucco', 0xf3ead8),
  };
  const C = new Builder(M), V = new Builder(M), S = new Builder(M);   // Anlage, Vegetation, Umgebung
  const dyns = [];
  const dyn = (name, matrix, meta) => { const B = new Builder(M); dyns.push({ name, matrix, B, meta }); return B; };
  const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cyl = (a, b, h, s = 12, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
  const box = (B, m, x0, y0, z0, x1, y1, z1) => B.put(Box(x1 - x0, y1 - y0, z1 - z0), m, T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const colliders = [];
  const col = (name, min, max, extra = {}) => colliders.push({ name, min, max, ...extra });

  /* ============================================================ Umgebung (Gelände unten) */
  box(S, 'grass', -140, -0.3, -110, 150, 0, 110);
  box(S, 'concrete', -140, 0, -5.6, -86, 0.02, 5.6);
  box(S, 'asphalt', -140, 0.02, -4.2, -86, 0.04, 4.2);

  /* ============================================================ Plateau + Stützmauern */
  { // Rasen des Plateaus mit Aussparung für Boulevard und Wendehammer
    const xa = X0 + 0.8, xb = X1 - 0.8, cx = CUL.x, r = CUL.r, th = Math.asin(ROAD / r), N = 28;
    const poly = pts => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); C.put(extrude(sh, 0.48), 'grass', T(0, PL - 0.5, 0, -Math.PI / 2)); };
    const arc = (a0, a1, sgn = 1) => Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / N; return [cx + r * Math.cos(a), sgn * r * Math.sin(a)]; });
    for (const sgn of [-1, 1]) poly([[xa, sgn * ROAD], ...arc(Math.PI + th, 2 * Math.PI - th, -sgn).map(([x, z]) => [x, z]), [xb, sgn * ROAD], [xb, sgn * (Z1 - 0.8)], [xa, sgn * (Z1 - 0.8)]]);
    poly([...arc(-th, th), [xb, ROAD], [xb, -ROAD]]);
  }
  const retain = (x0, z0, x1, z1) => { box(C, 'fieldstone', x0, -0.2, z0, x1, PL, z1); };
  retain(X0, Z0, X1, Z0 + 0.8); retain(X0, Z1 - 0.8, X1, Z1); retain(X1 - 0.8, Z0, X1, Z1);
  retain(X0, Z0, X0 + 0.8, -5.6); retain(X0, 5.6, X0 + 0.8, Z1);
  // Abdeckplatten
  box(C, 'stone', X0 - 0.15, PL, Z0 - 0.15, X1 + 0.15, PL + 0.12, Z0 + 0.95);
  box(C, 'stone', X0 - 0.15, PL, Z1 - 0.95, X1 + 0.15, PL + 0.12, Z1 + 0.15);
  box(C, 'stone', X1 - 0.95, PL, Z0, X1 + 0.15, PL + 0.12, Z1);
  box(C, 'stone', X0 - 0.15, PL, Z0, X0 + 0.95, PL + 0.12, -5.6);
  box(C, 'stone', X0 - 0.15, PL, 5.6, X0 + 0.95, PL + 0.12, Z1);
  // Strebepfeiler an der Außenseite
  for (let x = X0 + 6; x < X1 - 2; x += 8) for (const z of [Z0 - 0.35, Z1 + 0.35]) box(C, 'fieldstone', x - 0.6, -0.2, z - 0.35, x + 0.6, PL - 0.4, z + 0.35);
  for (let z = Z0 + 6; z < Z1 - 2; z += 8) { box(C, 'fieldstone', X1 - 0.05, -0.2, z - 0.6, X1 + 0.65, PL - 0.4, z + 0.6); if (Math.abs(z) > 8) box(C, 'fieldstone', X0 - 0.65, -0.2, z - 0.6, X0 + 0.05, PL - 0.4, z + 0.6); }
  col('plateau', [X0, 0, Z0], [X1, PL, Z1], { ground: true });

  /* ============================================================ Rampe (Steigung 12,5 %) */
  {
    const xa = -86, xb = X0;
    const rs = new THREE.Shape(); rs.moveTo(xa, -0.3); rs.lineTo(xb + 0.8, -0.3); rs.lineTo(xb + 0.8, PL - 0.12); rs.lineTo(xb, PL - 0.12); rs.lineTo(xa, 0.04); rs.lineTo(xa, -0.3);
    const g = extrude(rs, 8.4); g.translate(0, 0, -4.2); C.put(g, 'asphalt');
    for (const sgn of [-1, 1]) {
      const ss = new THREE.Shape(); ss.moveTo(xa, 0.02); ss.lineTo(xb + 0.8, PL - 0.1); ss.lineTo(xb + 0.8, PL + 0.04); ss.lineTo(xa, 0.18); ss.lineTo(xa, 0.02);
      const sw = extrude(ss, 1.4); sw.translate(0, 0, sgn > 0 ? 4.2 : -5.6); C.put(sw, 'concrete');
      const ws = new THREE.Shape(); ws.moveTo(xa, -0.2); ws.lineTo(xb + 0.8, -0.2); ws.lineTo(xb + 0.8, PL + 0.95); ws.lineTo(xa, 1.0); ws.lineTo(xa, -0.2);
      const wg = extrude(ws, 0.5); wg.translate(0, 0, sgn > 0 ? 5.6 : -6.1); C.put(wg, 'fieldstone');
      const cs = new THREE.Shape(); cs.moveTo(xa, 1.0); cs.lineTo(xb + 0.8, PL + 0.95); cs.lineTo(xb + 0.8, PL + 1.05); cs.lineTo(xa, 1.1); cs.lineTo(xa, 1.0);
      const cg = extrude(cs, 0.66); cg.translate(0, 0, sgn > 0 ? 5.52 : -6.18); C.put(cg, 'stone');
    }
    col('ramp', [xa, 0, -4.2], [xb, PL, 4.2], { ramp: { from: [xa, 0.04, 0], to: [xb, PL - 0.12, 0] } });
    // Monumentmauern mit Schild am Fuß der Rampe
    for (const sgn of [-1, 1]) {
      box(C, 'fieldstone', -92, 0, sgn * 6.2 - 0.4, -86.3, 1.5, sgn * 6.2 + 0.4);
      box(C, 'stone', -92.15, 1.5, sgn * 6.2 - 0.5, -86.15, 1.62, sgn * 6.2 + 0.5);
      box(C, 'fieldstone', -92.6, 0, sgn * 10.5 - 2.4, -91.8, 1.2, sgn * 6.2 + sgn * 0.4);
      for (const x of [-92, -86.3]) { box(C, 'stuccoW', x - 0.35, 0, sgn * 6.2 - 0.45, x + 0.35, 2.1, sgn * 6.2 + 0.45); box(C, 'stone', x - 0.42, 2.1, sgn * 6.2 - 0.52, x + 0.42, 2.22, sgn * 6.2 + 0.52); }
    }
    C.put(Box(4.6, 1.15, 0.02), 'sign', T(-89.15, 0.78, 6.2 - 0.42, 0, Math.PI, 0));
    C.put(Box(4.6, 1.15, 0.02), 'sign', T(-89.15, 0.78, -6.2 + 0.42));
    col('signN', [-92.6, 0, -12.9], [-86, 1.6, -5.8]); col('signS', [-92.6, 0, 5.8], [-86, 1.6, 12.9]);
  }

  /* ============================================================ Straßen, Bordsteine, Gehwege */
  box(C, 'asphalt', X0, PL - 0.3, -ROAD, CUL.x, PL - 0.12, ROAD);
  { // Wendehammer
    const s = new THREE.Shape(); s.absarc(0, 0, CUL.r, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, CUL.island, 0, Math.PI * 2, true); s.holes.push(h);
    C.put(extrude(s, 0.18, 64), 'asphalt', T(CUL.x, PL - 0.3, 0, -Math.PI / 2));
    const curbRing = (r0, r1, y1, m) => { const a = new THREE.Shape(); a.absarc(0, 0, r1, 0, Math.PI * 2, false); const b = new THREE.Path(); b.absarc(0, 0, r0, 0, Math.PI * 2, true); a.holes.push(b); C.put(extrude(a, y1 - (PL - 0.3), 64), m, T(CUL.x, PL - 0.3, 0, -Math.PI / 2)); };
    curbRing(CUL.island - 0.2, CUL.island, PL + 0.04, 'concrete');
    // Gehweg um den Wendehammer (außen)
    const w = new THREE.Shape(); w.absarc(0, 0, CUL.r + 1.8, -Math.PI / 2 + 0.6, Math.PI / 2 - 0.6, false);
    w.absarc(0, 0, CUL.r, Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6, true);
    C.put(extrude(w, 0.34, 48), 'concrete', T(CUL.x, PL - 0.3, 0, -Math.PI / 2));
    // Insel: Rasen, Brunnen
    const isl = new THREE.Shape(); isl.absarc(0, 0, CUL.island - 0.2, 0, Math.PI * 2, false);
    C.put(extrude(isl, 0.32, 48), 'grass', T(CUL.x, PL - 0.3, 0, -Math.PI / 2));
    const fx = CUL.x, y = PL + 0.02;
    C.put(Cyl(2.6, 2.7, 0.6, 40), 'stone', T(fx, y + 0.3, 0));
    C.put(Cyl(2.35, 2.35, 0.02, 40), 'water', T(fx, y + 0.52, 0));
    C.put(Cyl(0.35, 0.5, 1.6, 16), 'stone', T(fx, y + 1.1, 0));
    C.put(new THREE.LatheGeometry([[0.1, 0], [0.6, 0.1], [1.15, 0.35], [1.2, 0.45], [1.05, 0.45], [0.55, 0.2], [0.1, 0.2]].map(([a, b]) => new THREE.Vector2(a, b)), 32), 'stone', T(fx, y + 1.9, 0));
    C.put(Cyl(1.05, 1.05, 0.02, 32), 'water', T(fx, y + 2.3, 0));
    C.put(Cyl(0.12, 0.2, 0.8, 12), 'stone', T(fx, y + 2.7, 0));
    C.put(new THREE.LatheGeometry([[0.05, 0], [0.35, 0.08], [0.55, 0.22], [0.45, 0.24], [0.1, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 24), 'stone', T(fx, y + 3.1, 0));
    C.put(new THREE.SphereGeometry(0.12, 12, 8), 'stone', T(fx, y + 3.45, 0));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; V.put(blob(0.38, 2, 0.12, i, 1, 0.9, 1), 'boxwood', T(fx + Math.cos(a) * 3.5, PL + 0.3, Math.sin(a) * 3.5)); }
    col('fountain', [fx - 2.7, PL, -2.7], [fx + 2.7, PL + 3.6, 2.7]);
  }
  for (const sgn of [-1, 1]) {
    box(C, 'concrete', X0 + 0.8, PL - 0.3, sgn > 0 ? ROAD : -ROAD - 0.2, CUL.x - 3, PL + 0.04, sgn > 0 ? ROAD + 0.2 : -ROAD);  // Bordstein
    box(C, 'concrete', -41.5, PL - 0.3, sgn > 0 ? ROAD + 0.2 : -WALK, CUL.x - 1, PL + 0.04, sgn > 0 ? WALK : -ROAD - 0.2);  // Gehweg
    for (let x = -40; x < CUL.x - 1; x += 1.8) box(C, 'joint', x - 0.008, PL + 0.04, sgn > 0 ? ROAD + 0.2 : -WALK, x + 0.008, PL + 0.042, sgn > 0 ? WALK : -ROAD - 0.2);
  }
  // Fahrbahnmarkierung
  for (let x = -38; x < CUL.x - 12; x += 6) box(C, 'courtLine', x, PL - 0.12, -0.06, x + 3, PL - 0.115, 0.06);

  /* ============================================================ Torhaus, Schranken, Tore */
  {
    const y = PL - 0.12;
    // Mittelinsel
    box(C, 'concrete', -50.5, y, -1.3, -41.2, PL + 0.04, 1.3);
    box(C, 'mulch', -50.2, PL + 0.04, -1.0, -49.4, PL + 0.08, 1.0);
    // Wachhaus 3,4 × 2,2 m mit Rundumverglasung
    const gx0 = -49.2, gx1 = -45.8, gz = 1.0, gy = PL + 0.04;
    box(C, 'stuccoW', gx0, gy, -gz, gx1, gy + 1.0, gz);
    for (const [x, z] of [[gx0, -gz], [gx1, -gz], [gx0, gz], [gx1, gz]]) box(C, 'stuccoW', x - 0.12, gy, z - 0.12, x + 0.12, gy + 2.7, z + 0.12);
    box(C, 'stuccoW', gx0, gy + 2.2, -gz, gx1, gy + 2.75, gz);
    box(C, 'glass', gx0 + 0.05, gy + 1.0, -gz + 0.05, gx1 - 0.05, gy + 2.2, gz - 0.05);
    box(C, 'tileSill', gx0 - 0.05, gy + 0.98, -gz - 0.08, gx1 + 0.05, gy + 1.04, gz + 0.08);
    box(C, 'whitePaint', gx0 + 0.3, gy, -0.5, gx0 + 0.9, gy + 0.95, 0.5);
    hipRoof(C, { x0: gx0, x1: gx1, z0: -gz, z1: gz, y: gy + 2.75, pitch: 24, over: 0.5 });
    C.put(Cyl(0.15, 0.15, 0.02, 12), 'lampWarm', T((gx0 + gx1) / 2, gy + 2.18, 0));
    col('gatehouse', [gx0 - 0.5, PL, -gz - 0.5], [gx1 + 0.5, PL + 4.2, gz + 0.5]);
    // Schranken (Drehpunkt am Pfosten, Arm entlang +X lokal)
    for (const sgn of [-1, 1]) {
      const px = -45.0, pz = sgn * 1.1;
      box(C, 'whitePaint', px - 0.2, PL + 0.04, pz - 0.2, px + 0.2, PL + 1.05, pz + 0.2);
      box(C, 'binBlack', px - 0.21, PL + 0.9, pz - 0.21, px + 0.21, PL + 0.95, pz + 0.21);
      const D = dyn(sgn > 0 ? 'BarrierIn' : 'BarrierOut', T(px, PL + 0.95, pz, 0, sgn > 0 ? -Math.PI / 2 : Math.PI / 2, 0), { type: 'barrier' });
      for (let i = 0; i < 7; i++) D.put(Box(0.45, 0.09, 0.07), i % 2 ? 'orange' : 'whitePaint', T(0.15 + i * 0.45 + 0.225, 0, 0));
      D.put(Box(0.3, 0.3, 0.3), 'steelBlack', T(-0.15, 0, 0));
      box(C, 'whitePaint', px - 0.05, PL - 0.12, sgn * 4.0 - 0.05, px + 0.05, PL + 0.85, sgn * 4.0 + 0.05);
    }
    // Pfeiler und schmiedeeiserne Flügeltore bei x = -42
    const gxp = -42, pillars = [-6, -4.3, -1.3, 1.3, 4.3, 6];
    for (const z of pillars) {
      box(C, 'stuccoW', gxp - 0.4, PL - 0.12, z - 0.4, gxp + 0.4, PL + 2.9, z + 0.4);
      box(C, 'stone', gxp - 0.48, PL + 2.9, z - 0.48, gxp + 0.48, PL + 3.05, z + 0.48);
      box(C, 'plinth', gxp - 0.43, PL - 0.12, z - 0.43, gxp + 0.43, PL + 0.3, z + 0.43);
      C.put(new THREE.ConeGeometry(0.42, 0.5, 4), 'ridge', T(gxp, PL + 3.3, z, 0, Math.PI / 4, 0));
      if (Math.abs(z) === 6 || Math.abs(z) === 1.3) lanternPost(C, gxp + 0.42, PL + 2.2, z, Math.PI / 2);
    }
    const leaf = (name, hz, len, dir, open) => {
      // Flügel: Scharnier bei z = hz, verläuft nach dir (±1) in z-Richtung
      const D = dyn(name, T(gxp, PL - 0.1, hz, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0), { type: 'swingGate', openAngleDeg: open });
      const n = Math.round(len / 0.12);
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = 0.06 + t * (len - 0.1), h = 2.0 + 0.45 * Math.sin(Math.PI * (0.5 + 0.5 * t)) * (open > 0 ? 1 : 1);
        const hh = 2.0 + 0.5 * Math.pow(t, 1.4);
        D.put(Cyl(0.012, 0.012, hh, 5), 'iron', T(x, hh / 2 + 0.1, 0));
        D.put(new THREE.ConeGeometry(0.03, 0.12, 4), 'iron', T(x, hh + 0.16, 0));
      }
      for (const yy of [0.15, 0.45, 1.75]) D.put(Box(len - 0.04, 0.05, 0.03), 'iron', T(len / 2, yy, 0));
      for (let i = 0; i < Math.floor(len / 0.5); i++) D.put(new THREE.TorusGeometry(0.11, 0.012, 6, 18), 'iron', T(0.35 + i * 0.5, 1.1, 0));
      D.put(Box(0.06, 2.4, 0.06), 'iron', T(0.03, 1.2, 0));
    };
    leaf('GateIn_L', 1.7, 1.3, 1, 95); leaf('GateIn_R', 3.9, 1.3, -1, -95);
    leaf('GateOut_L', -1.7, 1.3, -1, -95); leaf('GateOut_R', -3.9, 1.3, 1, 95);
    leaf('GatePedestrianN', -4.7, 0.9, -1, -95); leaf('GatePedestrianS', 4.7, 0.9, 1, 95);
    col('gateIsland', [-50.5, PL - 0.12, -1.3], [-41.2, PL + 0.04, 1.3]);
  }
  function lanternPost(B, x, y, z, ry) {
    B.put(Box(0.05, 0.05, 0.3), 'iron', T(x, y + 0.3, z, 0, ry, 0));
    B.put(Cyl(0.11, 0.085, 0.34, 6), 'lampGlass', mul(T(x, y, z, 0, ry, 0), T(0, 0, 0.28)));
    B.put(Cyl(0.02, 0.16, 0.16, 6), 'iron', mul(T(x, y, z, 0, ry, 0), T(0, 0.25, 0.28)));
    B.put(Cyl(0.09, 0.03, 0.08, 6), 'iron', mul(T(x, y, z, 0, ry, 0), T(0, -0.21, 0.28)));
  }
  function streetLamp(x, z, face = 0) {
    const y = PL + 0.04;
    C.put(Cyl(0.2, 0.26, 0.5, 8), 'steelBlack', T(x, y + 0.25, z));
    C.put(Cyl(0.07, 0.1, 4.0, 10), 'steelBlack', T(x, y + 2.5, z));
    C.put(Cyl(0.16, 0.12, 0.42, 6), 'lampGlass', T(x, y + 4.7, z));
    C.put(Cyl(0.03, 0.24, 0.22, 6), 'steelBlack', T(x, y + 5.02, z));
    C.put(new THREE.SphereGeometry(0.05, 8, 6), 'steelBlack', T(x, y + 5.16, z));
    C.put(Cyl(0.13, 0.05, 0.1, 6), 'steelBlack', T(x, y + 4.45, z));
  }

  /* ============================================================ Umfassungsmauer auf dem Plateau */
  {
    const H = 2.2, t = 0.25, y = PL - 0.02;
    const seg = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 7.5));
      C.put(Box(t, H, len), 'stuccoW', T((x0 + x1) / 2, y + H / 2, (z0 + z1) / 2, 0, ry, 0));
      C.put(Box(t + 0.14, 0.08, len + 0.1), 'tileSill', T((x0 + x1) / 2, y + H + 0.04, (z0 + z1) / 2, 0, ry, 0));
      for (let i = 0; i <= n; i++) {
        const px = x0 + (x1 - x0) * i / n, pz = z0 + (z1 - z0) * i / n;
        box(C, 'stuccoW', px - 0.32, y, pz - 0.32, px + 0.32, y + H + 0.35, pz + 0.32);
        box(C, 'stone', px - 0.38, y + H + 0.35, pz - 0.38, px + 0.38, y + H + 0.47, pz + 0.38);
        box(C, 'plinth', px - 0.35, y, pz - 0.35, px + 0.35, y + 0.35, pz + 0.35);
      }
    };
    const e = 0.45;
    seg(X0 + e, Z0 + e, X1 - e, Z0 + e); seg(X0 + e, Z1 - e, X1 - e, Z1 - e); seg(X1 - e, Z0 + e, X1 - e, Z1 - e);
    seg(X0 + e, Z0 + e, X0 + e, -6); seg(X0 + e, 6, X0 + e, Z1 - e);
    seg(X0 + e, -6, -42.4, -6); seg(X0 + e, 6, -42.4, 6);
    col('perimeterN', [X0, PL, Z0], [X1, PL + 2.6, Z0 + 0.8]); col('perimeterS', [X0, PL, Z1 - 0.8], [X1, PL + 2.6, Z1]);
    col('perimeterE', [X1 - 0.8, PL, Z0], [X1, PL + 2.6, Z1]);
    col('perimeterWN', [X0, PL, Z0], [X0 + 0.8, PL + 2.6, -6]); col('perimeterWS', [X0, PL, 6], [X0 + 0.8, PL + 2.6, Z1]);
    col('gateWallN', [X0, PL, -6.3], [-42, PL + 2.6, -5.7]); col('gateWallS', [X0, PL, 5.7], [-42, PL + 2.6, 6.3]);
  }

  /* ============================================================ Häuser */
  const housesGroup = new THREE.Group(); housesGroup.name = 'Houses';
  const houseInfo = [];
  const corners = (min, max) => { const out = []; for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) out.push(V3(x, y, z)); return out; };
  let tris = 0;
  for (const h of HOUSES) {
    const [sx0, side] = h.slot;
    const rot = side === 'S';
    const flipped = !!h.mirror !== rot;            // effektive x-Spiegelung
    const ox = flipped ? sx0 + 13 : sx0 + 12;
    const oz = rot ? WALK + 13 : -WALK - 13;
    const { root, triangles } = buildHouseLA({ ...h, lib, street: false, furniture: false });
    tris += triangles;
    const place = new THREE.Group(); place.name = `House_${h.houseNumber}`;
    place.position.set(ox, PL, oz); place.rotation.y = rot ? Math.PI : 0;
    place.add(root); housesGroup.add(place);
    place.updateMatrixWorld(true);
    const m = root.matrixWorld;
    const toWorld = v => v.clone().applyMatrix4(m);
    for (const c of root.userData.colliders) {
      const b = new THREE.Box3(); corners(c.min, c.max).forEach(p => b.expandByPoint(toWorld(p)));
      colliders.push({ ...c, name: `h${h.houseNumber}_${c.name}`, min: b.min.toArray().map(v => +v.toFixed(3)), max: b.max.toArray().map(v => +v.toFixed(3)) });
    }
    const a = root.userData.anchors;
    houseInfo.push({ number: h.houseNumber, garden: h.garden, frontDoor: toWorld(V3(...a.frontDoor)).toArray(), garageDoor: toWorld(V3(...a.garageDoor)).toArray(), carSpawn: toWorld(V3(...a.carSpawn.pos)).toArray() });
    // Parkway-Palmen und Laternen vor jedem Grundstück
    const lx = l => ox + (flipped ? -l : l);
    const zc = rot ? (ROAD + WALK) / 2 : -(ROAD + WALK) / 2;
    for (const l of [-7.5, 12.2]) { box(C, 'mulch', lx(l) - 0.6, PL + 0.04, zc - 0.6, lx(l) + 0.6, PL + 0.06, zc + 0.6); palm(lx(l), zc, rr(12, 15), h.seed + l); }
    streetLamp(lx(1.6), zc + (rot ? 0.45 : -0.45) * 0);
  }

  /* ============================================================ Palmen (leichte Variante) */
  function fanGeo(Rad) {
    const pos = [], uv = [], idx = [], A = 2.35, NS = 16, NR = 2;
    for (let k = 0; k <= NR; k++) for (let j = 0; j <= NS; j++) {
      const a = -A + 2 * A * j / NS, r = Rad * k / NR, t = k / NR;
      pos.push(Math.cos(a) * r, -0.38 * t * t + (j % 2 ? 1 : -1) * 0.04 * t, Math.sin(a) * r);
      uv.push(0.5 + Math.cos(a) * r / (2 * Rad), 0.5 + Math.sin(a) * r / (2 * Rad));
    }
    for (let k = 0; k < NR; k++) for (let j = 0; j < NS; j++) { const a = k * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function palm(x, z, H, seed, y0 = PL) {
    const lean = { x: rr(-0.5, 0.5), z: rr(-0.5, 0.5) };
    const pos = [], uv = [], idx = [], seg = 8, rings = 12;
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, r = 0.23 + 0.2 * Math.pow(1 - t, 8) + 0.06 * Math.pow(t, 6);
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(lean.x * t * t + Math.cos(a) * r, t * H, lean.z * t * t + Math.sin(a) * r); uv.push(j / seg, t * H); }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    V.put(g, 'palmTrunk', T(x, y0, z));
    const tx = x + lean.x, tz = z + lean.z;
    V.put(Cyl(0.48, 0.36, 2.4, 10, true), 'deadFrond', T(tx, y0 + H - 0.9, tz));
    V.put(Cyl(0.28, 0.4, 0.6, 8), 'petiole', T(tx, y0 + H + 0.45, tz));
    for (let i = 0; i < 20; i++) {
      const phi = i * 2.39996 + seed, t = i / 20, elev = (70 - t * 95 + rr(-8, 8)) * Math.PI / 180, L = rr(1.3, 1.8);
      const base = T(tx, y0 + H + 0.7, tz, 0, phi, elev);
      V.put(Box(L, 0.035, 0.06), 'petiole', mul(base, T(L / 2, 0, 0)));
      V.put(fanGeo(rr(0.95, 1.1)), t > 0.88 ? 'fanLeafDry' : 'fanLeaf', mul(base, T(L, 0, 0, 0, 0, -elev * 0.4)));
    }
  }
  function tree(x, z, s = 1, mat = 'olive', y0 = PL) {
    V.put(Cyl(0.1 * s, 0.16 * s, 2.2 * s, 7), 'bark', T(x, y0 + 1.1 * s, z));
    for (const [dx, dy, dz, r] of [[0, 2.6, 0, 1.4], [0.9, 2.3, 0.4, 1.0], [-0.8, 2.4, -0.4, 1.1], [0.1, 3.2, 0.3, 0.9]])
      V.put(blob(r * s, 2, 0.3, x + dx * 9 + z, 1.15, 0.8, 1.1), mat, T(x + dx * s, y0 + dy * s, z + dz * s));
  }
  function cypress(x, z, h, y0 = PL) { V.put(blob(0.55, 2, 0.26, x * 3 + z, 1, h / 1.1, 1), 'cypress', T(x, y0 + h / 2 + 0.1, z)); }

  // Palmen am Wendehammer und an der Einfahrt
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; if (Math.abs(Math.cos(a)) < 0.4) continue; palm(CUL.x + Math.cos(a) * (CUL.r + 1.0), Math.sin(a) * (CUL.r + 1.0), rr(11, 14), i * 7); }
  palm(-49.8, 0, 10, 3, PL + 0.08);
  for (const sgn of [-1, 1]) { palm(-88, sgn * 9.5, 12.5, sgn * 3, 0); palm(-91, sgn * 11.5, 10.5, sgn * 5, 0); }
  streetLamp(-43.5, 5.1); streetLamp(-43.5, -5.1);
  for (const x of [-80, -70, -60]) for (const sgn of [-1, 1]) {
    const yy = (x + 86) / 34 * PL;
    C.put(Cyl(0.06, 0.08, 3.4, 8), 'steelBlack', T(x, yy + 1.0 + 1.7, sgn * 5.85));
    C.put(Cyl(0.13, 0.1, 0.36, 6), 'lampGlass', T(x, yy + 4.55, sgn * 5.85));
    C.put(Cyl(0.03, 0.2, 0.18, 6), 'steelBlack', T(x, yy + 4.82, sgn * 5.85));
  }

  /* ============================================================ Tennisplatz (Nordost) */
  {
    const cx = 49, cz = -24.5, y = PL - 0.02;
    box(C, 'courtOut', cx - 8.5, y, cz - 14.5, cx + 8.5, y + 0.06, cz + 14.5);
    box(C, 'court', cx - 5.5, y + 0.06, cz - 11.9, cx + 5.5, y + 0.065, cz + 11.9);
    const L = (x0, z0, x1, z1) => box(C, 'courtLine', x0, y + 0.065, z0, x1, y + 0.07, z1);
    for (const sx of [-5.485, -4.115, 4.115, 5.485]) L(cx + sx - 0.025, cz - 11.885, cx + sx + 0.025, cz + 11.885);
    for (const sz of [-11.885, -6.4, 6.4, 11.885]) L(cx - (Math.abs(sz) > 7 ? 5.485 : 4.115), cz + sz - 0.025, cx + (Math.abs(sz) > 7 ? 5.485 : 4.115), cz + sz + 0.025);
    L(cx - 0.025, cz - 6.4, cx + 0.025, cz + 6.4);
    for (const sx of [-6.0, 6.0]) box(C, 'steelBlack', cx + sx - 0.05, y, cz - 0.05, cx + sx + 0.05, y + 1.07, cz + 0.05);
    box(C, 'chainLink', cx - 6.0, y + 0.15, cz - 0.01, cx + 6.0, y + 0.98, cz + 0.01);
    box(C, 'whitePaint', cx - 6.0, y + 0.95, cz - 0.03, cx + 6.0, y + 1.0, cz + 0.03);
    const FH = 3.2;
    const fence = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
      C.put(Box(0.01, FH, len), 'chainLink', T((x0 + x1) / 2, y + FH / 2, (z0 + z1) / 2, 0, ry, 0));
      const n = Math.round(len / 3);
      for (let i = 0; i <= n; i++) C.put(Cyl(0.04, 0.04, FH + 0.1, 6), 'steelBlack', T(x0 + (x1 - x0) * i / n, y + FH / 2, z0 + (z1 - z0) * i / n));
      C.put(Box(0.05, 0.05, len), 'steelBlack', T((x0 + x1) / 2, y + FH, (z0 + z1) / 2, 0, ry, 0));
    };
    fence(cx - 8.5, cz - 14.5, cx + 8.5, cz - 14.5); fence(cx - 8.5, cz + 14.5, cx + 8.5, cz + 14.5);
    fence(cx - 8.5, cz - 14.5, cx - 8.5, cz + 14.5); fence(cx + 8.5, cz - 14.5, cx + 8.5, cz + 14.5);
    col('tennisFence', [cx - 8.5, PL, cz - 14.5], [cx + 8.5, PL + FH, cz + 14.5], { hollow: true });
  }

  /* ============================================================ Park (Südost) mit Weg und Bänken */
  {
    const cx = 49, cz = 25;
    const ring = new THREE.Shape(); ring.absellipse(0, 0, 7.5, 10, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absellipse(0, 0, 6.3, 8.8, 0, Math.PI * 2, true); ring.holes.push(hole);
    C.put(extrude(ring, 0.06, 48), 'dg', T(cx, PL - 0.03, cz, -Math.PI / 2));
    box(C, 'dg', cx - 0.6, PL - 0.03, CUL.r - 0.5, cx + 0.6, PL + 0.03, cz - 9.2);
    tree(cx, cz, 1.3); tree(cx + 4, cz + 13, 1.0); tree(cx - 5, cz + 12.5, 0.9, 'citrus');
    for (const [dx, dz, ry] of [[-7.9, 0, Math.PI / 2], [7.9, 0, -Math.PI / 2], [0, -10.4, 0], [0, 10.4, Math.PI]]) {
      const B = T(cx + dx, PL, cz + dz, 0, ry, 0);
      C.put(Box(1.8, 0.06, 0.45), 'darkWood', mul(B, T(0, 0.45, 0)));
      C.put(Box(1.8, 0.4, 0.05), 'darkWood', mul(B, T(0, 0.75, -0.22, -0.15, 0, 0)));
      for (const sx of [-0.8, 0.8]) C.put(Box(0.06, 0.45, 0.45), 'iron', mul(B, T(sx, 0.22, 0)));
    }
    for (const [x, z] of [[cx - 9, cz + 13], [cx + 9, cz - 6], [cx + 9, cz + 10]]) palm(x, z, rr(10, 13), x + z);
    for (let i = 0; i < 10; i++) V.put(blob(rr(0.4, 0.7), 2, 0.3, 200 + i, 1.2, 0.8, 1), i % 3 ? 'foliage' : 'bougain', T(cx + rr(-9, 9), PL + 0.3, Z1 - 1.4));
  }

  /* ============================================================ West-Park hinter dem Tor */
  for (const sgn of [-1, 1]) {
    for (let i = 0; i < 6; i++) cypress(X0 + 1.8, sgn * (9 + i * 5), rr(5, 6.5));
    tree(-44.5, sgn * 16, 1.1); tree(-44, sgn * 30, 1.0, 'citrus');
    palm(-47.5, sgn * 22.5, 13, sgn * 9);
    V.put(hedgeBox(9.0, 1.0, 0.8, sgn * 4), 'boxwood', T(-46.9, PL - 0.02, sgn * 6.9));
  }

  /* ============================================================ Außen: Palmen und Hecke am Mauerfuß */
  for (let x = X0 + 4; x < X1; x += 13) for (const sgn of [-1, 1]) palm(x, sgn * (Z1 + 3.2), rr(10, 15), x * sgn, 0);
  for (let z = Z0 + 4; z < Z1; z += 13) { palm(X1 + 3.2, z, rr(10, 15), z, 0); if (Math.abs(z) > 12) palm(X0 - 3.2, z, rr(10, 15), -z, 0); }
  for (const sgn of [-1, 1]) {
    S.put(hedgeBox(X1 - X0, 1.3, 1.1, sgn), 'foliage', T((X0 + X1) / 2, 0, sgn * (Z1 + 1.3)));
  }
  S.put(hedgeBox(1.1, 1.3, Z1 - Z0, 9), 'foliage', T(X1 + 1.3, 0, 0));
  for (const sgn of [-1, 1]) S.put(hedgeBox(1.1, 1.3, Z1 - 7, 10 + sgn), 'foliage', T(X0 - 1.3, 0, sgn * (Z1 + 7) / 2));

  /* ============================================================ Zusammenbauen */
  const root = new THREE.Group(); root.name = 'AuaHeights_GatedCommunity';
  const addGroup = (name, B, parent = root) => { const g = new THREE.Group(); g.name = name; B.build(name).forEach(m => g.add(m)); parent.add(g); return g; };
  const comm = addGroup('Community', C); addGroup('CommunityVegetation', V, comm);
  root.add(housesGroup);
  addGroup('Surroundings', S);
  for (const d of dyns) {
    const g = new THREE.Group(); g.name = d.name; d.matrix.decompose(g.position, g.quaternion, g.scale);
    d.B.build(d.name).forEach(m => g.add(m)); g.userData = { ...d.meta }; comm.add(g);
  }
  tris += [C, V, S, ...dyns.map(d => d.B)].reduce((s, b) => s + b.tris, 0);
  root.userData = {
    asset: 'gated_community', name: 'Aua Heights', units: 'meters', up: '+Y',
    plateau: { min: [X0, Z0], max: [X1, Z1], height: PL },
    triangles: Math.round(tris),
    houses: houseInfo,
    anchors: { rampBottom: [-86, 0.04, 0], gate: [-42, PL, 0], gatehouse: [-47.5, PL, 0], fountain: [CUL.x, PL, 0], playerSpawn: [-36, PL + 0.05, 2.7] },
    colliders,
  };
  return { root, triangles: Math.round(tris) };
}
