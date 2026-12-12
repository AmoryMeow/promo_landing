import sharp from "sharp";
const [src, dst] = process.argv.slice(2);
const threshold = 24, pad = 48;
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
let x0 = w, y0 = h, x1 = 0, y1 = 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (data[(y * w + x) * c + 3] > threshold) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
}
const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
const right = Math.min(w - 1, x1 + pad), bottom = Math.min(h - 1, y1 + pad);
const cw = right - left + 1, ch = bottom - top + 1;
const out = Buffer.alloc(cw * ch * 4);
for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
  const si = ((y + top) * w + (x + left)) * c, di = (y * cw + x) * 4;
  const edge = Math.min(x, y, cw - 1 - x, ch - 1 - y);
  const fade = Math.min(1, edge / pad);
  out[di] = data[si]; out[di + 1] = data[si + 1]; out[di + 2] = data[si + 2];
  out[di + 3] = Math.round(data[si + 3] * fade * fade * (3 - 2 * fade));
}
await sharp(out, { raw: { width: cw, height: ch, channels: 4 } }).png({ compressionLevel: 9 }).toFile(dst);
console.log({ bbox: [x0, y0, x1, y1], size: [cw, ch] });
