/* Which Came First? Ten pairs, a daily round, an endless streak and a timeline to build. Data: assets/which-came-first.js */
(() => {
const root = document.getElementById('cf'); if (!root || !window.CAME_ITEMS) return;
const E = v => String(v).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const get = (k, d) => { try { return JSON.parse(localStorage.getItem('tqr:' + k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem('tqr:' + k, JSON.stringify(v)); } catch {} };
const ITEMS = window.CAME_ITEMS.map(([name, year, shown, icon, kind, pic]) => ({name, year, shown, icon, kind, pic})), byName = new Map(ITEMS.map(x => [x.name, x]));
const PAIRS = window.CAME_FIRST.map(([kind, a, b, say]) => ({kind, say, a: byName.get(a), b: byName.get(b), key: a + '|' + b}));
const KINDS = {all: ['Everything'], inventions: ['Inventions', 'inventions'], history: ['History and nature', 'history', 'nature'], screen: ['Films, books, games', 'screen'], brands: ['Brands and food', 'brands', 'food']};
const fits = x => kind === 'all' || KINDS[kind].slice(1).includes(x.kind);
let kind = 'all', G = null, timer = 0;
const shuffle = (list, r = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seeded = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const dayNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 1)) / 864e5) + 1;
const pic = (x, eager, plain) => `<span class="cf-pic" aria-hidden="true">${x.pic && !plain ? `<img src="/assets/first/${x.pic}.webp" alt="" width="480" height="360" ${eager ? '' : 'loading="lazy"'} data-icon="${E(x.icon)}">` : E(x.icon)}</span>`;
root.addEventListener('error', e => { if (e.target.dataset?.icon) e.target.replaceWith(e.target.dataset.icon); }, true);
const focus = el => el?.focus({preventScroll: true});
const top = () => { const y = root.getBoundingClientRect().top; if (y < 0 || y > 220) root.scrollIntoView({block: 'start', behavior: 'auto'}); };
const apart = (a, b) => { const d = Math.abs(a.year - b.year); return d >= 1e6 ? `${Math.round(d / 1e6)} million years apart` : d >= 1000 ? `about ${(Math.round(d / 100) * 100).toLocaleString('en-GB')} years apart` : d < 1 ? 'only months apart' : `${Math.round(d)} year${Math.round(d) === 1 ? '' : 's'} apart`; };

/* ---------- menu ---------- */
function daily() { const d = get('came-first-daily', {}); return {...d, today: d.day === dayNo(), run: d.day >= dayNo() - 1 ? d.run || 0 : 0}; }
function menu() {
  clearTimeout(timer); G = null; const d = daily(), best = get('came-first-best', 0), line = get('came-first-line', 0);
  const card = (m, img, title, text, tag) => `<button data-mode="${m}"><img src="/assets/first/${img}.webp" alt="" onerror="this.remove()"><span><b>${title}</b><small>${text}</small></span>${tag ? `<em>${tag}</em>` : ''}</button>`;
  root.innerHTML = `<div class="cf-kinds" role="group" aria-label="Choose a subject">${Object.entries(KINDS).map(([k, v]) => `<button data-kind="${k}" aria-pressed="${k === kind}">${v[0]}</button>`).join('')}</div>
  <div class="cf-modes">${card('classic', 'telephone', 'Ten pairs', 'Two things, one choice. Tap the older one.')}${card('daily', 'hot-air-balloon', 'Pair of the day', 'The same ten pairs for everyone, new every day.', d.today ? `Today ${d.marks.filter(Boolean).length}/10` : d.run ? `${d.run} day${d.run > 1 ? 's' : ''} in a row` : 'New today')}${card('streak', 'steam-locomotive', 'Endless streak', 'One mistake ends it. The dates move closer and closer.', best ? `Best ${best}` : '')}${card('line', 'pendulum-clock', 'Build a timeline', 'Put each card in the right place in history. Three lives.', line ? `Best ${line}` : '')}</div>`;
}

/* ---------- two cards ---------- */
function start(mode) {
  clearTimeout(timer); const attemptId = 'came-first-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  if (mode === 'line') return lineStart();
  if (mode === 'daily') { const d = daily(); if (d.today) return dailyEnd(d.marks); }
  G = {mode, n: 0, good: 0, marks: [], miss: [], used: [], attemptId, pairs: []};
  if (mode === 'daily') { const n = dayNo() - 1, per = Math.floor(PAIRS.length / 10), list = shuffle(PAIRS, seeded(7919 * Math.floor(n / per) + 11)); G.pairs = list.slice(n % per * 10, n % per * 10 + 10); G.sides = seeded(n + 77); }
  if (mode === 'classic') {
    const pool = PAIRS.filter(fits); let seen = get('came-first-seen', []); if (!Array.isArray(seen)) seen = [];
    let fresh = pool.filter(p => !seen.includes(p.key)); if (fresh.length < 10) { const all = new Set(pool.map(p => p.key)); seen = seen.filter(k => !all.has(k)); }
    G.pairs = shuffle([...shuffle(fresh), ...shuffle(pool.filter(p => !fresh.includes(p)))].slice(0, 10)); set('came-first-seen', [...new Set([...seen, ...G.pairs.map(p => p.key)])]);
  }
  ask(); top();
}
/* how far apart two dates feel: a hundred years matter less the further back they are */
const AGE = x => 2028 - x.year, gap = (a, b) => Math.abs(Math.log(AGE(a) / AGE(b)));
const clear = (a, b) => Math.abs(a.year - b.year) >= 2 && gap(a, b) >= (/about|at least|million/.test(a.shown + b.shown) ? .22 : 0);
function nextPair() {
  const pool = ITEMS.filter(x => fits(x) && !G.used.includes(x.name)), want = Math.max(.07, .9 * .87 ** G.good);
  for (let t = 0; t < 400; t++) { const a = pool[Math.random() * pool.length | 0], b = pool[Math.random() * pool.length | 0]; if (a !== b && clear(a, b) && gap(a, b) >= want && (gap(a, b) <= want * 4 + .15 || t > 250)) { G.used.push(a.name, b.name); if (G.used.length > Math.min(60, pool.length)) G.used.splice(0, 2); const [x, y] = a.year < b.year ? [a, b] : [b, a]; return {a: x, b: y, say: PAIRS.find(p => p.a === x && p.b === y)?.say || ''}; } }
  G.used = []; return nextPair();
}
const TITLE = {classic: 'Ten pairs', daily: 'Pair of the day', streak: 'Endless streak', line: 'Build a timeline'};
const dots = () => G.mode === 'streak' ? '' : `<div class="cf-dots" aria-hidden="true">${G.pairs.map((_, i) => `<i class="${i < G.marks.length ? (G.marks[i] ? 'g' : 'b') : ''}"></i>`).join('')}</div>`;
function ask() {
  const p = G.pair = G.mode === 'streak' ? nextPair() : G.pairs[G.n], flip = (G.sides || Math.random)() > .5; G.left = flip ? p.b : p.a; G.right = flip ? p.a : p.b; G.open = true;
  const card = (x, s) => `<button class="cf-card" data-pick="${s}">${pic(x, true, !G.left.pic || !G.right.pic)}<b>${E(x.name)}</b><i></i></button>`;
  root.innerHTML = `<div class="cf-bar"><b>${TITLE[G.mode]}</b><span class="cf-score">${G.mode === 'streak' ? `Streak ${G.good}` : `${G.n + 1} of 10`}</span><button data-act="menu">Menu</button></div>${dots()}<h2 class="cf-ask">Which came first?</h2><div class="cf-pair">${card(G.left, 'left')}${card(G.right, 'right')}</div><div class="cf-say" aria-live="polite" hidden></div>`;
}
function pick(side) {
  if (!G?.open) return; G.open = false; const p = G.pair, good = G[side] === p.a; if (good) G.good++; else G.miss.push(p); G.marks.push(good);
  root.querySelectorAll('.cf-card').forEach((b, i) => { const x = i ? G.right : G.left; b.disabled = true; b.classList.add(x === p.a ? 'right' : 'wrong'); b.querySelector('i').textContent = x.shown; });
  const el = root.querySelector('.cf-say'); el.hidden = false; el.classList.add(good ? 'good' : 'bad'); const over = G.mode === 'streak' ? !good : G.n === 9;
  el.innerHTML = `<p><strong>${good ? ['Right!', 'Yes!', 'Correct!'][G.good % 3] : `No. ${E(p.a.name)} came first.`}</strong>${E((p.say ? p.say + ' ' : '') + `They are ${apart(p.a, p.b)}.`)}</p><button class="cf-go" data-act="next">${over ? 'See your result' : 'Next'}</button>`;
  if (G.mode !== 'streak') root.querySelectorAll('.cf-dots i')[G.n].className = good ? 'g' : 'b'; else root.querySelector('.cf-score').textContent = `Streak ${G.good}`;
  focus(el.querySelector('button')); el.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function next() {
  if (!G || G.open) return; if (G.mode === 'streak' ? !G.marks.at(-1) : G.n === 9) return end(); G.n++; ask(); top();
}
const missed = list => list.length ? `<div class="cf-miss"><h3>The ones that fooled you</h3><ul>${list.slice(0, 10).map(p => `<li><strong>${E(p.a.name)}</strong> (${E(p.a.shown)}) came before <strong>${E(p.b.name)}</strong> (${E(p.b.shown)}).</li>`).join('')}</ul></div>` : '';
function done(html) { root.innerHTML = `<div class="cf-end">${html}</div>`; focus(root.querySelector('.cf-go')); top(); }
function end() {
  if (G.mode !== 'streak') window.GameEngine?.completeGame?.('Which Came First', G.good, 10, {xp: 20 + G.good * 20, attemptId: G.attemptId});
  if (G.mode === 'daily') { const d = daily(), run = (d.day === dayNo() - 1 ? d.run || 0 : 0) + 1; set('came-first-daily', {day: dayNo(), marks: G.marks, run}); return dailyEnd(G.marks, G.miss); }
  if (G.mode === 'streak') { const old = get('came-first-best', 0), best = Math.max(old, G.good); set('came-first-best', best); return done(`<h2>${G.good > old && G.good ? 'New record!' : 'The streak is over'}</h2><p class="big">${G.good}</p><p>${G.good > old ? 'in a row, your best so far' : `in a row. Your best is ${best}.`}</p><div class="cf-acts"><button class="cf-go" data-mode="streak">Try again</button><button data-act="share" data-share data-text="I got ${G.good} in a row in Which Came First? Can you beat it?">Share</button><button data-act="menu">Other ways to play</button></div>${missed(G.miss)}`); }
  done(`<h2>${G.good === 10 ? 'Perfect!' : G.good >= 8 ? 'Time traveller' : G.good >= 5 ? 'History buff' : 'History is tricky'}</h2><p class="big">${G.good}/10</p><div class="cf-acts"><button class="cf-go" data-mode="classic">Ten new pairs</button><button data-act="share" data-share data-text="I got ${G.good} of 10 in Which Came First? Your turn:">Share</button><button data-mode="streak">Endless streak</button><button data-act="menu">Other ways to play</button></div>${missed(G.miss)}`);
}
function dailyEnd(marks, miss = []) {
  const good = marks.filter(Boolean).length, d = daily(), grid = marks.map(m => m ? '🟩' : '🟥').join('');
  done(`<h2>Pair of the day, no. ${dayNo()}</h2><p class="big">${good}/10</p><p class="grid" aria-label="${good} of 10 right">${grid}</p><p>${d.run > 1 ? `You have played ${d.run} days in a row. ` : ''}New pairs come at midnight.</p><div class="cf-acts"><button class="cf-go" data-act="share" data-share data-text="Which Came First? no. ${dayNo()}: ${good}/10&#10;${grid}">Share result</button><button data-mode="streak">Endless streak</button><button data-mode="line">Build a timeline</button><button data-act="menu">Menu</button></div>${missed(miss)}`);
}

/* ---------- timeline ---------- */
function lineStart() {
  G = {mode: 'line', lives: 3, good: 0, placed: [], queue: shuffle(ITEMS.filter(fits))}; G.placed = [G.queue.pop()]; lineNext(); top();
}
function lineNext() {
  /* only cards that do not share a date with one on the table */
  do { G.card = G.queue.pop(); } while (G.card && !G.placed.every(x => clear(x, G.card)));
  if (!G.card || !G.lives) return lineEnd(); G.open = true; line();
}
function line(mark) {
  const slot = i => G.open ? `<li><button class="cf-slot" data-slot="${i}">${i === 0 ? 'Earlier than all of these' : i === G.placed.length ? 'Later than all of these' : 'Here'}</button></li>` : '';
  root.innerHTML = `<div class="cf-bar"><b>${TITLE.line}</b><span class="cf-score" aria-label="${G.lives} lives left, ${G.good} placed">${'♥'.repeat(G.lives)}${'♡'.repeat(3 - G.lives)} ${G.good}</span><button data-act="menu">Menu</button></div>
  ${G.open ? `<div class="cf-hand">${pic(G.card, true)}<div><b>${E(G.card.name)}</b><small>Where does it belong?</small></div></div>` : `<div class="cf-say ${mark.good ? 'good' : 'bad'}" aria-live="polite" style="margin:0 0 16px"><p><strong>${mark.good ? 'Right place!' : 'Not there.'}</strong>${E(G.card.name)}: ${E(G.card.shown)}.</p><button class="cf-go" data-act="lnext">${G.lives ? 'Next card' : 'See your result'}</button></div>`}
  <ol class="cf-line">${slot(0)}${G.placed.map((x, i) => `<li class="cf-placed ${!G.open && x === G.card ? (mark.good ? 'new' : 'off') : ''}">${pic(x)}<b>${E(x.name)}</b><i>${E(x.shown)}</i></li>${slot(i + 1)}`).join('')}</ol>`;
}
function drop(i) {
  if (!G.open) return; G.open = false; const at = G.placed.filter(x => x.year < G.card.year).length, good = at === i; if (good) G.good++; else G.lives--; G.placed.splice(at, 0, G.card); line({good});
  root.querySelector('.new,.off')?.scrollIntoView({block: 'center', behavior: 'auto'}); focus(root.querySelector('.cf-go')); if (root.querySelector('.cf-go').getBoundingClientRect().top < 0) root.querySelector('.cf-say').style.cssText += ';position:sticky;top:8px;z-index:5';
}
function lineEnd() {
  const old = get('came-first-line', 0); set('came-first-line', Math.max(old, G.good));
  done(`<h2>${G.good > old && G.good ? 'Your longest timeline yet' : 'Your timeline'}</h2><p class="big">${G.good}</p><p>card${G.good === 1 ? '' : 's'} in the right place. ${G.good > old ? '' : `Your best is ${old}.`}</p><div class="cf-acts"><button class="cf-go" data-mode="line">New timeline</button><button data-act="share" data-share data-text="I put ${G.good} cards in the right place in the Which Came First? timeline. Can you do better?">Share</button><button data-act="menu">Other ways to play</button></div><ol class="cf-line" style="margin-top:22px;text-align:left">${G.placed.map(x => `<li class="cf-placed">${pic(x)}<b>${E(x.name)}</b><i>${E(x.shown)}</i></li>`).join('')}</ol>`);
}

/* ---------- input ---------- */
async function share(b) {
  const url = 'https://thequizrealm.com/which-came-first.html', text = b.dataset.text;
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({text: text + '\n' + url}); await navigator.clipboard.writeText(text + '\n' + url); b.textContent = 'Copied'; } catch (e) { if (e?.name !== 'AbortError') b.textContent = 'Copy did not work'; }
}
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kind) { kind = d.kind; return menu(); } if (d.mode) return start(d.mode); if (d.pick) return pick(d.pick); if (d.slot) return drop(+d.slot);
  if (d.act === 'menu') { menu(); return top(); } if (d.act === 'next') return next(); if (d.act === 'lnext') return G.lives ? lineNext() : lineEnd(); if (d.act === 'share') return share(b);
});
addEventListener('keydown', e => { if (!G?.open || G.mode === 'line' || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') { e.preventDefault(); pick('left'); } if (e.key === 'ArrowRight') { e.preventDefault(); pick('right'); } });
menu();
})();
