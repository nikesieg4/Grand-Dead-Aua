// Exportiert prozedurale Assets als GLB und rendert Vorschaubilder.
// Aufruf: cd tools/asset-export && npm install && node export.mjs [asset]
// Benötigt Playwright mit Chromium (require('playwright')).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const threeDir = path.join(here, 'node_modules/three');
const asset = process.argv[2] || 'house_la';
const ASSETS = {
  house_la: {
    live: 'live', shots: {
      front: [[24, 9, 34], [-0.5, 3.6, 2], {}],
      street: [[-2, 1.7, 22], [-1.5, 4.5, 3], { fov: 50 }],
      entry: [[3.5, 2.6, 13], [-2, 3.0, 5], { fov: 38 }],
      garage: [[11, 2.2, 15], [7, 1.8, 4.6], { fov: 42, doors: 1 }],
      back: [[-16, 9, -28], [-2.5, 2.2, -9], {}],
      aerial: [[32, 38, 30], [0, 0, -2], { fov: 38 }],
      night: [[20, 6, 28], [-0.5, 3.5, 2], { night: true }],
    },
  },
  gated_community: {
    live: 'live=community', shots: {
      overview: [[-150, 70, 95], [0, 0, 0], { fov: 40 }],
      aerial: [[10, 120, 110], [4, 0, 0], { fov: 45 }],
      entrance: [[-108, 9, 16], [-60, 3, 0], { fov: 45 }],
      gate: [[-62, 7, 9], [-44, 5, 0], { fov: 50 }],
      boulevard: [[-36, 7.5, 2.5], [0, 6, 0], { fov: 55 }],
      cul: [[28, 16, 22], [48, 4, 0], { fov: 50 }],
      houses: [[0, 30, 60], [0, 4, 6], { fov: 45 }],
    },
  },
};
const cfg = ASSETS[asset];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(repo, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(repo) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/assets/viewer.html`;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(query, size = { width: 1600, height: 1000 }, scale = 1) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: scale });
  page.on('console', m => { if (m.type() === 'error') console.log('[browser]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  // three.js aus node_modules statt CDN
  await page.route(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)/, (route) => {
    const rel = route.request().url().replace(/^.*three@[^/]+\//, '');
    route.fulfill({ path: path.join(threeDir, rel), contentType: 'text/javascript' });
  });
  await page.goto(`${base}?${query}`);
  await page.waitForFunction(() => window.__ready || window.__error, null, { timeout: 600000 });
  const err = await page.evaluate(() => window.__error);
  if (err) throw new Error(err);
  return page;
}

const t0 = Date.now();
const live = await open(cfg.live);
const b64 = await live.evaluate(() => window.exportGLBBase64());
fs.mkdirSync(path.join(repo, 'assets/models'), { recursive: true });
const out = path.join(repo, `assets/models/${asset}.glb`);
fs.writeFileSync(out, Buffer.from(b64, 'base64'));
// Komprimieren: Meshopt + Quantisierung (three.js: GLTFLoader.setMeshoptDecoder)
{
  const { execFileSync } = await import('node:child_process');
  const raw = out.replace(/\.glb$/, '.raw.glb'); fs.renameSync(out, raw);
  const cli = path.join(here, 'node_modules/.bin/gltf-transform');
  execFileSync(cli, ['meshopt', raw, out, '--level', 'medium'], { stdio: 'inherit' });
  fs.unlinkSync(raw);
}
console.log(`GLB: ${out} (${(fs.statSync(out).size / 1e6).toFixed(2)} MB) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
await live.close();

// Vorschaubilder aus der exportierten GLB
const shots = cfg.shots;
const only = process.env.SHOTS ? process.env.SHOTS.split(',') : Object.keys(shots);
fs.mkdirSync(path.join(repo, 'assets/previews'), { recursive: true });
const page = await open(`src=models/${asset}.glb`, { width: 1600, height: 1000 }, 1);
for (const name of only) {
  const [pos, target, opts] = shots[name];
  await page.evaluate(([p, t, o]) => window.view(p, t, { doors: 0, night: false, ...o, hideUI: true }), [pos, target, opts]);
  await page.waitForTimeout(400);
  const file = path.join(repo, `assets/previews/${asset}_${name}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
  console.log('Bild:', file);
}
await browser.close(); server.close();
