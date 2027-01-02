/* Border Pass: the playable mission of every world. Germany's cases are here, the other nine are in pass-worlds.js.
   You hold a Class C passport. Judge what this world did to a place; each right call redraws the globe there. */
window.Game = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('elsewhen.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('elsewhen.' + k, JSON.stringify(v)); } catch {} }
};
const VERDICT = {worse: 'Worse than our world', better: 'Better than our world', mixed: 'Mixed'};
const CONF = ['Highly plausible', 'Plausible', 'Speculative', 'Highly speculative'];

const SECTORS = [
 {name: 'Europe', grade: 'C', view: [50, 12, 1.95], art: 0,
  cases: [['truth-border', 'The eastern border'], ['truth-belgium', 'Brussels'], ['truth-censor', 'Ghent'], ['truth-parade', 'Berlin']],
  chain: ['The offensive of 1918 breaks through', 'The army comes home unhumbled', 'Occupied Belgium stays under supervision', 'Printing a ballot there is still a crime']},
 {name: 'The East and the Levant', grade: 'B', view: [42, 31, 2.15], art: 1,
  cases: [['truth-grain', 'Ukraine'], ['truth-expulsion', 'The border strip'], ['truth-faiths', 'Damascus'], ['truth-vigil', 'Anatolia']],
  chain: ['Brest-Litovsk takes Ukraine from Russia', 'German troops occupy the grain lands', 'Requisitioning sets off peasant revolt']},
 {name: 'Central Africa', grade: 'A', view: [-6, 20, 1.9], art: 3,
  cases: [['truth-labour', 'The copper mines'], ['truth-segregation', 'Leopoldstadt'], ['truth-slum', 'Beyond the wall'], ['truth-church', 'The church halls']],
  chain: ['Germany keeps and enlarges its colonies', 'No second war exhausts the empires', 'Independence is delayed for generations', 'The railwaymen stop the copper trains']}
];
/* the convincing wrong answer for each case */
const DECOY = {
  'truth-border': 'The customs union turns into one open travel area. By the 1950s anyone may cross from Antwerp to Riga, live where they like and vote where they live.',
  'truth-belgium': 'Belgium is annexed outright in 1919. Its people become German citizens with full rights, and within two generations the name survives only on old maps.',
  'truth-censor': 'Ballot printers work openly on every corner. Berlin holds a referendum each decade and has twice accepted a result it did not like.',
  'truth-parade': 'The army is cut to a token force after the peace. Parliament controls it completely by the 1920s, and officers lose their place in public life.',
  'truth-grain': 'The occupation ends within a year. Ukraine keeps its harvest, sells it at world prices and builds its politics around free peasant cooperatives.',
  'truth-expulsion': 'The border strip plan is argued over and dropped. Every family keeps its land, and the villages stay mixed Polish, Jewish and German to this day.',
  'truth-faiths': 'Britain and France divide the old cities between them. New borders run twenty kilometres outside Damascus and cut it off from Beirut and Mosul.',
  'truth-vigil': 'An international court sits in 1921. The organisers are convicted, Istanbul formally apologises and the anniversary becomes a state day of mourning.',
  'truth-labour': 'Central Africa becomes independent in 1960. It takes ownership of the mines, and copper money pays for schools and hospitals from Katanga to the coast.',
  'truth-segregation': 'Colonial cities are mixed from the start. Segregation is never written into law, and one tram queue serves everyone in Leopoldstadt.',
  'truth-slum': 'Rail and copper profits are spent locally first. Brick housing and running water reach the workers of Leopoldstadt before the villas are built.',
  'truth-church': 'Political parties campaign freely. Churches stay out of public life because anyone with a grievance can stand for election instead.'
};

/* ---------- sound ---------- */
let ac = null, muted = store.get('sfxOff', false);
function sfx(kind) {
  if (muted) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    const t = ac.currentTime;
    const tone = (f0, f1, dur, vol, type = 'sine', at = 0) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
      o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + dur);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + dur + .02);
    };
    if (kind === 'tick') tone(1400, 900, .05, .08, 'triangle');
    if (kind === 'lock') { [0, .12, .22, .3].forEach((at, i) => tone(900 + i * 260, 900 + i * 260, .05, .07, 'square', at)); tone(2200, 2200, .35, .05, 'sine', .42); }
    if (kind === 'stamp') { tone(140, 45, .22, .5); tone(900, 200, .04, .15, 'square'); }
    if (kind === 'good') [523, 659, 784].forEach((f, i) => tone(f, f, .25, .09, 'triangle', i * .07));
    if (kind === 'bad') tone(220, 110, .35, .14, 'sawtooth');
    if (kind === 'boom') tone(70, 28, 1.1, .6);
    if (kind === 'wave') {
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(2400, t + .8);
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.22, t + .35); g.gain.exponentialRampToValueAtTime(.001, t + .95);
      s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + 1);
    }
  } catch {}
}
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };

/* ---------- state ---------- */
const fresh = () => ({sector: 0, solved: {}, score: 0, streak: 0, seals: 3, slips: 0, gates: 0, done: false, began: false});
let S, P, world, hooks, root, cases, cur = null, timers = [];
const slot = () => world.id === 'ww1' ? 'pass' : 'pass.' + world.id;
const save = () => store.set(slot(), S);
const wait = (ms, fn) => timers.push(setTimeout(fn, ms));
const clear = () => { timers.forEach(clearTimeout); timers = []; };
const sector = () => P.sectors[Math.min(S.sector, P.sectors.length - 1)];
const solvedHere = () => sector().cases.filter(([id]) => id in S.solved);
const correct = () => Object.values(S.solved).filter(Boolean).length;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- screen pieces ---------- */
const grade = () => S.done ? 'A' : ['C', 'B', 'A'][Math.min(S.gates, 2)];
function hud(from) {
  root.querySelector('.ghud').innerHTML = `<button data-g="worlds" aria-label="Back to the story">‹ Story</button>
  <div class="gpass"><small>Passport</small><b>Class ${grade()}</b></div>
  <div class="gseals" aria-label="${S.seals} of 3 seals left">${[0, 1, 2].map(i => `<i class="${i < S.seals ? 'on' : ''}"></i>`).join('')}</div>
  <div class="gscore"><b id="gscore">${from ?? S.score}</b><small>${S.streak > 1 ? `streak x${Math.min(S.streak, 3)}` : 'score'}</small></div>
  <button data-g="sound" aria-pressed="${!muted}">${muted ? 'Muted' : 'Sound'}</button>${hooks.archive ? '<button data-g="archive">Archive</button>' : ''}`;
  if (from != null && from !== S.score) {
    const el = root.querySelector('#gscore'), t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 800); el.textContent = Math.round(from + (S.score - from) * k); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}
function sheet(html, cls = '') {
  const el = root.querySelector('.gsheet');
  el.className = 'gsheet ' + cls; el.innerHTML = html; el.scrollTop = 0;
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  requestAnimationFrame(() => hooks.frame(el));
}
const focusView = (lat, lon, dist) => Globe.fly(lat, lon, dist);
const at = id => P.at[id];

function beacons() {
  Globe.setArcs([]);
  Globe.setMarks(sector().cases.map(([id, place]) => {
    const [lat, lon] = at(id), done = id in S.solved;
    return {lat, lon, text: done ? `${S.solved[id] ? '✓' : '✗'} ${place}` : place, cls: done ? 'beacon done' : 'beacon', onClick: done ? () => review(id) : () => openCase(id)};
  }));
}

/* ---------- screens ---------- */
function brief() {
  cur = null;
  Globe.solid(); Globe.paint([]);
  focusView(30, 18, 3.3); Globe.setMarks([]); Globe.setArcs([]);
  sheet(`<p class="gkicker">Your mission</p><h1>Border Pass</h1>
  <p class="lead">${P.intro}</p>
  <p>Investigate what this world did to the places it rules. Each ruling reveals the ground it concerns. Correct calls earn points and wrong ones can cost seals. Earn Class A, then face the last decision in ${E(P.final.place)}.</p>
  <ul class="grules"><li><b>12 cases</b>, three regions, about six minutes</li><li><b>3 seals.</b> Two wrong calls in a region cost one</li><li><b>Stake a seal</b> to double a case's points</li></ul>
  <button class="primary big" data-g="begin">${S.began ? 'Continue' : 'Begin'}</button>
  ${S.began ? '<button data-g="restart">Start over</button>' : ''}`);
}
function pick(wave) {
  cur = null; Globe.unlock();
  if (S.done) return end();
  if (S.seals <= 0) return revoked();
  if (S.sector >= P.sectors.length) return finale();
  const sec = sector(), left = sec.cases.filter(([id]) => !(id in S.solved));
  if (!left.length) {
    /* a region already cleared is never paid for twice */
    if (S.gates > S.sector) { if (S.sector < 2) { S.sector++; S.slips = 0; save(); hud(); return pick(); } S.sector = 3; save(); return finale(); }
    return gate();
  }
  beacons(); if (!wave) focusView(...sec.view);
  sheet(`<p class="gkicker">Region ${S.sector + 1} of 3</p><h2>${E(sec.name)}</h2>
  <div class="gprog">${sec.cases.map(([id]) => `<i class="${id in S.solved ? (S.solved[id] ? 'ok' : 'no') : ''}"></i>`).join('')}</div>
  <p>Choose a case. Tap a glowing marker on the globe, or here.</p>
  ${left.map(([id, place]) => `<button class="gpick" data-g="case" data-id="${id}"><span></span>${E(place)}</button>`).join('')}`);
}
function openCase(id) {
  const c = cases[id], [lat, lon] = at(id);
  cur = {id, stake: false, locked: false, options: shuffle([[true, c.here], [false, c.decoy]])};
  sfx('lock'); focusView(lat, lon, 1.88); Globe.setMarks([]); Globe.lock(lat, lon, sector().cases.find(x => x[0] === id)[1]); caseSheet();
}
function caseSheet() {
  const c = cases[cur.id], place = sector().cases.find(x => x[0] === cur.id)[1];
  sheet(`<p class="gkicker">Case file ${String(Object.keys(S.solved).length + (cur.id in S.solved ? 0 : 1)).padStart(2, '0')} of 12${c.file ? '' : ' · ' + E(place)}</p><h2>${E(c.file || c.title)}</h2>
  <div class="greal"><small>What really happened</small><p>${E(c.real)}</p></div>
  <h3>${E(P.ask)}</h3>
  ${cur.options.map(([, text], i) => `<button class="gcard" data-g="answer" data-i="${i}">${E(text)}</button>`).join('')}
  <button class="gstake ${cur.stake ? 'on' : ''}" data-g="stake" aria-pressed="${cur.stake}">${cur.stake ? 'Seal staked: double points' : 'Stake a seal for double points'}</button>
  <button class="glink" data-g="back">Choose another case</button>`, 'case');
}
function answer(i, btn) {
  if (!cur || cur.locked) return;
  cur.locked = true;
  root.querySelectorAll('.gsheet button').forEach(b => b.disabled = true);
  const right = cur.options[i][0], id = cur.id, c = cases[id], [lat, lon] = at(id), from = S.score;
  let gained = 0, lost = false;
  S.solved[id] = right; S.gain ||= {};
  if (right) { S.streak++; gained = 100 * Math.min(3, S.streak) * (cur.stake ? 2 : 1); S.score += gained; }
  else {
    S.streak = 0;
    if (cur.stake) { S.seals--; lost = true; }
    else if (++S.slips >= 2) { S.seals--; S.slips = 0; lost = true; }
  }
  S.gain[id] = gained; save();
  root.querySelectorAll('.gcard').forEach((b, k) => { b.disabled = true; b.classList.add(cur.options[k][0] ? 'right' : 'wrong'); });
  btn.classList.add('picked'); sfx('stamp'); buzz(15);
  wait(550, () => { Globe.reveal(lat, lon, .17, 1100); sfx('wave'); });
  wait(1150, () => {
    sfx(right ? 'good' : 'bad'); if (lost) buzz(60);
    sheet(`<figure class="gphoto"><img src="${E(cases[id].photo)}" alt="${E(c.title)}" onerror="this.parentNode.remove()">
      <figcaption>AI-generated illustration, imagined</figcaption></figure>
      <div class="gstamp ${right ? 'ok' : 'no'}">${right ? `Correct +${gained}` : 'Not this world'}</div>
      ${lost ? '<p class="gwarn">A seal is broken.</p>' : ''}
      <h2>${E(c.title)}</h2><p class="lead">${E(c.text || c.here)}</p>
      <p><span class="gtag ${c.verdict}">${VERDICT[c.verdict]}</span> ${c.conf === undefined ? '' : `<span class="tag c${c.conf | 0}">${CONF[c.conf | 0]}</span>`}</p>
      <button class="primary big" data-g="next">Continue</button>`);
    hud(from); beacons();
  });
}
function review(id) {
  const c = cases[id], [lat, lon] = at(id);
  focusView(lat, lon, 1.88); Globe.lock(lat, lon, c.title);
  sheet(`<figure class="gphoto"><img src="${E(cases[id].photo)}" alt="${E(c.title)}" onerror="this.parentNode.remove()"><figcaption>AI-generated illustration, imagined</figcaption></figure>
  <h2>${E(c.title)}</h2><p class="lead">${E(c.text || c.here)}</p><div class="greal"><small>What really happened</small><p>${E(c.real)}</p></div>
  <button class="primary big" data-g="next">Back to the region</button>`);
}
function afterCase() {
  if (S.seals <= 0) return revoked();
  pick();
}
function revoked() {
  sfx('boom');
  sheet(`<p class="gkicker">Border control</p><h2>Passport revoked</h2><p class="lead">Your seals are gone. The officer keeps your papers and sends you back to the start of ${E(sector().name)}.</p>
  <button class="primary big" data-g="retry">Try this region again</button>`);
}
/* three or four links of cause and effect, tapped in order */
function gate() {
  const sec = sector();
  Globe.unlock(); cur = {order: shuffle(sec.chain.map((_, i) => i)), done: 0};
  focusView(sec.view[0], sec.view[1], sec.view[2] + .25); beacons(); gateSheet();
}
function gateSheet() {
  const sec = sector();
  sheet(`<p class="gkicker">Checkpoint: ${E(sec.name)}</p><h2>How did it come to this?</h2><p>Tap the links from first cause to last effect.</p>
  <ol class="gchain">${sec.chain.slice(0, cur.done).map(x => `<li>${E(x)}</li>`).join('')}</ol>
  ${cur.order.filter(i => i >= cur.done).map(i => `<button class="gcard" data-g="link" data-i="${i}">${E(sec.chain[i])}</button>`).join('')}`);
}
function link(i, btn) {
  if (i !== cur.done) { sfx('bad'); S.streak = 0; save(); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); return; }
  cur.done++; sfx('tick'); buzz(10);
  const sec = sector();
  Globe.setArcs(sec.cases.slice(0, Math.min(cur.done + 1, sec.cases.length)).map(([id]) => at(id)), '#ff5c8a');
  if (cur.done < sec.chain.length) return gateSheet();
  const from = S.score; S.score += 300; S.gates = S.sector + 1; save(); hud(from);
  Globe.reveal(sec.view[0], sec.view[1], S.sector === 0 ? .42 : .55, 1500); sfx('wave'); sfx('boom');
  gateSheet(); wait(1300, reward);
}
function reward() {
  const sec = sector(), [img, line] = sec.reward;
  sheet(`<p class="gkicker">Checkpoint cleared +300</p><h2>${S.sector < 2 ? `Passport upgraded to Class ${['B', 'A'][S.sector]}` : 'Class A confirmed'}</h2>
  <div class="gflip"><div>${img}</div></div><p class="lead">${E(line)}</p>
  <button class="primary big" data-g="onward">${S.sector < 2 ? 'Cross to the next region' : 'Go to ' + E(P.final.place)}</button>`, 'reward');
  sfx('stamp'); sfx('good');
}
function finale() {
  cur = null;
  const f = P.final, [lat, lon] = f.at;
  Globe.setArcs([]); focusView(lat, lon, 1.9); Globe.lock(lat, lon, f.place); sfx('lock');
  Globe.setMarks([{lat, lon, text: f.place, cls: 'beacon'}]);
  sheet(`<figure class="gphoto"><img src="${E(f.pic)}" alt="${E(f.title)}" onerror="this.parentNode.remove()"><figcaption>AI-generated illustration, imagined</figcaption></figure>
  <p class="gkicker">The last checkpoint</p><h2>${E(f.title)}</h2><p class="lead">${E(f.text)}</p>
  ${P.options.map((o, i) => `<button class="gcard" data-g="decide" data-i="${i}">${E(o[0])}</button>`).join('')}
  <p class="mut">There is no clean answer. Every choice has a cost.</p>`, 'case');
}
function decide(i) {
  const [choice, result] = P.options[i];
  S.choice = i; save(); sfx('stamp'); sfx('boom'); buzz(40);
  Globe.unlock(); Globe.setMarks([]); focusView(P.final.at[0] / 2 + 8, P.final.at[1], 3.1); wait(350, () => { Globe.reveal(...P.final.at, 3.2, 2600); sfx('wave'); });
  sheet(`<p class="gkicker">You chose</p><h2>${E(choice)}</h2><p class="lead">${E(result)}</p><button class="primary big" data-g="end">See your record</button>`);
}
function end() {
  cur = null; Globe.unlock();
  const n = correct(), stars = n >= 11 ? 3 : n >= 9 ? 2 : n >= 6 ? 1 : 0;
  S.done = true; save(); hooks.best(Math.round(n / 12 * 2000));
  const missed = Object.entries(S.solved).filter(([, ok]) => !ok).map(([id]) => id);
  Globe.solid(); Globe.paint(world.polities); focusView(28, P.sectors[0].view[1], 3);
  Globe.setMarks(missed.map(id => ({lat: at(id)[0], lon: at(id)[1], text: cases[id].title, cls: 'beacon', onClick: () => review(id)})));
  sheet(`<p class="gkicker">Your record</p><h1>${S.score}</h1>
  <div class="gstars" aria-label="${stars} of 3 stars">${[0, 1, 2].map(i => `<b class="${i < stars ? 'on' : ''}" style="animation-delay:${.25 + i * .3}s">★</b>`).join('')}</div>
  <h2>${['Detained at the border', 'Traveller', 'Correspondent', 'Witness'][stars]}</h2>
  <p class="lead">${n} of 12 cases judged correctly, ${S.seals} seal${S.seals === 1 ? '' : 's'} left.</p>
  ${missed.length ? `<p>You misread these. Tap one to see it.</p>${missed.map(id => `<button class="gpick no" data-g="review" data-id="${id}"><span></span>${E(cases[id].title)}</button>`).join('')}` : '<p>A clean record.</p>'}
  <button class="primary big" data-g="restart">Play again</button>${hooks.archive ? '<button data-g="archive">Read the archive</button>' : '<button data-g="worlds">Back to the story</button>'}`);
  [0, 1, 2].slice(0, stars).forEach(i => wait(250 + i * 300, () => { sfx('stamp'); buzz(15); }));
}

function onClick(e) {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const g = b.dataset.g, i = +b.dataset.i;
  if (g === 'worlds') { close(); return (hooks.story || hooks.worlds)(); }
  if (g === 'archive') { close(); return hooks.archive(); }
  if (g === 'map') return window.Atlas.open(world);
  if (g === 'sound') { muted = !muted; store.set('sfxOff', muted); hud(); return sfx('tick'); }
  if (g === 'begin') { sfx('boom'); S.began = true; save(); startMap(); return pick(); }
  if (g === 'restart') { clear(); S = fresh(); S.began = true; save(); hud(); startMap(); return pick(); }
  if (g === 'retry') { sector().cases.forEach(([id]) => { S.score -= S.gain?.[id] || 0; delete S.gain?.[id]; delete S.solved[id]; }); S.seals = 3; S.slips = 0; S.streak = 0; save(); hud(); startMap(); return pick(); }
  if (g === 'case') return openCase(b.dataset.id);
  if (g === 'review') return review(b.dataset.id);
  if (g === 'back') return pick();
  if (g === 'stake') { cur.stake = !cur.stake; sfx('tick'); return caseSheet(); }
  if (g === 'answer') return answer(i, b);
  if (g === 'next') return S.done ? end() : afterCase();
  if (g === 'link') return link(i, b);
  if (g === 'onward') { S.sector++; S.slips = 0; save(); hud(); return pick(); }
  if (g === 'decide') return decide(i);
  if (g === 'end') return end();
}

/* the globe starts as our world; their borders appear only where you have looked */
function startMap() {
  Globe.compare([], world.polities);
  P.sectors.forEach((sec, k) => {
    if (k < S.gates) Globe.reveal(sec.view[0], sec.view[1], k === 0 ? .42 : .55, 0);
    sec.cases.forEach(([id]) => { if (id in S.solved) Globe.reveal(...at(id), .17, 0); });
  });
}

/* Germany's own cases, in the same shape as the others */
function germany(w) {
  const D = window.DEEP[w.id], cases = {};
  D.impact.forEach(([, list]) => list.forEach(x => cases[x[0]] = {title: x[1], verdict: x[2], conf: x[3], real: x[4], here: x[5], photo: D.media + x[0] + '.jpg', decoy: DECOY[x[0]]}));
  return {cases, at: window.Atlas.AT.ww1, ask: 'Germany won. What is here now?',
    intro: 'It is 2026 in the world where Germany won. You arrive with a <b>Class C passport</b>, the lowest there is.',
    sectors: SECTORS.map(s => ({...s, reward: [window.Deep.artifact(w, s.art) || '', w.artifacts[s.art][4]]})),
    final: {place: 'Leopoldstadt', at: [-4.3, 15.3], pic: D.media + 'place-kinshasa.jpg', title: 'The trains have stopped', text: w.dilemma[0]}, options: w.dilemma[1]};
}
function open(w, h) {
  close(); world = w; hooks = h;
  P = w.id === 'ww1' ? germany(w) : window.PASSES.get(w.id);
  if (w.id !== 'ww1') P.sectors.forEach(s => s.reward = [`<img src="${E(s.reward[0])}" alt="">`, s.reward[1]]);
  cases = P.cases;
  S = {...fresh(), ...store.get(slot(), {})};
  if (!S.solved || typeof S.solved !== 'object') S = fresh();
  root = document.createElement('div'); root.id = 'game';
  root.innerHTML = '<div class="ghud"></div><section class="gsheet" aria-live="polite"></section>';
  document.getElementById('stage').append(root);
  document.body.classList.add('play');
  root.addEventListener('click', onClick);
  Globe.setPick(null);
  hud();
  if (S.began && !S.done) { startMap(); pick(); } else if (S.done) end(); else brief();
}
function close() {
  if (!root) return;
  clear(); root.remove(); root = null; cur = null; Globe.unlock();
  document.body.classList.remove('play');
  Globe.solid(); Globe.frame(null); Globe.setMarks([]); Globe.setArcs([]);
}
/* the three trophies of a world, for the museum */
function prizes(w) {
  if (w.id === 'ww1') return germany(w).sectors.map(s => s.reward);
  const p = window.PASSES.get(w.id); return p ? p.sectors.map(s => [`<img src="${E(s.reward[0])}" alt="" loading="lazy">`, s.reward[1]]) : [];
}
return {open, close, prizes, active: () => !!root};
})();
