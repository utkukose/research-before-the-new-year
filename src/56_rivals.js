// ===== Fictional high scorers from imaginary countries =====
// name | country | difficulty | score | title | business | look (seed and gender for randLook)
const RIVALS = `Odo Marrinel|Q6|0|13940|balance|1|@18m
Sefi Okalu|Q1|0|12360|balance|0|@87f
Wim Dorrabel|Q2|0|10910|party|0|@61m
Lumi Sorrel|Q4|0|9270|research|0|@54x
Kip Andrasso|Q5|0|7480|party|1|@13m
Nella Quistra|Q3|0|5730|late|0|@22f
Juno Halvek|Q7|0|4120|late|0|@64x
Mirelle Fonsu|Q6|1|19260|balance|1|@100f
Tavo Lumenix|Q2|1|17350|balance|0|@69x
Thessa Murn|Q1|1|15080|balance|0|@37f
Basil Nookrum|Q7|1|12640|party|0|@43m
Uma Kestrelle|Q4|1|10370|research|1|@70f
Dorio Plimp|Q3|1|8190|research|0|@103m
Fenn Arkado|Q5|1|5960|late|0|@34x
Otis Blanq|Q1|2|26940|legend|1|@28m
Pernilka Oz|Q5|2|24310|legend|0|@60f
Veska Grollo|Q7|2|21780|balance|0|@49x
Bramble Tew|Q6|2|18450|balance|1|@89x
Zefi Marundo|Q2|2|15360|research|0|@59x
Orvin Talq|Q3|2|11920|party|0|@94x
Ixa Venn|Q4|2|8570|late|0|@40f`.split('\n').map(q => { const a = q.split('|'), m = /^@(\d+)(\w)$/.exec(a[6]); return { n: a[0], c: a[1], f: +a[2], s: +a[3], k: a[4], b: +a[5], rv: 1, L: randLook(rng(+m[1] * 7919), m[2]) }; });
const isFic = (c) => /^Q\d$/.test(c); // country codes that no real player can send
const rivalsOf = (f) => RIVALS.filter(r => f === 'all' || String(r.f) === String(f)).sort((a, b) => b.s - a.s);
function withRivals(rows, f) { // real players keep their own numbers, fictional names carry a snowflake
  const A = rows.map((r, i) => Object.assign({}, r, { rk: i + 1 })), B = rivalsOf(f), O = []; while (A.length || B.length) O.push(!B.length || (A.length && +A[0].s >= B[0].s) ? A.shift() : B.shift()); return O;
}
const numF = (n) => (+n).toLocaleString(LANG === 'zh' ? 'zh-CN' : LANG);
function rivalHTML(s, f) { // result screen: whom the player has passed and who comes next
  const L = rivalsOf(f), up = L.filter(r => r.s > s).pop(), dn = L.find(r => r.s <= s), row = (r, tx) => `<div class="rvl"><img alt="" src="${bust(r.L, 1)}"><span>${esc(tx)}<small>${flagIMG(r.c)}${esc(cname(r.c))}</small></span></div>`;
  return (dn ? row(dn, t('rv_beat', { a: dn.n })) : '') + (up ? row(up, t('rv_next', { a: up.n, b: numF(up.s) })) : `<p class="ok">${IC('trophy')}${t('rv_top')}</p>`);
}
