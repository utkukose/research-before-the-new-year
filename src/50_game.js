// ===== Game data: difficulty, people, tasks, vehicles =====
const DIFF = [
  { spd: 2.4, req: 3, guests: 3, money: 320, en: 0.88, per: -12, zone: 1.35, mul: 1, dur: 0.9, evn: 1, famB: 55 },
  { spd: 3.1, req: 4, guests: 4, money: 220, en: 1.15, per: 0, zone: 1, mul: 1.3, dur: 1, evn: 2, famB: 45 },
  { spd: 4, req: 5, guests: 6, money: 130, en: 1.4, per: 10, zone: 0.76, mul: 1.7, dur: 1.15, evn: 3, famB: 36 }
];
const DAYS = 5, D0 = 27; // 27 to 31 December
const TR = { early: 0, owl: 1, outgoing: 2, analytic: 3, empathic: 4, witty: 5, planner: 6, procr: 7, coffee: 8, sporty: 9, animal: 10, entre: 11 };
const TRIC = ['sun', 'moon', 'people', 'brain', 'heart', 'smile', 'cal', 'clock', 'coffee', 'bike', 'paw', 'brief'];
const FIELDIC = [['pc', 'data', '+1'], ['heart', 'bolt', '+8%'], ['flask', 'idea', '+1'], ['people', 'heart', '+8'], ['note', 'smile', '+12'], ['book', 'star', '+6']];
// persuasion: l logic, e empathy, h humour, o offer, t togetherness
const APP5 = ['l', 'e', 'h', 'o', 't'], APPIC = { l: 'brain', e: 'heart', h: 'smile', o: 'hand', t: 'home' };
const NPC = {
  maya: { w: { l: 0, e: 3, h: 1, o: 1, t: 2 }, L: { g: 'f', body: 0, h: 163, w: 54, skin: 5, hair: 6, hc: 0, fac: 0, gl: 1, head: 0, top: 2, tc: 4, bc: 0, sc: 3, hcol: 0 }, hi: 'नया साल मुबारक!' },
  kenji: { w: { l: 3, e: 0, h: 1, o: 2, t: 0 }, L: { g: 'm', body: 0, h: 174, w: 64, skin: 1, hair: 12, hc: 0, fac: 0, gl: 2, head: 0, top: 3, tc: 2, bc: 2, sc: 0, hcol: 0 }, hi: '明けましておめでとう！' },
  amara: { w: { l: 0, e: 1, h: 3, o: 0, t: 2 }, L: { g: 'f', body: 3, h: 168, w: 64, skin: 8, hair: 5, hc: 0, fac: 0, gl: 0, head: 0, top: 1, tc: 3, bc: 1, sc: 2, hcol: 0 }, hi: 'Happy New Year!' },
  elena: { w: { l: 3, e: 1, h: 0, o: 2, t: -1 }, L: { g: 'f', body: 1, h: 170, w: 66, skin: 2, hair: 10, hc: 2, fac: 0, gl: 1, head: 0, top: 4, tc: 10, bc: 2, sc: 1, hcol: 0 }, hi: '¡Feliz Año Nuevo!' },
  weber: { w: { l: 2, e: 1, h: -1, o: 0, t: 3 }, L: { g: 'm', body: 4, h: 184, w: 96, skin: 0, hair: 1, hc: 7, fac: 2, gl: 2, head: 0, top: 4, tc: 6, bc: 5, sc: 0, hcol: 0 }, hi: 'Frohes neues Jahr!' },
  mehmet: { w: { l: -1, e: 2, h: 1, o: 1, t: 3 }, L: { g: 'm', body: 1, h: 172, w: 80, skin: 3, hair: 0, hc: 7, fac: 2, gl: 0, head: 0, top: 5, tc: 1, bc: 3, sc: 0, hcol: 0 }, hi: 'Mutlu yıllar!' },
  rosa: { w: { l: -1, e: 3, h: 1, o: 0, t: 3 }, L: { g: 'f', body: 4, h: 156, w: 68, skin: 4, hair: 9, hc: 8, fac: 0, gl: 1, head: 0, top: 6, tc: 9, bc: 6, sc: 4, hcol: 0 }, hi: 'Feliz Ano Novo!' },
  luca: { w: { l: 0, e: 1, h: 2, o: 3, t: 1 }, L: { g: 'm', body: 2, h: 180, w: 78, skin: 2, hair: 4, hc: 1, fac: 3, gl: 0, head: 0, top: 2, tc: 5, bc: 5, sc: 0, hcol: 0 }, hi: 'Buon anno!' },
  claire: { w: { l: 2, e: -1, h: 0, o: 3, t: 1 }, L: { g: 'f', body: 0, h: 174, w: 60, skin: 1, hair: 13, hc: 4, fac: 0, gl: 0, head: 0, top: 0, tc: 0, bc: 5, sc: 4, hcol: 0 }, hi: 'Bonne année !' },
  ivan: { w: { l: 1, e: 2, h: 2, o: -1, t: 1 }, L: { g: 'm', body: 1, h: 178, w: 82, skin: 0, hair: 3, hc: 8, fac: 5, gl: 1, head: 0, top: 2, tc: 1, bc: 3, sc: 0, hcol: 0 }, hi: 'С Новым годом!' },
  mei: { w: { l: 0, e: 1, h: 0, o: 3, t: 2 }, L: { g: 'f', body: 0, h: 165, w: 52, skin: 1, hair: 11, hc: 0, fac: 0, gl: 0, head: 1, top: 0, tc: 8, bc: 0, sc: 1, hcol: 1 }, hi: '新年快乐！' },
  gamze: { w: { l: 1, e: 3, h: 1, o: -1, t: 2 }, L: { g: 'f', body: 1, h: 166, w: 58, skin: 1, hair: 6, hc: 6, fac: 0, gl: 0, head: 0, top: 0, tc: 6, bc: 5, sc: 1, hcol: 0 }, hi: 'Mutlu yıllar!' },
  fam: { w: { l: -2, e: 3, h: 1, o: 0, t: 3 } }
};
const GUESTS = ['maya', 'kenji', 'amara', 'elena', 'weber', 'mehmet', 'rosa', 'luca', 'claire', 'ivan', 'mei', 'gamze'];
// who, when, where
function whereNpc(id, d, m) {
  const h = m / 60; if (d === 4 && h >= 19.5) return null;
  switch (id) {
    case 'maya': return h >= 9 && h < 17 ? ['kutuphane', 'maya'] : h >= 17 && h < 21.5 ? ['kafe', 'p1'] : null;
    case 'kenji': return h >= 9 && h < 20.5 ? ['lab', 'kenji'] : null;
    case 'amara': return h >= 9.5 && h < 17 ? ['kampus', 'amara'] : h >= 17 && h < 21.5 ? ['kafe', 'amara'] : null;
    case 'elena': return h >= 8.5 && h < 18 ? ['ofis', 'elena'] : null;
    case 'weber': return h >= 9 && h < 17.5 ? ['ofis', 'weber'] : null;
    case 'mehmet': return h >= 8 && h < 18 ? ['lab', 'mehmet'] : null;
    case 'rosa': return h >= 8 && h < 19.5 ? ['mahalle', 'rosa'] : null;
    case 'luca': return h >= 8 && h < 23 ? ['kafe', 'luca'] : null;
    case 'claire': return h >= 10 && h < 20.5 ? ['kafe', 'claire'] : null;
    case 'mei': return h >= 11 && h < 21 ? ['meydan', 'mei'] : null;
    case 'ivan': return h >= 8 && h < 23 ? ['kulube', 'ivan'] : null;
    case 'gamze': return h >= 9 && h < 11.5 || d === 3 && h >= 12 && h < 17.5 ? ['kutuphane', 'gamze'] : h >= 11.5 && h < 14 ? ['gol', 'gamze'] : h >= 14 && h < 17.5 ? ['meydan', 'gamze'] : h >= 17.5 && h < 21 ? ['kafe', 'p0'] : null;
  } return null;
}
// Oscar walks with Gamze by the lake and in the square, unless he is the player's own dog
const dogWith = () => { const w = G.P.pet === 0 ? null : whereNpc('gamze', G.d, G.min); return w && (w[0] === 'gol' || w[0] === 'meydan') ? w[0] : null; };
// Gamze is a researcher: she can join the project as a co-investigator once there is a draft
const canJoin = () => { const q = G.tk.grant; return (q.s === 1 || q.s === 2) && !q.co && !q.done && !q.fail; };
const HOURS = { kutuphane: [8, 22], fakulte: [7, 22], lab: [7, 22], kafe: [8, 23], hediye: [9, 20], bakkal: [8, 21], pazar: [11, 22], kulube: [8, 23] };
const AREA = { ev: 'mahalle', ofis: 'kampus', lab: 'kampus', amfi: 'kampus', kutuphane: 'kampus', kafe: 'meydan', kulube: 'gol' };
const DOORH = { ev: 'ev', ofis: 'fakulte', amfi: 'fakulte', lab: 'lab', kutuphane: 'kutuphane', kafe: 'kafe', kulube: 'kulube' };
const AREAIC = { mahalle: 'home', kampus: 'uni', meydan: 'square', gol: 'lake' };
const TT = { 'mahalle-kampus': [10, 18, 16, 38], 'mahalle-meydan': [8, 14, 13, 30], 'kampus-meydan': [9, 16, 14, 33], 'gol-mahalle': [16, 26, 28, 65], 'gol-kampus': [18, 30, 30, 70], 'gol-meydan': [14, 24, 24, 55] };
const tt = (a, b) => TT[a + '-' + b] || TT[b + '-' + a];

let G = null;
const DF = () => DIFF[G.diff]; const has = (k) => G.P.traits.indexOf(TR[k]) >= 0; const absT = () => G.d * 1440 + G.min; const isPlay = () => APP.mode === 'play';
const hhmm = (m) => { m = Math.floor(((m % 1440) + 1440) % 1440); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const inH = (k) => { const h = HOURS[k]; return !h || (G.min >= h[0] * 60 && G.min < h[1] * 60); };
const storm = () => G.d === 3 && G.min >= 720 && G.min < 1080;
function newGame(P, diff) {
  const D = DIFF[diff]; G = {
    v: 1, P, diff, d: 0, min: P.traits.indexOf(TR.early) >= 0 ? 390 : 450, energy: 100, joy: 62 + (P.field === 4 ? 12 : 0), rep: P.field === 5 ? 6 : 0, ideas: P.field === 2 ? 2 : 1, data: P.field === 0 ? 1 : 0, money: D.money, bag: { coffee: 0, cookie: 1, gift: 0 },
    bond: {}, famB: D.famB, yes: {}, met: {}, know: {}, cool: {}, sc: 'ev', x: 396, y: 236, dir: 0, ride: false, carAt: 'mahalle', carOk: false, bikeDay: -1, daily: {}, fl: {}, life: {}, tk: { paper: { s: 0 }, exp: { s: 0 }, thesis: { s: 0 }, talk: { s: 0 }, grant: { s: 0 } }, track: 'exp', biz: null, evq: [], evDone: {}, theme: 0, treeHome: false, giftFam: 0, late: 0, retry: 0, seed: irnd(1, 1e6), start: Date.now(), acts: 0, talkedFam: -1
  };
  GUESTS.forEach(k => { G.bond[k] = 8 + (P.field === 3 ? 8 : 0); }); planEvents(); return G;
}
// --- gains ---
function gain(o, quiet) {
  const f = []; const add = (k, n, ic, lo, hi) => { if (!n) return; n = Math.round(n * 10) / 10; G[k] = clamp(G[k] + n, lo, hi); f.push([ic, n]); };
  if (o.e) add('energy', o.e, 'bolt', 0, 100); if (o.j) add('joy', o.j < 0 && has('witty') ? o.j * 0.7 : o.j, 'smile', 0, 100); if (o.r) add('rep', o.r, 'star', 0, 999); if (o.i) add('ideas', o.i, 'idea', 0, 99); if (o.dt) add('data', o.dt, 'data', 0, 99); if (o.m) add('money', o.m, 'coin', 0, 99999); if (o.fam) { G.famB = clamp(G.famB + o.fam * (has('empathic') && o.fam > 0 ? 1.3 : 1), 0, 100); f.push(['home', Math.round(o.fam)]); }
  if (o.b) Object.keys(o.b).forEach(k => { G.bond[k] = clamp((G.bond[k] || 0) + o.b[k] * (has('empathic') && o.b[k] > 0 ? 1.4 : 1), 0, 100); f.push(['heart', Math.round(o.b[k])]); });
  if (!quiet) f.forEach((q, i) => UI.floatIcon(q[0], (q[1] > 0 ? '+' : '') + q[1], i)); if (o.i > 0) SND.play('idea'); if (o.m > 0) SND.play('coin'); UI.hud(); return f;
}
const lifeDo = (k) => { if (!G.life[k]) { G.life[k] = 1; } G.acts++; };
const daily = (k) => G.daily[k] === G.d; const setDaily = (k) => { G.daily[k] = G.d; };
// --- passing time: moves the minutes on with a short animation ---
function passTime(min, o, cb) {
  o = o || {}; min = Math.max(1, Math.round(min)); APP.cut = 'time'; const a = G.min, dur = clamp(260 + min * 5, 420, 1100), t0 = performance.now(); UI.timeFx(min, true);
  const go = () => { const k = clamp((performance.now() - t0) / dur, 0, 1); G.min = a + min * smooth(k); UI.clock(); if (k < 1) { requestAnimationFrame(go); return; } G.min = a + min; APP.cut = null; UI.timeFx(0, false); drain(min, o.rest); if (cb) cb(); if (!G.over) autoTrackIfIdle(); UI.hud(); saveGame(); }; requestAnimationFrame(go);
}
function drain(min, rest) { const biz = G.biz ? 1.3 : 1; if (!rest) G.energy = clamp(G.energy - min / 34 * DF().en * biz, 0, 100); G.joy = clamp(G.joy - min / 75, 0, 100); }
function research(min, en) { // time and energy of a research action
  let m = min * DF().dur, e = en * DF().en; if (has('planner')) m *= 0.8; if (has('procr')) m *= G.d >= 3 ? 0.6 : 1.1; if (has('early') && G.min < 720) e *= 0.7; if (has('owl') && G.min >= 1140) e *= 0.7; if (G.P.field === 1) e *= 0.92; if (G.joy < 25) e *= 1.2; return { m: Math.round(m / 5) * 5, e: Math.round(e) };
}
// ===== Tasks =====
const TK = { exp: { ic: 'flask' }, paper: { ic: 'write', dl: [3, 1080] }, thesis: { ic: 'book' }, talk: { ic: 'mic', dl: [2, 870] }, grant: { ic: 'brief', dl: [4, 1020] } };
const TKORD = ['exp', 'paper', 'thesis', 'talk', 'grant'];
const doneN = () => TKORD.filter(k => G.tk[k].done).length; const yesN = () => GUESTS.filter(k => G.yes[k]).length;
function stepOf(id) { // {k: text key, sc, hot|npc, wait, need}
  const q = G.tk[id], s = q.s; if (q.done) return { k: 'st_done', done: 1 }; if (q.fail) return { k: 'st_fail', done: 1, fail: 1 };
  const npc = (n, k, a) => { const w = whereNpc(n, G.d, G.min) || whereNpc(n, G.d, 660) || ['kampus', n]; return Object.assign({ k, sc: w[0], npc: n, off: !whereNpc(n, G.d, G.min) }, a || {}); };
  const desk = (k, need) => { const here = AREA[G.sc] || G.sc; return { k, sc: here === 'mahalle' ? 'ev' : 'ofis', hot: here === 'mahalle' ? 'evmasa' : 'ofismasa', need, desk: 1 }; };
  if (id === 'exp') return [{ k: 'ex0', sc: 'lab', hot: 'deney', need: { i: 1 } }, { k: 'ex1', wait: q.t, sc: 'lab', hot: 'deney' }, { k: 'ex2', sc: 'lab', hot: 'deney' }, { k: 'ex3', sc: 'lab', npc: 'kenji', hot2: 'analiz' }, { k: 'ex4', wait: q.t, sc: 'lab', npc: 'kenji' }, npc('kenji', 'ex5')][s];
  if (id === 'paper') return [{ k: 'pa0', sc: 'ofis', hot: 'ofismasa' }, npc('elena', 'pa1'), { k: 'pa2', wait: q.t, sc: 'ofis', npc: 'elena' }, npc('elena', 'pa3'), desk('pa4', { i: 2, dt: 1 })][s];
  if (id === 'thesis') return [npc('maya', 'th0'), { k: 'th1', wait: q.t }, desk('th2'), npc('maya', 'th3')][s];
  if (id === 'talk') return [desk('ta0', { i: 1 }), { k: 'ta1', sc: 'amfi', hot: 'kursu', wait: G.d < 2 || (G.d === 2 && G.min < 750) ? 2 * 1440 + 780 : 0 }][s];
  return [desk('gr0', { i: 3 }), npc('weber', 'gr1'), desk('gr2', { dt: 2 })][s];
}
function tickTasks() { // finished waits and missed deadlines
  const now = absT(); const Q = G.tk;
  if (Q.exp.s === 1 && now >= Q.exp.t) { Q.exp.s = 2; UI.toast(t('to_expready'), 'info', 'flask'); SND.play('phone'); }
  if (Q.exp.s === 4 && now >= Q.exp.t) { Q.exp.s = 5; UI.toast(t('to_passback', { a: t('n_kenji') }), 'info', 'pass'); SND.play('phone'); }
  if (Q.paper.s === 2 && now >= Q.paper.t) { Q.paper.s = 3; UI.toast(t('to_passback', { a: t('n_elena') }), 'info', 'pass'); SND.play('phone'); }
  if (Q.thesis.s === 1 && now >= Q.thesis.t) { Q.thesis.s = 2; UI.toast(t('to_passback', { a: t('n_maya') }), 'info', 'pass'); SND.play('phone'); }
  TKORD.forEach(k => { const D = TK[k].dl, q = Q[k]; if (!D || q.done || q.fail) return; const dl = D[0] * 1440 + D[1]; if (now >= dl) { q.fail = 1; gain({ r: -4, j: -6 }); UI.toast(t('to_missed', { a: t('tk_' + k) }), 'bad', TK[k].ic); SND.play('bad'); if (G.track === k) autoTrack(); } else if (now >= dl - 180 && !q.warn) { q.warn = 1; UI.toast(t('to_deadline', { a: t('tk_' + k), b: hhmm(D[1]) }), 'warn', 'clock'); SND.play('tick'); const w = stepOf(k); if (!(w.wait && now < w.wait)) G.track = k; } });
}
function autoTrack() { const c = TKORD.filter(k => !G.tk[k].done && !G.tk[k].fail); const act = c.filter(k => { const s = stepOf(k); return s && !(s.wait && absT() < s.wait); }); G.track = act[0] || c[0] || null; UI.hud(); }
function finishTask(k, stars) { const q = G.tk[k]; q.done = 1; q.stars = clamp(Math.round(stars), 1, 3); gain({ r: 6 + q.stars * 3, j: 6 }); UI.taskDone(k, q.stars); SND.play('big'); confetti(G.x, G.y - 40, 40); if (G.track === k) autoTrack(); saveGame(); }
// work that can be done at a desk
function deskJobs(desk) {
  const J = [], Q = G.tk, zone = desk === 'kutmasa' ? 1.18 : 1;
  const add = (id, k, need, min, en, game, run) => { const c = research(min, en); J.push({ id, k, need: need || {}, m: c.m, e: c.e, game, zone, run }); };
  if (Q.paper.s === 0 && !Q.paper.fail && desk === 'ofismasa') add('paper', 'pa0', null, 40, 6, null, () => { Q.paper.s = 1; UI.toast(t('to_read'), 'info', 'mail'); });
  if (Q.paper.s === 4 && !Q.paper.done && !Q.paper.fail) add('paper', 'pa4', { i: 2, dt: 1 }, 150, 20, 'focus', (st) => finishTask('paper', (st + (Q.paper.q || 2)) / 2));
  if (Q.thesis.s === 2) add('thesis', 'th2', null, 100, 14, 'focus', (st) => { Q.thesis.q = st; Q.thesis.s = 3; UI.toast(t('to_reviewed'), 'good', 'book'); });
  if (Q.talk.s === 0 && !Q.talk.fail) add('talk', 'ta0', { i: 1 }, 80, 10, null, () => { Q.talk.s = 1; UI.toast(t('to_slides'), 'good', 'mic'); });
  if (Q.grant.s === 0 && !Q.grant.fail) add('grant', 'gr0', { i: 3 }, 80, 12, null, () => { Q.grant.s = 1; UI.toast(t('to_draft'), 'good', 'brief'); });
  if (Q.grant.s === 2 && !Q.grant.done && !Q.grant.fail) add('grant', 'gr2', { dt: 2 }, Q.grant.co ? 100 : 150, Q.grant.co ? 14 : 20, 'focus', (st) => finishTask('grant', st + (Q.grant.co ? 0.5 : 0)));
  return J;
}
function doJob(j) {
  if (G.energy < Math.max(8, j.e * 0.6)) { UI.toast(t('to_tired'), 'warn', 'bolt'); SND.play('miss'); return; } if ((j.need.i || 0) > G.ideas || (j.need.dt || 0) > G.data) { UI.toast(t(j.need.i > G.ideas ? 'to_needidea' : 'to_needdata'), 'warn', j.need.i > G.ideas ? 'idea' : 'data'); SND.play('miss'); return; }
  const fin = (st) => { UI.closeAll(); gain({ i: -(j.need.i || 0), dt: -(j.need.dt || 0) }, true); passTime(j.m, { rest: 1 }, () => { gain({ e: -j.e, j: -5 }); if (G.sc === 'ev') G.famB = clamp(G.famB - 2, 0, 100); j.run(st); if (st) UI.toast(t('to_quality') + ' ' + '★'.repeat(st) + '☆'.repeat(3 - st), 'good', 'star'); UI.hud(); saveGame(); }); };
  if (j.game === 'focus') Mini.focus({ zone: j.zone, title: t(j.k) }, fin); else fin(0);
}
// ===== Events =====
const EVENTS = {
  scoop: { h: [10, 16], a: { need: { i: 1 }, g: { i: -1, r: 7, j: 2 } }, b: { m: 20, g: { j: 6 } } },
  review: { h: [9.5, 15], a: { m: 70, g: { r: 6, e: -9, j: -3 } }, b: { g: { j: 4 } } },
  mail: { h: [9, 18], a: { m: 50, g: { r: 3, e: -6, j: -6 } }, b: { g: { j: 3, r: -1 } } },
  coffee: { h: [10, 17], a: { m: 25, g: { j: 7, i: 1, e: 5 } }, b: { g: { j: -2 } } },
  family: { h: [11, 16], fam: 1, a: { g: { fam: 5, j: 3 }, fn() { G.promise = G.d; } }, b: { g: { fam: -5 } } },
  cat: { h: [10, 18], out: 1, a: { m: 30, g: { j: 9, i: 1 } }, b: { g: { j: -3 } } },
  cite: { h: [9, 19], one: 1, a: { g: { r: 5, j: 8 } } },
  child: { h: [11, 17], out: 1, a: { m: 20, g: { j: 9, m: 0, i: 1 } }, b: { g: {} } },
  bizorder: { h: [10, 18], biz: 1, a: { g: { r: 0 }, fn() { G.biz.order = { n: 6, by: absT() + 1440 }; } }, b: { g: { r: -2 } } },
  bizbad: { h: [10, 19], biz: 1, a: { g: { m: -25, r: 2 } }, b: { m: 40, g: { e: -8, r: 1, j: -4 } } },
  bizcall: { h: [9, 18], biz: 1, a: { m: 45, g: { m: 40, e: -8, j: -5 } }, b: { g: { r: -2 } } }
};
function planEvents() {
  G.evq = []; const pool = Object.keys(EVENTS).filter(k => !EVENTS[k].biz && !G.evDone[k]); const n = DF().evn + (G.d === 0 ? -1 : 0); for (let i = 0; i < Math.max(1, n) && pool.length; i++) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], h = EVENTS[k].h; G.evq.push({ k, t: rnd(h[0], h[1]) * 60 }); }
  if (G.biz) ['bizorder', 'bizbad', 'bizcall'].sort(() => Math.random() - 0.5).slice(0, G.diff > 0 ? 2 : 1).forEach(k => G.evq.push({ k, t: rnd(10, 18) * 60 })); G.evq.sort((a, b) => a.t - b.t);
}
function tickEvents() { const e = G.evq[0]; if (!e || G.min < e.t || UI.open || APP.cut) return; const E = EVENTS[e.k]; if (G.min > e.t + 240 || G.min > 1290) { G.evq.shift(); return; } if (E.out && !(APP.S && APP.S.out)) return; if (G.d === 4 && G.min > 1140) { G.evq.length = 0; return; } G.evq.shift(); G.evDone[e.k] = 1; runEvent(e.k); }
function runEvent(k) {
  const E = EVENTS[k]; SND.play('phone'); const res = (q, r) => { const o = E[q]; if (o.need && G.ideas < (o.need.i || 0)) { UI.toast(t('to_needidea'), 'warn', 'idea'); return; } UI.closeAll(); const end = () => { gain(o.g || {}); if (o.fn) o.fn(); if (r) UI.toast(t('ev_' + k + '_' + r), 'info', 'phone'); saveGame(); }; if (o.m) passTime(o.m, null, end); else end(); };
  const opts = [{ t: t('ev_' + k + '_a'), fn: () => res('a', 'ra'), ic: E.one ? 'check' : null, sub: costSub(E.a) }]; if (E.b) opts.push({ t: t('ev_' + k + '_b'), fn: () => res('b', 'rb'), sub: costSub(E.b) }); UI.dialog({ who: E.fam ? 'fam0' : null, icon: E.out ? 'ex' : 'phone', name: E.fam ? famName(0) : t('ui_news'), text: t('ev_' + k + '_t'), opts, lock: 1 });
}
function costSub(o) { const a = []; if (o.m) a.push(['clock', o.m + ' ' + t('u_min')]); const g = o.g || {}; if (g.e) a.push(['bolt', (g.e > 0 ? '+' : '') + g.e]); if (g.m) a.push(['coin', (g.m > 0 ? '+' : '') + g.m]); if (g.i) a.push(['idea', (g.i > 0 ? '+' : '') + g.i]); if (g.r) a.push(['star', (g.r > 0 ? '+' : '') + g.r]); if (g.j) a.push(['smile', (g.j > 0 ? '+' : '') + g.j]); return a; }
// ===== Talking, persuading and passing work =====
const famLook = (i) => G.P.famL[i]; const famName = (i) => t('fam' + G.P.fam + '_' + i); const npcLook = (id) => id === 'fam0' ? famLook(0) : id === 'fam1' ? famLook(1) : NPC[id].L; const npcName = (id) => id === 'fam0' ? famName(0) : id === 'fam1' ? famName(1) : t('n_' + id);
function bondOf(id) { return id.slice(0, 3) === 'fam' ? G.famB : G.bond[id] || 0; }
function talkTo(id) {
  if (id.slice(0, 3) === 'fam') return talkFam(id === 'fam0' ? 0 : 1); G.met[id] = 1; const O = [], Q = G.tk; const back = () => talkTo(id);
  // options that belong to a task
  if (id === 'elena' && Q.paper.s === 1 && !Q.paper.fail) O.push({ t: t('op_pass'), ic: 'pass', hot: 1, fn: () => persuade('elena', 'work', () => { const nx = G.min < 780 ? absT() + 420 : (G.d + 1) * 1440 + 600; Q.paper.s = 2; Q.paper.q = 3; Q.paper.t = nx; passFx('elena'); }) });
  if (id === 'elena' && Q.paper.s === 3 && !Q.paper.fail) O.push({ t: t('op_take'), ic: 'data', hot: 1, fn: () => { Q.paper.s = 4; gain({ r: 2 }); say(id, 'k2_elena'); } });
  if (id === 'kenji' && Q.exp.s === 3) O.push({ t: t('op_pass'), ic: 'pass', hot: 1, fn: () => persuade('kenji', 'work', () => { const nx = G.min < 900 ? absT() + 300 : (G.d + 1) * 1440 + 570; Q.exp.s = 4; Q.exp.q = 3; Q.exp.t = nx; passFx('kenji'); }) });
  if (id === 'kenji' && Q.exp.s === 5) O.push({ t: t('op_take'), ic: 'data', hot: 1, fn: () => { UI.closeAll(); finishTask('exp', Q.exp.q || 2); } });
  if (id === 'maya' && Q.thesis.s === 0) O.push({ t: t('op_thesis'), ic: 'book', hot: 1, fn: () => persuade('maya', 'work', () => { Q.thesis.s = 1; Q.thesis.t = (G.d + 1) * 1440 + 540; passFx('maya'); }) });
  if (id === 'maya' && Q.thesis.s === 3) O.push({ t: t('op_feedback'), ic: 'chat', hot: 1, fn: () => { UI.closeAll(); passTime(20, null, () => { gain({ b: { maya: 30 } }); finishTask('thesis', Q.thesis.q || 2); }); } });
  if (id === 'weber' && Q.grant.s === 1 && !Q.grant.fail) O.push({ t: t('op_sign'), ic: 'write', hot: 1, fn: () => persuade('weber', 'work', () => { Q.grant.s = 2; UI.toast(t('to_signed'), 'good', 'brief'); }) });
  if (id === 'claire' && !G.biz && !G.fl.bizno && G.d < 3) O.push({ t: t('op_biz'), ic: 'brief', fn: () => bizOffer() });
  if (id === 'amara' && G.biz && !G.biz.staff) O.push({ t: t('op_staff'), ic: 'brief', hot: 1, fn: () => persuade('amara', 'work', () => { G.biz.staff = 1; UI.toast(t('to_staff'), 'good', 'brief'); }) });
  if (id === 'luca') O.push({ t: t('op_order'), ic: 'coffee', hot: 1, fn: () => { UI.closeAll(); UI.shop('kafe'); } });
  if (id === 'rosa' && !daily('shovel') && G.d < 4) O.push({ t: t('op_shovel'), ic: 'snow', sub: [['clock', '35 ' + t('u_min')], ['bolt', '-9']], fn: () => { UI.closeAll(); passTime(35, { rest: 1 }, () => { setDaily('shovel'); lifeDo('rosa'); gain({ e: -9, j: 8, i: 1, b: { rosa: 16 } }); G.bag.cookie += 2; UI.toast(t('to_shovel'), 'good', 'cookie'); }); } });
  if (id === 'gamze' && canJoin()) O.push({ t: t('op_coinv'), ic: 'pass', hot: 1, dis: G.cool[id] > absT(), sub: G.cool[id] > absT() ? [['clock', hhmm(G.cool[id] % 1440)]] : null, fn: () => persuade('gamze', 'work', () => { Q.grant.co = 1; gain({ dt: 1 }); UI.toast(t('to_coinv'), 'good', 'brief'); passFx('gamze'); }) });
  if (id === 'gamze' && !(APP.S && APP.S.out) && (G.fl.joint || 0) < 2 && !daily('joint')) { const c = research(50, 8); O.push({ t: t('op_joint'), ic: 'write', dis: G.energy < 10, sub: [['clock', c.m + ' ' + t('u_min')], ['bolt', '-' + c.e], ['data', '+1']], fn: () => { UI.closeAll(); passTime(c.m, { rest: 1 }, () => { setDaily('joint'); const n = G.fl.joint = (G.fl.joint || 0) + 1; gain(n < 2 ? { e: -c.e, j: 3, r: 2, i: 1, dt: 1, b: { gamze: 14 } } : { e: -c.e, j: 8, r: 8, dt: 1, b: { gamze: 14 } }); UI.toast(t('to_joint' + n), 'good', 'write'); SND.play(n < 2 ? 'good' : 'big'); if (n > 1) confetti(G.x, G.y - 40, 40); }); } }); }
  if (id === 'gamze' && dogWith() && !daily('dogwalk')) O.push({ t: t('op_dogwalk'), ic: 'paw', sub: [['clock', '25 ' + t('u_min')], ['bolt', '-5']], fn: () => { UI.closeAll(); SND.play('woof'); passTime(25, { rest: 1 }, () => { setDaily('dogwalk'); lifeDo('dogwalk'); gain({ e: -5, j: 10, i: 1, b: { gamze: 16 } }); UI.toast(t('to_dogwalk'), 'good', 'paw'); }); } });
  if (!G.yes[id]) O.push({ t: t('op_invite'), ic: 'party', dis: G.cool[id] > absT(), sub: G.cool[id] > absT() ? [['clock', hhmm(G.cool[id] % 1440)]] : null, fn: () => persuade(id, 'inv', () => { G.yes[id] = 1; UI.toast(t('to_yes', { a: t('n_' + id), b: yesN(), c: DF().guests }), 'good', 'party'); }) });
  if (!daily('t_' + id)) O.push({ t: t('op_chat'), ic: 'chat', sub: [['clock', '10 ' + t('u_min')]], fn: () => { setDaily('t_' + id); const n = id === 'gamze' && G.P.pet === 0 ? 2 : 1 + (G.d + id.length) % 2; UI.closeAll(); passTime(10, null, () => { const g = { b: { [id]: 7 }, j: 3 }; if (id === 'ivan') g.i = 1; if (id === 'mei') g.j = 7; gain(g); if (id === 'ivan') lifeDo('ivan'); say(id, G.yes[id] ? 's_seeyou' : 's_' + id + '_' + n, back); }); } });
  const give = Object.keys(G.bag).filter(k => G.bag[k] > 0); if (give.length && !daily('g_' + id)) O.push({ t: t('op_give'), ic: 'gift', fn: () => giveMenu(id, back) });
  O.push({ t: t('op_bye'), ic: 'close', fn: () => UI.closeAll() });
  UI.dialog({ who: id, name: t('n_' + id), role: t('r_' + id), text: t(id === 'gamze' && canJoin() ? 'h_gamze_g' : G.yes[id] ? 's_seeyou' : id === 'gamze' && !(APP.S && APP.S.out) ? 'h_gamze_w' : 'h_' + id), opts: O, bond: bondOf(id) });
}
function say(id, key, next, vars) { UI.dialog({ who: id, name: npcName(id), text: t(key, vars), opts: [{ t: t('ui_ok'), ic: 'check', fn: () => { if (next) next(); else UI.closeAll(); } }], bond: bondOf(id) }); }
function giveMenu(id, back) { const V = { coffee: 12, cookie: 12, gift: 24 }; UI.dialog({ who: id, name: npcName(id), text: t('d_give'), bond: bondOf(id), opts: Object.keys(V).filter(k => G.bag[k] > 0).map(k => ({ t: t('it_' + k) + ' ×' + G.bag[k], ic: k, fn: () => { G.bag[k]--; setDaily('g_' + id); if (id.slice(0, 3) === 'fam') { gain({ fam: k === 'gift' ? 14 : 5, j: 4 }); if (k === 'gift') { G.giftFam++; lifeDo('gift'); } } else gain({ b: { [id]: V[k] }, j: 3 }); say(id, 'd_thanks', back); } })).concat([{ t: t('ui_back'), ic: 'close', fn: back }]) }); }
function passFx(id) { UI.passPlane(); SND.play('good'); gain({ b: { [id]: 6 } }); saveGame(); }
// persuasion: three rounds with three approaches each
function persuade(id, kind, ok) {
  const fam = id.slice(0, 3) === 'fam', W = NPC[fam ? 'fam' : id].w, D = DF(), used = {}; const need = 60; let v = clamp(24 + bondOf(id) * 0.4 + (has('outgoing') ? 10 : 0) + (G.joy - 50) * 0.16 + Math.min(8, G.rep * 0.2) - D.per, 6, 56), rd = 0;
  const bonus = { l: has('analytic') ? 6 : 0, e: has('empathic') ? 6 : 0, h: has('witty') ? 6 : 0, o: has('entre') ? 6 : 0, t: 0 };
  const K = G.know[fam ? 'fam' : id] || (G.know[fam ? 'fam' : id] = {});
  const round = (txt, mood) => {
    let A = APP5.slice().sort(() => Math.random() - 0.5).slice(0, 3); if (rd < 2 && !A.some(a => W[a] >= 2 && !used[a])) { const g = APP5.filter(a => W[a] >= 2 && !used[a]); if (g.length) A[Math.floor(Math.random() * 3)] = pick(g); } A = A.filter((a, i) => A.indexOf(a) === i);
    UI.dialog({ who: id, name: npcName(id), role: fam ? null : t('r_' + id), text: txt, mood, meter: [v, need], round: rd, bond: bondOf(id), lock: 1, opts: A.map(a => ({ t: t((kind === 'inv' ? 'pi_' : 'pw_') + a + (1 + (rd + (used[a] || 0)) % 2)), ic: APPIC[a], mark: K[a] === undefined ? null : K[a] >= 2 ? 'up' : K[a] < 1 ? 'down' : null, fn: () => {
      const w = W[a], dv = (w * 8 + bonus[a] + rnd(-2, 3)) * (used[a] ? 0.55 : 1); used[a] = (used[a] || 0) + 1; K[a] = w; v = clamp(v + dv, 0, 100); rd++; SND.play(w >= 2 ? 'hit' : w < 1 ? 'miss' : 'talk'); const m = w >= 2 ? 'heart' : w < 1 ? 'down' : 'chat';
      if (v >= need + 8 || rd >= 3) return end(); round(t((w >= 2 ? 'rp' : w < 1 ? 'rn' : 'rm') + (1 + Math.floor(Math.random() * 2))), m); } })) });
  };
  const end = () => { const win = v >= need; UI.closeAll(); passTime(15, null, () => { if (win) { gain(fam ? { fam: 6, j: 4 } : { b: { [id]: 10 }, j: 5 }); SND.play('good'); ok(); say(id, kind === 'inv' ? (fam ? 'y_fam' : 'y_' + id) : 'k_' + id); } else { G.cool[id] = absT() + 150; gain({ j: -2 }); if (!fam) G.bond[id] = clamp(G.bond[id] + 3, 0, 100); SND.play('bad'); say(id, 'no' + (1 + Math.floor(Math.random() * 2))); } saveGame(); }); };
  round(t((kind === 'inv' ? 'o_' : 'w_') + (fam ? 'fam' : id)));
}
// family
function talkFam(i) {
  const id = 'fam' + i, O = [], back = () => talkFam(i), nye = G.d === 4 && G.min >= 1050; const n = 1 + (G.d + i) % 4;
  if (nye && !G.fl.famGo) O.push({ t: t('op_go'), ic: 'party', hot: 1, fn: () => { const go = () => { G.fl.famGo = 1; UI.toast(t('to_famgo'), 'good', 'home'); spawnFollowers(); }; if (G.famB >= 38) { say(id, 'y_fam'); go(); } else persuade(id, 'inv', go); }, dis: G.cool[id] > absT() });
  if (!daily('tf') && !nye) O.push({ t: t('op_chat'), ic: 'chat', sub: [['clock', '10 ' + t('u_min')]], fn: () => { setDaily('tf'); UI.closeAll(); passTime(10, null, () => { gain({ fam: 5, j: 5 }); say(id, 's_fam' + n, back); }); } });
  const give = Object.keys(G.bag).filter(k => G.bag[k] > 0); if (give.length && !daily('g_' + id)) O.push({ t: t('op_give'), ic: 'gift', fn: () => giveMenu(id, back) }); O.push({ t: t('op_bye'), ic: 'close', fn: () => UI.closeAll() });
  UI.dialog({ who: id, name: famName(i), text: t(nye ? (G.fl.famGo ? 's_seeyou' : 'h_fam31') : G.famB < 30 ? 'h_famlow' : 'h_fam'), opts: O, bond: G.famB });
}
// ===== Business (optional) =====
const BIZGOAL = 20;
function bizOffer() { UI.dialog({ who: 'claire', name: t('n_claire'), role: t('r_claire'), text: t('bz_offer', { n: BIZGOAL }), bond: bondOf('claire'), opts: [{ t: t('bz_yes'), ic: 'check', sub: [['bolt', '-30%'], ['clock', '+12%'], ['trophy', '+5%']], fn: () => { G.biz = { stock: 0, stall: 0, sold: 0, rev: 0, staff: 0 }; gain({ b: { claire: 14 } }); UI.toast(t('to_bizon'), 'good', 'brief'); say('claire', 'bz_start'); saveGame(); } }, { t: t('bz_no'), ic: 'close', fn: () => { G.fl.bizno = 1; say('claire', 'bz_bye'); } }] }); }
function tickBiz(dm) { // market sales: automatic once someone runs the stall
  const b = G.biz; if (!b) return; if (G.d >= 2 && G.min >= 660 && G.min < 1320 && b.stall > 0 && b.staff) { b.acc = (b.acc || 0) + dm / 60 * (2.2 + (G.d === 4 ? 1.6 : 0)); while (b.acc >= 1 && b.stall > 0) { b.acc--; sellOne(); } }
  if (b.order && absT() > b.order.by) { b.order = null; gain({ r: -4, j: -4 }); UI.toast(t('to_orderlate'), 'bad', 'brief'); }
}
function sellOne() { const b = G.biz, p = Math.round(18 * (has('entre') ? 1.3 : 1)); b.stall--; b.sold++; b.rev += p; G.money += p; if (b.sold === BIZGOAL) { UI.toast(t('to_bizgoal'), 'good', 'trophy'); SND.play('big'); } UI.hud(); }
function printerAct() { if (!G.biz) { UI.toast(t('to_printer'), 'info', 'gear'); return; } const c = research(60, 8), opts = [{ t: t('bz_print'), ic: 'gear', sub: [['clock', c.m + ' ' + t('u_min')], ['bolt', '-' + c.e], ['coin', '-35']], dis: G.money < 35 || G.energy < 10, fn: () => { UI.closeAll(); passTime(c.m, { rest: 1 }, () => { gain({ m: -35, e: -c.e, j: -2 }); G.biz.stock += 8; UI.toast(t('to_printed', { n: G.biz.stock }), 'good', 'gear'); }); } }]; if (G.biz.order && G.biz.stock >= G.biz.order.n) opts.unshift({ t: t('bz_deliver', { n: G.biz.order.n }), ic: 'mail', hot: 1, fn: () => { UI.closeAll(); G.biz.stock -= G.biz.order.n; const r = G.biz.order.n * 24; G.biz.sold += G.biz.order.n; G.biz.rev += r; G.biz.order = null; gain({ m: r, r: 3 }); UI.toast(t('to_order'), 'good', 'coin'); } }); opts.push({ t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }); UI.dialog({ icon: 'gear', name: t('a_printer'), text: t('bz_print_d', { a: G.biz.stock, b: G.biz.sold, c: BIZGOAL }), opts }); }
function standAct() { const b = G.biz; if (G.min < 660 || G.min >= 1320) { closedToast('pazar'); return; } const opts = []; if (b.stock > 0) opts.push({ t: t('bz_fill', { n: b.stock }), ic: 'up', hot: 1, fn: () => { b.stall += b.stock; b.stock = 0; UI.closeAll(); UI.toast(t('to_filled', { n: b.stall }), 'good', 'shop'); saveGame(); } }); if (b.stall > 0) opts.push({ t: t('bz_sell'), ic: 'coin', sub: [['clock', '60 ' + t('u_min')], ['bolt', '-8']], dis: G.energy < 10, fn: () => { UI.closeAll(); passTime(60, { rest: 1 }, () => { const n = Math.min(b.stall, irnd(4, 6) + (G.d === 4 ? 2 : 0)); for (let i = 0; i < n; i++) sellOne(); gain({ e: -8, j: 1 }); SND.play('coin'); UI.toast(t('to_sold', { n, a: b.sold, b: BIZGOAL }), 'good', 'coin'); }); } }); opts.push({ t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }); UI.dialog({ icon: 'shop', name: t('bz_stand'), text: t('bz_stand_d', { a: b.stall, b: b.sold, c: BIZGOAL }), opts }); }
// ===== Interactions =====
function closedToast(k) { const h = HOURS[k]; UI.toast(t('to_closed', { a: hhmm(h[0] * 60), b: hhmm(h[1] * 60) }), 'warn', 'clock'); SND.play('miss'); }
function simple(k, o) { // small timed activity
  if (o.once && daily(k)) { UI.toast(t(o.again || 'to_again'), 'info', o.ic || 'clock'); return; } if (o.m$ && G.money < o.m$) { UI.toast(t('to_nomoney'), 'warn', 'coin'); return; } if (o.min && G.energy < (o.need || 0)) { UI.toast(t('to_tired'), 'warn', 'bolt'); return; }
  passTime(o.min, { rest: o.rest }, () => { const first = !daily(k); setDaily(k); const g = Object.assign({}, o.g); if (o.first && first) Object.assign(g, o.first); if (o.m$) g.m = -(o.m$); gain(g); if (o.life) lifeDo(o.life); if (o.txt) UI.toast(t(o.txt), 'good', o.ic); if (o.fn) o.fn(); });
}
const ACT = {
  ev() { enter('ev'); }, kulube() { if (!inH('kulube')) return closedToast('kulube'); enter('kulube'); }, kafe() { if (!inH('kafe')) return closedToast('kafe'); enter('kafe'); }, lab() { if (!inH('lab')) return closedToast('lab'); enter('lab'); }, kutuphane() { if (!inH('kutuphane')) return closedToast('kutuphane'); enter('kutuphane'); },
  fakulte() { if (!inH('fakulte')) return closedToast('fakulte'); UI.dialog({ icon: 'uni', name: t('pl_faculty'), text: t('d_faculty'), opts: [{ t: t('pl_office'), ic: 'pc', fn: () => { UI.closeAll(); enter('ofis'); } }, { t: t('pl_hall'), ic: 'mic', fn: () => { UI.closeAll(); enter('amfi'); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); },
  cikis() { leave(); }, durak() { UI.travel(true); },
  bisiklet() { if (G.ride) { G.ride = false; UI.toast(t('to_bikeoff'), 'info', 'bike'); return; } if (storm()) { UI.toast(t('to_stormbike'), 'warn', 'snow'); return; } if (followers.length) { UI.toast(t('to_famwalk'), 'info', 'home'); return; } if (G.bikeDay !== G.d) { if (G.money < 10) { UI.toast(t('to_nomoney'), 'warn', 'coin'); return; } gain({ m: -10 }); G.bikeDay = G.d; } G.ride = true; lifeDo('bike'); UI.toast(t('to_bikeon'), 'good', 'bike'); SND.play('bell'); },
  bank() { simple('bank', { min: 30, rest: 1, g: { e: 6, j: 5 }, first: { i: 1 }, txt: 'to_rest', ic: 'rest', life: 'bench' }); },
  ates() { simple('ates', { min: 30, rest: 1, g: { e: 7, j: 6 }, txt: 'to_fire', ic: 'fire', life: 'fire' }); },
  iskele() { simple('iskele', { min: 35, rest: 1, g: { j: 7, e: 3 }, first: { i: 2 }, txt: 'to_view', ic: 'lake', life: 'lake' }); },
  pist() { if (daily('pist')) return UI.toast(t('to_again'), 'info', 'skate'); if (G.money < 10) return UI.toast(t('to_nomoney'), 'warn', 'coin'); if (G.energy < 12) return UI.toast(t('to_tired'), 'warn', 'bolt'); setDaily('pist'); skateFx(() => { gain({ m: -10 }, true); G.min += 40; drain(40, 1); gain({ j: 13, i: 1, e: has('sporty') ? -2 : -7 }); lifeDo('skate'); UI.toast(t('to_skate'), 'good', 'skate'); saveGame(); }); },
  agac() { if (G.d === 4 && G.min >= 1200) return joinParty(); if (G.d < 1 || (G.d === 1 && G.min < 1080)) return UI.toast(t(G.d < 1 ? 'to_tree0' : 'to_tree1'), 'info', 'tree'); simple('agac', { min: 10, g: { j: 4 }, txt: 'to_tree2', ic: 'tree', once: 1 }); },
  pazar() { if (!inH('pazar')) return closedToast('pazar'); UI.shop('pazar'); }, hediye() { if (!inH('hediye')) return closedToast('hediye'); UI.shop('hediye'); }, bakkal() { if (!inH('bakkal')) return closedToast('bakkal'); UI.shop('bakkal'); }, tezgah() { UI.shop('kafe'); },
  pano() { UI.dialog({ icon: 'board', name: t('a_board'), text: t('bd_' + G.d), opts: [{ t: t('ui_ok'), ic: 'check', fn: () => UI.closeAll() }] }); },
  dolap() { if ((G.daily.snack || [])[0] === G.d && G.daily.snack[1] >= 2) return UI.toast(t('to_full'), 'info', 'food'); const n = (G.daily.snack || [])[0] === G.d ? G.daily.snack[1] + 1 : 1; passTime(10, { rest: 1 }, () => { G.daily.snack = [G.d, n]; gain({ e: 12, j: 1 }); UI.toast(t('to_snack'), 'good', 'food'); }); },
  masa() { if (daily('dinner')) return UI.toast(t('to_full'), 'info', 'food'); if (G.min < 1080 || G.min > 1320) return UI.toast(t('to_dinnerh'), 'info', 'clock'); if (G.fl.famGo) return UI.toast(t('to_party'), 'info', 'party'); passTime(60, { rest: 1 }, () => { setDaily('dinner'); lifeDo('dinner'); if (G.promise === G.d) { G.promise = -1; gain({ fam: 6 }, true); } gain({ e: 20, j: 12, i: 1, fam: 10 }); UI.toast(t('to_dinner'), 'good', 'food'); }); },
  evagac() { if (G.treeHome) return UI.toast(t('to_treehome'), 'info', 'tree'); UI.dialog({ icon: 'tree', name: t('a_deco'), text: t('d_deco'), opts: [0, 1, 2].map(i => ({ t: t('deco' + i), ic: ['heart', 'snow', 'party'][i], fn: () => { UI.closeAll(); passTime(45, { rest: 1 }, () => { G.treeHome = true; G.theme = i; lifeDo('tree'); gain({ j: 12, fam: 10 }); UI.toast(t('to_deco'), 'good', 'tree'); reloadScene(); }); } })).concat([{ t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }]) }); },
  evmasa() { UI.desk('evmasa'); }, ofismasa() { UI.desk('ofismasa'); }, kutmasa() { UI.desk('kutmasa'); },
  yatak() { if (G.d === 4) return UI.toast(t('to_nosleep'), 'info', 'party'); if (G.min < 1170) return UI.dialog({ icon: 'sleep', name: t('a_sleep'), text: t('d_nap'), opts: [{ t: t('op_nap'), ic: 'rest', sub: [['clock', '60 ' + t('u_min')], ['bolt', '+22']], dis: daily('nap'), fn: () => { UI.closeAll(); passTime(60, { rest: 1 }, () => { setDaily('nap'); gain({ e: 22 }); }); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); UI.dialog({ icon: 'sleep', name: t('a_sleep'), text: t('d_sleep'), opts: [{ t: t('op_sleep'), ic: 'moon', hot: 1, fn: () => { UI.closeAll(); nextDay(false); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); },
  analiz() { const Q = G.tk, opts = []; const c = research(130, 18); const add = (id, k, fn) => opts.push({ t: t(k), ic: TK[id].ic, sub: [['clock', c.m + ' ' + t('u_min')], ['bolt', '-' + c.e]], dis: G.energy < c.e * 0.6, fn: () => { UI.closeAll(); Mini.outlier({}, (st) => passTime(c.m, { rest: 1 }, () => { gain({ e: -c.e, j: -6 }); fn(st); UI.toast(t('to_quality') + ' ' + '★'.repeat(st) + '☆'.repeat(3 - st), 'good', 'star'); saveGame(); })); } }); if (Q.paper.s === 1 && !Q.paper.fail) add('paper', 'op_diy_paper', (st) => { Q.paper.s = 4; Q.paper.q = st; UI.toast(t('to_diy'), 'good', 'data'); }); if (Q.exp.s === 3) add('exp', 'op_diy_exp', (st) => finishTask('exp', st)); if (!opts.length) return UI.toast(t('to_noanalysis'), 'info', 'chart'); opts.push({ t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }); UI.dialog({ icon: 'chart', name: t('a_analyze'), text: t('d_analyze'), opts }); },
  deney() { const q = G.tk.exp; if (q.s === 0) { const c = research(70, 12); return UI.dialog({ icon: 'flask', name: t('tk_exp'), text: t('ex0_d'), opts: [{ t: t('op_setup'), ic: 'flask', hot: 1, sub: [['idea', '-1'], ['clock', c.m + ' ' + t('u_min')], ['bolt', '-' + c.e]], fn: () => { if (G.ideas < 1) return UI.toast(t('to_needidea'), 'warn', 'idea'); if (G.energy < 10) return UI.toast(t('to_tired'), 'warn', 'bolt'); UI.closeAll(); Mini.focus({ rounds: 3, zone: 0.9, title: t('tk_exp'), lab: 1 }, (st) => { gain({ i: -1 }, true); passTime(c.m, { rest: 1 }, () => { q.s = 1; q.cal = st; q.t = absT() + 420 + (G.diff === 2 ? 60 : 0) - st * 20; gain({ e: -c.e, j: -2 }); UI.toast(t('to_exprun', { a: hhmm(q.t % 1440) }), 'good', 'flask'); saveGame(); }); }); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); } if (q.s === 1) return UI.toast(t('to_expwait', { a: hhmm(q.t % 1440) }), 'info', 'clock'); if (q.s === 2) return passTime(30, null, () => { const late = absT() - q.t > 1560; q.s = 3; gain({ dt: late ? 2 : 3, r: 2 }); UI.toast(t(late ? 'to_explate' : 'to_expdone'), late ? 'warn' : 'good', 'data'); saveGame(); }); UI.toast(t('to_expidle'), 'info', 'flask'); },
  yazici() { printerAct(); }, arsiv() { simple('arsiv', { once: 1, min: 45, g: { dt: 1, e: -5 }, txt: 'to_archive', ic: 'data' }); },
  kursu() { const q = G.tk.talk; if (q.done || q.fail) return UI.toast(t('to_hall'), 'info', 'mic'); if (G.d !== 2 || G.min < 750) return UI.toast(t('to_talkwhen'), 'info', 'clock'); if (G.energy < 8) return UI.toast(t('to_tired'), 'warn', 'bolt'); UI.dialog({ icon: 'mic', name: t('tk_talk'), text: t(q.s === 1 ? 'd_talk' : 'd_talk0'), opts: [{ t: t('op_talk'), ic: 'mic', hot: 1, fn: () => { UI.closeAll(); Mini.lecture({ hard: q.s === 0 }, (st) => { const c = research(80, 14); passTime(c.m, { rest: 1 }, () => { gain({ e: -c.e, j: 7, m: 120, b: { maya: 5, kenji: 5, amara: 5 } }); finishTask('talk', q.s === 0 ? 1 : st); }); }); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); },
  kafemasa() { simple('kafemasa', { min: 40, rest: 1, g: { j: 6, e: 5 }, first: { i: 1 }, txt: 'to_relax', ic: 'coffee', life: 'cafe' }); },
  teleskop() { if (nightness(G.min / 60) < 0.8) return UI.toast(t('to_starday'), 'info', 'star'); simple('teleskop', { min: 35, rest: 1, g: { j: 8 }, first: { i: 2 }, txt: 'to_stars', ic: 'star', life: 'stars' }); },
  snowman() { if (G.fl.snowman) return UI.toast(t('to_snowman2'), 'info', 'snow'); if (G.energy < 8) return UI.toast(t('to_tired'), 'warn', 'bolt'); passTime(35, { rest: 1 }, () => { G.fl.snowman = 1; lifeDo('snowman'); gain({ j: 11, i: 1, e: -5 }); UI.toast(t('to_snowman'), 'good', 'snow'); reloadScene(); }); },
  stand() { standAct(); },
  dog() { petAct('dog'); }, cat() { petAct('cat'); },
  car() { if (!G.carOk) { const free = (G.bond.rosa || 0) >= 24; return UI.dialog({ icon: 'car', name: t('v_car'), text: t('d_car0'), opts: [{ t: t('op_mech'), ic: 'gear', sub: [['coin', '-60'], ['clock', '40 ' + t('u_min')]], dis: G.money < 60, fn: () => { UI.closeAll(); passTime(40, null, () => { gain({ m: -60 }); G.carOk = true; UI.toast(t('to_carok'), 'good', 'car'); saveGame(); }); } }, { t: t('op_jump'), ic: 'hand', sub: [['heart', t('n_rosa')], ['clock', '15 ' + t('u_min')]], dis: !free, fn: () => { UI.closeAll(); passTime(15, null, () => { G.carOk = true; gain({ b: { rosa: 4 } }); UI.toast(t('to_carok'), 'good', 'car'); saveGame(); }); } }, { t: t('ui_close'), ic: 'close', fn: () => UI.closeAll() }] }); } UI.travel(false, 'car'); }
};
function petAct(k) { SND.play(k === 'dog' ? 'woof' : 'meow'); const f = !daily('pet_' + k); setDaily('pet_' + k); for (let i = 0; i < 6; i++) part({ x: APP.pet[k] ? APP.pet[k].x + rnd(-8, 8) : G.x, y: (APP.pet[k] ? APP.pet[k].y : G.y) - 26, vx: rnd(-8, 8), vy: rnd(-22, -10), l: 1, c: '#ff6a7a', z: 2, top: 1 }); if (!f) return; passTime(5, { rest: 1 }, () => { const first = !G.life['pet_' + k]; gain({ j: has('animal') ? 10 : 6, i: has('animal') || first ? 1 : 0 }); lifeDo('pet_' + k); UI.toast(t(k === 'dog' ? 'to_dog' : 'to_cat'), 'good', 'paw'); }); }
const SHOPS = {
  kafe: [['coffee', 10, { e: 15 }, 10], ['coffeebag', 10, null, 0], ['cocoa', 12, { j: 8, e: 5 }, 15], ['meal', 24, { e: 30, j: 3 }, 30]],
  bakkal: [['simit', 12, { e: 18 }, 5], ['cookiebag', 10, null, 0], ['coffeebag', 10, null, 0]],
  hediye: [['giftbag', 35, null, 0]], pazar: [['giftbag', 30, null, 0], ['cocoa', 10, { j: 8, e: 5 }, 10], ['wish', 15, { j: 9 }, 15]]
};
function buy(k, price, g, min) {
  if (G.money < price) { UI.toast(t('to_nomoney'), 'warn', 'coin'); SND.play('miss'); return false; } gain({ m: -price }, true); SND.play('coin'); const bagk = { coffeebag: 'coffee', cookiebag: 'cookie', giftbag: 'gift' }[k]; if (bagk) { G.bag[bagk]++; UI.toast(t('to_bag', { a: t('it_' + bagk), n: G.bag[bagk] }), 'good', bagk); UI.hud(); return true; }
  UI.closeAll(); passTime(min || 5, { rest: 1 }, () => { const q = Object.assign({}, g); if (k === 'coffee') q.e = drinkCoffee(q.e); if (k === 'wish') { if (!daily('wish')) q.i = 1; setDaily('wish'); lifeDo('wish'); } gain(q); if (k === 'wish') UI.toast(t('to_wish'), 'good', 'star'); saveGame(); }); return true;
}
function drinkCoffee(e) { const c = G.daily.cof && G.daily.cof[0] === G.d ? G.daily.cof[1] : 0; G.daily.cof = [G.d, c + 1]; return Math.max(3, Math.round(e * (has('coffee') ? 1.7 : 1) * (c < 2 ? 1 : c < 4 ? 0.6 : 0.3))); }
function useItem(k) { if (!G.bag[k]) return; if (k === 'coffee') { G.bag.coffee--; gain({ e: drinkCoffee(15) }); } else if (k === 'cookie') { G.bag.cookie--; gain({ e: 8, j: 4 }); } saveGame(); }
// ===== Change of day, celebration and result =====
function nextDay(forced) {
  APP.cut = 'day'; const had = G.sc === 'ev', prom = G.promise === G.d && !daily('dinner'); SND.play('night'); G.ride = false;
  const sum = { d: G.d, forced: forced && !had, tasks: doneN(), yes: yesN(), prom }; if (prom) { gain({ fam: -12, j: -4 }, true); } if (!daily('dinner') && !daily('tf')) G.famB = clamp(G.famB - 6, 0, 100); G.promise = -1;
  const late = G.min >= 1440 - 30 || forced; G.d++; G.energy = forced && !had ? 58 : late ? 84 : 100; if (forced && !had) { gain({ j: -10, fam: -6 }, true); G.late++; } G.min = has('early') ? 390 : forced && !had ? 510 : has('owl') ? 480 : 450; G.sc = 'ev'; G.x = 396; G.y = 236; G.dir = 0; if (G.carAt !== 'mahalle' && G.carOk) G.carAt = 'mahalle'; planEvents(); tickTasks();
  UI.dayCard(sum, () => { loadScene('ev', null, true); APP.cut = null; saveGame(); if (G.d === 4) store.set(SK + 'eve', JSON.stringify(G)); autoTrackIfIdle(); });
}
function autoTrackIfIdle() { const s = G.track && stepOf(G.track); if (!s || s.done || (s.wait && absT() < s.wait)) autoTrack(); }
function joinParty() {
  const fam = G.fl.famGo; const go = () => { UI.closeAll(); G.arrive = Math.floor(G.min); Finale.start(true); };
  if (!fam && G.min < 1350) return UI.dialog({ icon: 'party', name: t('pa_name'), text: t('pa_nofam'), opts: [{ t: t('pa_fetch'), ic: 'home', hot: 1, fn: () => UI.closeAll() }, { t: t('pa_join'), ic: 'party', fn: go }], lock: 1 });
  UI.dialog({ icon: 'party', name: t('pa_name'), text: t('pa_text', { a: yesN(), b: hhmm(G.min) }), opts: [{ t: t('pa_join'), ic: 'party', hot: 1, fn: go }, { t: t('pa_wait'), ic: 'walk', fn: () => UI.closeAll() }], lock: 1 });
}
function result(win) {
  const D = DF(), T = doneN(), Y = yesN(), fam = !!G.fl.famGo, stars = TKORD.reduce((a, k) => a + (G.tk[k].done ? G.tk[k].stars : 0), 0), acts = LIFE.filter(l => G.life[l[0]]).length, L = [];
  const add = (k, v, n) => { v = Math.round(v); if (v) L.push([k, v, n]); return v; }; let s = 0; s += add('rs_research', T * 800 + stars * 200, T + '/5'); s += add('rs_people', Y * 350 + (fam ? 800 : 0) + G.famB * 5, Y + (fam ? ' + ' + t('rs_fam') : '')); s += add('rs_life', G.joy * 8 + acts * 90 + G.ideas * 20, acts); s += add('rs_rep', G.rep * 15, Math.round(G.rep));
  if (win) s += add('rs_time', clamp(600 - (G.arrive - 1200) * 2.4, 40, 600), hhmm(G.arrive)); if (G.biz) s += add('rs_biz', G.biz.sold * 30 + (G.biz.sold >= BIZGOAL ? 1200 : 0), G.biz.sold + '/' + BIZGOAL);
  const rr = T / 5, lr = clamp(Y / D.guests, 0, 1) * 0.5 + (fam ? 0.25 : 0) + G.joy / 400, bal = Math.min(rr, lr); if (win) s += add('rs_balance', bal * 2000, Math.round(bal * 100) + '%');
  const mul = D.mul * (G.biz ? 1.05 : 1) * (G.retry ? 0.8 : 1), score = win ? Math.round(s * mul / 10) * 10 : 0; const A = T >= Math.min(D.req, 4), B = Y >= Math.min(D.guests, 4) && fam; let rank = !win ? 'fail' : A && B ? (T === 5 && Y >= 6 && G.diff === 2 ? 'legend' : 'balance') : A ? 'research' : B ? 'party' : 'late'; const cup = !win ? 0 : rank === 'legend' ? 4 : rank === 'balance' ? 3 : rank === 'late' ? 1 : 2;
  return { win, score, L, mul, rank, cup, T, Y, fam, last: win && G.arrive >= 1410, place: AREA[G.sc] ? G.sc : G.sc };
}
// ===== Saving =====
const SK = 'rbny1-';
function saveGame() { if (!G || APP.mode !== 'play' || G.over || G.prac) return; store.set(SK + 'game', JSON.stringify(G)); }
function loadGame() { try { const g = JSON.parse(store.get(SK + 'game') || 'null'); return g && g.v === 1 && !g.over ? g : null; } catch (e) { return null; } }
function loadEve() { try { const g = JSON.parse(store.get(SK + 'eve') || 'null'); return g && g.v === 1 ? g : null; } catch (e) { return null; } }
