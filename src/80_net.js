// ===== Leaderboard and visitor counter =====
// The country comes from the time zone of the browser; no IP address or personal data is sent.
// Answers of the server and saved lists are treated as untrusted: every field is reduced to the expected type.
const numS = (v) => { v = Math.floor(+v); return v > 0 && v < 1e12 ? v : 0; };
const safeRow = (r) => { r = r || {}; return { id: numS(r.id), n: String(r.n || '').slice(0, 60), c: /^[A-Z]{2}$/.test(r.c) ? r.c : 'ZZ', s: numS(r.s), k: ['legend', 'balance', 'research', 'party', 'late'].indexOf(r.k) < 0 ? 'late' : r.k, f: numS(r.f) % 3, b: r.b ? 1 : 0, l: String(r.l || '').slice(0, 40) }; };
const safeList = (L) => (Array.isArray(L) ? L : []).slice(0, 60).map(safeRow);
const safeStats = (q) => { const c = {}; q = q || {}; Object.keys(q.c || {}).forEach(k => { if (/^[A-Z]{2}$/.test(k)) c[k] = numS(q.c[k]); }); return { v: numS(q.v), p: numS(q.p), c }; };
const safeTok = (v) => typeof v === 'string' && /^[0-9a-f.]{20,80}$/.test(v) ? v : null;
const NET = {
  base: null, online: false, stats: null, sent: null, admin: '', cc: 'TR', tok: null,
  tzcc() { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z && TZMAP[z]) return TZMAP[z]; } catch (e) { } const l = (navigator.language || '').split('-')[1]; return l && FLAGI[l.toUpperCase()] !== undefined ? l.toUpperCase() : null; },
  async call(a, body, q) { if (!this.base) return null; const c = window.AbortController ? new AbortController() : null, to = setTimeout(() => c && c.abort(), 9000); try { const r = await fetch(this.base + (this.base.indexOf('?') < 0 ? '?' : '&') + 'a=' + a + (q || ''), { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'text/plain' } : {}, body: body ? JSON.stringify(body) : undefined, signal: c ? c.signal : undefined, cache: 'no-store' }); const j = await r.json(); return j && j.ok ? j : null; } catch (e) { return null; } finally { clearTimeout(to); } },
  init() { this.cc = this.tzcc(); const m = document.querySelector('meta[name="rbny-api"]'); this.base = m && m.content && /^http/.test(location.protocol) ? m.content : null; // a copy opened as a file stays offline
    this.connect(); },
  async connect() { // first contact, and again when the player comes back to the page
    if (this.online || !this.base) return this.online; this.tryT = Date.now(); const first = !store.get(SK + 'seen'), day = new Date().toISOString().slice(0, 10), v = first || store.get(SK + 'seen') !== day, j = await this.call(v ? 'visit' : 'stats', v ? { c: this.cc, n: first ? 1 : 0 } : null); if (!j) return false; this.online = true; store.set(SK + 'seen', day); this.take(j); const e = $('sub'); if (e && UI.R) e.innerHTML = UI.subHTML(); return true;
  },
  back() { if (!this.online && this.base && !FRAMED && Date.now() - (this.tryT || 0) > 4000) this.connect(); },
  offHTML() { return FRAMED || !this.base ? '' : `<div class="offl"><button data-a="retry">${IC('globe')}${t('lb_retry')}</button><p class="mut small" id="gate"></p></div>`; },
  gateHTML() { return `${t('lb_gate')} <a href="${this.base}" target="_blank" rel="noopener">${t('lb_site')}</a>`; },
  wait() { return Math.max(0, 103 - Math.floor((Date.now() - (this.tokT || 0)) / 1000)); }, // a score needs a token of at least 100 seconds
  take(j) { if (j.stats) { this.stats = safeStats(j.stats); const k = Object.keys(this.stats.c).filter(c => FLAGI[c] !== undefined); if (k.length) APP.flags = k.concat(APP.flags.filter(c => k.indexOf(c) < 0)).slice(0, 60); } if (safeTok(j.tok) && !this.tok) { this.tok = safeTok(j.tok); this.tokT = Date.now(); } const e = $('visN'); if (e) e.innerHTML = this.line(); if (APP.S && APP.S.flagList) APP.S.flagList = APP.flags; },
  async refresh() { const j = await this.call('stats'); if (j) this.take(j); },
  line() { return this.stats ? `${IC('globe', 's')}${t('wo_line', { a: this.stats.v.toLocaleString(LANG), b: this.nc() })}` : ''; }, nc() { return Object.keys(this.stats.c).filter(k => k !== 'ZZ').length; },
  async played() { if (this.online) { const j = await this.call('play', { d: G.diff }); if (j && safeTok(j.tok) && !this.tok) { this.tok = safeTok(j.tok); this.tokT = Date.now(); } } },
  mine() { try { const L = JSON.parse(store.get(SK + 'mine') || '[]'); return Array.isArray(L) ? L.map(numS) : []; } catch (e) { return []; } },
  async top(f) { const j = await this.call('top', null, '&f=' + f); if (!j) return null; const M = this.mine(), L = safeList(j.top); L.forEach(r => { r.me = M.indexOf(r.id) >= 0; }); return L; },
  async submit(name, R) { const w = this.wait(); if (w > 0) { UI.toast(t('lb_wait', { a: w }), 'info', 'clock'); await new Promise(r => setTimeout(r, w * 1000)); } const j = await this.call('score', { n: name, c: G.P.cc, s: R.score, k: R.rank, f: G.diff, b: G.biz ? 1 : 0, a: G.arrive, t: R.T, g: R.Y, l: lookCode(G.P.look), tok: this.tok }); if (j) { this.sent = { rank: numS(j.rank) }; this.tok = safeTok(j.tok); this.tokT = Date.now(); if (numS(j.id)) store.set(SK + 'mine', JSON.stringify(this.mine().concat(numS(j.id)).slice(-20))); } return j; },
  async del(id) { return this.call('del', { id: +id, key: this.admin }); },
  local(r) { let L = this.localAll(); L.push(r); L.sort((a, b) => b.s - a.s); L = L.slice(0, 30); store.set(SK + 'top', JSON.stringify(L)); }, localAll() { try { return safeList(JSON.parse(store.get(SK + 'top') || '[]')); } catch (e) { return []; } }, localTop(f) { return this.localAll().filter(r => f === 'all' || String(r.f) === String(f)).slice(0, 20); }
};
