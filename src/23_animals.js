// ===== Animals: Oscar (toy poodle) and Minnoş (three-legged calico cat) =====
const DOGP = ['#e6a868', '#cf8846', '#a9652f', '#83491f'];
function buildDog(dir, f, sit) { // 34x30; dir 0 front, 1 back, 2 right
  const pb = new PB(36, 32), t = (x, y) => { const n = hash2((x >> 1) * 5 + (y & 1), (y >> 1) * 11); return n > 0.7 ? DOGP[0] : n < 0.26 ? DOGP[2] : DOGP[1]; }, gy = 29, st = [0, 1, 0, -1][f & 3], b = f & 1 ? -1 : 0;
  if (dir === 2) {
    if (sit) { pb.ell(12, gy - 6, 7, 6, t); pb.ell(17, gy - 11, 5, 7, t); pb.r(18, gy - 6, 3, 6, DOGP[1]); pb.r(18, gy - 1, 4, 2, DOGP[2]); pb.ell(6, gy - 10 + b, 2.6, 2.8, t); }
    else { [[8, st], [10, -st], [18, -st], [20, st]].forEach((q, i) => { const X = q[0] + q[1] * 2; for (let j = 0; j < 7; j++) pb.r(q[0] + Math.round(q[1] * 2 * j / 6), gy - 7 + j, 3, 1, i % 2 ? DOGP[1] : DOGP[3]); pb.r(X, gy - 1, 4, 2, i % 2 ? DOGP[0] : DOGP[2]); }); pb.ell(14, gy - 10 + b, 9, 5.4, t); pb.ell(4, gy - 15 + b, 2.8, 3, t); pb.line(6, gy - 13 + b, 5, gy - 15 + b, DOGP[2], 2); }
    const hx0 = sit ? 21 : 24, hy = gy - (sit ? 19 : 17) + b; pb.ell(hx0, hy, 6.2, 5.8, t); pb.ell(hx0 + 1, hy - 5, 4.6, 3.4, t); pb.ell(hx0 + 6, hy + 2, 3, 2.4, t); pb.r(hx0 + 8, hy, 2, 2, '#1e1518'); pb.ell(hx0 - 4, hy + 2, 2.6, 5, (x, y) => hash2(x, y) > 0.5 ? DOGP[2] : DOGP[3]); pb.r(hx0 + 2, hy - 1, 2, 2, '#1e1518'); pb.p(hx0 + 2, hy - 1, '#ffffff');
    pb.r(hx0 - 4, hy + 6, 7, 2, '#c9303a'); pb.p(hx0 + 1, hy + 8, '#f4c542');
  } else {
    if (!sit) [[11, st], [19, -st]].forEach(q => { pb.r(q[0], gy - 7, 4, 7 - (q[1] > 0 ? 2 : 0), DOGP[2]); pb.r(q[0], gy - 2 - (q[1] > 0 ? 2 : 0), 5, 2, DOGP[0]); }); else { pb.ell(17, gy - 5, 8, 5.4, t); pb.r(13, gy - 7, 3, 7, DOGP[1]); pb.r(18, gy - 7, 3, 7, DOGP[1]); pb.r(12, gy - 1, 4, 2, DOGP[0]); pb.r(18, gy - 1, 4, 2, DOGP[0]); }
    pb.ell(17, gy - 10 + b, 6.6, 6, t); const hy = gy - 18 + b; pb.ell(17, hy, 7, 6, t); pb.ell(17, hy - 5, 5.4, 3.6, t);
    [[-7, 1], [7, 0]].forEach(q => pb.ell(17 + q[0], hy + 2, 2.6, 5, (x, y) => hash2(x, y) > 0.5 ? DOGP[2] : DOGP[3]));
    if (dir === 0) { pb.ell(17, hy + 3, 3.4, 2.6, t); pb.r(16, hy + 2, 3, 2, '#1e1518'); pb.p(16, hy + 2, '#6a5560'); [13, 20].forEach(x => { pb.r(x, hy - 1, 2, 2, '#1e1518'); pb.p(x, hy - 1, '#ffffff'); }); pb.r(13, hy + 7, 9, 2, '#c9303a'); pb.p(17, hy + 9, '#f4c542'); if (sit) pb.r(16, hy + 5, 2, 1, '#e2707a'); } else pb.ell(17, gy - 14 + b, 2.6, 2.8, DOGP[0]);
  }
  return pb.outline().canvas();
}
function buildCat3(dir, f, sit) { // Minnoş: calico tabby, orange collar, no right front leg
  const pb = new PB(36, 30), gy = 27, st = [0, 1, 0, -1][f & 3], b = f & 1 ? -1 : 0, W = '#f4efe8', O = '#d98a45', G = '#8a7a68', D = '#5b4d42';
  const t = (x, y) => { const n = noise2(x + 30, y + 9, 4.5); if (n > 0.6) return ((x + y) % 4 === 0) ? '#b96f30' : O; if (n > 0.36) return ((x * 2 + y) % 5 === 0) ? D : G; return W; };
  if (dir === 2) {
    if (sit) { pb.ell(12, gy - 6, 6.4, 6, t); pb.ell(16, gy - 10, 4.4, 6.4, t); pb.r(17, gy - 6, 3, 6, W); pb.r(17, gy - 1, 4, 2, W); pb.line(6, gy - 1, 3, gy - 6, G, 2); }
    else { [[8, st], [10, -st], [19, st]].forEach((q, i) => { for (let j = 0; j < 6; j++) pb.r(q[0] + Math.round(q[1] * 2 * j / 5), gy - 6 + j, 2 + (i === 2 ? 1 : 0), 1, i === 1 ? D : W); pb.r(q[0] + q[1] * 2, gy - 1, 3, 2, W); }); pb.ell(14, gy - 9 + b, 8.4, 4.4, t); pb.line(6, gy - 11 + b, 2, gy - 17 + b, G, 2); pb.r(1, gy - 19 + b, 2, 3, D); }
    const x = sit ? 20 : 23, y = gy - (sit ? 17 : 14) + b; pb.ell(x, y, 5, 4.6, t); ear(pb, x - 4, y - 3, G); ear(pb, x + 1, y - 3, O); pb.r(x + 3, y + 1, 3, 3, W); pb.p(x + 5, y + 1, '#e08a92'); pb.r(x + 1, y - 1, 2, 2, '#6f8f3a'); pb.p(x + 2, y - 1, '#16110f'); pb.r(x - 4, y + 5, 7, 2, '#ee7d2a'); pb.p(x + 1, y + 7, '#f08bb0');
  } else {
    if (sit) { pb.ell(17, gy - 5, 7, 5.2, t); pb.r(17, gy - 7, 3, 7, W); pb.r(17, gy - 1, 4, 2, W); pb.line(24, gy - 2, 28, gy - 5, G, 2); } else { pb.r(18 + 0, gy - 7, 3, 7 - (st > 0 ? 2 : 0), W); if (dir === 1) pb.r(12, gy - 7, 3, 7 - (st < 0 ? 2 : 0), W); }
    pb.ell(17, gy - 9 + b, 5.6, 5, t); const y = gy - 16 + b; pb.ell(17, y, 6, 5, t); ear(pb, 11, y - 3, G, 1); ear(pb, 19, y - 3, O, 1);
    if (dir === 0) { pb.ell(17, y + 2, 3, 2, W); pb.p(17, y + 1, '#e08a92'); [13, 19].forEach(q => { pb.r(q, y - 1, 3, 2, '#8fae4a'); pb.r(q + 1, y - 1, 1, 2, '#16110f'); }); pb.r(13, y + 5, 9, 2, '#ee7d2a'); pb.p(17, y + 7, '#f08bb0'); pb.p(17, y + 8, '#d86a96'); } else { pb.line(17, gy - 8, 20, gy - 17, G, 2); }
  }
  return pb.outline().canvas();
}
function ear(pb, x, y, c, inn) { pb.r(x, y, 4, 1, c); pb.r(x, y - 1, 4, 1, c); pb.r(x + 1, y - 2, 3, 1, c); pb.r(x + 1, y - 3, 2, 1, c); pb.p(x + 2, y - 4, c); if (inn) { pb.p(x + 2, y - 1, '#e8a0a6'); pb.p(x + 2, y - 2, '#e8a0a6'); } }
const ACACHE = {};
function animalSprite(kind, dir, f, sit) { const k = kind + dir + (f & 3) + (sit ? 's' : ''); let c = ACACHE[k]; if (!c) { c = dir === 3 ? flipX(animalSprite(kind, 2, f, sit)) : (kind === 'dog' ? buildDog : buildCat3)(dir, f, sit); ACACHE[k] = c; } return c; }
