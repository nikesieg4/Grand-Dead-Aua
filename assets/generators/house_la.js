// Grand Dead Aua – Asset: Einfamilienhaus in Los Angeles (Spanish Colonial Revival)
// Zwei Stockwerke, Eingangsturm, Balkon, angebaute Doppelgarage, Pergola, Pool, Palmen.
//
// Koordinaten: Meter, Y oben, +Z zeigt zur Straße. Ursprung = Bodenniveau, Grundstücksmitte (x).
// Grundstück: x -12..13, z -18..13; Gehweg/Straße bis z 19 (Gruppe "Street", abschaltbar).
import * as THREE from 'three';
import {
  Builder, material, T, mul, V3, wall, hipRoof, extrude, ringShape, openingPath, openingTop,
  blob, hedgeBox, rng, along, TexPainter, fbm,
} from './kit.js';
import * as TX from './textures.js';

export function createHouseLib() {
  /* =============================================================== Texturen */
  const stuccoT = TX.stucco('#f1e9da'), woodT = TX.wood('#7a4e2c'), plankT = TX.planks('#c99f78');
  const foliageT = TX.foliage('#6a9a40'), cypT = TX.foliage('#4f6e3a', 512, 102), citT = TX.foliage('#5f9440', 512, 103), bougT = TX.foliage('#e0369a', 512, 104), garT = TX.planks('#b5855a', 512, 33), fabricT = TX.fabric('#ece4d3');
  const waterN = new TexPainter(256).each((u, v) => ({ h: fbm(u, v, 4, 4, 9) })).normalTexture(3);
  const roofT = TX.barrelTiles(), ridgeT = TX.ridgeTiles(), concT = TX.concrete(), paverT = TX.pavers();
  const saltT = TX.saltillo(), grassT = TX.grass(), mulchT = TX.mulch(), poolT = TX.poolMosaic();
  const trunkT = TX.palmTrunk(), deadT = TX.deadFronds(), fanT = TX.fanLeaf(), pinT = TX.pinnateLeaf();
  const asphT = TX.asphalt(), netT = TX.net(), grilleT = TX.grille();

  /* =============================================================== Materialien */
  const base = {
    stucco: material('Stucco', { ...stuccoT, roughness: 0.95, tile: 2.2 }),
    stone: material('CastStone', { ...stuccoT, color: 0xe2d2b4, roughness: 0.9, tile: 1.1 }),
    plinth: material('StuccoPlinth', { ...stuccoT, color: 0xb9a98f, roughness: 0.95, tile: 1.4 }),
    roof: material('ClayTileRoof', { ...roofT, roughness: 0.78, keepUV: true }),
    ridge: material('ClayRidgeTile', { ...ridgeT, roughness: 0.8, keepUV: true }),
    soffit: material('WoodSoffit', { ...woodT, color: 0x9a7356, roughness: 0.8, tile: 1.6 }),
    beam: material('WoodBeam', { ...woodT, roughness: 0.75, tile: 1.6 }),
    trimWood: material('WoodFascia', { ...woodT, color: 0x8a6a50, roughness: 0.8, tile: 1.6 }),
    frame: material('SteelWindowFrame', { color: 0x231f1c, metalness: 0.55, roughness: 0.42 }),
    iron: material('WroughtIron', { color: 0x141414, metalness: 0.6, roughness: 0.55 }),
    glass: material('WindowGlass', { color: 0x8fa9b8, metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.3, side: THREE.DoubleSide, envMapIntensity: 1.5 }),
    glassDark: material('GlassDark', { color: 0x1c262c, metalness: 0.3, roughness: 0.08 }),
    door: material('DoorPlanks', { ...plankT, color: 0x7a5440, roughness: 0.7, tile: 1.05 }),
    garageWood: material('GarageDoorWood', { ...garT, roughness: 0.72, tile: 1.2 }),
    garageTrim: material('GarageDoorTrim', { ...woodT, color: 0xd0b090, roughness: 0.72, tile: 1.6 }),
    tileSill: material('SaltilloTile', { ...saltT, roughness: 0.85, tile: 1.2 }),
    concrete: material('Concrete', { ...concT, roughness: 0.92, tile: 3 }),
    joint: material('ConcreteJoint', { color: 0x5d5a55, roughness: 1 }),
    pavers: material('SandstonePavers', { ...paverT, roughness: 0.9, tile: 1.2 }),
    grass: material('Lawn', { ...grassT, roughness: 1, tile: 4 }),
    mulch: material('BarkMulch', { ...mulchT, roughness: 1, tile: 1.2 }),
    foliage: material('Foliage', { ...foliageT, roughness: 0.85, tile: 0.9 }),
    cypress: material('CypressFoliage', { ...cypT, roughness: 0.9, tile: 0.6 }),
    citrus: material('CitrusFoliage', { ...citT, roughness: 0.55, tile: 0.7 }),
    bougain: material('Bougainvillea', { ...bougT, roughness: 0.8, tile: 0.7 }),
    agave: material('Agave', { color: 0x7fa096, roughness: 0.55 }),
    grassOrn: material('OrnamentalGrass', { color: 0x9aa05c, roughness: 0.9 }),
    lemon: material('Lemon', { color: 0xf2d02a, roughness: 0.5 }),
    bark: material('Bark', { ...woodT, color: 0x6e6252, roughness: 1, tile: 0.8 }),
    palmTrunk: material('PalmTrunk', { ...trunkT, roughness: 1, keepUV: true }),
    palmTrunkGrey: material('PalmTrunkGrey', { ...trunkT, color: 0xc8c8c0, roughness: 1, keepUV: true }),
    deadFrond: material('PalmDeadFronds', { ...deadT, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide, keepUV: true }),
    fanLeaf: material('PalmFanLeaf', { ...fanT, roughness: 0.75, alphaTest: 0.5, side: THREE.DoubleSide, keepUV: true }),
    fanLeafDry: material('PalmFanLeafDry', { ...fanT, color: 0xd8a868, roughness: 0.9, alphaTest: 0.5, side: THREE.DoubleSide, keepUV: true }),
    pinnate: material('PalmPinnateLeaf', { ...pinT, roughness: 0.7, alphaTest: 0.5, side: THREE.DoubleSide, keepUV: true }),
    petiole: material('PalmPetiole', { color: 0x6f6a3c, roughness: 0.8 }),
    poolTile: material('PoolMosaic', { ...poolT, roughness: 0.25, tile: 0.6 }),
    poolPlaster: material('PoolPlaster', { color: 0xa9dce8, roughness: 0.6 }),
    water: material('PoolWater', { color: 0x2fb2d6, normalMap: waterN, roughness: 0.03, metalness: 0.05, transparent: true, opacity: 0.72, tile: 3 }),
    fabric: material('Fabric', { ...fabricT, roughness: 1, tile: 0.5 }),
    curtain: material('Curtain', { ...fabricT, color: 0xf6efe0, roughness: 1, tile: 0.5 }),
    umbrella: material('UmbrellaCanvas', { ...fabricT, color: 0x2f7f93, roughness: 1, side: THREE.DoubleSide, tile: 0.5 }),
    sofa: material('SofaFabric', { ...fabricT, color: 0x9b9384, roughness: 1, tile: 0.5 }),
    steel: material('BrushedSteel', { color: 0xb9bcbf, metalness: 0.9, roughness: 0.35 }),
    steelBlack: material('PaintedSteel', { color: 0x262729, metalness: 0.5, roughness: 0.5 }),
    whitePaint: material('WhitePaint', { color: 0xf2f0ea, roughness: 0.5 }),
    orange: material('RimOrange', { color: 0xe0531c, metalness: 0.3, roughness: 0.45 }),
    net: material('HoopNet', { ...netT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, keepUV: true }),
    binBlack: material('BinBlack', { color: 0x222324, roughness: 0.6 }),
    binBlue: material('BinBlue', { color: 0x1f4fa0, roughness: 0.6 }),
    binGreen: material('BinGreen', { color: 0x2f7a35, roughness: 0.6 }),
    acMetal: material('ACMetal', { color: 0xd7d6cf, metalness: 0.4, roughness: 0.5 }),
    acGrille: material('ACGrille', { ...grilleT, roughness: 0.6, tile: 0.9 }),
    terracotta: material('TerracottaPot', { ...ridgeT, color: 0xffd0b0, roughness: 0.85, tile: 0.5 }),
    lampGlass: material('LampGlass', { color: 0xffe2a8, emissive: 0xffb44c, emissiveIntensity: 1, roughness: 0.3 }),
    lampWarm: material('CeilingLight', { color: 0xfff4e0, emissive: 0xffe2b8, emissiveIntensity: 1, roughness: 0.5 }),
    poolLight: material('PoolLight', { color: 0xe8fbff, emissive: 0xbff4ff, emissiveIntensity: 1, roughness: 0.3 }),
    interior: material('InteriorPaint', { color: 0xf0e9dc, roughness: 0.9 }),
    floorWood: material('OakFloor', { ...plankT, color: 0xfff0dc, roughness: 0.55, tile: 0.8 }),
    darkWood: material('DarkWood', { ...woodT, color: 0x5a4030, roughness: 0.6, tile: 1 }),
    rug: material('Rug', { ...fabricT, color: 0xb05a3c, roughness: 1, tile: 0.4 }),
    asphalt: material('Asphalt', { ...asphT, roughness: 0.95, tile: 4 }),
    coir: material('Doormat', { ...fabricT, color: 0x8a6a3e, roughness: 1, tile: 0.2 }),
    // Gartenstile
    dg: material('DecomposedGranite', { ...TX.gravel('#c9ab84', 512, 171), roughness: 1, tile: 2 }),
    gravel: material('PaleGravel', { ...TX.gravel('#ddd6c6', 512, 172), roughness: 1, tile: 1.5 }),
    rock: material('Boulder', { ...concT, color: 0xc9b9a0, roughness: 0.95, tile: 1.2 }),
    cactus: material('Cactus', { color: 0x5b8a52, roughness: 0.6 }),
    olive: material('OliveFoliage', { ...TX.foliage('#97a882', 512, 105), roughness: 0.9, tile: 0.6 }),
    lavender: material('Lavender', { ...TX.foliage('#a18cc4', 512, 106), roughness: 1, tile: 0.4 }),
    banana: material('BananaLeaf', { ...TX.bananaLeaf(), roughness: 0.6, alphaTest: 0.5, side: THREE.DoubleSide, keepUV: true }),
    flowerOrange: material('StrelitziaOrange', { color: 0xff7a1a, roughness: 0.6 }),
    flowerBlue: material('StrelitziaBlue', { color: 0x3446c0, roughness: 0.6 }),
    boxwood: material('Boxwood', { ...TX.foliage('#4f7d36', 512, 107), roughness: 0.9, tile: 0.5 }),
  };
  const cache = new Map();
  // abgeleitete Varianten (gleiche Texturen, andere Tönung) – werden zwischen Häusern geteilt
  const derive = (key, color, suffix = '') => {
    const name = `${base[key].name}_${new THREE.Color(color).getHexString()}${suffix}`;
    if (!cache.has(name)) { const m = base[key].clone(); m.name = name; m.color.set(color); cache.set(name, m); }
    return cache.get(name);
  };
  const numberMat = text => {
    if (!cache.has('num' + text)) cache.set('num' + text, material('HouseNumber_' + text, { ...TX.numberTile(text), roughness: 0.3, keepUV: true }));
    return cache.get('num' + text);
  };
  return { base, derive, numberMat };
}

export const DEFAULTS = {
  houseNumber: '1427', seed: 1427, mirror: false,
  stucco: 0xffffff, trim: 0xe2d2b4, door: 0x7a5440, garageDoor: 0xffffff, frame: 0x231f1c, roofTint: 0xffffff,
  balcony: true, chimney: true, pergola: true, pool: { x0: -6.5, x1: 1.5, z0: -15.5, z1: -11.5 },
  garden: 'lawn', frontWall: false, hoop: true, street: true, furniture: true,
};

export function buildHouseLA(opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const lib = o.lib || createHouseLib();
  const R = rng(o.seed);
  const rr = (a, b) => a + (b - a) * R();
  const M = {
    ...lib.base,
    stucco: lib.derive('stucco', o.stucco), stone: lib.derive('stone', o.trim), door: lib.derive('door', o.door),
    garageWood: lib.derive('garageWood', o.garageDoor), frame: lib.derive('frame', o.frame),
    roof: lib.derive('roof', o.roofTint), ridge: lib.derive('ridge', o.roofTint), numberTile: lib.numberMat(o.houseNumber),
  };

  // Teil-Builder: je Gruppe werden Geometrien pro Material zusammengeführt
  const house = new Builder(M), site = new Builder(M), props = new Builder(M), veg = new Builder(M), inside = new Builder(M), street = new Builder(M);
  const dyns = [];
  const dyn = (name, matrix, meta) => { const B = new Builder(M); dyns.push({ name, matrix, B, meta }); return B; };
  const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cyl = (a, b, h, s = 12, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
  const box = (B, mat, x0, y0, z0, x1, y1, z1) => B.put(Box(x1 - x0, y1 - y0, z1 - z0), mat, T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

  /* =============================================================== Maße */
  const G0 = 0.3, F2 = 3.6, TOP = 6.7, TT = 0.3;           // Erdgeschoss, OG, Traufe, Wandstärke
  const TOWER_TOP = 8.0, GAR_TOP = 3.6, GZ = -0.11;        // Glasebene hinter Außenfläche

  /* =============================================================== Fenster-, Tür- und Lampenbausteine */
  function win(B, W, o, opt = {}) {
    const L = (x, y, z, rx = 0, ry = 0, rz = 0) => mul(W.F, T(x, y, z, rx, ry, rz));
    const fw = 0.07;
    B.put(extrude(ringShape(o, fw), 0.08, 24), 'frame', L(0, 0, GZ - 0.04));
    B.put(new THREE.ShapeGeometry(openingPath(o, fw - 0.01, THREE.Shape), 24), 'glass', L(0, 0, GZ));
    const il = o.u - o.w / 2 + fw, iw = o.w - 2 * fw, b = o.v + fw;
    if (opt.slider) {
      for (const k of [1, 2]) B.put(Box(0.08, o.h - 0.1, 0.1), 'frame', L(o.u - o.w / 2 + o.w * k / 3, o.v + o.h / 2, GZ));
      B.put(Box(iw, 0.05, 0.06), 'frame', L(o.u, o.v + 1.05, GZ + 0.02));
    } else if (opt.muntins !== false) {
      const nc = Math.max(1, Math.round(iw / 0.42));
      for (let i = 1; i < nc; i++) {
        const x = il + iw * i / nc, top = openingTop(o, x, fw);
        B.put(Box(0.032, top - b, 0.035), 'frame', L(x, (top + b) / 2, GZ));
      }
      const rectTop = o.arch ? o.v + o.h - o.w / 2 : o.v + o.h - fw, rh = rectTop - b, nr = Math.max(1, Math.round(rh / 0.46));
      for (let j = 1; j <= nr; j++) { if (!o.arch && j === nr) break; B.put(Box(iw, 0.032, 0.035), 'frame', L(o.u, b + rh * j / nr, GZ)); }
    }
    if (opt.sill !== false) B.put(Box(o.w + 0.16, 0.06, 0.34), 'tileSill', L(o.u, o.v + 0.01, -0.12));
    if (opt.surround) {
      const s = 0.17, outer = { ...o, w: o.w + 2 * s, h: o.h + s };
      const sh = openingPath(outer, 0, THREE.Shape); sh.holes.push(openingPath(o));
      B.put(extrude(sh, 0.05, 24), 'stone', L(0, 0, 0));
      if (o.arch) B.put(Box(0.24, 0.34, 0.09), 'stone', L(o.u, o.v + o.h + s * 0.45, 0.03));
    }
    if (opt.grille) {
      const l = o.u - o.w / 2 - 0.04, r = o.u + o.w / 2 + 0.04, n = Math.round((r - l) / 0.12), bot = o.v + 0.02;
      for (let i = 0; i <= n; i++) {
        const x = l + (r - l) * i / n;
        const top = o.arch ? openingTop(o, Math.min(Math.max(x, o.u - o.w / 2 + 0.01), o.u + o.w / 2 - 0.01), 0) + 0.03 : o.v + o.h + 0.03;
        B.put(Cyl(0.011, 0.011, top - bot, 6), 'iron', L(x, (top + bot) / 2, 0.07));
        if (i < n && !o.arch) B.put(new THREE.TorusGeometry(0.045, 0.007, 6, 16), 'iron', L(x + (r - l) / n / 2, o.v + o.h * 0.55, 0.07));
      }
      const ys = o.arch ? [bot + 0.12] : [bot + 0.12, o.v + o.h - 0.1];
      for (const y of ys) B.put(Box(r - l + 0.04, 0.035, 0.014), 'iron', L(o.u, y, 0.07));
      for (const [x, y] of [[l, bot + 0.12], [r, bot + 0.12]]) B.put(Box(0.03, 0.03, 0.08), 'iron', L(x, y, 0.03));
    }
    if (opt.curtain) {
      const ch = (o.arch ? o.h - o.w / 2 : o.h) - 0.12, cw = o.w * 0.26;
      for (const sgn of [-1, 1]) {
        const g = new THREE.BoxGeometry(cw, ch, 0.04, 8, 1, 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getX(i) / cw * Math.PI * 6) * 0.025);
        g.computeVertexNormals();
        inside.put(g, 'curtain', L(o.u + sgn * (o.w / 2 - cw / 2 - 0.05), o.v + 0.06 + ch / 2, -TT - 0.1));
      }
    }
  }
  function lantern(B, W, u, v, s = 1) {
    const L = (x, y, z, ry = 0) => mul(W.F, T(x, y, z, 0, ry, 0, s));
    B.put(Box(0.12, 0.22, 0.03), 'iron', L(u, v + 0.27, 0.015));
    B.put(Box(0.04, 0.04, 0.22), 'iron', L(u, v + 0.3 * s, 0.12 * s));
    const zc = 0.25 * s;
    B.put(Cyl(0.085, 0.065, 0.26, 6), 'lampGlass', L(u, v, zc));
    B.put(Cyl(0.015, 0.125, 0.13, 6), 'iron', L(u, v + 0.19 * s, zc));
    B.put(Cyl(0.075, 0.025, 0.07, 6), 'iron', L(u, v - 0.165 * s, zc));
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; B.put(Box(0.012, 0.27, 0.012), 'iron', L(u + Math.sin(a) * 0.077 * s, v, zc + Math.cos(a) * 0.077 * s)); }
  }
  function plinth(W, len = W.L) { house.put(Box(len + 0.06, 0.36, 0.06), 'plinth', mul(W.F, T(len / 2, 0.18, 0.02))); }

  /* =============================================================== Hauptbau (12 × 10 m) */
  const openFront = [
    { u: 1.8, v: 1.0, w: 2.4, h: 2.45, arch: true, id: 'living' },
    { u: 6.3, v: G0, w: 1.4, h: 2.5, arch: true, id: 'hall', hidden: true },
    { u: 10.2, v: 1.1, w: 1.25, h: 1.5, id: 'dining' },
    o.balcony ? { u: 2.4, v: F2 + 0.05, w: 1.6, h: 2.5, arch: true, id: 'balcony' } : { u: 2.4, v: 4.2, w: 1.3, h: 1.8, arch: true, id: 'bed1' },
    { u: 10.2, v: 4.4, w: 1.7, h: 1.4, id: 'bed2' },
  ];
  const WF = wall(house, { p0: [-8, 4], p1: [4, 4], y0: 0, h: TOP, open: openFront });
  win(house, WF, openFront[0], { surround: true, curtain: true });
  win(house, WF, openFront[2], { grille: true });
  win(house, WF, openFront[3], o.balcony ? { sill: false, curtain: true } : { curtain: true, surround: true });
  win(house, WF, openFront[4], { curtain: true });
  plinth(WF);

  const openRight = [{ u: 2.0, v: 4.4, w: 1.0, h: 1.3 }, { u: 6.0, v: 4.4, w: 1.0, h: 1.3 }, { u: 8.5, v: 1.1, w: 1.0, h: 1.4 }];
  const WR = wall(house, { p0: [4, 4], p1: [4, -6], y0: 0, h: TOP, open: openRight });
  openRight.forEach((o, i) => win(house, WR, o, { grille: i === 2 }));
  plinth(WR);

  const openBack = [
    { u: 7, v: G0, w: 4.0, h: 2.4, id: 'slider' }, { u: 2, v: 1.25, w: 1.6, h: 1.1, id: 'kitchen' },
    { u: 3, v: 4.4, w: 1.4, h: 1.4 }, { u: 9, v: 4.4, w: 1.4, h: 1.4 }, { u: 6, v: 5.0, w: 0.6, h: 0.7 },
  ];
  const WB = wall(house, { p0: [4, -6], p1: [-8, -6], y0: 0, h: TOP, open: openBack });
  win(house, WB, openBack[0], { slider: true, sill: false });
  win(house, WB, openBack[1], {}); win(house, WB, openBack[2], { curtain: true }); win(house, WB, openBack[3], { curtain: true });
  win(house, WB, openBack[4], { muntins: false });
  plinth(WB);

  const openLeft = [
    { u: 2.5, v: 1.1, w: 1.2, h: 1.5 }, { u: 8.3, v: 1.0, w: 1.2, h: 1.9, arch: true },
    { u: 2.5, v: 4.4, w: 1.0, h: 1.3 }, { u: 8.3, v: 4.4, w: 1.0, h: 1.3 },
  ];
  const WL = wall(house, { p0: [-8, -6], p1: [-8, 4], y0: 0, h: TOP, open: openLeft });
  win(house, WL, openLeft[0], { grille: true }); win(house, WL, openLeft[1], { grille: true });
  win(house, WL, openLeft[2], { curtain: true }); win(house, WL, openLeft[3], {});
  plinth(WL);

  // Gurtgesims zwischen den Geschossen
  for (const W of [WF, WR, WB, WL]) house.put(Box(W.L + 0.1, 0.12, 0.08), 'stone', mul(W.F, T(W.L / 2, F2 - 0.15, 0.03)));

  /* =============================================================== Eingangsturm (3 × 2,8 m, 8 m hoch) */
  const doorO = { u: 1.5, v: G0, w: 1.3, h: 2.6, arch: true };
  const towerWinO = { u: 1.5, v: 4.1, w: 0.9, h: 1.7, arch: true };
  const TWF = wall(house, { p0: [-3.2, 5.4], p1: [-0.2, 5.4], y0: 0, h: TOWER_TOP, open: [doorO, towerWinO] });
  const twLO = { u: 2.1, v: 4.4, w: 0.5, h: 1.0 }, twRO = { u: 0.7, v: 4.4, w: 0.5, h: 1.0 };
  const TWL = wall(house, { p0: [-3.2, 2.6], p1: [-3.2, 5.4], y0: 0, h: TOWER_TOP, open: [twLO] });
  const TWR = wall(house, { p0: [-0.2, 5.4], p1: [-0.2, 2.6], y0: 0, h: TOWER_TOP, open: [twRO] });
  wall(house, { p0: [-0.2, 2.6], p1: [-3.2, 2.6], y0: TOP - 0.6, h: TOWER_TOP - TOP + 0.6 });
  win(house, TWF, towerWinO, { surround: true, grille: true });
  win(house, TWL, twLO, { grille: true }); win(house, TWR, twRO, { grille: true });
  plinth(TWF); plinth(TWL, 1.4); house.put(Box(1.46, 0.36, 0.06), 'plinth', mul(TWR.F, T(0.7, 0.18, 0.02)));
  // Rahmen, Schwelle und Bogenfassung der Haustür
  house.put(extrude(ringShape(doorO, 0.08), 0.1, 24), 'beam', mul(TWF.F, T(0, 0, -0.26)));
  { const s = 0.2, outer = { ...doorO, w: doorO.w + 2 * s, h: doorO.h + s }, sh = openingPath(outer, 0, THREE.Shape); sh.holes.push(openingPath(doorO));
    house.put(extrude(sh, 0.06, 24), 'stone', TWF.F); house.put(Box(0.26, 0.36, 0.1), 'stone', mul(TWF.F, T(doorO.u, doorO.v + doorO.h + 0.09, 0.03))); }
  house.put(Box(1.3, 0.03, 0.3), 'stone', mul(TWF.F, T(doorO.u, G0 + 0.015, -0.15)));
  // Tonrohr-Lüftung (Spanish-Revival-Detail) und Hausnummer
  for (const u of [1.1, 1.5, 1.9]) house.put(Cyl(0.065, 0.065, 0.36, 10, true), 'ridge', mul(TWF.F, T(u, 7.25, -0.12, Math.PI / 2)));
  for (const u of [1.1, 1.5, 1.9]) house.put(new THREE.CircleGeometry(0.05, 10), 'glassDark', mul(TWF.F, T(u, 7.25, -0.2)));
  house.put(Box(0.5, 0.25, 0.02), 'numberTile', mul(TWF.F, T(doorO.u + 1.0, 2.55, 0.012, 0, 0, 0, o.mirror ? -1 : 1, 1, 1)));
  lantern(house, TWF, 0.42, 1.85); lantern(house, TWF, 2.58, 1.85);
  hipRoof(house, { x0: -3.2, x1: -0.2, z0: 2.6, z1: 5.4, y: TOWER_TOP, pitch: 26, over: 0.5 });

  // Haustür (drehbar, Scharnier links)
  {
    const hingeU = doorO.u - doorO.w / 2 + 0.08;
    const D = dyn('FrontDoor', mul(TWF.F, T(hingeU, 0, -0.22)), { type: 'hingedDoor', axis: 'y', openAngleDeg: -100 });
    const sh = openingPath(doorO, 0.085, THREE.Shape), g = extrude(sh, 0.06, 24); g.translate(-hingeU, 0, -0.03);
    D.put(g, 'door');
    const w = doorO.w - 0.17;
    for (const y of [0.5, 1.4, 2.2]) {
      const len = Math.min(w - 0.05, 0.95);
      D.put(Box(len, 0.05, 0.012), 'iron', T(len / 2 + 0.02, G0 + y, 0.036));
      for (let x = 0.08; x < len; x += 0.14) D.put(new THREE.SphereGeometry(0.014, 6, 4), 'iron', T(x, G0 + y, 0.045));
    }
    D.put(new THREE.TorusGeometry(0.06, 0.009, 6, 18), 'iron', T(w / 2, G0 + 1.5, 0.05));
    D.put(Box(0.05, 0.2, 0.012), 'iron', T(w - 0.12, G0 + 1.0, 0.036));
    D.put(Box(0.15, 0.025, 0.03), 'iron', T(w - 0.17, G0 + 1.04, 0.055));
    // kleines Sprechgitter
    D.put(Box(0.26, 0.26, 0.02), 'beam', T(w / 2, G0 + 1.85, 0.04));
    D.put(Box(0.18, 0.18, 0.01), 'glassDark', T(w / 2, G0 + 1.85, 0.051));
    for (const dx of [-0.05, 0, 0.05]) D.put(Cyl(0.008, 0.008, 0.2, 5), 'iron', T(w / 2 + dx, G0 + 1.85, 0.06));
  }

  if (o.balcony) {
  /* =============================================================== Balkon mit Holzkonsolen und Schmiedeeisen */
  box(house, 'beam', -7.1, F2 - 0.16, 4.0, -3.9, F2 - 0.02, 5.25);
  for (const x of [-6.95, -5.5, -4.05]) {
    box(house, 'beam', x - 0.1, F2 - 0.4, 3.9, x + 0.1, F2 - 0.16, 5.35);
    box(house, 'beam', x - 0.09, F2 - 0.62, 3.9, x + 0.09, F2 - 0.4, 4.85);
    house.put(Cyl(0.09, 0.09, 0.18, 12, false), 'beam', T(x, F2 - 0.4, 4.85, 0, 0, Math.PI / 2));
  }
  {
    const y0 = F2 - 0.02, hgt = 1.0;
    const rail = (a, b) => {
      const { m, len } = along(a, b);
      house.put(Box(0.05, len, 0.05), 'iron', mul(m, T(0, 0, 0, 0, 0, 0)));
    };
    const pts = [V3(-7.05, 0, 4.0), V3(-7.05, 0, 5.2), V3(-3.95, 0, 5.2), V3(-3.95, 0, 4.0)];
    for (let i = 0; i < 3; i++) {
      const a = pts[i], b = pts[i + 1];
      for (const y of [y0 + 0.08, y0 + hgt]) rail(a.clone().setY(y), b.clone().setY(y));
      const len = a.distanceTo(b), n = Math.round(len / 0.11);
      for (let k = 0; k <= n; k++) {
        const p = a.clone().lerp(b, k / n);
        house.put(Cyl(0.011, 0.011, hgt - 0.08, 5), 'iron', T(p.x, y0 + 0.08 + (hgt - 0.08) / 2, p.z));
      }
      // Zierschnecken
      const dir = b.clone().sub(a).normalize(), ry = Math.atan2(dir.x, dir.z) + Math.PI / 2;
      for (let k = 1; k < Math.round(len / 0.55); k++) {
        const p = a.clone().lerp(b, k / Math.round(len / 0.55));
        house.put(new THREE.TorusGeometry(0.07, 0.008, 5, 16, Math.PI), 'iron', T(p.x, y0 + hgt - 0.08, p.z, Math.PI, ry, 0));
        house.put(new THREE.TorusGeometry(0.07, 0.008, 5, 16, Math.PI), 'iron', T(p.x, y0 + 0.16, p.z, 0, ry, 0));
      }
    }
    for (const p of pts.slice(1, 3)) box(house, 'iron', p.x - 0.035, y0, p.z - 0.035, p.x + 0.035, y0 + hgt + 0.06, p.z + 0.035);
  }

  }
  if (o.chimney) {
  /* =============================================================== Kamin */
  box(house, 'stucco', -9.05, 0, -1.45, -7.95, 2.0, 0.45);
  box(house, 'stone', -9.12, 2.0, -1.52, -7.95, 2.1, 0.52);
  box(house, 'stucco', -8.85, 2.1, -1.15, -7.95, 8.3, 0.15);
  box(house, 'stone', -8.97, 8.3, -1.27, -7.83, 8.4, 0.27);
  for (const [x, z] of [[-8.82, -1.12], [-8.82, 0.12], [-7.98, -1.12], [-7.98, 0.12]]) box(house, 'stucco', x - 0.07, 8.4, z - 0.07, x + 0.07, 8.75, z + 0.07);
  box(house, 'plinth', -9.08, 0, -1.48, -7.95, 0.36, 0.48);
  hipRoof(house, { x0: -8.85, x1: -7.95, z0: -1.15, z1: 0.15, y: 8.78, pitch: 30, over: 0.12, tails: false, thick: 0.08 });

  }
  /* =============================================================== Garage (6,4 × 7,6 m) */
  const garO = { u: 3.2, v: 0, w: 4.8, h: 2.3 };
  const GW = wall(house, { p0: [4, 4.6], p1: [10.4, 4.6], y0: 0.05, h: GAR_TOP - 0.05, open: [garO] });
  const gWinO = { u: 2.6, v: 1.15, w: 1.2, h: 1.0 }, gDoorO = { u: 6.4, v: 0, w: 0.95, h: 2.15 };
  const GR = wall(house, { p0: [10.4, 4.6], p1: [10.4, -3], y0: 0.05, h: GAR_TOP - 0.05, open: [gWinO, gDoorO] });
  const GB = wall(house, { p0: [10.4, -3], p1: [4, -3], y0: 0.05, h: GAR_TOP - 0.05 });
  wall(house, { p0: [4, 4], p1: [4, 4.6], y0: 0.05, h: GAR_TOP - 0.05 });
  win(house, GR, gWinO, { grille: true });
  { // Torblende
    const sh = openingPath({ ...garO, w: garO.w + 0.28, h: garO.h + 0.14 }, 0, THREE.Shape); sh.holes.push(openingPath(garO));
    house.put(extrude(sh, 0.035), 'garageTrim', GW.F);
    house.put(Box(garO.w + 0.5, 0.06, 0.25), 'stone', mul(GW.F, T(garO.u, garO.h + 0.3, 0.1)));
  }
  lantern(house, GW, 0.4, 1.95); lantern(house, GW, 6.0, 1.95); lantern(house, GR, 7.15, 1.9, 0.85);
  hipRoof(house, { x0: 4, x1: 10.4, z0: -3, z1: 4.6, y: GAR_TOP, pitch: 22, over: 0.45 });

  // Sektionaltor im Kutschentor-Look (Drehpunkt oben, kippt nach innen-oben)
  {
    const w = garO.w - 0.02, h = garO.h, D = dyn('GarageDoor', mul(GW.F, T(garO.u - garO.w / 2 + 0.01, garO.v + garO.h, -0.16)), { type: 'overheadDoor', width: w, height: h });
    const sh = h / 4;
    for (let i = 0; i < 4; i++) D.put(Box(w, sh - 0.012, 0.05), 'garageWood', T(w / 2, -(i + 0.5) * sh, 0.025));
    const t = (x0, y0, x1, y1, th = 0.11) => { const len = Math.hypot(x1 - x0, y1 - y0); D.put(Box(len, th, 0.025), 'garageTrim', T((x0 + x1) / 2, (y0 + y1) / 2, 0.062, 0, 0, Math.atan2(y1 - y0, x1 - x0))); };
    t(0, -0.055, w, -0.055); t(0, -h + 0.055, w, -h + 0.055); t(0, -sh * 1.0 - 0.02, w, -sh * 1.0 - 0.02, 0.09); t(0, -h / 2 - sh / 2, w, -h / 2 - sh / 2, 0.09);
    t(0.055, 0, 0.055, -h); t(w - 0.055, 0, w - 0.055, -h); t(w / 2, 0, w / 2, -h, 0.13);
    t(0.12, -h + 0.1, w / 2 - 0.1, -sh * 1.0 - 0.1, 0.1); t(w - 0.12, -h + 0.1, w / 2 + 0.1, -sh * 1.0 - 0.1, 0.1);
    for (const x of [0.48, 1.2, 1.92, 2.88, 3.6, 4.32]) {
      D.put(Box(0.56, 0.3, 0.012), 'glassDark', T(x, -sh / 2 - 0.03, 0.056));
      D.put(Box(0.025, 0.3, 0.02), 'garageTrim', T(x, -sh / 2 - 0.03, 0.065));
    }
    for (const [x, sgn] of [[0.02, 1], [w - 0.02, -1]]) for (const y of [-0.85, -1.45, -2.05]) {
      D.put(Box(0.55, 0.045, 0.01), 'iron', T(x + sgn * 0.275, y, 0.08));
      D.put(new THREE.SphereGeometry(0.03, 8, 6), 'iron', T(x + sgn * 0.55, y, 0.08));
    }
    for (const dx of [-0.2, 0.2]) D.put(new THREE.TorusGeometry(0.07, 0.01, 6, 16), 'iron', T(w / 2 + dx, -1.3, 0.085));
  }
  // Seitentür der Garage
  {
    const hingeU = gDoorO.u - gDoorO.w / 2 + 0.06;
    house.put(extrude(ringShape(gDoorO, 0.06), 0.09), 'beam', mul(GR.F, T(0, 0, -0.24)));
    const D = dyn('GarageSideDoor', mul(GR.F, T(hingeU, 0, -0.2)), { type: 'hingedDoor', axis: 'y', openAngleDeg: 95 });
    const w = gDoorO.w - 0.12, h = gDoorO.h - 0.06;
    D.put(Box(w, h, 0.05), 'door', T(w / 2, h / 2, 0));
    for (const y of [0.35, 1.75]) D.put(Box(w * 0.8, 0.04, 0.01), 'iron', T(w * 0.4, y, 0.03));
    D.put(Box(0.03, 0.18, 0.02), 'steelBlack', T(w - 0.1, 1.0, 0.035));
    D.put(Box(0.12, 0.02, 0.04), 'steelBlack', T(w - 0.14, 1.02, 0.05));
  }

  /* =============================================================== Hauptdach */
  hipRoof(house, { x0: -8, x1: 4, z0: -6, z1: 4, y: TOP, pitch: 22, over: 0.6 });

  /* =============================================================== Innenraum (durch die Fenster sichtbar) */
  box(inside, 'floorWood', -7.7, 0.05, -5.7, 3.7, G0, 3.7);
  box(inside, 'floorWood', -2.9, 0.05, 3.7, -0.5, G0, 5.1);
  box(inside, 'floorWood', -7.7, F2 - 0.05, -5.7, 3.7, F2, 3.7);
  box(inside, 'interior', -7.7, F2 - 0.3, -5.7, 3.7, F2 - 0.05, 3.7);
  box(inside, 'interior', -7.7, TOP - 0.15, -5.7, 3.7, TOP, 3.7);
  box(inside, 'floorWood', -2.9, F2 - 0.05, 2.9, -0.5, F2, 5.1);
  box(inside, 'interior', -2.9, F2 - 0.3, 2.9, -0.5, F2 - 0.05, 5.1);
  box(inside, 'interior', -2.9, TOWER_TOP - 0.15, 2.9, -0.5, TOWER_TOP, 5.1);
  box(inside, 'concrete', 4.3, 0, -2.7, 10.1, 0.05, 4.3);
  box(inside, 'interior', 4.3, GAR_TOP - 0.15, -2.7, 10.1, GAR_TOP - 0.05, 4.3);
  // Trennwände mit Durchgängen
  for (const [y0, y1] of [[G0, F2 - 0.3], [F2, TOP - 0.15]]) {
    box(inside, 'interior', -7.7, y0, -1.1, -3.6, y1, -0.95); box(inside, 'interior', -2.4, y0, -1.1, 3.7, y1, -0.95);
    box(inside, 'interior', -3.6, y0 + 2.2, -1.1, -2.4, y1, -0.95);
    box(inside, 'interior', 0.8, y0, -0.95, 0.95, y1, 2.0);
  }
  // Treppe
  for (let i = 0; i < 13; i++) box(inside, 'darkWood', -2.4, G0, 2.4 - i * 0.26, -1.0, G0 + (i + 1) * 0.255, 2.66 - i * 0.26);
  if (o.furniture) {
  // Möbel: Wohnzimmer
  box(inside, 'sofa', -7.4, G0, 1.2, -4.6, G0 + 0.45, 2.1); box(inside, 'sofa', -7.4, G0, 1.85, -4.6, G0 + 0.9, 2.15);
  box(inside, 'sofa', -7.5, G0, 1.2, -7.2, G0 + 0.65, 2.15); box(inside, 'sofa', -4.8, G0, 1.2, -4.5, G0 + 0.65, 2.15);
  box(inside, 'rug', -7.2, G0, -0.6, -4.6, G0 + 0.01, 1.1); box(inside, 'darkWood', -6.6, G0, -0.1, -5.2, G0 + 0.42, 0.7);
  // Küche
  box(inside, 'whitePaint', -0.5, G0, -5.65, 3.6, G0 + 0.9, -5.05); box(inside, 'stone', -0.5, G0 + 0.9, -5.7, 3.6, G0 + 0.94, -5.0);
  box(inside, 'darkWood', 0.4, G0, -3.6, 2.8, G0 + 0.92, -2.7); box(inside, 'stone', 0.3, G0 + 0.92, -3.7, 2.9, G0 + 0.97, -2.6);
  // Esszimmer
  box(inside, 'darkWood', 1.4, G0 + 0.72, 1.6, 3.2, G0 + 0.77, 2.6);
  for (const [x, z] of [[1.5, 1.7], [3.1, 1.7], [1.5, 2.5], [3.1, 2.5]]) box(inside, 'darkWood', x - 0.03, G0, z - 0.03, x + 0.03, G0 + 0.72, z + 0.03);
  // Schlafzimmer
  box(inside, 'darkWood', -7.6, F2, -5.4, -5.6, F2 + 0.45, -3.2); box(inside, 'curtain', -7.5, F2 + 0.45, -5.3, -5.7, F2 + 0.6, -3.3);
  box(inside, 'darkWood', -7.65, F2, -5.5, -7.55, F2 + 1.2, -3.1);
  }
  // Deckenleuchten
  for (const [x, y, z] of [[-6, F2 - 0.31, 0.8], [1.8, F2 - 0.31, 2], [1.6, F2 - 0.31, -3.4], [-5.5, TOP - 0.16, -3], [1.5, TOP - 0.16, 1.5], [-1.7, TOWER_TOP - 0.16, 4], [7.2, GAR_TOP - 0.16, 0.8]])
    inside.put(Cyl(0.22, 0.22, 0.03, 16), 'lampWarm', T(x, y, z));

  /* =============================================================== Grundstück */
  const POOL = o.pool ? { ...o.pool, depth: 1.6 } : null;
  const flat = (shape, mat, B, y0, y1) => { const g = extrude(shape, y1 - y0); B.put(g, mat, T(0, y0, 0, -Math.PI / 2)); };
  const rectShape = (x0, z0, x1, z1, Cls = THREE.Shape) => { const s = new Cls(); s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1); s.lineTo(x0, -z1); s.lineTo(x0, -z0); return s; };
  { const s = rectShape(-12, -18, 13, 13); if (POOL) s.holes.push(rectShape(POOL.x0, POOL.z0, POOL.x1, POOL.z1, THREE.Path)); flat(s, 'grass', site, -0.12, 0); }
  // Terrasse + Pooldeck
  { const s = rectShape(-8.2, POOL ? -17 : -11, 3.2, -6); if (POOL) s.holes.push(rectShape(POOL.x0 - 0.35, POOL.z0 - 0.35, POOL.x1 + 0.35, POOL.z1 + 0.35, THREE.Path)); flat(s, 'pavers', site, -0.05, 0.035); }
  if (POOL) { const s = rectShape(POOL.x0 - 0.35, POOL.z0 - 0.35, POOL.x1 + 0.35, POOL.z1 + 0.35); s.holes.push(rectShape(POOL.x0, POOL.z0, POOL.x1, POOL.z1, THREE.Path)); flat(s, 'stone', site, -0.05, 0.07); }
  // Pool
  if (POOL) {
    const { x0, x1, z0, z1, depth } = POOL, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, band = 0.28;
    const P = (W, H, mat, x, y, z, ry) => site.put(new THREE.PlaneGeometry(W, H), mat, T(x, y, z, 0, ry, 0));
    for (const [W, x, z, ry] of [[w, cx, z1, Math.PI], [w, cx, z0, 0], [d, x0, cz, Math.PI / 2], [d, x1, cz, -Math.PI / 2]]) {
      P(W, band, 'poolTile', x, 0.0 - band / 2, z, ry);
      P(W, depth - band, 'poolPlaster', x, -band - (depth - band) / 2, z, ry);
    }
    site.put(new THREE.PlaneGeometry(w, d), 'poolPlaster', T(cx, -depth, cz, -Math.PI / 2));
    for (let i = 0; i < 3; i++) box(site, 'poolPlaster', x1 - 1.6, -depth, z1 - 0.35 * (i + 1), x1, -0.3 - i * 0.35, z1);
    site.put(new THREE.PlaneGeometry(w, d), 'water', T(cx, -0.12, cz, -Math.PI / 2));
    site.put(new THREE.CircleGeometry(0.12, 16), 'poolLight', T(cx, -0.75, z0 + 0.005));
  }
  // Einfahrt mit Dehnfugen
  box(site, 'concrete', 4.2, -0.05, 4.6, 10.2, 0.04, 13);
  for (let z = 7; z < 13; z += 2.5) box(site, 'joint', 4.2, 0.04, z - 0.01, 10.2, 0.042, z + 0.01);
  box(site, 'joint', 7.19, 0.04, 4.6, 7.21, 0.042, 13);
  // Eingangspodest (Saltillo) und Wege
  box(site, 'tileSill', -3.5, 0, 5.4, 0.1, G0, 6.6);
  box(site, 'tileSill', -3.3, 0, 6.6, -0.1, 0.15, 7.0);
  box(site, 'pavers', -2.3, -0.05, 7.0, -1.1, 0.03, 13);
  box(site, 'pavers', -1.1, -0.05, 9.0, 4.2, 0.03, 10.0);
  box(site, 'coir', -2.0, G0, 5.5, -1.0, G0 + 0.02, 6.05);
  // Seitenweg links und Hof hinten
  box(site, 'concrete', -11.6, -0.05, -6, -8.1, 0.03, -2.3);
  box(site, 'concrete', 10.45, -0.05, -2.5, 12.6, 0.03, 3.6);
  // Beete vor dem Haus
  box(site, 'mulch', -8, -0.05, 4.0, -3.5, 0.05, 5.7);
  box(site, 'mulch', -0.2, -0.05, 4.0, 4.0, 0.05, 5.5);
  box(site, 'mulch', -11.6, -0.05, -1.5, -9.3, 0.05, 12.6);
  for (const [x0, x1, z0, z1] of [[-8, -3.5, 5.7, 5.8], [-0.2, 4.0, 5.5, 5.6]]) box(site, 'stone', x0, -0.05, z0, x1, 0.12, z1);
  // Gartenmauer (hinten) mit Holztor
  const gardenWall = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
    site.put(Box(0.22, 1.8, len), 'stucco', T((x0 + x1) / 2, 0.9, (z0 + z1) / 2, 0, ry, 0));
    site.put(Box(0.34, 0.07, len + 0.12), 'tileSill', T((x0 + x1) / 2, 1.835, (z0 + z1) / 2, 0, ry, 0));
  };
  gardenWall(-12, -18, -12, -2); gardenWall(-12, -18, 13, -18); gardenWall(13, -18, 13, -3); gardenWall(10.4, -3, 13, -3);
  gardenWall(-12, -2, -10.6, -2); gardenWall(-9.4, -2, -8, -2);
  box(site, 'door', -10.6, 0.05, -2.04, -9.4, 1.65, -1.96);
  for (const y of [0.3, 1.35]) box(site, 'iron', -10.55, y, -1.95, -9.7, y + 0.04, -1.94);

  if (o.pergola) {
  /* =============================================================== Pergola (Terrasse) */
  for (const x of [-7.6, -4.6, -1.6, 1.4]) {
    box(site, 'stucco', x - 0.18, 0.03, -9.78, x + 0.18, 2.85, -9.42);
    box(site, 'stone', x - 0.24, 2.85, -9.84, x + 0.24, 2.97, -9.36);
    box(site, 'plinth', x - 0.21, 0.03, -9.81, x + 0.21, 0.35, -9.39);
  }
  box(site, 'beam', -8.1, 2.97, -9.72, 1.9, 3.25, -9.48);
  box(site, 'beam', -8.1, 2.95, -6.12, 1.9, 3.15, -6.0);
  for (let x = -7.9; x <= 1.8; x += 0.6) box(site, 'beam', x - 0.04, 3.15, -10.15, x + 0.04, 3.37, -6.0);
  for (let z = -6.6; z > -10; z -= 0.9) box(site, 'beam', -8.1, 3.37, z - 0.03, 1.9, 3.43, z + 0.03);
  // Bougainvillea über der Pergola
  for (let i = 0; i < 9; i++) veg.put(blob(rr(0.4, 0.75), 2, 0.4, i, 1.4, 0.55, 1.0), i % 3 ? 'bougain' : 'foliage', T(rr(-8, -4), 3.5, rr(-9.9, -6.4)));
  for (let i = 0; i < 4; i++) veg.put(blob(rr(0.35, 0.5), 2, 0.4, 30 + i, 0.8, 1.6, 0.8), 'bougain', T(-7.75 + rr(-0.15, 0.15), 1.6 + i * 0.4, -9.4 + rr(0.05, 0.25)));

  }
  /* =============================================================== Requisiten */
  // Liegen
  const lz = POOL ? Math.max(POOL.z0 - 0.95, -16.8) : -14, lx = POOL ? (POOL.x0 + POOL.x1) / 2 : -3;
  for (const x of [lx - 1.3, lx + 1.3]) {
    const z = lz;
    box(props, 'whitePaint', x - 0.36, 0.25, z - 1.0, x + 0.36, 0.3, z + 0.95);
    for (const [dx, dz] of [[-0.32, -0.95], [0.32, -0.95], [-0.32, 0.9], [0.32, 0.9]]) box(props, 'whitePaint', x + dx - 0.03, 0.03, z + dz - 0.03, x + dx + 0.03, 0.27, z + dz + 0.03);
    box(props, 'fabric', x - 0.33, 0.3, z - 0.95, x + 0.33, 0.38, z + 0.35);
    props.put(Box(0.66, 0.08, 0.75), 'fabric', T(x, 0.6, z + 0.62, -1.0, 0, 0));
    props.put(Box(0.7, 0.04, 0.78), 'whitePaint', T(x, 0.56, z + 0.66, -1.0, 0, 0));
  }
  // Sonnenschirm
  props.put(Cyl(0.025, 0.025, 2.5, 8), 'steel', T(lx, 1.28, lz - 0.2));
  props.put(Cyl(0.25, 0.3, 0.06, 16), 'steelBlack', T(lx, 0.07, lz - 0.2));
  props.put(new THREE.ConeGeometry(1.5, 0.45, 8, 1, true), 'umbrella', T(lx, 2.35, lz - 0.2));
  props.put(Cyl(0.04, 0.04, 0.12, 8), 'darkWood', T(lx, 2.62, lz - 0.2));
  // Esstisch unter der Pergola
  props.put(Cyl(0.6, 0.6, 0.05, 24), 'darkWood', T(-5.6, 0.76, -7.9));
  props.put(Cyl(0.06, 0.12, 0.73, 10), 'steelBlack', T(-5.6, 0.39, -7.9));
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4, x = -5.6 + Math.cos(a) * 0.95, z = -7.9 + Math.sin(a) * 0.95, ry = -a + Math.PI / 2;
    props.put(Box(0.45, 0.04, 0.45), 'darkWood', T(x, 0.46, z, 0, ry, 0));
    props.put(Box(0.45, 0.45, 0.04), 'darkWood', mul(T(x, 0.46, z, 0, ry, 0), T(0, 0.24, 0.22)));
    for (const [dx, dz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) props.put(Box(0.04, 0.46, 0.04), 'steelBlack', mul(T(x, 0, z, 0, ry, 0), T(dx, 0.23, dz)));
  }
  // Grill
  box(props, 'steel', -0.6, 0.85, -7.3, 0.4, 1.0, -6.75);
  props.put(Cyl(0.27, 0.27, 0.95, 16, false, 0), 'steel', T(-0.1, 1.0, -7.02, 0, 0, Math.PI / 2, 1, 1, 0.95));
  box(props, 'steelBlack', -0.6, 0.05, -7.3, 0.4, 0.85, -6.75);
  box(props, 'steelBlack', 0.1, 1.08, -6.7, 0.35, 1.12, -6.66);
  // Mülltonnen (LA: schwarz, blau, grün)
  [['binBlack', 0.9], ['binBlue', 1.7], ['binGreen', 2.5]].forEach(([m, z]) => {
    const x = 11.3;
    props.put(Cyl(0.42, 0.34, 1.0, 4), m, T(x, 0.55, z, 0, Math.PI / 4));
    props.put(Box(0.66, 0.05, 0.66), m, T(x, 1.07, z));
    for (const dz of [-0.24, 0.24]) props.put(Cyl(0.1, 0.1, 0.05, 12), 'binBlack', T(x + 0.28, 0.13, z + dz, 0, 0, Math.PI / 2));
  });
  // Klimagerät
  box(props, 'concrete', -9.6, 0.0, -5.0, -8.4, 0.12, -3.8);
  props.put(Box(0.85, 0.75, 0.85), 'acGrille', T(-9.0, 0.5, -4.4));
  box(props, 'acMetal', -9.45, 0.87, -4.85, -8.55, 0.92, -3.95);
  props.put(Cyl(0.32, 0.32, 0.02, 20), 'steelBlack', T(-9.0, 0.93, -4.4));
  for (const r of [0, Math.PI / 2]) props.put(Box(0.66, 0.02, 0.02), 'acMetal', T(-9.0, 0.95, -4.4, 0, r, 0));
  props.put(Cyl(0.02, 0.02, 1.0, 6), 'steel', T(-8.15, 0.5, -4.6));
  // Stromzähler an der Garage
  props.put(Box(0.3, 0.5, 0.12), 'acMetal', T(10.47, 1.5, 0.6));
  props.put(Cyl(0.08, 0.08, 0.08, 16), 'glass', T(10.56, 1.55, 0.6, 0, 0, Math.PI / 2));
  // Briefkasten
  box(props, 'beam', 3.55, 0, 12.45, 3.65, 1.05, 12.55);
  box(props, 'steelBlack', 3.48, 1.05, 12.25, 3.72, 1.25, 12.75);
  props.put(Cyl(0.12, 0.12, 0.5, 16, false), 'steelBlack', T(3.6, 1.25, 12.5, Math.PI / 2, 0, 0));
  box(props, 'orange', 3.72, 1.2, 12.5, 3.74, 1.4, 12.53);
  if (o.hoop) {
  // Basketballkorb an der Einfahrt
  props.put(Cyl(0.065, 0.075, 3.6, 12), 'steelBlack', T(10.9, 1.8, 9.5));
  box(props, 'steelBlack', 10.0, 3.18, 9.46, 10.9, 3.26, 9.54);
  box(props, 'whitePaint', 9.96, 2.75, 8.9, 10.0, 3.6, 10.1);
  for (const [y0, y1, z0, z1] of [[3.05, 3.08, 9.2, 9.8], [3.4, 3.43, 9.2, 9.8], [3.05, 3.43, 9.2, 9.23], [3.05, 3.43, 9.77, 9.8]]) box(props, 'orange', 9.95, y0, z0, 9.96, y1, z1);
  props.put(new THREE.TorusGeometry(0.23, 0.012, 6, 24), 'orange', T(9.72, 3.05, 9.5, Math.PI / 2));
  props.put(Cyl(0.23, 0.15, 0.42, 16, true), 'net', T(9.72, 2.84, 9.5));
  }
  // Terrakottatöpfe am Eingang
  for (const x of [-3.2, -0.2]) {
    props.put(Cyl(0.24, 0.17, 0.5, 16), 'terracotta', T(x, G0 + 0.25, 6.35));
    veg.put(blob(0.35, 2, 0.3, x * 3, 1, 0.9, 1), 'foliage', T(x, G0 + 0.72, 6.35));
  }

  /* =============================================================== Vegetation */
  // Washingtonia-Fächerpalme (typisch Los Angeles)
  function fanGeo(Rad, seed) {
    const pos = [], uv = [], idx = [], A = 2.35, NS = 30, NR = 4;
    for (let k = 0; k <= NR; k++) for (let j = 0; j <= NS; j++) {
      const a = -A + 2 * A * j / NS, r = Rad * k / NR, t = k / NR;
      const y = -0.38 * t * t * (0.6 + 0.4 * Math.abs(Math.sin(a))) + (j % 2 ? 1 : -1) * 0.04 * t;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uv.push(0.5 + Math.cos(a) * r / (2 * Rad), 0.5 + Math.sin(a) * r / (2 * Rad));
    }
    for (let k = 0; k < NR; k++) for (let j = 0; j < NS; j++) {
      const a = k * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function trunkGeo(H, lean, rBase, rMid, rTop, seg = 10, rings = 28) {
    const pos = [], uv = [], idx = [];
    const ctr = t => V3(lean.x * t * t, t * H, lean.y * t * t);
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, c = ctr(t);
      const r = rMid + (rBase - rMid) * Math.pow(1 - t, 8) + (rTop - rMid) * Math.pow(t, 6);
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * Math.PI * 2;
        pos.push(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); uv.push(j / seg, t * H);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return { g, top: ctr(1) };
  }
  function washingtonia(x, z, H, lean, seed) {
    const { g, top } = trunkGeo(H, lean, 0.45, 0.23, 0.3);
    veg.put(g, 'palmTrunk', T(x, 0, z));
    const tx = x + top.x, tz = z + top.z;
    veg.put(Cyl(0.5, 0.36, 2.6, 14, true), 'deadFrond', T(tx, H - 1.0, tz));
    veg.put(Cyl(0.3, 0.42, 0.7, 12), 'petiole', T(tx, H + 0.45, tz));
    const n = 32;
    for (let i = 0; i < n; i++) {
      const phi = i * 2.39996 + seed, t = i / n;
      const elev = (72 - t * 100 + rr(-8, 8)) * Math.PI / 180, L = rr(1.3, 1.9);
      const dry = t > 0.88;
      const base = T(tx, H + 0.7, tz, 0, phi, elev);
      veg.put(Box(L, 0.035, 0.06), 'petiole', mul(base, T(L / 2, 0, 0)));
      veg.put(fanGeo(rr(0.95, 1.15), seed + i), dry ? 'fanLeafDry' : 'fanLeaf', mul(base, T(L, 0, 0, 0, 0, -elev * 0.4)));
    }
  }
  washingtonia(11.8, -15.8, 12.0, { x: -0.6, y: 0.4 }, 3);

  // Königspalme (Syagrus) im Garten
  function pinnateGeo(L, Wd) {
    const pos = [], uv = [], idx = [], NS = 14;
    for (let i = 0; i <= NS; i++) {
      const s = i / NS, x = s * L, y = s * L * 0.55 - s * s * L * 0.95;
      for (const [k, u] of [[-1, 0], [0, 0.5], [1, 1]]) {
        pos.push(x, y + (k === 0 ? 0.08 : -0.06) * Math.sin(Math.PI * s), k * Wd / 2 * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, s * 1.1))));
        uv.push(u, s);
      }
    }
    for (let i = 0; i < NS; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, b = a + 1, c = a + 3, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function queenPalm(x, z, H, seed) {
    const { g, top } = trunkGeo(H, { x: 0.2, y: -0.15 }, 0.26, 0.17, 0.2);
    veg.put(g, 'palmTrunkGrey', T(x, 0, z));
    const tx = x + top.x, tz = z + top.z;
    veg.put(Cyl(0.14, 0.2, 1.0, 10), 'petiole', T(tx, H + 0.4, tz));
    for (let i = 0; i < 18; i++) {
      const phi = i * 2.39996 + seed, elev = (50 - (i / 18) * 55 + rr(-6, 6)) * Math.PI / 180;
      veg.put(pinnateGeo(rr(2.6, 3.3), rr(1.4, 1.7)), 'pinnate', T(tx, H + 0.75, tz, 0, phi, elev));
    }
  }
  queenPalm(2.6, -16.6, 7.5, 5);
  queenPalm(-10.5, -16.4, 6.4, 7);

  // Zitronenbaum
  {
    const x = -10.2, z = -11.5;
    veg.put(Cyl(0.07, 0.1, 1.3, 8), 'bark', T(x, 0.65, z));
    for (const [dx, dy, dz, r] of [[0, 1.9, 0, 0.95], [0.5, 1.65, 0.3, 0.7], [-0.45, 1.7, -0.25, 0.75], [0.1, 2.35, -0.1, 0.65]])
      veg.put(blob(r, 2, 0.22, dx * 10), 'citrus', T(x + dx, dy, z + dz));
    for (let i = 0; i < 26; i++) {
      const a = rr(0, Math.PI * 2), e = rr(-0.6, 0.8), r = 0.95;
      veg.put(new THREE.SphereGeometry(0.05, 8, 6), 'lemon', T(x + Math.cos(a) * Math.cos(e) * r, 1.9 + Math.sin(e) * r, z + Math.sin(a) * Math.cos(e) * r, 0, 0, 0, 1, 1.25, 1));
    }
  }
  // --------------------------------------------------------- Pflanzen-Bausteine
  function cypress(x, z, h) {
    veg.put(Cyl(0.08, 0.1, 0.6, 6), 'bark', T(x, 0.3, z));
    veg.put(blob(0.55, 3, 0.26, x * 3 + z, 1, h / 1.1, 1), 'cypress', T(x, h / 2 + 0.2, z));
  }
  function bush(x, z, r, mat = 'foliage') { veg.put(blob(r, 2, 0.28, x * 7 + z, 1.15, 0.85, 1), mat, T(x, r * 0.65, z)); }
  function agave(x, z, s = 1) {
    for (let i = 0; i < 16; i++) {
      const phi = i * 2.39996, tilt = (25 + (i % 4) * 14) * Math.PI / 180, len = (0.55 + (i % 3) * 0.12) * s;
      const g = new THREE.ConeGeometry(0.075 * s, len, 4); g.translate(0, len / 2, 0); g.scale(1, 1, 0.35);
      veg.put(g, 'agave', T(x, 0.05, z, tilt, phi, 0));
    }
  }
  function grassClump(x, z) {
    for (let i = 0; i < 18; i++) {
      const phi = rr(0, Math.PI * 2), tilt = rr(0.05, 0.5), h = rr(0.5, 0.85);
      const g = new THREE.ConeGeometry(0.025, h, 3); g.translate(0, h / 2, 0);
      veg.put(g, 'grassOrn', T(x + rr(-0.1, 0.1), 0.05, z + rr(-0.1, 0.1), tilt, phi, 0));
    }
  }
  const ribbed = (g, n, amt) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + amt * Math.cos(a * n); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  function barrelCactus(x, z, r) { veg.put(ribbed(new THREE.SphereGeometry(r, 20, 10), 14, 0.07), 'cactus', T(x, r * 0.75, z, 0, 0, 0, 1, 1.15, 1)); veg.put(new THREE.SphereGeometry(r * 0.3, 8, 4), 'flowerOrange', T(x, r * 1.85, z, 0, 0, 0, 1, 0.4, 1)); }
  function columnCactus(x, z, h) {
    const arms = [[0, 0, h], [0.25, 0.1, h * 0.7], [-0.2, 0.18, h * 0.55], [0.05, -0.25, h * 0.8]];
    for (const [dx, dz, hh] of arms) {
      veg.put(ribbed(new THREE.CylinderGeometry(0.11, 0.13, hh, 12, 4), 8, 0.08), 'cactus', T(x + dx, hh / 2, z + dz));
      veg.put(ribbed(new THREE.SphereGeometry(0.11, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2), 8, 0.08), 'cactus', T(x + dx, hh, z + dz));
    }
  }
  function boulder(x, z, r) { veg.put(blob(r, 2, 0.3, x * 5 + z, 1.4, 0.65, 1.1), 'rock', T(x, r * 0.2, z, 0, rr(0, 3), 0)); }
  function banana(x, z, h = 2.4) {
    veg.put(Cyl(0.09, 0.13, h * 0.6, 8), 'petiole', T(x, h * 0.3, z));
    for (let i = 0; i < 7; i++) veg.put(pinnateGeo(rr(1.5, 1.9), 0.55), 'banana', T(x, h * 0.58, z, 0, i * 2.39996 + x, (55 - i * 6) * Math.PI / 180));
  }
  function strelitzia(x, z) {
    for (let i = 0; i < 9; i++) {
      const phi = i * 2.39996 + z, e = rr(55, 75) * Math.PI / 180;
      veg.put(Box(0.02, 0.6, 0.02), 'petiole', T(x, 0.3, z, 0, phi, Math.PI / 2 - e));
      veg.put(pinnateGeo(0.75, 0.3), 'banana', mul(T(x, 0.05, z, 0, phi, e), T(0.45, 0, 0)));
    }
    for (let i = 0; i < 3; i++) {
      const phi = i * 2.1 + x, fx = x + Math.cos(phi) * 0.15, fz = z + Math.sin(phi) * 0.15;
      veg.put(new THREE.ConeGeometry(0.03, 0.26, 5), 'flowerOrange', T(fx, 1.05, fz, 0, -phi, Math.PI / 2 + 0.3));
      veg.put(new THREE.ConeGeometry(0.02, 0.14, 5), 'flowerBlue', T(fx, 1.1, fz, 0, -phi, Math.PI / 2 - 0.2));
    }
  }
  function olive(x, z, s = 1) {
    for (let i = 0; i < 3; i++) veg.put(Cyl(0.06 * s, 0.11 * s, 1.6 * s, 7), 'bark', T(x + (i - 1) * 0.12, 0.75 * s, z, (i - 1) * 0.25, 0, (i - 1) * 0.3));
    for (const [dx, dy, dz, r] of [[0, 2.0, 0, 1.1], [0.8, 1.8, 0.3, 0.8], [-0.7, 1.85, -0.3, 0.85], [0.1, 2.4, 0.4, 0.7]])
      veg.put(blob(r * s, 2, 0.35, x + dx * 9, 1.2, 0.6, 1.1), 'olive', T(x + dx * s, dy * s, z + dz * s));
  }
  function lavenderRow(x0, z0, x1, z1, n) { for (let i = 0; i <= n; i++) { const t = i / n; veg.put(blob(0.26, 1, 0.3, i + x0, 1, 0.75, 1), 'lavender', T(x0 + (x1 - x0) * t, 0.2, z0 + (z1 - z0) * t)); } }
  function urn(x, z, s = 1) {
    const pts = [[0, 0], [0.16, 0], [0.13, 0.08], [0.24, 0.3], [0.27, 0.5], [0.2, 0.68], [0.24, 0.72], [0.22, 0.75]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    props.put(new THREE.LatheGeometry(pts, 16), 'terracotta', T(x, 0.04, z));
  }
  function frontLowWall() {
    const seg = (x0, x1) => { box(site, 'stucco', x0, 0, 12.55, x1, 0.85, 12.8); box(site, 'tileSill', x0 - 0.05, 0.85, 12.5, x1 + 0.05, 0.92, 12.85); };
    seg(-12, -2.6); seg(-0.8, 4.0); seg(10.4, 13);
    for (const x of [-2.6, -0.8]) { box(site, 'stucco', x - 0.25, 0, 12.45, x + 0.25, 1.3, 12.9); box(site, 'stone', x - 0.3, 1.3, 12.4, x + 0.3, 1.38, 12.95); }
  }

  // --------------------------------------------------------- Rückseite (alle Stile)
  if (o.garden !== 'desert') {
    const x = -10.2, z = -11.5;
    veg.put(Cyl(0.07, 0.1, 1.3, 8), 'bark', T(x, 0.65, z));
    for (const [dx, dy, dz, r] of [[0, 1.9, 0, 0.95], [0.5, 1.65, 0.3, 0.7], [-0.45, 1.7, -0.25, 0.75], [0.1, 2.35, -0.1, 0.65]])
      veg.put(blob(r, 2, 0.22, dx * 10), 'citrus', T(x + dx, dy, z + dz));
    for (let i = 0; i < 26; i++) {
      const a = rr(0, Math.PI * 2), e = rr(-0.6, 0.8), r = 0.95;
      veg.put(new THREE.SphereGeometry(0.05, 8, 6), 'lemon', T(x + Math.cos(a) * Math.cos(e) * r, 1.9 + Math.sin(e) * r, z + Math.sin(a) * Math.cos(e) * r, 0, 0, 0, 1, 1.25, 1));
    }
  } else { olive(-10.0, -11.5, 0.9); columnCactus(-10.5, -15.5, 2.6); boulder(-9.5, -14.2, 0.6); }
  bush(9.8, -2.6, 0.6);

  // --------------------------------------------------------- Vorgarten je nach Stil
  const g = o.garden;
  if (g === 'desert' || g === 'mediterranean') {
    const m = g === 'desert' ? 'dg' : 'gravel';
    box(site, m, -12, -0.05, 5.8, -2.3, 0.015, 13); box(site, m, -1.1, -0.05, 5.6, 4.2, 0.015, 9.0); box(site, m, -1.1, -0.05, 10.0, 4.2, 0.015, 13);
    box(site, m, 10.2, -0.05, 4.6, 13, 0.015, 13);
  }
  if (g === 'lawn') {
    washingtonia(-9.4, 10.6, 13.5, { x: 0.5, y: -0.3 }, 1);
    washingtonia(-6.6, 11.9, 10.8, { x: -0.4, y: 0.35 }, 2);
    for (const [x, z, h] of [[12.3, 6.0, 5.5], [12.3, 8.6, 6.2], [12.3, 11.2, 5.8]]) cypress(x, z, h);
    veg.put(hedgeBox(0.9, 1.2, 13.5, 1), 'foliage', T(-11.45, 0, 5.4));
    for (const [x, z, r] of [[-7.4, 4.9, 0.55], [-6.2, 5.1, 0.45], [-4.2, 4.9, 0.55], [0.4, 4.8, 0.5], [3.3, 4.8, 0.55]]) bush(x, z, r);
    agave(-5.3, 5.1, 1.1); agave(1.9, 4.9, 0.9); agave(-10.2, 3.5, 1.2); agave(-10.4, 8.0, 1.0);
    for (const [x, z] of [[-8.3, 5.2], [-3.9, 5.25], [1.2, 5.1], [-10.6, 0.5], [-10.2, 5.8], [-10.5, 11.5]]) grassClump(x, z);
    for (let i = 0; i < 7; i++) veg.put(blob(rr(0.35, 0.6), 2, 0.4, 50 + i, 1, 1.2, 0.7), i % 3 ? 'bougain' : 'foliage', T(10.7, 0.4 + i * 0.35, rr(-2.6, -1.0)));
  } else if (g === 'desert') {
    washingtonia(-8.8, 11.2, 12.5, { x: 0.3, y: 0.2 }, 4);
    washingtonia(11.6, 11.5, 9.5, { x: -0.3, y: -0.2 }, 6);
    for (const [x, z, r] of [[-6.5, 9.5, 0.7], [-5.8, 10.3, 0.45], [-10.2, 6.5, 0.8], [1.5, 11.8, 0.6], [11.5, 7, 0.7], [-3.8, 12.2, 0.4]]) boulder(x, z, r);
    for (const [x, z, s2] of [[-7.2, 9.0, 1.3], [-4.4, 7.6, 1.0], [0.8, 7.2, 1.1], [2.8, 11.0, 0.9], [-10.4, 9.8, 1.2], [11.6, 5.8, 1.0], [-6.2, 5.0, 1.0], [2.0, 4.9, 0.9]]) agave(x, z, s2);
    for (const [x, z, r] of [[-5.9, 9.0, 0.28], [-6.8, 10.4, 0.22], [1.0, 8.2, 0.3], [-10.8, 3.5, 0.32], [3.0, 5.0, 0.25], [-4.5, 4.9, 0.25]]) barrelCactus(x, z, r);
    columnCactus(-10.8, 1.5, 2.8); columnCactus(-8.1, 4.9, 2.2); columnCactus(12.2, 9.6, 3.0);
    for (const [x, z] of [[-3.4, 9.6], [-8.5, 7.2], [0.2, 11.5], [-9.4, 12.3], [11.8, 3.3], [-0.6, 5.0]]) grassClump(x, z);
    for (let i = 0; i < 5; i++) veg.put(blob(rr(0.35, 0.55), 2, 0.4, 60 + i, 1, 1.2, 0.7), 'bougain', T(10.7, 0.4 + i * 0.35, rr(-2.6, -1.0)));
  } else if (g === 'tropical') {
    queenPalm(-9.0, 10.5, 8.0, 11); queenPalm(-6.2, 12.0, 6.8, 12); queenPalm(12.0, 11.8, 7.4, 13);
    washingtonia(-10.6, 3.0, 14.5, { x: 0.4, y: 0.2 }, 9);
    banana(-4.2, 11.6, 2.6); banana(-10.6, 7.5, 2.8); banana(12.0, 6.5, 2.5);
    for (const [x, z] of [[-7.3, 5.0], [-5.0, 5.0], [0.6, 4.9], [2.8, 4.9], [-10.3, 0.5]]) strelitzia(x, z);
    veg.put(hedgeBox(0.9, 1.6, 13.5, 3), 'foliage', T(-11.45, 0, 5.4));
    for (const [x, z, r] of [[-6.2, 5.0, 0.4], [-3.9, 5.1, 0.4], [1.8, 4.8, 0.45], [12.2, 9.2, 0.8], [12.2, 4.0, 0.7]]) bush(x, z, r);
    for (let i = 0; i < 12; i++) veg.put(blob(rr(0.4, 0.65), 2, 0.4, 70 + i, 1, 1.2, 0.7), i % 3 ? 'bougain' : 'foliage', T(10.7, 0.4 + (i % 6) * 0.4, -2.8 + Math.floor(i / 6) * 1.2 + rr(0, 0.6)));
    for (let i = 0; i < 6; i++) veg.put(blob(rr(0.3, 0.45), 2, 0.4, 90 + i, 1.3, 0.6, 0.9), i % 2 ? 'bougain' : 'foliage', T(4.4 + i * 1.1, 3.0, 4.8));
  } else if (g === 'mediterranean') {
    olive(-8.2, 9.6, 1.1); olive(-5.0, 11.6, 0.9);
    for (const [x, z, h] of [[-11.3, 12.3, 6.0], [-11.3, 6.5, 5.4], [12.3, 6.0, 5.5], [12.3, 8.6, 6.2], [12.3, 11.2, 5.8]]) cypress(x, z, h);
    lavenderRow(-2.75, 7.4, -2.75, 12.6, 12); lavenderRow(-0.65, 7.4, -0.65, 8.7, 3); lavenderRow(-0.65, 10.3, -0.65, 12.6, 5);
    lavenderRow(-8.0, 5.3, -3.6, 5.3, 9); lavenderRow(-0.1, 5.1, 3.9, 5.1, 8);
    for (const [x, z] of [[-10.4, 3.5], [-10.4, 9.0], [2.0, 7.0], [2.4, 11.6], [11.6, 3.5]]) veg.put(blob(0.42, 2, 0.12, x + z, 1, 1, 1), 'boxwood', T(x, 0.42, z));
    urn(-3.3, 7.1); urn(-0.1, 7.1); urn(10.9, 12.2, 1.4);
    for (const [x, z] of [[-9.8, 11.8], [-6.6, 7.2], [1.0, 12.3]]) grassClump(x, z);
  }
  if (o.frontWall) frontLowWall();

  /* =============================================================== Gehweg + Straße (abschaltbar) */
  if (o.street) {
  box(street, 'concrete', -12, -0.15, 13, 13, 0.04, 14.6);
  for (let x = -10.5; x < 13; x += 1.5) box(street, 'joint', x - 0.008, 0.04, 13, x + 0.008, 0.042, 14.6);
  box(street, 'concrete', -12, -0.2, 14.6, 13, 0.04, 14.8);
  box(street, 'asphalt', -12, -0.3, 14.8, 13, -0.12, 19);
  }

  /* =============================================================== Zusammenbauen */
  const root = new THREE.Group(); root.name = 'HouseLA_SpanishRevival';
  const addGroup = (name, B) => { const g = new THREE.Group(); g.name = name; B.build(name).forEach(m => g.add(m)); root.add(g); return g; };
  addGroup('House', house); addGroup('Interior', inside); addGroup('Site', site); addGroup('Props', props);
  addGroup('Vegetation', veg); if (o.street) addGroup('Street', street);
  for (const d of dyns) {
    const g = new THREE.Group(); g.name = d.name;
    d.matrix.decompose(g.position, g.quaternion, g.scale);
    d.B.build(d.name).forEach(m => g.add(m));
    g.userData = { ...d.meta };
    root.add(g);
  }
  const tris = [house, inside, site, props, veg, street, ...dyns.map(d => d.B)].reduce((s, b) => s + b.tris, 0);

  // Kollisionsboxen und Ankerpunkte für das Spiel
  root.userData = {
    asset: 'house_la', style: 'Spanish Colonial Revival, Los Angeles', units: 'meters', up: '+Y', front: '+Z',
    lot: { min: [-12, -18], max: [13, 13] },
    triangles: Math.round(tris),
    colliders: [
      { name: 'main', min: [-8, 0, -6], max: [4, 8.7, 4] },
      { name: 'tower', min: [-3.2, 0, 2.6], max: [-0.2, 9.4, 5.4] },
      { name: 'garage', min: [4, 0, -3], max: [10.4, 4.9, 4.6] },
      { name: 'wallLeft', min: [-12.11, 0, -18], max: [-11.89, 1.87, -2] },
      { name: 'wallBack', min: [-12, 0, -18.11], max: [13, 1.87, -17.89] },
      { name: 'wallRight', min: [12.89, 0, -18], max: [13.11, 1.87, -3] },
      ...(o.chimney ? [{ name: 'chimney', min: [-9.05, 0, -1.45], max: [-7.95, 9.0, 0.45] }] : []),
      ...(o.balcony ? [{ name: 'balcony', min: [-7.1, 3.0, 4], max: [-3.9, 4.6, 5.25] }] : []),
      ...(o.pergola ? [{ name: 'pergolaRoof', min: [-8.1, 2.95, -10.15], max: [1.9, 3.43, -6] }] : []),
      ...(POOL ? [{ name: 'pool', min: [POOL.x0, -1.6, POOL.z0], max: [POOL.x1, -0.12, POOL.z1], water: true }] : []),
    ],
    anchors: {
      frontDoor: [-1.7, G0, 5.7], garageDoor: [7.2, 0.05, 5.2], playerSpawn: [-1.7, 0.03, 9.5],
      carSpawn: { pos: [7.2, 0.05, 9.0], headingDeg: 0 }, mailbox: [3.6, 0, 12.5], ...(POOL ? { poolLadder: [POOL.x1 - 0.8, 0, POOL.z1 - 0.1] } : {}),
    },
  };
  if (o.mirror) root.scale.x = -1;
  root.userData.variant = { ...o, lib: undefined };
  return { root, materials: M, triangles: Math.round(tris) };
}
