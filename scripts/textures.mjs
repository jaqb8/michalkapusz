/**
 * Generuje tekstury marki z ustalonych ziaren, więc wynik jest zawsze ten sam:
 * - apps/academy/src/assets/court-clay.webp: mączka na korcie konfiguratora, w jego perspektywie.
 *
 * Uruchom: npm run textures. Po zmianie geometrii kortu w Configurator.tsx wygeneruj kort ponownie.
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

// ---------- Narzędzia ----------

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const mod = (a, n) => ((a % n) + n) % n;

/** Rozmycie pudełkowe; wrap = true zawija brzegi, żeby kafel był bezszwowy. */
function boxBlur(src, W, H, r, wrap = false) {
  const at = (i, n) => (wrap ? mod(i, n) : Math.min(n - 1, Math.max(0, i)));
  const tmp = new Float32Array(W * H);
  const inv = 1 / (2 * r + 1);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[row + at(x, W)];
    for (let x = 0; x < W; x++) {
      tmp[row + x] = acc * inv;
      acc += src[row + at(x + r + 1, W)] - src[row + at(x - r, W)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[at(y, H) * W + x];
    for (let y = 0; y < H; y++) {
      src[y * W + x] = acc * inv;
      acc += tmp[at(y + r + 1, H) * W + x] - tmp[at(y - r, H) * W + x];
    }
  }
}

/** Sprowadza pole do średniej 0 i odchylenia 1, żeby wagi warstw były porównywalne. */
function normalize(a) {
  let m = 0;
  for (let i = 0; i < a.length; i++) m += a[i];
  m /= a.length;
  let v = 0;
  for (let i = 0; i < a.length; i++) v += (a[i] - m) ** 2;
  const k = 1 / (Math.sqrt(v / a.length) || 1);
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) * k;
  return a;
}

function valueNoise(r, W, H, cell) {
  const cw = Math.ceil(W / cell) + 2;
  const ch = Math.ceil(H / cell) + 2;
  const grid = new Float32Array(cw * ch).map(() => r() * 2 - 1);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const gy = y / cell, j = Math.floor(gy), ty = smooth(gy - j);
    for (let x = 0; x < W; x++) {
      const gx = x / cell, i = Math.floor(gx), tx = smooth(gx - i);
      const a = grid[j * cw + i], b = grid[j * cw + i + 1], c = grid[(j + 1) * cw + i], d = grid[(j + 1) * cw + i + 1];
      out[y * W + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }
  return out;
}

async function save(path, data, width, height, channels) {
  const info = await sharp(data, { raw: { width, height, channels } }).webp({ quality: 80 }).toFile(`${ROOT}${path}`);
  console.log(`${path}  ${width}×${height}  ${Math.round(info.size / 1024)} KB`);
}

// ---------- Mączka na korcie konfiguratora ----------
// Ta sama projekcja co w Configurator.tsx: kort 260×563 pochylony o 60°, perspektywa 1000,
// środek na 45% sceny 490. Obraz pokrywa viewBox "-190 0 380 490" w gęstości 2×,
// a kolory odpowiadają gradientowi kortu (--k-clay-top → --k-clay-bottom).
{
  const SC = 2, OW = 380 * SC, OH = 490 * SC, SS = 3;
  const TILT = Math.PI / 3, P = 1000, CW = 260, CH = 563, CY = 490 * 0.45;
  const sinT = Math.sin(TILT), cosT = Math.cos(TILT);
  const projY = (v) => {
    const y = (v - 0.5) * CH;
    return (CY + y * cosT) * (P / (P - y * sinT));
  };
  const YT = projY(0), YB = projY(1);
  const TOP = [107, 45, 23], BOT = [69, 25, 12];

  // Ziarno w układzie kortu (4 próbki na jednostkę): piksele, grudki, okruchy cegły, ciepło barwy.
  const r = rng(31);
  const GW = CW * 4, GH = CH * 4;
  const fine = normalize(new Float32Array(GW * GH).map(() => r() * 2 - 1));
  const clump = new Float32Array(GW * GH).map(() => r() * 2 - 1);
  boxBlur(clump, GW, GH, 1);
  normalize(clump);
  const crumbs = new Float32Array(GW * GH);
  for (let i = 0; i < crumbs.length; i++) if (r() < 0.004) crumbs[i] = 0.9 + r() * 1.5;
  boxBlur(crumbs, GW, GH, 1);
  const warm = normalize(valueNoise(r, GW, GH, 7));
  const wobbleGrid = new Float32Array(8192).map(() => r() * 2 - 1);
  const wobble = (x) => {
    const i = Math.floor(x), t = smooth(x - i);
    const a = wobbleGrid[mod(i, 8192)], b = wobbleGrid[mod(i + 1, 8192)];
    return a + (b - a) * t;
  };
  const damp = normalize(valueNoise(r, GW, GH, 240));
  const sample = (a, gx, gy) => {
    const x0 = Math.min(GW - 2, Math.floor(gx)), y0 = Math.min(GH - 2, Math.floor(gy));
    const tx = gx - x0, ty = gy - y0, i = y0 * GW + x0;
    return a[i] * (1 - tx) * (1 - ty) + a[i + 1] * tx * (1 - ty) + a[i + GW] * (1 - tx) * ty + a[i + GW + 1] * tx * ty;
  };
  // Jaśniejsze przetarcia za liniami końcowymi, tam gdzie stoją gracze.
  const wear = (u, v) =>
    0.16 * Math.exp(-(((u - 0.5) / 0.22) ** 2) - ((v - 0.03) / 0.055) ** 2) +
    0.2 * Math.exp(-(((u - 0.5) / 0.24) ** 2) - ((v - 0.97) / 0.055) ** 2);
  // Mata ciągnięta w pętlach dookoła kortu: zaokrąglone prostokąty o lekko falującym brzegu.
  const loops = (u, v) => {
    const du = Math.abs(u - 0.5) / 0.5, dv = Math.abs(v - 0.5) / 0.5;
    const d = Math.pow(du ** 4 + dv ** 4, 0.25) + 0.02 * wobble(u * 23 + v * 17);
    return Math.cos(d * Math.PI * 2 * 5.5);
  };

  const rgba = Buffer.alloc(OW * OH * 4);
  for (let py = 0; py < OH; py++) {
    for (let px = 0; px < OW; px++) {
      let cr = 0, cg = 0, cb = 0, hits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const X = (px + (sx + 0.5) / SS) / SC - 190;
          const Y = (py + (sy + 0.5) / SS) / SC;
          const yc = (P * (Y - CY)) / (P * cosT + Y * sinT);
          const u = X / (P / (P - yc * sinT)) / CW + 0.5;
          const v = yc / CH + 0.5;
          if (u < 0 || u > 1 || v < 0 || v > 1) continue;
          const gx = u * (GW - 1), gy = v * (GH - 1);
          const w = wear(u, v);
          const dev =
            sample(fine, gx, gy) * 0.035 +
            sample(clump, gx, gy) * (0.05 + w * 0.5) +
            sample(crumbs, gx, gy) * 0.8 +
            loops(u, v) * 0.022 +
            sample(damp, gx, gy) * 0.035 +
            w;
          const hue = sample(warm, gx, gy) * 0.05 + w * 0.3;
          const t = clamp01((Y - YT) / (YB - YT));
          const base = [0, 1, 2].map((c) => TOP[c] + (BOT[c] - TOP[c]) * t);
          cr += base[0] * (1 + dev) * (1 + hue);
          cg += base[1] * (1 + dev) * (1 - hue * 0.5);
          cb += base[2] * (1 + dev) * (1 - hue * 0.5);
          hits++;
        }
      }
      if (!hits) continue;
      const o = (py * OW + px) * 4;
      rgba[o] = Math.min(255, Math.round(cr / hits));
      rgba[o + 1] = Math.min(255, Math.round(cg / hits));
      rgba[o + 2] = Math.min(255, Math.round(cb / hits));
      rgba[o + 3] = Math.round((hits / (SS * SS)) * 255);
    }
  }
  await save("apps/academy/src/assets/court-clay.webp", rgba, OW, OH, 4);
}
