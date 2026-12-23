// Draws the app icons (a toy-block gatehouse with a question mark) straight to PNG. Run: npm run icons
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rect = (x, y, w, h, color) => ({ color: hex(color), hit: (px, py) => px >= x && px < x + w && py >= y && py < y + h });
const disc = (x, y, r, color) => ({ color: hex(color), hit: (px, py) => (px - x) ** 2 + (py - y) ** 2 <= r * r });
const hook = (x, y, r, t, color) => ({ color: hex(color), hit: (px, py) => {
  const d = Math.hypot(px - x, py - y), a = Math.atan2(py - y, px - x) * 180 / Math.PI;
  return Math.abs(d - r) <= t / 2 && (a >= -180 && a <= 90) && !(a > 90 || a < -178);
} });

// Drawn on a 100 x 100 canvas, inside the central 70 so the maskable crop is safe.
const shapes = [
  rect(0, 0, 100, 100, '#4fa8de'), rect(0, 72, 100, 28, '#88be5e'),
  rect(25, 34, 50, 44, '#f7ecda'), rect(66, 34, 9, 44, '#dccfba'),
  rect(22, 28, 56, 8, '#c7533a'), rect(68, 28, 10, 8, '#a8432e'),
  rect(22, 19, 11, 10, '#ffc531'), rect(37, 19, 11, 10, '#ffc531'), rect(52, 19, 11, 10, '#ffc531'), rect(67, 19, 11, 10, '#ffc531'),
  hook(50, 49, 7.4, 5.6, '#23303d'), rect(47.2, 53.6, 5.6, 9.2, '#23303d'), disc(50, 69.2, 3.4, '#23303d'),
];

function png(size) {
  const S = 4, raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sum = [0, 0, 0];
    for (let i = 0; i < S * S; i++) {
      const px = (x + (i % S + .5) / S) * 100 / size, py = (y + (Math.floor(i / S) + .5) / S) * 100 / size;
      const top = shapes.findLast(s => s.hit(px, py));
      top.color.forEach((v, k) => { sum[k] += v; });
    }
    sum.forEach((v, k) => { raw[y * (size * 3 + 1) + 1 + x * 3 + k] = Math.round(v / (S * S)); });
  }
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = buf => { let v = 0xffffffff; for (const b of buf) v = table[(v ^ b) & 255] ^ (v >>> 8); return (v ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['maskable-512', 512], ['apple-touch-icon', 180]]) {
  writeFileSync(new URL(`../icons/${name}.png`, import.meta.url), png(size));
  console.log(`icons/${name}.png`);
}
