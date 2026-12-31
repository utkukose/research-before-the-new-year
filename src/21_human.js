// ===== People: height, weight, body type, skin, hair, clothes; four directions and walking =====
const HW = 52, HH = 78, HCX = 26, HGY = 75; // sprite size, centre column, foot line
const SKINS = ['#fbe2cf', '#f6d0b1', '#ecba93', '#dba277', '#c68a5d', '#ad7247', '#915a37', '#7a492d', '#653c27', '#523021'];
const HAIRC = ['#231d22', '#3d2821', '#613d27', '#8b5b36', '#a94b28', '#d88d40', '#e9c66b', '#9b9ba4', '#ececf2', '#4166bd', '#c44a90', '#30916d'];
const TOPC = ['#b5283a', '#2f6e53', '#31539a', '#dfae3a', '#7c4d93', '#ece5d6', '#3c3c49', '#d87439', '#46a0b4', '#db8ba2', '#6d4b36', '#8ea557'];
const BOTC = ['#2c3553', '#3f6296', '#3e3e48', '#6c5239', '#8b857b', '#24242a', '#5c303c', '#485c3f'];
const SCARFC = [null, '#c62f3c', '#2f7d5b', '#e3b341', '#f3eee2', '#3f6bc0', '#8a5aa8', '#e07b45', '#2b2b35'];
const HEADW = ['none', 'beanie', 'hijab', 'turban', 'santa', 'muffs'];
const N_HAIR = 14, N_FAC = 6, N_GL = 4, N_TOP = 7, N_BODY = 5;
const tri = (h, a, b) => [shade(h, a === undefined ? 0.2 : a), h, shade(h, b === undefined ? -0.28 : b)];

function metrics(L) {
  if (L.h && L.h < 144) return { hw: 5, sh: 0, waist: 0, hip: 0, leg: 7, tor: 10, lw: 4, aw: 3, belly: 0 }; // child
  const h = clamp(L.h || 172, 145, 208), bmi = (L.w || 70) / Math.pow(h / 100, 2), tall = (h - 172) / 10;
  let half = 6.2 + clamp((bmi - 22) * 0.27, -1.3, 4), sh = 0, waist = 0, hip = 0;
  if (L.body === 0) half -= 0.7; else if (L.body === 2) { sh = 1; half += 0.3; waist = 1; } else if (L.body === 3) { waist = 1; hip = 1; } else if (L.body === 4) half += 1.6;
  const hw = Math.round(clamp(half, 5, 11));
  return { hw, sh, waist, hip, leg: clamp(Math.round(12 + tall * 1.5), 8, 18), tor: clamp(Math.round(14 + tall * 0.9), 12, 18), lw: clamp(Math.round(hw * 0.72), 4, 7), aw: hw >= 9 ? 5 : 4, belly: bmi > 28 ? Math.round((bmi - 26) / 4) : 0 };
}

// --- hair texture ---
function hairTex(pal, kind, x0, y0) {
  return (x, y) => {
    if (kind === 'c') { const n = hash2((x >> 1) * 7 + (y & 1), (y >> 1) * 13); return n > 0.72 ? pal[0] : n < 0.3 ? pal[2] : pal[1]; }
    const n = hash2(x * 5, (y - y0) >> 3), hi = (y - y0) < 1 && (x - x0) > 1 && (x - x0) < 7;
    return hi && n > 0.25 ? pal[0] : n > 0.82 ? pal[0] : n < 0.26 ? pal[2] : pal[1];
  };
}
// hair cap: above the ellipse, with a lower limit fy(i) for each column
function hairCap(pb, x0, y0, vx, vy, fy, tex, wid) {
  const w = wid || 15, cx = x0 + (w - 1) / 2, cy = y0 + 6.5, rx = w / 2 + 0.6 + vx, ry = 8.4 + vy;
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const u = (x - cx) / rx; if (Math.abs(u) > 1) continue; const top = Math.round(cy - ry * Math.sqrt(1 - u * u)), b = y0 + fy(x - x0);
    for (let y = top; y <= b; y++) pb.p(x, y, tex(x, y));
  }
}
function hairBlock(pb, x, y, w, h, tex, rnd1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (rnd1 && j >= h - 2 && ((i + j) & 1)) continue; if (rnd1 && (i === 0 || i === w - 1) && (j === h - 1)) continue; pb.p(x + i, y + j, tex(x + i, y + j)); } }

const HSTY = {
  curly: { 4: 1, 5: 1, 7: 1 },
  long: { 6: 20, 7: 21, 13: 16, 11: 13 }
};
function hairBack(pb, st, dir, x0, y0, tex) { // hair behind the body
  if (dir === 0) {
    if (st === 6) hairBlock(pb, x0 - 2, y0 + 3, 19, 19, tex, true);
    if (st === 7) { for (let y = y0 + 1; y < y0 + 22; y++) { const b = 3 + Math.round(1.5 * Math.sin((y - y0) / 21 * Math.PI)) - (y > y0 + 19 ? 2 : 0); for (let x = x0 - b; x <= x0 + 14 + b; x++) pb.p(x, y, tex(x, y)); } }
    if (st === 13) hairBlock(pb, x0 - 2, y0 + 3, 19, 14, tex, true);
    if (st === 10) hairBlock(pb, x0 - 2, y0 + 3, 19, 10, tex);
  }
}
function hairFront(pb, st, dir, x0, y0, pal, tex, skin) {
  const cur = HSTY.curly[st];
  if (st === 3) { if (dir !== 1) { pb.p(x0 + 3, y0 + 1, shade(skin[0], 0.35)); pb.p(x0 + 4, y0 + 1, shade(skin[0], 0.35)); pb.p(x0 + 3, y0 + 2, shade(skin[0], 0.2)); } return; }
  if (st === 2) { const bp = [mix(pal[0], skin[1], 0.35), mix(pal[1], skin[1], 0.35), mix(pal[2], skin[2], 0.3)], bt = hairTex(bp, 's', x0, y0);
    if (dir === 0) hairCap(pb, x0, y0, -0.7, -0.9, i => (i < 1 || i > 13) ? 6 : i < 3 || i > 11 ? 3 : 2, bt); else if (dir === 1) hairCap(pb, x0, y0, -0.7, -0.9, () => 11, bt); else { hairCap(pb, x0, y0, -0.7, -0.9, i => i > 11 ? 1 : i > 8 ? 2 : i > 6 ? 4 : i > 3 ? 6 : 10, bt, 14); } return; }
  if (dir === 0) {
    const F = {
      0: [0, 0.4, i => i < 1 || i > 13 ? 7 : i < 3 || i > 11 ? 4 : [3, 4, 3, 4, 4, 3, 4, 3, 3][i - 3]],
      1: [0, 0.6, i => i < 1 || i > 13 ? 6 : i < 4 ? 2 : i === 4 ? 1 : clamp(2 + Math.floor((i - 5) / 3), 2, 5)],
      4: [1, 1.6, i => i < 1 || i > 13 ? 7 : 3 + (hash2(i, 5) > 0.5 ? 1 : 0)],
      5: [3.6, 4.2, i => i < 0 || i > 14 ? 9 - Math.abs(i < 0 ? i : i - 14) : i < 2 || i > 12 ? 5 : 3],
      6: [0.6, 0.6, i => i < 1 || i > 13 ? 12 : i < 3 || i > 11 ? 6 : i === 7 ? 1 : clamp(1 + Math.abs(i - 7), 2, 5)],
      7: [2, 1.8, i => i < 1 || i > 13 ? 13 : i < 3 || i > 11 ? 6 : 2 + (hash2(i, 9) > 0.55 ? 2 : 1)],
      8: [0, 0.4, i => i < 1 || i > 13 ? 5 : i < 3 || i > 11 ? 3 : 2],
      9: [0, 0.4, i => i < 1 || i > 13 ? 5 : i < 3 || i > 11 ? 3 : 2],
      10: [0.8, 0.8, i => i < 1 || i > 13 ? 12 : i < 2 || i > 12 ? 8 : 4],
      11: [0, 0.4, i => i < 1 || i > 13 ? 6 : i === 7 ? 1 : clamp(1 + Math.floor(Math.abs(i - 7) / 2), 2, 4)],
      12: [0.4, 1.4, i => i < 1 || i > 13 ? 7 : 3 + ((i * 5) % 3)],
      13: [0.8, 0.9, i => i < 1 || i > 13 ? 12 : i < 3 || i > 11 ? 6 : i < 5 ? 2 : clamp(2 + Math.floor((i - 4) / 3), 2, 5)]
    }[st];
    if (st === 9) pb.ell(x0 + 7, y0 - 4, 3.6, 3, tex);
    hairCap(pb, x0, y0, F[0], F[1], F[2], tex);
    if (st === 12) for (let i = 0; i < 15; i += 3) { pb.p(x0 + i, y0 - 3 - (i % 2), tex(x0 + i, y0)); pb.p(x0 + i + 1, y0 - 3, tex(x0 + i + 1, y0)); }
    if (st === 11) [-2, 14].forEach(k => { for (let j = 6; j < 21; j++) { const w = 3 - (j > 18 ? 1 : 0); for (let i = 0; i < w; i++) pb.p(x0 + k + i, y0 + j, ((j >> 1) + i) % 3 === 0 ? pal[2] : (j & 3) === 0 ? pal[0] : pal[1]); } pb.r(x0 + k, y0 + 18, 3, 1, '#d23c46'); });
    if (st === 8) { pb.r(x0 + 13, y0 + 2, 3, 3, pal[2]); }
  } else if (dir === 1) {
    const L = { 0: 12, 1: 12, 4: 12, 5: 12, 6: 21, 7: 22, 8: 11, 9: 11, 10: 14, 11: 12, 12: 12, 13: 18 }[st];
    const V = { 4: [1, 1.6], 5: [3.6, 4.2], 6: [0.8, 0.6], 7: [2.4, 1.8], 10: [1, 0.8], 13: [1, 0.9], 12: [0.4, 1.4] }[st] || [0, 0.5];
    if (st === 9) pb.ell(x0 + 7, y0 - 4, 3.6, 3, tex);
    hairCap(pb, x0, y0, V[0], V[1], i => (L > 13 ? Math.min(L, 13) : (i < 1 || i > 13) ? L - 3 : L - (Math.abs(i - 7) > 4 ? 1 : 0)), tex);
    if (L > 13) { const b = st === 7 ? 3 : st === 13 || st === 6 ? 1.6 : 1.2; for (let y = y0 + 6; y <= y0 + L; y++) { const cut = y > y0 + L - 2 ? 1 : 0; for (let x = Math.round(x0 - b) + cut; x <= Math.round(x0 + 14 + b) - cut; x++) pb.p(x, y, tex(x, y)); } }
    if (st === 8) { for (let j = 0; j < 17; j++) { const w = j < 3 ? 2 : j < 13 ? 3 : 2; for (let i = -w + 1; i < w; i++) pb.p(x0 + 7 + i, y0 + 3 + j, tex(x0 + 7 + i, y0 + 3 + j)); } pb.r(x0 + 6, y0 + 4, 3, 1, '#d23c46'); }
    if (st === 11) [0, 11].forEach(k => { for (let j = 10; j < 22; j++) for (let i = 0; i < 3; i++) pb.p(x0 + k + i, y0 + j, ((j >> 1) + i) % 3 === 0 ? pal[2] : (j & 3) === 0 ? pal[0] : pal[1]); pb.r(x0 + k, y0 + 19, 3, 1, '#d23c46'); });
    if (st === 12) for (let i = 0; i < 15; i += 3) pb.p(x0 + i + 1, y0 - 3 - (i % 2), tex(x0 + i, y0));
  } else {
    const V = { 4: [0.8, 1.6], 5: [3, 4.2], 6: [0.6, 0.6], 7: [2, 1.8], 10: [0.6, 0.8], 13: [0.8, 0.9], 12: [0.4, 1.4] }[st] || [0, 0.5];
    if (st === 9) pb.ell(x0 + 3, y0 - 4, 3.6, 3, tex);
    if (st === 8) for (let j = 0; j < 17; j++) { const w = j < 2 ? 2 : j < 12 ? 4 : 3, sx = x0 - 3 - Math.round(Math.sin(j / 16 * 3) * 1.5); for (let i = 0; i < w; i++) pb.p(sx + i, y0 + 3 + j, tex(sx + i, y0 + 3 + j)); }
    const fr = { 0: 3, 1: 2, 4: 3, 5: 3, 6: 4, 7: 3, 8: 2, 9: 2, 10: 4, 11: 2, 12: 4, 13: 4 }[st];
    hairCap(pb, x0, y0, V[0], V[1], i => i > 12 ? fr - 1 : i > 8 ? fr : i > 6 ? (st === 6 || st === 10 || st === 13 || st === 7 ? 7 : 5) : i > 3 ? (st === 6 || st === 7 || st === 10 || st === 13 ? 12 : 6) : 11, tex, 14);
    if (st === 8) pb.r(x0 - 2, y0 + 3, 2, 2, '#d23c46');
    const Ln = { 6: 20, 7: 21, 13: 16, 10: 13 }[st];
    if (Ln) { const b = st === 7 ? 3 : 1; for (let y = y0 + 5; y <= y0 + Ln; y++) { const cut = y > y0 + Ln - 2 ? 1 : 0; for (let x = x0 - b + cut; x <= x0 + (st === 7 ? 6 : 5) - cut; x++) pb.p(x, y, tex(x, y)); } }
    if (st === 11) for (let j = 8; j < 22; j++) for (let i = 0; i < 3; i++) pb.p(x0 + 2 + i, y0 + j, j > 19 && i === 1 ? '#d23c46' : ((j >> 1) + i) % 3 === 0 ? pal[2] : pal[1]);
    if (st === 12) for (let i = 0; i < 13; i += 3) pb.p(x0 + i, y0 - 3 - (i % 2), tex(x0 + i, y0));
  }
}
function headShape(pb, dir, x0, y0, s) {
  const F = [[4, 10], [2, 12], [1, 13], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [1, 13], [2, 12], [4, 10]];
  const S = [[3, 9], [1, 11], [0, 12], [0, 13], [0, 13], [0, 13], [0, 13], [0, 13], [0, 14], [0, 14], [1, 13], [2, 13], [3, 12], [4, 11], [6, 10]];
  (dir === 2 ? S : F).forEach((q, j) => { for (let x = q[0]; x <= q[1]; x++) { const dk = dir === 2 ? (x < q[0] + 3 || j > 12) : (x > q[1] - 2 || j > 12), lt = dir === 2 ? x > q[1] - 2 && j < 10 : x < q[0] + 2 && j < 11; pb.p(x0 + x, y0 + j, dk ? s[2] : lt ? s[0] : s[1]); } });
  if (dir === 0) { pb.r(x0 - 1, y0 + 7, 1, 3, s[1]); pb.r(x0 + 15, y0 + 7, 1, 3, s[2]); }
  if (dir === 1) { pb.r(x0 - 1, y0 + 7, 1, 3, s[2]); pb.r(x0 + 15, y0 + 7, 1, 3, s[2]); }
}
function faceFront(pb, L, x0, y0, s, hp, opt) {
  const ink = '#2a1c24', iris = opt.closed ? null : (L.skin > 5 ? '#33201c' : '#3a2a32');
  const brow = L.hair === 3 && L.head !== 2 ? shade(s[2], -0.35) : mix(hp[2], '#241a1e', 0.35);
  [[3, 1], [10, 0]].forEach((e) => {
    const ex = x0 + e[0];
    if (opt.closed) { pb.r(ex - (e[1] ? 0 : 0), y0 + 9, 2, 1, ink); pb.p(e[1] ? ex - 1 : ex + 2, y0 + 8, ink); }
    else {
      const wh = '#fbf8f4', dk = L.skin > 6; pb.r(ex, y0 + 7, 2, 3, dk ? '#160d10' : iris); if (!dk) pb.p(ex, y0 + 7, '#ffffff'); else pb.p(ex + (e[1] ? 1 : 0), y0 + 8, '#b9a9ae'); pb.p(ex + 1, y0 + 9, mix(iris, '#8a7f9a', 0.4)); pb.p(e[1] ? ex - 1 : ex + 2, y0 + 8, wh); pb.p(e[1] ? ex - 1 : ex + 2, y0 + 9, wh);
      if (dk) { pb.r(e[1] ? ex - 1 : ex, y0 + 6, 3, 1, shade(s[2], -0.45)); pb.r(e[1] ? ex - 1 : ex, y0 + 10, 3, 1, s[0]); } if (L.g === 'f') pb.p(e[1] ? ex - 1 : ex + 2, y0 + 7, ink);
    }
    if (L.g === 'm') pb.r(ex - (e[1] ? 1 : 0), y0 + 5, 3, 1, brow); else pb.r(ex - (e[1] ? 1 : 0), y0 + 5, 3, 1, mix(brow, s[1], 0.25));
  });
  pb.p(x0 + 7, y0 + 9, s[2]); pb.p(x0 + 7, y0 + 10, s[2]);
  const bl = mix(s[1], '#e8606a', 0.34); pb.r(x0 + 2, y0 + 10, 2, 1, bl); pb.r(x0 + 11, y0 + 10, 2, 1, bl);
  const lip = L.g === 'f' ? mix(s[2], '#d2405a', 0.65) : L.skin > 6 ? mix(s[2], '#b8606a', 0.5) : mix(s[2], '#7a2f35', 0.5);
  if (opt.open) { pb.r(x0 + 6, y0 + 11, 3, 2, '#7a2430'); pb.r(x0 + 6, y0 + 11, 3, 1, '#ffffff'); } else { pb.r(x0 + 6, y0 + 12, 3, 1, lip); pb.p(x0 + 5, y0 + 11, lip); pb.p(x0 + 9, y0 + 11, lip); }
}
function faceSide(pb, L, x0, y0, s, hp, opt) {
  const ink = '#2a1c24', iris = L.skin > 5 ? '#33201c' : '#3a2a32', brow = L.hair === 3 && L.head !== 2 ? shade(s[2], -0.35) : mix(hp[2], '#241a1e', 0.35);
  if (opt.closed) pb.r(x0 + 10, y0 + 9, 3, 1, ink); else { pb.r(x0 + 10, y0 + 7, 2, 3, iris); pb.p(x0 + 11, y0 + 7, '#ffffff'); pb.p(x0 + 9, y0 + 8, '#f4f1ee'); if (L.g === 'f') pb.p(x0 + 9, y0 + 7, ink); }
  pb.r(x0 + 10, y0 + 5, 3, 1, brow); pb.p(x0 + 15, y0 + 9, s[1]); pb.p(x0 + 14, y0 + 10, s[2]);
  pb.r(x0 + 8, y0 + 10, 2, 1, mix(s[1], '#e8606a', 0.34));
  const lip = L.g === 'f' ? mix(s[2], '#c22f4a', 0.6) : mix(s[2], '#7a2f35', 0.5); pb.r(x0 + 11, y0 + 12, 2, 1, lip);
  pb.r(x0 + 4, y0 + 7, 2, 3, s[2]); pb.p(x0 + 5, y0 + 8, s[1]);
}
function facial(pb, k, dir, x0, y0, hp, s) {
  if (!k || dir === 1) return; const a = hp[1], b = hp[2], c = hp[0];
  const st = mix(s[2], hp[2], 0.38);
  if (dir === 0) {
    if (k === 1) { for (let y = 11; y < 15; y++) for (let x = 1; x < 14; x++) if (pb.has(x0 + x, y0 + y) && !(y === 12 && x > 4 && x < 10) && !(y === 11 && x > 3 && x < 11)) pb.p(x0 + x, y0 + y, (x + y) & 1 ? st : mix(st, s[1], 0.5)); pb.r(x0 + 5, y0 + 10, 5, 1, mix(st, s[1], 0.4)); }
    if (k === 2 || k === 3 || k >= 4) { pb.r(x0 + 4, y0 + 11, 7, 1, a); pb.p(x0 + 7, y0 + 11, b); if (k === 2) { pb.p(x0 + 3, y0 + 12, a); pb.p(x0 + 11, y0 + 12, b); } }
    if (k === 3) { pb.r(x0 + 5, y0 + 13, 5, 2, a); pb.r(x0 + 6, y0 + 15, 3, 1, b); }
    if (k >= 4) { const ln = k === 4 ? 15 : 18; for (let y = 9; y <= ln; y++) { const q = y < 12 ? 1.6 : y < 15 ? 7.5 : 7.5 - (y - 14) * 1.5; for (let x = 0; x < 15; x++) { const e = Math.abs(x - 7); if (y < 12 ? (e >= 7 - 1 && e <= 7) : e <= q && !(y === 12 && e < 2)) pb.p(x0 + x, y0 + y, hash2(x * 3, y * 7) > 0.7 ? c : hash2(x, y) < 0.3 ? b : a); } } pb.r(x0 + 6, y0 + 12, 3, 1, mix(s[2], '#8a2f3a', 0.5)); }
  } else {
    if (k === 1) for (let y = 11; y < 15; y++) for (let x = 5; x < 14; x++) if (pb.has(x0 + x, y0 + y) && !(y === 12 && x > 10)) pb.p(x0 + x, y0 + y, (x + y) & 1 ? st : mix(st, s[1], 0.5));
    if (k >= 2) pb.r(x0 + 10, y0 + 11, 4, 1, a);
    if (k === 3) { pb.r(x0 + 9, y0 + 13, 4, 2, a); pb.r(x0 + 10, y0 + 15, 2, 1, b); }
    if (k >= 4) { const ln = k === 4 ? 15 : 18; for (let y = 9; y <= ln; y++) for (let x = 4; x < 14; x++) { const from = y < 11 ? 5 : y < 14 ? 6 : 7 + Math.max(0, y - 15), to = y < 11 ? 7 : y < 15 ? 13 : 13 - Math.max(0, (y - 15)); if (x >= from && x <= to && !(y === 12 && x > 10)) pb.p(x0 + x, y0 + y, hash2(x * 3, y * 7) > 0.7 ? c : hash2(x, y) < 0.3 ? b : a); } }
  }
}
function lens(pb, X, Y, k, c, sk, pl) { // light lenses, visible pupils
  const g = k === 3 ? '#262430' : mix(sk[1], '#ffffff', 0.62);
  pb.r(X + 1, Y + 1, 3, 3, g); if (k !== 3) { pb.r(X + pl, Y + 1, 1, 3, '#2a1c24'); pb.p(X + pl, Y + 1, '#55424e'); } else pb.p(X + 1, Y + 1, '#8c9bbd');
  pb.r(X + 1, Y, 3, 1, c); pb.r(X + 1, Y + 4, 3, 1, c); pb.r(X, Y + 1, 1, 3, c); pb.r(X + 4, Y + 1, 1, 3, c);
  if (k !== 1) { pb.p(X, Y, c); pb.p(X + 4, Y, c); pb.p(X, Y + 4, c); pb.p(X + 4, Y + 4, c); }
}
function glasses(pb, k, dir, x0, y0, sk) {
  if (!k || dir === 1) return; const c = k === 3 ? '#1c1a22' : k === 1 ? '#33262c' : '#5a2a30';
  if (dir === 0) { lens(pb, x0 + 1, y0 + 6, k, c, sk, 2); lens(pb, x0 + 9, y0 + 6, k, c, sk, 2); pb.r(x0 + 6, y0 + 7, 3, 1, c); pb.p(x0, y0 + 7, c); pb.p(x0 + 14, y0 + 7, c); }
  else { lens(pb, x0 + 9, y0 + 6, k, c, sk, 2); pb.r(x0 + 5, y0 + 7, 4, 1, c); }
}
function headwear(pb, k, dir, x0, y0, col, party) {
  const w = dir === 2 ? 14 : 15, cx = x0 + (w - 1) / 2;
  if (k === 1) { const p = tri(col); hairCap(pb, x0, y0, 0.9, 1.3, () => 2, (x, y) => ((x - x0) % 3 === 0 ? p[2] : (x - x0) < 5 ? p[0] : p[1]), w); for (let x = x0 - 1; x < x0 + w + 1; x++) { pb.p(x, y0 + 2, p[0]); pb.p(x, y0 + 3, (x & 1) ? p[0] : p[1]); pb.p(x, y0 + 4, p[2]); } pb.ell(cx, y0 - 5, 2.4, 2.2, (x, y, u, v) => u + v < 0 ? '#ffffff' : '#dfe4ee'); }
  if (k === 2) { const p = tri(col, 0.16, -0.22); // headscarf
    if (dir === 0) { for (let y = -3; y <= 19; y++) for (let x = -3; x < 18; x++) { const u = (x - 7) / 9.6, v = (y - 7) / 10.6, inH = u * u + v * v <= 1, inS = y > 9 && Math.abs(x - 7) < 9.6 - Math.max(0, y - 15) * 1.1, fu = (x - 7) / 6.2, fv = (y - 8) / 6.6; if ((inH || inS) && !(fu * fu + fv * fv <= 1)) pb.p(x0 + x, y0 + y, x < 1 ? p[0] : x > 13 ? p[2] : (x + y * 2) % 9 === 0 ? p[2] : p[1]); } pb.line(x0 + 3, y0 + 15, x0 + 11, y0 + 18, p[2]); }
    else if (dir === 1) { for (let y = -3; y <= 19; y++) for (let x = -3; x < 18; x++) { const u = (x - 7) / 9.6, v = (y - 7) / 10.6; if (u * u + v * v <= 1 || (y > 9 && Math.abs(x - 7) < 9.6 - Math.max(0, y - 15) * 1.1)) pb.p(x0 + x, y0 + y, x < 1 ? p[0] : x > 12 ? p[2] : (x * 2 + y) % 11 === 0 ? p[2] : p[1]); } }
    else { for (let y = -3; y <= 18; y++) for (let x = -3; x < 15; x++) { const u = (x - 5.6) / 9, v = (y - 7) / 10.6, face = x > 7 && ((x - 13) / 6.4) ** 2 + ((y - 8) / 6.4) ** 2 <= 1; if ((u * u + v * v <= 1 || (y > 9 && x > -2 && x < 12 - Math.max(0, y - 15))) && !face) pb.p(x0 + x, y0 + y, x < 1 ? p[2] : (x + y * 2) % 9 === 0 ? p[2] : y < 1 ? p[0] : p[1]); } } }
  if (k === 3) { const p = tri(col); for (let y = -6; y <= 4; y++) { const b = y < -4 ? 5 : y < -2 ? 8 : y < 3 ? 9.4 : 8.4; for (let x = Math.round(cx - x0 - b); x <= cx - x0 + b; x++) pb.p(x0 + x, y0 + y, ((x + y * (x < 7 ? 1 : -1)) % 4 === 0) ? p[2] : x < 4 ? p[0] : p[1]); } if (dir !== 1) pb.p(x0 + (dir ? 11 : 7), y0 - 1, '#f3d06a'); }
  if (k === 4 || party === 1) { const p = tri('#cf2f3c'); // Santa hat
    for (let y = -9; y <= 1; y++) { const b = 1 + (y + 9) * 0.78, off = y < -5 ? (-5 - y) * 1.3 : 0; for (let x = Math.round(cx - x0 - b + off); x <= cx - x0 + b + off * 0.6; x++) pb.p(x0 + x, y0 + y, x < 5 ? p[0] : x > 10 ? p[2] : p[1]); }
    for (let x = x0 - 2; x < x0 + w + 2; x++) { pb.p(x, y0 + 1, '#ffffff'); pb.p(x, y0 + 2, '#f3f3f8'); pb.p(x, y0 + 3, '#cfd6e4'); } pb.ell(cx + 6, y0 - 9, 2.2, 2.2, (x, y, u, v) => u + v < 0.2 ? '#ffffff' : '#d5dbe8'); }
  if (k === 5) { const p = tri(col); if (dir !== 2) { for (let x = 0; x < 15; x++) { const y = -3 + Math.round(Math.abs(x - 7) ** 2 / 14); pb.p(x0 + x, y0 + y, p[2]); } [-3, 14].forEach(q => pb.band(x0 + q, y0 + 6, 4, 6, p)); } else { pb.line(x0 + 5, y0 - 3, x0 + 5, y0 + 5, p[2]); pb.ell(x0 + 5, y0 + 8, 3.2, 3.4, (x, y, u) => u < 0 ? p[1] : p[0]); } }
  if (party === 2) { const p = ['#f2c744', '#d8443f', '#2f8f8a']; for (let y = -12; y <= 0; y++) { const b = (y + 12) * 0.42; for (let x = Math.round(cx - x0 - b); x <= cx - x0 + b; x++) pb.p(x0 + x, y0 + y, p[(((y + 24) >> 1) + (x > 7 ? 1 : 0)) % 3]); } pb.ell(cx, y0 - 13, 1.6, 1.6, '#ffffff'); }
}

// --- clothes (front and back of the body) ---
function topRows(m, st) { // half width of each row and the skirt length
  const ext = { 0: 5, 1: 0, 2: 1, 3: 1, 4: 2, 5: 6, 6: 7 }[st], bulk = st === 1 ? 1 : 0;
  return { n: m.tor + ext, ext, w: (j) => { let q = m.hw + bulk + (j < 5 ? m.sh : 0); if (j === 0) q -= 2; else if (j === 1) q -= 1; if (j > 5 && j < 10) q -= m.waist; if (j >= 10) q += m.hip; if (st === 6 && j > m.tor - 4) q += Math.floor((j - m.tor + 4) / 3); if (m.belly && j > 5 && j < m.tor) q += j < 12 ? 1 : 0; return q; } };
}
function drawTop(pb, L, m, dir, y0, cx) {
  const st = L.top, base = st === 5 ? '#f2f3f7' : TOPC[L.tc], p = st === 5 ? ['#ffffff', '#eceef4', '#c2c8d8'] : tri(base), T = topRows(m, st), in2 = TOPC[(L.tc + 5) % 12];
  if (dir !== 2) {
    for (let j = 0; j < T.n; j++) { const w = T.w(j); for (let x = -w; x <= w; x++) { let c = x < -w + 2 ? p[0] : x > w - 3 ? p[2] : p[1]; if (st === 1 && j % 4 === 3) c = p[2]; if (st === 1 && j % 4 === 0 && c === p[1]) c = p[0]; if (st === 2 && j >= T.n - 2) c = (x & 1) ? p[2] : p[1]; if (st === 6 && j === 7) c = p[2]; if (j === T.n - 1) c = p[2]; pb.p(cx + x, y0 + j, c); } }
    if (dir === 0) {
      if (st === 0) { for (let j = 3; j < T.n; j++) pb.p(cx, y0 + j, p[2]); [5, 9, 13].forEach(j => pb.p(cx + 2, y0 + j, '#f1d58a')); pb.line(cx - 4, y0, cx - 1, y0 + 4, p[0]); pb.line(cx + 4, y0, cx + 1, y0 + 4, p[2]); pb.r(cx - m.hw + 2, y0 + 10, 3, 1, p[2]); pb.r(cx + m.hw - 4, y0 + 10, 3, 1, shade(p[2], -0.2)); }
      if (st === 1) { for (let j = 1; j < T.n; j++) pb.p(cx, y0 + j, '#e9e4da'); pb.r(cx - 5, y0 - 1, 11, 2, p[0]); }
      if (st === 2) { const k = ['#fff4e0', '#fff4e0']; for (let x = -m.hw + 1; x < m.hw; x++) { if ((x & 1) === 0) pb.p(cx + x, y0 + 4, k[0]); if ((x & 3) === 0) { pb.p(cx + x, y0 + 6, k[0]); } else if ((x & 1) === 0) pb.p(cx + x, y0 + 7, k[0]); if ((x & 1) === 1) pb.p(cx + x, y0 + 9, k[0]); } pb.r(cx - 3, y0 - 1, 7, 2, p[0]); }
      if (st === 3) { pb.r(cx - 5, y0 - 1, 11, 2, p[2]); pb.r(cx - 1, y0 + 1, 1, 5, '#f4efe4'); pb.r(cx + 1, y0 + 1, 1, 4, '#f4efe4'); pb.r(cx - 5, y0 + 9, 11, 1, p[2]); pb.r(cx - 5, y0 + 9, 1, 4, p[2]); pb.r(cx + 5, y0 + 9, 1, 4, p[2]); }
      if (st === 4) { for (let j = 0; j < 7; j++) { const w = Math.max(0, 3 - Math.floor(j / 2)); pb.r(cx - w, y0 + j, w * 2 + 1, 1, '#f6f4ef'); } pb.r(cx, y0 + 1, 1, 6, in2); pb.p(cx - 1, y0 + 1, in2); pb.p(cx + 1, y0 + 1, in2); pb.line(cx - 4, y0, cx - 1, y0 + 7, p[0]); pb.line(cx + 4, y0, cx + 1, y0 + 7, p[2]); for (let j = 8; j < T.n; j++) pb.p(cx, y0 + j, p[2]); pb.p(cx - 1, y0 + 10, '#f1d58a'); }
      if (st === 5) { const q = tri(TOPC[L.tc]); for (let j = 0; j < T.n; j++) { const w = j < 6 ? Math.max(1, 3 - Math.floor(j / 3)) : 1; for (let x = -w; x <= w; x++) pb.p(cx + x, y0 + j, j < m.tor ? (x > 0 ? q[2] : q[1]) : null); } pb.line(cx - 4, y0, cx - 2, y0 + 7, '#ffffff'); pb.line(cx + 4, y0, cx + 2, y0 + 7, '#c2c8d8'); pb.r(cx + 3, y0 + 6, 3, 1, '#aab2c6'); pb.p(cx + 4, y0 + 5, '#3d63b8'); pb.r(cx - 6, y0 + 11, 3, 1, '#aab2c6'); pb.r(cx + 4, y0 + 11, 3, 1, '#aab2c6'); }
      if (st === 6) { pb.r(cx - 3, y0 - 1, 7, 2, '#fff4e0'); pb.p(cx, y0 + 7, '#f1d58a'); for (let x = -m.hw; x <= m.hw; x += 2) pb.p(cx + x, y0 + T.n - 2, '#fff4e0'); }
    } else { if (st === 0 || st === 5) for (let j = 10; j < T.n; j++) pb.p(cx, y0 + j, p[2]); if (st === 3) { pb.ell(cx, y0 + 2, 5.5, 3.6, (x, y, u, v) => v < -0.2 ? p[0] : p[2]); } if (st === 0) pb.r(cx - 4, y0 + 8, 9, 1, p[2]); }
  } else {
    const sw = (j) => Math.max(4, Math.round((T.w(j) * 0.68)));
    for (let j = 0; j < T.n; j++) { const w = sw(j), bl = m.belly && j > 4 && j < T.n - 1 ? 1 : 0, bk = st === 6 && j > m.tor ? 1 : 0; for (let x = -w - bk; x <= w + bl; x++) { let c = x > w + bl - 2 ? p[0] : x < -w + 2 ? p[2] : p[1]; if (st === 1 && j % 4 === 3) c = p[2]; if (st === 2 && (j === 4 || j === 7) && (x & 1)) c = '#fff4e0'; if (j === T.n - 1) c = p[2]; pb.p(cx + x, y0 + j, c); } }
    if (st === 4 || st === 5) pb.r(cx + sw(2) - 1, y0 + 1, 2, 5, st === 5 ? TOPC[L.tc] : '#f6f4ef');
    if (st === 3) pb.r(cx - 6, y0 - 1, 5, 4, p[2]);
  }
  return { p, T };
}
function drawArm(pb, x, y, w, len, p, hand, st, dir) { // hanging arm
  for (let j = 0; j < len; j++) for (let i = 0; i < w; i++) { let c = i === 0 ? p[0] : i === w - 1 ? p[2] : p[1]; if (j === 0 && (i === 0 || i === w - 1)) continue; if (st === 1 && j % 4 === 3) c = p[2]; if (j === len - 1) c = p[2]; pb.p(x + i, y + j, c); }
  pb.r(x + (w > 4 ? 1 : 0), y + len, w - 1, 3, hand[1]); pb.p(x + (w > 4 ? 1 : 0), y + len, hand[0]); pb.p(x + w - 2 + (w > 4 ? 1 : 0), y + len + 2, hand[2]);
}
function drawScarf(pb, L, dir, y, cx, sway) {
  const c = SCARFC[L.sc]; if (!c) return; const p = tri(c); const alt = (i) => (i % 3 === 0) ? p[2] : p[1];
  if (dir === 0) { for (let x = -6; x <= 6; x++) { pb.p(cx + x, y, p[0]); pb.p(cx + x, y + 1, alt(x + 9)); pb.p(cx + x, y + 2, p[2]); } for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) pb.p(cx + 2 + i + (j > 5 ? sway : 0), y + 3 + j, j === 8 ? ((i & 1) ? p[0] : null) : j % 3 === 2 ? p[2] : i === 0 ? p[0] : p[1]); }
  else if (dir === 1) { for (let x = -6; x <= 6; x++) { pb.p(cx + x, y, p[0]); pb.p(cx + x, y + 1, alt(x + 9)); pb.p(cx + x, y + 2, p[2]); } for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) pb.p(cx - 5 + i - (j > 4 ? sway : 0), y + 3 + j, j === 6 ? ((i & 1) ? p[0] : null) : j % 3 === 2 ? p[2] : p[1]); }
  else { for (let x = -5; x <= 6; x++) { pb.p(cx + x, y, p[0]); pb.p(cx + x, y + 1, alt(x + 9)); pb.p(cx + x, y + 2, p[2]); } for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) pb.p(cx - 7 - Math.floor(j / 2) + i - sway, y + 2 + j, j % 3 === 2 ? p[2] : p[1]); }
}
// pose: 'stand','walk','sit','ride','cheer','wave'   dir: 0 front, 1 back, 2 right
function buildHuman(L, dir, pose, f, party) {
  const pb = new PB(HW, HH), m = metrics(L), s = tri(SKINS[L.skin], 0.16, -0.2), hp = tri(HAIRC[L.hc], 0.22, -0.32), cx = HCX, bp = tri(BOTC[L.bc], 0.14, -0.3);
  const shoe = L.top === 4 ? '#26201f' : L.shoe ? L.shoe : ['#5a3a28', '#3a2f3a', '#7a4a2c', '#2d3440'][L.bc % 4];
  const walk = pose === 'walk', st = walk ? [0, 1, 0, -1][f & 3] : 0, bob = walk ? (f & 1 ? -1 : 0) : (pose === 'cheer' ? (f & 1 ? -3 : 0) : 0), sit = pose === 'sit', ride = pose === 'ride';
  const leg = sit ? 7 : m.leg, gy = HGY + (pose === 'cheer' ? bob : 0), ty = gy - 2 - leg - m.tor + (walk ? bob : 0) + (sit ? 0 : 0), hy = ty - 15, x0 = dir === 2 ? cx - 6 : cx - 7;
  const kind = HSTY.curly[L.hair] ? 'c' : 's', tex = hairTex(hp, kind, x0, hy), hid = L.head === 2 || L.head === 3;
  const hand = L.glv ? tri(SCARFC[L.sc] || '#5a4a4a') : s;
  if (!hid) hairBack(pb, L.hair, dir, x0, hy, tex);
  // legs
  const ly = ty + m.tor, lh = gy - 2 - ly;
  if (dir !== 2) {
    [[-1, st], [1, -st]].forEach(q => { const up = q[1] > 0 ? 2 : 0, X = q[0] < 0 ? cx - m.lw : cx + 1; pb.band(X, ly, m.lw, lh - up, bp, 1, 2); const sy = gy - 2 - up; pb.r(X - (q[0] < 0 ? 1 : 0), sy - 1, m.lw + 1, 2, shoe); pb.r(X - (q[0] < 0 ? 1 : 0), sy + 1, m.lw + 1, 1, shade(shoe, -0.35)); pb.p(X, sy - 1, shade(shoe, 0.3)); });
  } else if (ride) {
    const k = f & 1 ? 1 : 0; [[1 - k, bp[2]], [k, bp[1]]].forEach((q, i) => { const kx = cx + 5, ky = ly + 3 - q[0] * 2, fx = cx + 3 + q[0] * 2, fy = ly + lh - 1 - q[0] * 4; pb.line(cx - 1, ly - 1, kx, ky, q[1], 4); pb.line(kx, ky, fx, fy, q[1], 4); pb.r(fx, fy + 2, 6, 2, i ? shoe : shade(shoe, -0.3)); });
  } else {
    const w = m.lw; [[-st, 1], [st, 0]].forEach((q, i) => {
      const far = i === 0, sw = q[0] * 6, pp = far ? [shade(bp[2], -0.12), shade(bp[2], -0.12), shade(bp[2], -0.3)] : bp, lift = st && sw < 0 ? 2 : 0, X = cx - Math.ceil(w / 2) + (far && !st ? 1 : 0);
      for (let j = 0; j < lh - lift; j++) { const t = j / Math.max(1, lh - 1), o = Math.round(sw * (t < 0.35 ? t * 0.5 : t * 0.95)); for (let x = 0; x < w; x++) pb.p(X + x + o, ly + j, x === w - 1 ? pp[0] : x === 0 ? pp[2] : pp[1]); }
      const fx = X + Math.round(sw * 0.95), c = far ? shade(shoe, -0.25) : shoe; pb.r(fx, gy - 3 - lift, w + 2, 2, c); pb.r(fx, gy - 1 - lift, w + 2, 1, shade(shoe, -0.45)); pb.p(fx + w, gy - 3 - lift, shade(c, 0.25)); if (lift) { pb.clr(fx + w + 1, gy - 3 - lift); pb.p(fx - 1, gy - 3 - lift, c); }
    });
  }
  // body and arms
  const pre = topRows(m, L.top), sl = L.top === 5 ? ['#ffffff', '#e2e5ee', '#b9c0d2'] : tri(TOPC[L.tc], 0.14, -0.34), al = m.tor - 3;
  if (dir === 2) { // far arm
    if (ride) pb.line(cx + 3, ty + 4, cx + 9, ty + 9, sl[2], 3);
    else if (walk) { const o = st * 4; pb.line(cx - 1, ty + 2, cx - 1 + o, ty + al - 1, sl[2], 3); pb.r(cx - 1 + o, ty + al + 1, 3, 3, hand[2]); }
  }
  drawTop(pb, L, m, dir, ty, cx);
  if (dir !== 2) {
    const aw = m.aw, hwT = m.hw + (L.top === 1 ? 1 : 0) + m.sh, lx = cx - hwT - aw + 1, rx = cx + hwT;
    if (pose === 'cheer' || pose === 'wave') { if (pose === 'wave') drawArm(pb, lx, ty + 1, aw, al, sl, hand, L.top, dir);
    } else {
      const a = st; drawArm(pb, lx, ty + 1 + (a > 0 ? 1 : 0), aw, al - (a < 0 ? 2 : 0), sl, hand, L.top, dir); drawArm(pb, rx, ty + 1 + (a < 0 ? 1 : 0), aw, al - (a > 0 ? 2 : 0), [sl[1], sl[1], sl[2]], hand, L.top, dir);
    }
    if (sit) { pb.r(cx - m.lw - 1, ly - 1, m.lw + 1, 4, bp[0]); pb.r(cx + 1, ly - 1, m.lw + 1, 4, bp[1]); }
  }
  // neck and head
  pb.r(cx - 3, ty - 2, 7, 3, s[2]);
  headShape(pb, dir, x0, hy, s);
  const opt = { closed: party && party.closed, open: pose === 'cheer' || (party && party.open) };
  if (dir === 0) faceFront(pb, L, x0, hy, s, hp, opt); else if (dir === 2) faceSide(pb, L, x0, hy, s, hp, opt);
  facial(pb, L.fac, dir, x0, hy, hp, s);
  if (L.head !== 2) drawScarf(pb, L, dir, ty - 2, cx, walk ? (f & 1) : 0);
  if (!hid) hairFront(pb, L.hair, dir, x0, hy, hp, tex, s);
  else if (L.head === 3 && dir === 1) hairCap(pb, x0, hy, -0.6, -0.8, () => 11, tex);
  glasses(pb, L.gl, dir, x0, hy, s);
  headwear(pb, party && party.hat ? 0 : L.head, dir, x0, hy, TOPC[(L.hcol === undefined ? L.tc : L.hcol)], 0);
  if (party && party.hat) headwear(pb, L.head === 2 || L.head === 3 ? L.head : 0, dir, x0, hy, TOPC[(L.hcol === undefined ? L.tc : L.hcol)], party.hat);
  if (dir !== 2 && (pose === 'cheer' || pose === 'wave')) { // raised arms in front of the head
    const o = m.hw + (L.top === 1 ? 1 : 0) + m.sh, k = f & 1, arm = (q) => { const X = q > 0 ? cx + o - 1 : cx - o - 2, ex = X + q * 5, hx = ex + q * (k ? 2 : 0); for (let a = 0; a < 4; a++) { pb.line(X + a, ty + 4, ex + a, ty - 2, a === 0 ? sl[0] : a === 3 ? sl[2] : sl[1]); pb.line(ex + a, ty - 2, hx + a, ty - 11, a === 0 ? sl[0] : a === 3 ? sl[2] : sl[1]); } pb.r(hx, ty - 15, 4, 4, hand[1]); pb.r(hx, ty - 15, 1, 4, hand[0]); pb.r(hx + 3, ty - 14, 1, 3, hand[2]); };
    arm(1); if (pose === 'cheer') arm(-1);
  }
  if (dir === 2) { // near arm
    const w = m.aw; if (ride) { pb.line(cx - 1, ty + 3, cx + 5, ty + 9, sl[1], 4); pb.line(cx + 5, ty + 9, cx + 9, ty + 9, sl[1], 3); pb.r(cx + 10, ty + 9, 3, 3, hand[1]); }
    else if (walk && st) { const o = -st * 4; for (let j = 0; j < al; j++) { const q = Math.round(o * j / al); for (let i = 0; i < w; i++) pb.p(cx - 2 + i + q, ty + 2 + j, i === w - 1 ? sl[0] : i === 0 ? sl[2] : sl[1]); } pb.r(cx - 1 + o, ty + 2 + al, 3, 3, hand[1]); }
    else drawArm(pb, cx - 2, ty + 2, w, al, [sl[2], sl[1], sl[0]], hand, L.top, dir);
  }
  pb.outline(); pb.top = hy; return pb;
}
// --- look code: lets the leaderboard redraw a character ---
const LK = [['g', 'fmx'], ['body', 5], ['skin', 10], ['hair', 14], ['hc', 12], ['fac', 6], ['gl', 4], ['head', 6], ['top', 7], ['tc', 12], ['bc', 8], ['sc', 9], ['hcol', 12]];
function lookCode(L) { return LK.map(k => typeof k[1] === 'string' ? L[k[0]] : (L[k[0]] || 0).toString(36)).join('') + '-' + Math.round(L.h) + '-' + Math.round(L.w); }
function lookFrom(code) {
  const m = /^([fmx][0-9a-z]{12})-(\d{3})-(\d{2,3})$/.exec(code || ''); if (!m) return null; const L = { h: clamp(+m[2], 145, 208), w: clamp(+m[3], 40, 160) };
  LK.forEach((k, i) => { const c = m[1][i]; L[k[0]] = typeof k[1] === 'string' ? c : clamp(parseInt(c, 36) || 0, 0, k[1] - 1); }); return L;
}
function randLook(r, g) {
  r = r || Math.random; const n = (a) => Math.floor(r() * a); g = g || (r() < 0.48 ? 'f' : r() < 0.92 ? 'm' : 'x');
  const fem = g === 'f' || (g === 'x' && r() < 0.5), old = r() < 0.14; const H = fem ? [6, 13, 7, 8, 9, 10, 11, 4, 5, 6, 13, 0][n(12)] : [0, 1, 2, 4, 12, 0, 1, 5, 3, 7, 12, 0][n(12)];
  const head = r() < 0.6 ? 0 : fem && r() < 0.45 ? 2 : !fem && r() < 0.16 ? 3 : [1, 1, 5, 4][n(4)];
  const h = Math.round((fem ? 164 : 177) + (r() + r() - 1) * 17), bmi = 19.5 + r() * r() * 14;
  return { g, body: [0, 1, 1, 2, 3, 4, 1][n(7)], h, w: clamp(Math.round(bmi * (h / 100) ** 2), 44, 140), skin: n(10), hair: H, hc: old ? 7 + n(2) : r() < 0.93 ? n(7) : 9 + n(3), fac: fem ? 0 : [0, 0, 1, 2, 3, 4, 5, 0, 1][n(9)], gl: r() < 0.62 ? 0 : 1 + n(r() < 0.9 ? 2 : 3), head, top: fem ? [0, 1, 2, 3, 6, 6, 4, 5, 0][n(9)] : [0, 1, 2, 3, 4, 5, 0, 1][n(8)], tc: n(12), bc: n(8), sc: r() < 0.45 ? 0 : 1 + n(8), hcol: n(12) };
}
const HCACHE = new Map();
function humanSprite(L, dir, pose, f, party) { // cached canvas; dir 3 = left
  const key = (L.id || (L.id = lookCode(L))) + '|' + dir + pose + f + (party ? (party.hat || 0) + (party.closed ? 'c' : '') + (party.open ? 'o' : '') : ''); let c = HCACHE.get(key);
  if (!c) { if (dir === 3) c = flipX(humanSprite(L, 2, pose, f, party)); else c = buildHuman(L, dir, pose, f, party).canvas(); if (HCACHE.size > 1400) { let n = 500; for (const k of HCACHE.keys()) { HCACHE.delete(k); if (--n < 0) break; } } HCACHE.set(key, c); }
  return c;
}
