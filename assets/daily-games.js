/* Daily Games: what is new today, what you have finished, and how many days in a row. Everything is read from this device. */
(function(){
  'use strict';
  const root=document.getElementById('daily-app');if(!root)return;root.dataset.share='own';
  const DAY=864e5,today=()=>Math.floor(Date.now()/DAY),read=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch{return{};}};
  const state=()=>{
    const t=today(),e=window.GameEngine,s=e?.getUserSnapshot?.()||{},dates=s.dailyDates||[],top=read('qr_top10')['day-'+t],of=slug=>{const d=read('qr_game_'+slug).dayDone;return d?.day===t?d.result:'';};
    return{ten:dates.includes(e?.dailyKey?.())?'Finished':'',top:top?.over?`${top.found.length} of 10`:'',country:of('guess-the-country'),sudoku:of('sudoku'),words:of('word-search'),dates,half:top&&!top.over?'Started':''};
  };
  function streak(s){
    const days=new Set(Array.isArray(read('qr_daily_days'))?read('qr_daily_days'):[]);s.dates.forEach(d=>{const n=Math.floor(Date.parse(d+'T00:00:00Z')/DAY);if(n)days.add(n);});
    if(['ten','top','country','sudoku','words'].some(k=>s[k]))days.add(today());let n=0,d=days.has(today())?today():today()-1;while(days.has(d)){n++;d--;}return n;
  }
  function draw(){
    const s=state(),keys=['ten','top','country','sudoku','words'],done=keys.filter(k=>s[k]).length,n=streak(s);
    root.querySelector('.dg-sum').innerHTML=`<div><strong>${done} of 5</strong><small>finished today</small></div><div><strong>${n}</strong><small>${n===1?'day':'days'} in a row</small></div><div><strong id="dg-clock"></strong><small>until new puzzles</small></div>`;
    root.querySelectorAll('[data-g]').forEach(c=>{const r=s[c.dataset.g];c.classList.toggle('done',!!r);c.querySelector('em').textContent=r||(c.dataset.g==='top'&&s.half)||'Not played yet';c.querySelector('b').textContent=r?'See it again':'Play';});
    const share=root.querySelector('#dg-share');share.hidden=!done;share.onclick=()=>window.GameEngine?.share(`Daily Games: ${done} of 5 finished${n>1?`, ${n} days in a row`:''}.\n${keys.map(k=>s[k]?'🟩':'⬛').join('')}\nToday’s puzzles:`,'https://thequizrealm.com/daily-games.html').then(t=>{root.querySelector('#dg-said').textContent=t||'';});
  }
  const now=new Date();root.querySelector('.dg-date').textContent=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
  let day=today();const tick=()=>{if(today()!==day){day=today();location.reload();return;}const left=(today()+1)*DAY-Date.now(),el=document.getElementById('dg-clock');if(el)el.textContent=[left/36e5,left/6e4%60,left/1e3%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':');};
  draw();tick();setInterval(tick,1000);addEventListener('pageshow',e=>{if(e.persisted)draw();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();});
})();
