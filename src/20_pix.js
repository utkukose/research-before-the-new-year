// ===== Pixel buffer: sprite drawing, outline, transfer to a canvas =====
const C32 = {};
function c32(h) { let v = C32[h]; if (v === undefined) { const p = rgb(h); v = (0xff000000 | (p[2] << 16) | (p[1] << 8) | p[0]) >>> 0; C32[h] = v; } return v; }
class PB {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return; this.d[y * this.w + x] = c32(c); }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x] !== 0; }
  clr(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = 0; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
  // row band: light from the left, shade on the right. pal: [light, mid, dark]
  band(x, y, w, h, pal, lw, dw) {
    lw = lw === undefined ? Math.max(1, Math.round(w * 0.22)) : lw; dw = dw === undefined ? Math.max(1, Math.round(w * 0.26)) : dw;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, i < lw ? pal[0] : i >= w - dw ? pal[2] : pal[1]);
  }
  ell(cx, cy, rx, ry, f) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + 0.01), v = (y - cy) / (ry + 0.01); if (u * u + v * v <= 1) this.p(x, y, typeof f === 'string' ? f : f(x, y, u, v));
    }
  }
  line(x0, y0, x1, y1, c, t) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); t = t || 1;
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.p(x + a, y + b, c); }
  }
  map(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = pal[row[i]]; if (c) this.p(x + i, y + j, c); } }); }
  // soft outline in a darker shade of the neighbouring colour
  outline(k) {
    const { w, h, d } = this, o = new Uint32Array(d); k = k === undefined ? 0.3 : k;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (d[y * w + x]) continue; let c = 0;
      if (y > 0 && d[(y - 1) * w + x]) c = d[(y - 1) * w + x]; else if (x > 0 && d[y * w + x - 1]) c = d[y * w + x - 1]; else if (x < w - 1 && d[y * w + x + 1]) c = d[y * w + x + 1]; else if (y < h - 1 && d[(y + 1) * w + x]) c = d[(y + 1) * w + x];
      if (c) { const r = (c & 255) * k + 14, g = ((c >> 8) & 255) * k + 9, b = ((c >> 16) & 255) * k + 18; o[y * w + x] = (0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0; }
    }
    this.d = o; return this;
  }
  canvas() { const c = mk(this.w, this.h), x = g2(c), im = x.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); x.putImageData(im, 0, 0); return c; }
}
function flipX(cv) { const c = mk(cv.width, cv.height), x = g2(c); x.translate(cv.width, 0); x.scale(-1, 1); x.drawImage(cv, 0, 0); return c; }
