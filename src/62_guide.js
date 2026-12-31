// ===== Game guide: goal, controls and what awaits, without giving away the solution =====
const SHOTC = {};
const SHOTS = { // pictures drawn from the real scenes: day, hour, left, top, people (name, x, y, direction, party hat)
  goal: { id: 'meydan', d: 4, h: 21.5, x: 420, y: 334, w: 400, h2: 240, a: () => [['weber', 478, 558, 0, 1], ['elena', 516, 548, 0, 2], ['kenji', 554, 564, 0, 1], ['amara', 688, 564, 0, 2], ['ivan', 726, 550, 0, 1], ['rosa', 764, 560, 0, 2]] },
  mahalle: { id: 'mahalle', d: 1, h: 8.6, x: 296, y: 106, a: () => [['mei', 470, 262, 0, 0]] }, kampus: { id: 'kampus', d: 2, h: 12, x: 494, y: 96, a: () => [['maya', 588, 252, 2, 0], ['kenji', 652, 252, 3, 0]] },
  meydan: { id: 'meydan', d: 3, h: 19.5, x: 494, y: 178, band: 1 }, gol: { id: 'gol', d: 3, h: 16.4, x: 352, y: 236, a: () => [['ivan', 520, 350, 2, 0]] }
};
function sceneShot(k) {
  if (SHOTC[k]) return SHOTC[k]; const q = SHOTS[k], w = q.w || 252, h = q.h2 || 162, K = ['w', 'h', 'cx', 'cy', 'cv', 'x', 'lm', 'lx', 'shake'], old = {}; K.forEach(n => { old[n] = V[n]; }); const P = PARTS.splice(0), c = mk(w, h);
  try {
    V.w = w; V.h = h; V.cx = q.x; V.cy = q.y; V.cv = c; V.x = g2(c); V.lm = mk(w / 2, h / 2); V.lx = g2(V.lm); V.shake = 0; const env = Object.assign({}, DAYENV[q.d], { lit: nightness(q.h) > 0.4, hour: q.h }), S = SCENES[q.id](env, {}), A = (q.a ? q.a() : []).map(a => actorHuman(NPC[a[0]].L, a[1], a[2], a[3], a[4] ? { party: { hat: a[4] } } : {})); if (q.band) A.push(bandActor()); S.flagList = APP.flags; drawWorld({ S, hour: q.h, t: 1.4, actors: A, snow: false, flagList: S.flagList });
    for (let i = 0; i < w * h / 700; i++) R(V.x, '#ffffff', hash2(i, q.x) * w, hash2(i, q.y + 7) * h, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
  } catch (e) { console.error(e); } K.forEach(n => { V[n] = old[n]; }); PARTS.length = 0; P.forEach(p => PARTS.push(p)); return SHOTC[k] = c.toDataURL();
}
function petsIMG() { if (SHOTC.pets) return SHOTC.pets; const c = mk(78, 30), x = g2(c); x.drawImage(animalSprite('dog', 2, 0, true), 2, 0); x.drawImage(animalSprite('cat', 3, 0, true), 42, 2); return SHOTC.pets = c.toDataURL(); }
UI.guide = function (tab, back) {
  if (back) this.gbk = back; this.gt = tab = tab || this.gt || 'goal'; const hp = (ic, tx, b) => `<div class="hp">${IC(ic, 'l')}<p>${b ? `<b>${b}</b>` : ''}${tx}</p></div>`, shot = (k, cap) => `<figure${k === 'goal' ? ' class="wide"' : ''}><img alt="" data-shot="${k}"${SHOTC[k] ? ` src="${SHOTC[k]}"` : ''}>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`; let b = '';
  if (tab === 'goal') b = shot('goal') + `<p class="gp">${t('gg1')}</p><p class="gp">${t('gg2')}</p>` + hp('flask', t('gp1'), t('rs_research')) + hp('people', t('gp2'), t('rs_people')) + hp('heart', t('gp3'), t('rs_life')) + `<p class="gp">${t('gg3')}</p>`;
  if (tab === 'play') b = hp('walk', t(TOUCH() ? 'tip_move' : 'tip_keys')) + hp('tap', t('gc2')) + hp('clock', t('gc3')) + hp('bolt', t('gc4')) + hp('phone', t('gc5')) + hp('map', t('gc6')) + hp('save', t('ui_autosave')) + `<h3>${t('gl_h')}</h3><div class="leg">${['bolt', 'smile', 'idea', 'data', 'coin', 'star', 'party', 'heart'].map(k => `<span>${IC(k)}${t('gl_' + k)}</span>`).join('')}</div>`;
  if (tab === 'world') b = `<div class="shots">${['mahalle', 'kampus', 'meydan', 'gol'].map(k => shot(k, t('ar_' + k))).join('')}</div><p class="gp">${t('gw1')}</p><div class="faces">${GUESTS.map(k => `<img alt="" src="${bust(NPC[k].L, 1)}">`).join('')}</div><p class="gp">${t('gw2')}</p><div class="gi">${VEH.slice().reverse().map(k => IC(k, 'xl')).join('')}</div><p class="gp">${t('gw3')}</p><div class="gi"><img class="pets" alt="Oscar, Minnoş" src="${petsIMG()}"></div><p class="gp">${t('gw4')}</p>` + hp('mail', t('gw5')) + hp('brief', t('gw6')) + hp('party', t('gw7')) + hp('trophy', t('gw8')) + `<p class="quote">${t('gw9')}</p>`;
  this.panel(`<h2>${IC('book', 'l')}${t('ui_help')}</h2><div class="tabs sm">${[['goal', 'flag'], ['play', 'tap'], ['world', 'globe']].map(q => `<button data-gt="${q[0]}" class="${tab === q[0] ? 'on' : ''}">${IC(q[1])}<span>${t('gd_' + q[0])}</span></button>`).join('')}</div>${b}${this.gbk === 'pause' ? '' : `<div class="col"><button class="big red" data-a="tut">${IC('tap')}${t('tu_start')}</button></div>`}`, { x: this.gbk === 'pause' ? 'pback' : 'close', cls: 'guide' });
  $('modal').querySelector('.tabs').onclick = (e) => { const q = e.target.closest('[data-gt]'); if (q) { SND.play('tap'); this.guide(q.dataset.gt); } };
  const fill = () => { const e = $('modal').querySelector('img[data-shot]:not([src])'); if (!e) return; e.src = sceneShot(e.dataset.shot); setTimeout(fill, 30); }; setTimeout(fill, 60);
};
