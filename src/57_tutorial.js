// ===== Tutorial: a one-minute practice; the clock waits while it runs =====
const TOUCH = () => matchMedia('(pointer:coarse)').matches;
const TUTS = [ // k: text, hand: what the finger points at, to: where the yellow arrow points, ok: when the step is done
  { k: 'walk', ic: 'walk', hand: 'drag', ok: (f) => f.man > 70 },
  { k: 'tap', ic: 'tap', hand: 'spot', ok: (f) => f.auto > 34 && !APP.auto },
  { k: 'act', ic: 'chat', hand: 'act', to: 'who', ok: (f) => f.act },
  { k: 'bars', ic: 'clock', hand: 'clk', btn: 1 },
  { k: 'phone', ic: 'phone', hand: 'bTask', ok: (f) => f.phone },
  { k: 'door', ic: 'door', to: 'door', ok: () => APP.S.out },
  { k: 'map', ic: 'map', hand: 'bMap', ok: (f) => f.map }
];
const Tut = {
  on: false, prac: false, i: 0, f: {}, x: 0, y: 0, rt: 0, spot: null,
  first() { return !store.get(SK + 'tut'); },
  start(prac) { this.on = true; this.prac = !!prac; this.i = -1; this.f = { man: 0, auto: 0 }; this.x = G.x; this.y = G.y; this.next(); },
  stop() { this.on = false; const c = $('coach'), h = $('hand'); if (c) c.className = ''; if (h) h.className = ''; },
  next() {
    if (this.i >= 0) SND.play('good'); do { this.i++; } while (this.i < TUTS.length && TUTS[this.i].ok && TUTS[this.i].ok(this.f)); if (this.i >= TUTS.length) return this.end();
    const S = TUTS[this.i], k = 'tu_' + S.k, tx = TX[k] ? k : k + (TOUCH() ? '_t' : '_k'); this.spot = null; $('coach').innerHTML = `<div class="cr">${IC(S.ic, 'l')}<p>${esc(t(tx))}</p></div><div class="cf"><span class="cd">${TUTS.map((q, i) => `<i class="${i < this.i ? 'ok' : i === this.i ? 'on' : ''}"></i>`).join('')}</span>${S.btn ? `<button data-a="tnext">${t('ui_ok')}</button>` : `<button class="sk" data-a="tskip">${t('ui_skip')}</button>`}</div>${this.i ? '' : `<small>${t('tu_frz')}</small>`}`;
  },
  skip() { this.end(true); },
  end(skipped) {
    const prac = this.prac; this.stop(); store.set(SK + 'tut', '1'); if (!prac) { UI.toast(t('tu_go'), 'good', 'clock'); return; } if (skipped) { onAct('title'); return; }
    SND.play('good'); UI.panel(`<h2>${IC('star', 'l')}${t('tu_endt')}</h2><p class="rmsg">${t('tu_end')}</p><div class="col"><button class="big red" data-a="again">${t('ui_new')}</button><button data-a="guide">${IC('book')}${t('ui_help')}</button><button data-a="title">${IC('home')}${t('ui_title')}</button></div>`, { lock: 1 });
  },
  target() { // yellow arrow of the practice
    const S = TUTS[this.i], P = APP.S; if (!S) return null; if (S.to === 'door') { const h = P.hot.find(q => q.id === 'cikis'); return h ? { x: h.x, y: h.y - 26 } : null; }
    if (S.to === 'who') { let b = null, bd = 1e9; APP.actors.forEach(a => { if (!a.npc && !a.pet) return; const d = Math.hypot(a.x - G.x, a.y - G.y); if (d < bd) { bd = d; b = a; } }); return b && bd > 46 ? { x: b.x, y: b.y - (b.pet ? 30 : 60) } : null; } return null;
  },
  seen(p, m) { const r = $('coach').getBoundingClientRect(), top = r.top < innerHeight / 2 ? r.bottom : 90, bot = r.top < innerHeight / 2 ? innerHeight - 90 : r.top - 10; return p[0] > m && p[0] < innerWidth - m && p[1] > top + m / 3 && p[1] < bot - m / 3; },
  free() { // a free spot in the room for the second step
    const S = APP.S, ok = (x, y) => { const p = UI.scr(x, y); return !blocked(x, y, S) && this.seen(p, 56) && !candidates().some(c => Math.hypot(c.x - x, c.y - y) < 34); }; for (const r of [84, 70, 100, 56, 120, 44]) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, x = G.x + Math.cos(a) * r, y = G.y + Math.sin(a) * r * 0.8; if (ok(x, y)) return [x, y]; } return [G.x + 30, G.y + 30];
  },
  tick() {
    if (!this.on || !G) return; const c = $('coach'), h = $('hand'), S = TUTS[this.i], busy = UI.open || APP.cut || APP.iris || APP.mode !== 'play', d = Math.hypot(G.x - this.x, G.y - this.y); this.x = G.x; this.y = G.y; if (d < 30) { if (APP.auto) this.f.auto += d; else if (APP.moving) this.f.man += d; }
    c.classList.toggle('on', !busy); if (busy) { h.className = ''; return; } if (S.ok && S.ok(this.f)) { this.next(); return; }
    let m = '', x = 0, y = 0; if (S.hand === 'drag') { m = TOUCH() ? 'drag' : ''; x = innerWidth * (innerHeight < 520 ? 0.72 : 0.5); y = innerHeight * (innerHeight < 520 ? 0.52 : 0.72); } else if (S.hand === 'spot') { let p = this.spot && UI.scr(this.spot[0], this.spot[1]); if (!p || (!APP.moving && APP.t > this.rt && !this.seen(p, 36))) { this.rt = APP.t + 1; this.spot = this.free(); p = UI.scr(this.spot[0], this.spot[1]); } m = 'tap ring'; x = p[0]; y = p[1]; } else if (S.hand) { const e = $(S.hand), r = e.getBoundingClientRect(), low = r.top > innerHeight / 2; if (r.width && (S.hand !== 'act' || APP.near)) { m = low ? 'tap dn' : 'tap'; x = r.left + r.width / 2; y = low ? r.top + 14 : r.bottom - 5; } }
    if (this.m !== m || !h.className) { this.m = m; h.className = m ? 'on ' + m : ''; } h.style.left = Math.round(x) + 'px'; h.style.top = Math.round(y) + 'px';
  }
};
function startPractice() { // a free round at home with its own character; nothing is saved
  let P = null; try { P = JSON.parse(store.get(SK + 'prof') || 'null'); } catch (e) { } if (!P || !P.look || !P.traits) P = Create.random(NET.cc); if (P.pet > 1) P.pet = irnd(0, 1); P.famL = famLooks(P); newGame(P, 0); G.prac = 1; Finale.tick = null; NET.sent = null; APP.mode = 'play'; APP.hour = undefined; APP.cut = null; APP.hat = APP.xl = null; G.pose = null; followers = []; UI.closeAll(); $('app').className = 'play'; UI.h = {}; loadScene('ev', null, true); UI.hud(); Tut.start(true);
}
const PRACOK = ['cikis', 'ev', 'durak']; // places that can be used during the practice
