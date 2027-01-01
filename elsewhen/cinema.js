/* Animated short films, drawn live. A listed MP4 from videos.js is played instead when present. */
window.Cinema = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const each = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
let state = null;

const person = (x, y, s, dur, delay, dir) => `<g class="walk ${dir}" style="animation-duration:${dur}s;animation-delay:-${delay}s"><g transform="translate(${x},${y}) scale(${s})" fill="#0b0814"><g class="bob"><circle cy="-20" r="3.6"/><path d="M-4 -16h8l2 11h-3l-1 9h-2l-1 -8-2 8h-2l1 -10h-3z"/></g></g></g>`;
const car = (style, dur, delay) => {
  const body = {imperial:'<path d="M-30 0v-8h8l8 -10h22l6 10h16v8z"/>', analog:'<path d="M-28 0v-9l10 -9h24l12 9h10v9z"/>', modernist:'<path d="M-34 0v-14q2-6 8-6h48q8 0 12 8v12z"/>', future:'<path d="M-34 -2q6 -16 30 -16t36 16z"/>', ancient:'<path d="M-26 -6h44l-6 8h-32z"/><path d="M-6 -6q4 -20 18 -22v22z"/>'}[style] || '';
  return `<g class="walk right" style="animation-duration:${dur}s;animation-delay:-${delay}s"><g transform="translate(0,243)" fill="#06040c">${body}<circle cx="-18" cy="1" r="4"/><circle cx="16" cy="1" r="4"/><circle cx="30" cy="-6" r="2" fill="#ffe7a0"/></g></g>`;
};
function overlay(w, weather, shot) {
  let o = `<g fill="#fff" opacity=".7">${each(5, i => `<g class="walk right" style="animation-duration:${22+i*3}s;animation-delay:-${i*4}s"><path class="flap" transform="translate(0,${40+i*13%46})" fill="none" stroke="#1a1430" stroke-width="1.6" d="M-6 0q3 -4 6 0q3 -4 6 0"/></g>`)}</g>`;
  o += car(w.style, 13, 2) + car(w.style, 19, 11);
  const n = shot === 2 ? 14 : 7;
  o += each(n, i => person(0, 235 + i * 5 % 12, .8 + i % 3 * .15, 24 + i * 7 % 17, i * 5.3, i % 2 ? 'left' : 'right'));
  if (weather === 'rain') o += `<g stroke="#cfe6ff" stroke-width="1" opacity=".55">${each(90, i => `<path class="rain" style="animation-delay:-${(i%10)/10}s" d="M${i*37%440-20} ${i*53%260-40}l-4 14"/>`)}</g>`;
  if (weather === 'snow') o += `<g fill="#fff" opacity=".85">${each(80, i => `<circle class="snow" style="animation-delay:-${i%13*.6}s;animation-duration:${6+i%5}s" cx="${i*43%420-10}" cy="${i*29%240-30}" r="${1+i%3*.6}"/>`)}</g>`;
  if (weather === 'clear') o += `<g fill="#ffe9b0">${each(26, i => `<circle class="glint" style="animation-delay:-${i%9*.4}s" cx="${i*71%396}" cy="${150+i*31%90}" r="1.1"/>`)}</g>`;
  return o;
}
const MOVES = ['wide', 'push', 'pan'];

function stop() {
  if (!state) return;
  clearTimeout(state.timer); state.done?.(); state.el.remove(); state = null;
}
/* hooks: {say, hush} */
function play(w, film, hooks = {}) {
  stop();
  const [id, title, city, weather, lines] = film, src = window.VIDEOS?.[`${w.id}-${id}`];
  const el = document.createElement('div');
  el.id = 'cinema'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="screen"></div><p class="sub" aria-live="polite"></p><div class="ctl"><b>${E(title)}</b><span class="prog"><i></i></span><button data-cine="pause">Pause</button><button data-cine="again">Replay</button><button data-cine="close">Close</button></div>`;
  document.body.append(el);
  const screen = el.querySelector('.screen'), sub = el.querySelector('.sub'), bar = el.querySelector('.prog i');
  state = {el, done: hooks.hush};
  let i = -1, paused = false, video = null;
  const shot = () => {
    i++;
    if (i >= lines.length) { el.classList.add('ended'); return; }
    sub.textContent = lines[i]; hooks.say?.(lines[i]);
    bar.style.width = (i + 1) / lines.length * 100 + '%';
    if (!video) {
      const photo = window.Deep?.still(w, city);
      if (photo) { screen.innerHTML = `<img class="postcard" src="${E(photo)}" alt="${E(city)}">`; }
      else screen.innerHTML = Art.postcard(w, city, {scene: true, overlay: overlay(w, weather, i)});
      screen.firstElementChild.classList.add(MOVES[i % 3]);
    }
    state.timer = setTimeout(shot, Math.max(5500, lines[i].length * 85));
  };
  if (src) { video = document.createElement('video'); video.src = src; video.loop = video.muted = video.autoplay = video.playsInline = true; video.defaultPlaybackRate = .6; screen.append(video); video.onerror = () => { video = null; screen.textContent = ''; }; }
  el.onclick = e => {
    const a = e.target.dataset.cine; if (!a) return;
    if (a === 'close') return stop();
    if (a === 'again') return play(w, film, hooks);
    paused = !paused; e.target.textContent = paused ? 'Resume' : 'Pause'; el.classList.toggle('paused', paused);
    if (paused) { clearTimeout(state.timer); hooks.hush?.(); video?.pause(); } else { i--; video?.play(); shot(); }
  };
  shot();
  el.querySelector('[data-cine=close]').focus();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && state) { e.preventDefault(); stop(); } });
return {play, stop};
})();
