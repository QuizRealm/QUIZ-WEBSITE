/* The Daily Ten page: your calendar and streak, one question from tomorrow, yesterday's answers and a reminder for your own calendar. */
(() => {
const $ = id => document.getElementById(id), box = $('dt-you'); if (!box || !window.DailyTen) return;
const E = v => String(v).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const iso = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), nice = (day, o) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', {timeZone: 'UTC', ...o});
const GOALS = [3, 7, 14, 30, 50, 100, 200, 365], NAMES = {3: 'three days', 7: 'a full week', 14: 'two weeks', 30: 'a whole month', 50: 'fifty days', 100: 'a hundred days', 200: 'two hundred days', 365: 'a whole year'};
function run(days, from) { let n = 0; for (let t = Date.parse(from); days.has(new Date(t).toISOString().slice(0, 10)); t -= 864e5) n++; return n; }
function show() {
  const me = window.GameEngine?.getUserSnapshot?.() || {dailyDates: [], history: []}, days = new Set(me.dailyDates), today = iso(0), done = days.has(today), score = {};
  for (const h of me.history) if (h.daily && h.total === 10) score[new Date(h.timestamp).toISOString().slice(0, 10)] ??= h.score;
  const now = run(days, done ? today : iso(-1)), best = Math.max(0, ...[...days].map(d => run(days, d))), marks = Object.values(score), goal = GOALS.find(g => g > now) || now + 100, left = goal - now;
  $('dt-title').textContent = !days.size ? 'Your first ten are waiting' : done ? (score[today] === 10 ? 'Ten out of ten today!' : score[today] === undefined ? 'Done for today' : `${score[today]} out of 10 today`) : now ? `Play today and make it ${now + 1} days` : 'Start a new streak today';
  const cells = Array.from({length: 14}, (_, i) => iso(i - 13)).map(d => `<li class="${[days.has(d) ? 'done' : '', score[d] === 10 ? 'full' : '', d === today ? 'today' : ''].filter(Boolean).join(' ')}" aria-label="${nice(d, {weekday: 'long', day: 'numeric', month: 'long'})}: ${days.has(d) ? (score[d] === undefined ? 'played' : score[d] + ' of 10') : 'not played'}"><span>${nice(d, {weekday: 'short'})}</span><b>${days.has(d) ? score[d] ?? '✓' : nice(d, {day: 'numeric'})}</b></li>`).join('');
  box.innerHTML = (days.size ? `<div class="dt-numbers"><div><b>${now}</b><span>day${now === 1 ? '' : 's'} in a row</span></div><div><b>${best}</b><span>best streak</span></div><div><b>${marks.length ? (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1) : '–'}</b><span>average</span></div></div>` : '') +
    `<ol class="dt-days" aria-label="Your last two weeks">${cells}</ol>` +
    (days.size ? `<p>${left === 1 ? 'One more day' : left + ' more days'} to ${NAMES[goal] || goal + ' days'}.</p><div class="dt-goal" role="img" aria-label="${now} of ${goal} days"><i style="width:${Math.round(now / goal * 100)}%"></i></div>` : '<p>Every day you finish fills one square.</p>') +
    (done ? `<div class="r-actions"><button type="button" class="r-button secondary" id="dt-share" data-share>Send my result to a friend</button></div><p id="dt-sent" role="status"></p>` : '');
  const b = $('dt-share'); if (b) b.onclick = async () => { const text = `The Daily Ten, ${nice(today, {day: 'numeric', month: 'long'})}: ${score[today] === undefined ? 'done' : score[today] + '/10'}${now > 1 ? `. ${now} days in a row` : ''}.\nYou get the same ten questions. Your turn:`; $('dt-sent').textContent = await window.GameEngine.share(text, 'https://thequizrealm.com/daily.html') || ''; };
}
show(); addEventListener('realm:progress', show);

/* the last of tomorrow's ten that is not a plain sum; the question only, never the answer */
const next = window.DailyTen.set(iso(1)), pick = next.findLast(q => q.question.length > 34) || next[9];
$('dt-tomorrow').hidden = false; $('dt-tomorrow').querySelector('.dt-question').textContent = pick.question;
$('yesterday').hidden = false; $('yesterday').querySelector('ol').innerHTML = window.DailyTen.set(iso(-1)).map(q => `<li><strong>${E(q.question)}</strong><p><b>${E(q.options[q.correctIndex])}.</b> ${E(q.explanation)}</p></li>`).join('');

/* a repeating entry for any calendar; it is made here, in the browser */
$('dt-remind').hidden = false;
$('dt-add').onclick = () => {
  const [h, m] = ($('dt-time').value || '08:00').split(':'), d = new Date(); if (+h * 60 + +m <= d.getHours() * 60 + d.getMinutes()) d.setDate(d.getDate() + 1);
  const two = n => String(n).padStart(2, '0'), at = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${h}${m}00`, stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TheQuizRealm//Daily Ten//EN', 'BEGIN:VEVENT', `UID:daily-ten-${stamp}@thequizrealm.com`, `DTSTAMP:${stamp}`, `DTSTART:${at}`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:The Daily Ten', 'DESCRIPTION:Ten new questions: https://thequizrealm.com/daily.html', 'URL:https://thequizrealm.com/daily.html', 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:The Daily Ten is ready', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'text/calendar'})); a.download = 'daily-ten.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $('dt-added').textContent = 'Open the file daily-ten.ics and your calendar asks whether to add it.';
};
})();
