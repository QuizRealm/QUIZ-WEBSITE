/* Small shared kit for the newer arcade games: settings, saved bests, share and result panels. */
(function(){
  'use strict';
  const root=document.getElementById('play-new');if(!root)return;root.dataset.share='own';
  const slug=root.dataset.newGame,KEY='qr_game_'+slug;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{};}catch{}
  const keep=change=>{Object.assign(saved,change);try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}};
  const $=(q,el=root)=>el.querySelector(q),$$=(q,el=root)=>[...el.querySelectorAll(q)];
  const shuffle=(list,random=Math.random)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  // the same numbers for everyone on one day
  const seeded=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const today=()=>Math.floor(Date.now()/864e5);
  const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  const picks=(name,options,value)=>`<div class="ng-picks" role="group" aria-label="${esc(name)}">${options.map(([v,t])=>`<button type="button" data-${name}="${esc(v)}" aria-pressed="${String(v)===String(value)}">${esc(t)}</button>`).join('')}</div>`;
  function share(text){const el=$('#ng-shared');window.GameEngine?.share(text,'https://thequizrealm.com/'+slug+'.html').then(note=>{if(el)el.textContent=note||'';});}
  const begin=()=>window.GameEngine?.beginRound(document.querySelector('h1').textContent);
  const done=(score,total)=>window.GameEngine?.finishRound(document.querySelector('h1').textContent,score,total);
  // remembers which days a daily puzzle was finished, for the Daily Games page
  const logDay=result=>{keep({dayDone:{day:today(),result}});try{const d=new Set(JSON.parse(localStorage.getItem('qr_daily_days'))||[]);d.add(today());localStorage.setItem('qr_daily_days',JSON.stringify([...d].sort((a,b)=>a-b).slice(-400)));}catch{}};
  const buzz=ms=>{try{navigator.vibrate?.(ms);}catch{}};
  window.NG={root,slug,esc,$,$$,shuffle,seeded,today,clock,picks,share,begin,done,buzz,logDay,keep,get saved(){return saved;}};
})();
