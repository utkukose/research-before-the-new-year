// ===== Rendering: camera, light, snow, particles =====
const AMB_OUT = [[0, '#4a55a0'], [5.5, '#4a55a0'], [6.8, '#7f7cc0'], [7.8, '#f0c0b0'], [9, '#fff2e4'], [11, '#ffffff'], [14, '#fffaf0'], [15.5, '#ffe2b8'], [16.6, '#ffb48e'], [17.4, '#b98ac0'], [18.4, '#7478c4'], [20, '#5762b0'], [24, '#4a55a0']];
const AMB_IN = [[0, '#8f86bc'], [6, '#948abf'], [8, '#f2dccc'], [10, '#fffaf2'], [15, '#fff6e8'], [16.8, '#f0c8ac'], [18, '#b9a4c0'], [20, '#a093bd'], [24, '#8f86bc']];
function ambient(h, out) { const K = out ? AMB_OUT : AMB_IN; for (let i = 1; i < K.length; i++) if (h <= K[i][0]) return mix(K[i - 1][1], K[i][1], (h - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; }
const nightness = (h) => h < 6.5 || h > 18.2 ? 1 : h < 8 ? 1 - (h - 6.5) / 1.5 : h > 16 ? clamp((h - 16) / 2.2, 0, 1) : 0;
const LS = {};
function lightSprite(r, c) { // banded glow in steps that suit pixel art
  r = Math.round(r); const k = r + c; if (LS[k]) return LS[k]; const cv = mk(r * 2, r * 2), x = g2(cv), p = rgb(c), im = x.createImageData(r * 2, r * 2), d = im.data;
  for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { const q = Math.hypot(i - r + 0.5, (j - r + 0.5)) / r; if (q >= 1) continue; let a = (1 - q); a = a * a * 0.75 + a * 0.25; const st = 9, f = a * st, lo = Math.floor(f), dith = ((i + j) & 1) ? 0.25 : 0.75; a = (lo + (f - lo > dith ? 1 : 0)) / st; const o = (j * r * 2 + i) * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = a * 255; }
  x.putImageData(im, 0, 0); return LS[k] = cv;
}
const V = { w: 320, h: 200, s: 3, cx: 0, cy: 0, cv: null, x: null, lm: null, lx: null, shake: 0, zoom: 1 };
const SNOWF = []; const PARTS = [];
function initView(cv) { V.cv = cv; V.x = g2(cv); V.lm = mk(16, 16); V.lx = g2(V.lm); }
function resizeView(cw, ch) { // integer pixel scale for the screen, so that characters always look large
  const dpr = Math.min(window.devicePixelRatio || 1, 4), pw = Math.max(200, cw * dpr), ph = Math.max(200, ch * dpr), tall = ph > pw * 1.15;
  let s = tall ? Math.round(pw / 236) : Math.round(Math.min(ph / 262, pw / 420)); s = Math.max(1, s);
  V.s = s; V.w = Math.ceil(pw / s); V.h = Math.ceil(ph / s); if (V.cv.width !== V.w || V.cv.height !== V.h) { V.cv.width = V.w; V.cv.height = V.h; V.x = g2(V.cv); V.lm.width = Math.ceil(V.w / 2); V.lm.height = Math.ceil(V.h / 2); V.lx = g2(V.lm); }
  V.css = s / dpr; V.cv.style.width = (V.w * V.css) + 'px'; V.cv.style.height = (V.h * V.css) + 'px'; SNOWF.length = 0;
}
function camTo(x, y, S, snap, oy) { const tx = S.W <= V.w ? (S.W - V.w) / 2 : clamp(x - V.w / 2, 0, S.W - V.w), ty = S.H <= V.h ? (S.H - V.h) / 2 - (S.out ? 0 : V.h * (oy || 0)) : clamp(y - V.h * 0.5 - (oy || 0) * V.h, 0, S.H - V.h); if (snap) { V.cx = tx; V.cy = ty; } else { V.cx += (tx - V.cx) * 0.12; V.cy += (ty - V.cy) * 0.12; } }
// snow: amount 0..1, wind
function stepSnow(dt, amt, wind) { const n = Math.round(V.w * V.h / 900 * amt); while (SNOWF.length < n) SNOWF.push({ x: Math.random() * V.w, y: Math.random() * V.h, s: Math.random(), p: Math.random() * 6 }); if (SNOWF.length > n) SNOWF.length = n; SNOWF.forEach(f => { f.p += dt * 2; f.y += (16 + f.s * 26 + wind * 14) * dt; f.x += (Math.sin(f.p) * 6 - wind * (40 + f.s * 40)) * dt; if (f.y > V.h) { f.y = -2; f.x = Math.random() * (V.w + wind * 80); } if (f.x < -4) f.x += V.w + 6; if (f.x > V.w + 4) f.x -= V.w + 6; }); }
function drawSnow(x, camx, camy) { SNOWF.forEach(f => { x.fillStyle = f.s > 0.5 ? '#ffffff' : '#dce8f8'; const z = f.s > 0.75 ? 2 : 1; const px = ((f.x - camx * (0.3 + f.s * 0.5)) % V.w + V.w) % V.w, py = ((f.y - camy * (0.3 + f.s * 0.5)) % V.h + V.h) % V.h; x.fillRect(Math.round(px), Math.round(py), z, z); }); }
function part(o) { if (PARTS.length < 500) PARTS.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, l: 1, z: 2, c: '#ffffff' }, o)); }
function stepParts(dt) { for (let i = PARTS.length - 1; i >= 0; i--) { const p = PARTS[i]; p.t += dt; if (p.t > p.l) { PARTS.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.dr) { p.vx *= 1 - p.dr * dt; p.vy *= 1 - p.dr * dt; } } }
function firework(x, y) { const c = pick(BULB.concat(['#ffffff', '#ffe08a'])), c2 = pick(BULB), n = 46; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = 30 + Math.random() * 46; part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 26, dr: 1.3, l: 1 + Math.random() * 0.9, c: i % 3 ? c : c2, z: Math.random() > 0.6 ? 2 : 1, sky: 1, glow: 1 }); } }
function confetti(x, y, n) { for (let i = 0; i < n; i++) part({ x: x + rnd(-60, 60), y: y + rnd(-90, -40), vx: rnd(-20, 20), vy: rnd(5, 26), g: 14, l: rnd(1.6, 3.4), c: pick(BULB.concat(['#ffffff'])), z: 2, top: 1 }); }
const shadowCv = (() => { let c = null; return () => { if (c) return c; c = mk(26, 10); const x = g2(c); for (let j = 0; j < 10; j++) for (let i = 0; i < 26; i++) { const u = (i - 12.5) / 12.5, v = (j - 4.5) / 4.6; if (u * u + v * v <= 1) { x.fillStyle = 'rgba(28,22,52,.3)'; x.fillRect(i, j, 1, 1); } } return c; }; })();
// Draw the scene: st = {S, hour, t, actors, snow, wind, flash, marks}
function drawWorld(st) {
  const x = V.x, S = st.S, cx = Math.round(V.cx + (V.shake ? rnd(-V.shake, V.shake) : 0)), cy = Math.round(V.cy), n = nightness(st.hour), nl = S.out ? n : Math.max(n, 0.25), t = st.t;
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = S.out ? '#dfe8f5' : '#17121d'; x.fillRect(0, 0, V.w, V.h); if (!S.gcv) { S.gcv = S.pb.canvas(); S.pb = null; } x.drawImage(S.gcv, -cx, -cy);
  const vis = (e) => e.x - cx < V.w && e.x + e.cv.width - cx > 0 && e.y - cy < V.h && e.y + e.cv.height - cy > 0; S.flats.forEach(e => { if (vis(e)) x.drawImage(e.cv, e.x - cx, e.y - cy); });
  if (st.under) st.under(x, cx, cy);
  const list = S._l || (S._l = []); list.length = 0; S.objs.forEach(e => { if (e.flags !== undefined || vis(e)) list.push(e); }); st.actors.forEach(a => { if (!a.hide && a.x - cx > -40 && a.x - cx < V.w + 40 && a.y - cy > -10 && a.y - cy < V.h + 90) { a.by = a.by0 || a.y; list.push(a); } }); S.fires.forEach(f => list.push(f)); list.sort((a, b) => a.by - b.by);
  if (S.out) { x.globalAlpha = 0.9; } list.forEach(a => { if (a.draw && !a.noShadow) x.drawImage(shadowCv(), Math.round(a.x - 13 * (a.sw || 1)) - cx, Math.round(a.y - 5) - cy, 26 * (a.sw || 1), 10); }); x.globalAlpha = 1;
  list.forEach(e => { if (e.draw) e.draw(x, Math.round(e.x) - cx, Math.round(e.y) - cy, t); else if (e.w && !e.cv) drawFire(x, e.x - cx, e.y - cy, e.w, t); else if (e.flags !== undefined) drawFlags(x, e, cx, cy, t, st); else x.drawImage(e.cv, e.x - cx, e.y - cy); });
  if (S.clock) drawClockHands(x, S.clock.x - cx, S.clock.y - cy, st.hour);
  S.smoke.forEach((s, i) => { if (S.out && Math.random() < 0.16) part({ x: s.x + rnd(-1, 1), y: s.y, vx: rnd(-6, -1), vy: -9, l: 2.2, c: '#dfe3ec', z: 3, a: 0.5 }); });
  PARTS.forEach(p => { if (p.sky || p.top) return; x.globalAlpha = (p.a || 1) * clamp((p.l - p.t) * 2, 0, 1); x.fillStyle = p.c; x.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), p.z, p.z); }); x.globalAlpha = 1;
  // light map
  const lx = V.lx, amb = ambient(st.hour, S.out), L = V.lm; lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.fillStyle = st.amb ? mix(amb, st.amb[0], st.amb[1]) : amb; lx.fillRect(0, 0, L.width, L.height); lx.globalCompositeOperation = 'lighter';
  if (nl > 0.02) { S.lights.concat(st.lights || []).forEach(l => { const X = l.x - cx, Y = l.y - cy; if (X < -l.r || Y < -l.r || X > V.w + l.r || Y > V.h + l.r) return; let a = l.a * nl; if (l.fl) a *= 0.86 + 0.14 * Math.sin(t * 9 + l.x) * Math.sin(t * 5.3); if (l.star) a *= 0.85 + 0.15 * Math.sin(t * 3); lx.globalAlpha = clamp(a, 0, 1) * (S.out ? 0.95 : 0.6); const q = lightSprite(Math.round(l.r / 2), l.c); lx.drawImage(q, Math.round(X / 2 - q.width / 2), Math.round(Y / 2 - q.height / 2)); }); }
  lx.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.imageSmoothingEnabled = false; x.drawImage(L, 0, 0, L.width * 2, L.height * 2); x.globalCompositeOperation = 'source-over';
  // bulbs: blink in turn and glow at night
  const ph = Math.floor(t * 2.2); S.bulbs.forEach(b => { const X = b.x - cx, Y = b.y - cy; if (X < -8 || Y < -8 || X > V.w + 8 || Y > V.h + 8) return; const on = ((b.k + ph) % 4) !== 0; x.fillStyle = on ? b.c : shade(b.c, -0.35); x.fillRect(X, Y, 2, 2); if (on && n > 0.15) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.55 * n; const q = lightSprite(8, b.c); x.drawImage(q, X - 7, Y - 7); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } });
  if (n > 0.2) { x.globalCompositeOperation = 'lighter'; S.lights.forEach(l => { if (!l.star) return; x.globalAlpha = 0.5 * n * (0.8 + 0.2 * Math.sin(t * 3)); const q = lightSprite(26, l.c); x.drawImage(q, l.x - cx - 26, l.y - cy - 26); }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  if (S.out && st.snow) drawSnow(x, cx, cy);
  PARTS.forEach(p => { if (!p.sky && !p.top) return; const X = Math.round(p.x - (p.scr ? 0 : cx)), Y = Math.round(p.y - (p.scr ? 0 : cy)); x.globalAlpha = clamp((p.l - p.t) * 1.6, 0, 1); x.fillStyle = p.c; x.fillRect(X, Y, p.z, p.z); if (p.glow && p.z > 1) { x.globalCompositeOperation = 'lighter'; x.globalAlpha *= 0.4; x.drawImage(lightSprite(6, p.c), X - 5, Y - 5); x.globalCompositeOperation = 'source-over'; } }); x.globalAlpha = 1;
  if (st.over) st.over(x, cx, cy); if (st.flash) { x.globalAlpha = clamp(st.flash, 0, 1); x.fillStyle = '#fffbe8'; x.fillRect(0, 0, V.w, V.h); x.globalAlpha = 1; }
}
function drawFire(x, X, Y, w, t) { const n = Math.round(w / 3); for (let i = 0; i < n; i++) { const h = 5 + (Math.sin(t * 9 + i * 2.1) + 1) * 3 + (n / 2 - Math.abs(i - n / 2)) * 1.6, a = X - w / 2 + i * 3; [['#d8442f', 1], ['#ff8a3a', 0.7], ['#ffd257', 0.4]].forEach(q => { x.fillStyle = q[0]; const hh = Math.round(h * q[1]); x.fillRect(Math.round(a), Math.round(Y - hh), 3, hh); }); } if (Math.random() < 0.2) part({ x: X + V.cx + rnd(-4, 4), y: Y + V.cy - 8, vx: rnd(-4, 4), vy: -16, l: 0.8, c: '#ffb347', z: 1, top: 1 }); }
function drawFlags(x, e, cx, cy, t, st) { x.drawImage(e.cv, e.x - cx, e.y - cy); const fl = st.flagList; if (!fl || !fl.length || typeof flagTo !== 'function') return; const n = Math.floor(e.fw / 24); for (let i = 1; i < n; i++) { const u = i / n, X = e.x + 2 + u * e.fw, Y = e.y + 4 + Math.sin(u * Math.PI) * 20, w = Math.round(Math.sin(t * 2.4 + i) * 0.8); if (X - cx < -20 || X - cx > V.w + 20) continue; flagTo(x, fl[(i + e.flags * 13) % fl.length], Math.round(X - cx - 8), Math.round(Y - cy + 1 + w)); } }
function drawClockHands(x, X, Y, h) { // the city hall clock shows the time of the game
  if (X < -20 || Y < -20 || X > V.w + 20 || Y > V.h + 20) return; const hand = (a, n, c, w) => { x.fillStyle = c; for (let i = 0; i <= n; i++) x.fillRect(Math.round(X + Math.sin(a) * i - (w > 1 ? 0.5 : 0)), Math.round(Y - Math.cos(a) * i - (w > 1 ? 0.5 : 0)), w, w); };
  hand((h % 12) / 12 * Math.PI * 2, 7, '#2b2530', 2); hand((h % 1) * Math.PI * 2, 11, '#a5303a', 1); x.fillStyle = '#2b2530'; x.fillRect(X - 1, Y - 1, 3, 3);
}
