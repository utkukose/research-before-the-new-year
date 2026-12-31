// ===== Helpers: randomness, colour, canvas, safe storage =====
const W32 = Math.imul;
function hash2(a, b) { let n = W32(a ^ 0x9e3779b9, 0x85ebca6b) ^ W32((b | 0) + 0x7f4a7c15, 0xc2b2ae35); n ^= n >>> 13; n = W32(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function rng(seed) { let s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) | 0; let t = W32(s ^ (s >>> 15), 1 | s); t = (t + W32(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const smooth = (t) => t * t * (3 - 2 * t);
function noise2(x, y, s) { // value noise, 0..1
  x /= s; y /= s; const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), xf), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), xf), yf);
}
const HEX = {};
function rgb(h) { let v = HEX[h]; if (!v) { v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; HEX[h] = v; } return v; }
const hx = (n) => (n < 16 ? '0' : '') + n.toString(16);
const toHex = (r, g, b) => '#' + hx(clamp(Math.round(r), 0, 255)) + hx(clamp(Math.round(g), 0, 255)) + hx(clamp(Math.round(b), 0, 255));
function mix(a, b, t) { const p = rgb(a), q = rgb(b); return toHex(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)); }
function shade(h, k) { return k < 0 ? mix(h, '#1a1430', -k) : mix(h, '#fff6e6', k); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function g2(c) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; }
function R(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }
function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};
