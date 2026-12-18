import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const THRESHOLD = 24;
const PAD = 48;

const flags = process.argv.slice(2).filter((arg) => arg.startsWith("--"));
const args = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const outDir = args.pop();
const sources = args;
const format = flags.includes("--avif") ? "avif" : flags.includes("--webp") ? "webp" : "png";
const opaque = flags.includes("--opaque");

if (!outDir || sources.length === 0) {
  console.error("Usage: npm run crop -- <render-raw.png...> <out-dir> [--webp|--avif] [--opaque]");
  process.exit(1);
}

const images = await Promise.all(
  sources.map((src) => sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })),
);

const { width: w, height: h } = images[0].info;
const coverage = (data, i) => (opaque ? Math.max(data[i], data[i + 1], data[i + 2]) : data[i + 3]);
let x0 = w, y0 = h, x1 = 0, y1 = 0;
for (const { data, info } of images) {
  if (info.width !== w || info.height !== h) throw new Error("All renders must have the same size");
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (coverage(data, (y * w + x) * info.channels) > THRESHOLD) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  }
}

const left = Math.max(0, x0 - PAD);
const top = Math.max(0, y0 - PAD);
const cw = Math.min(w - 1, x1 + PAD) - left + 1;
const ch = Math.min(h - 1, y1 + PAD) - top + 1;

function radialFade(x, y) {
  const dx = (x - (cw - 1) / 2) / (cw / 2);
  const dy = (y - (ch - 1) / 2) / (ch / 2);
  return Math.min(1, Math.max(0, (1 - Math.hypot(dx, dy)) / 0.35));
}

await mkdir(outDir, { recursive: true });

for (const [i, { data, info }] of images.entries()) {
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((y + top) * w + (x + left)) * info.channels;
      const di = (y * cw + x) * 4;
      const fade = opaque ? radialFade(x, y) : Math.min(1, Math.min(x, y, cw - 1 - x, ch - 1 - y) / PAD);
      out[di] = data[si];
      out[di + 1] = data[si + 1];
      out[di + 2] = data[si + 2];
      out[di + 3] = Math.round(data[si + 3] * fade * fade * (3 - 2 * fade));
    }
  }
  const name = path.basename(sources[i], ".png").replace(/-raw$/, "");
  const dst = path.join(outDir, `${name}.${format}`);
  const image = sharp(out, { raw: { width: cw, height: ch, channels: 4 } });
  const encoders = {
    avif: () => image.avif({ quality: 60, effort: 4 }),
    webp: () => image.webp({ quality: 80, alphaQuality: 90 }),
    png: () => image.png({ compressionLevel: 9 }),
  };
  await encoders[format]().toFile(dst);
  console.log(`${dst} ${cw}x${ch}`);
}
