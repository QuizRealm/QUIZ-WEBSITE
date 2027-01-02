(function(){
  'use strict';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const engine=window.GameEngine;
  const favorites=[...document.querySelectorAll('.r-card .night-fav')];
  for(const button of favorites){
    const card=button.closest('.r-card');
    button.hidden=!engine;
    button.addEventListener('click',()=>engine.toggleFavorite(card.dataset.key));
  }
  const library=document.getElementById('library-grid');
  if(library){
    const cards=[...library.querySelectorAll('[data-title]')];let kind=library.dataset.kind||'all';
    const search=document.getElementById('game-search'),sort=document.getElementById('game-sort'),count=document.getElementById('library-count');
    const more=document.getElementById('library-more'),heading=document.getElementById('library-title');
    const limit=Number(library.dataset.limit)||Infinity;
    const params=new URLSearchParams(location.search);
    let expanded=params.get('show')==='all';
    function apply(){
      const saved=new Set(engine?.getUserSnapshot().favorites||[]);
      const query=(search?.value||'').toLowerCase().trim();
      const matches=cards.filter(c=>{
        const type=kind==='all'?c.dataset.kind!=='date':kind==='saved'?saved.has(c.dataset.key):c.dataset.kind===kind;
        return type&&(c.dataset.title+' '+c.dataset.tags).toLowerCase().includes(query);
      });
      const popular=more&&kind==='all'&&!query&&sort.value==='featured'&&matches.length>limit;
      matches.sort(sort?.value==='az'?(a,b)=>a.dataset.title.localeCompare(b.dataset.title):(a,b)=>Number(a.dataset.order)-Number(b.dataset.order));
      const visible=popular&&!expanded?matches.slice(0,limit):matches;
      const showing=new Set(visible);
      for(const c of cards)c.hidden=!showing.has(c);
      if(visible.some((c,i)=>library.children[i]!==c)){
        const fragment=document.createDocumentFragment();
        visible.forEach(c=>fragment.append(c));library.prepend(fragment);
      }
      if(more){
        more.hidden=!popular;
        more.setAttribute('aria-expanded',String(expanded));
        more.textContent=expanded?'Show fewer games':'See more games ('+(matches.length-limit)+')';
        heading.textContent=query?'Search results':popular&&!expanded?'Popular games':kind==='all'?'All games':document.querySelector('[data-filter][aria-pressed=true]')?.textContent||'Games';
      }
      count.textContent=(visible.length===matches.length?'':visible.length+' of ')+matches.length+(matches.length===1?' game':' games');
      document.getElementById('library-empty').hidden=visible.length>0;
    }
    more?.addEventListener('click',()=>{
      expanded=!expanded;
      const url=new URL(location.href);
      if(expanded)url.searchParams.set('show','all');else url.searchParams.delete('show');
      history.replaceState(null,'',url);
      apply();
    });
    function focusSearch(){
      if(location.hash==='#game-search')search?.focus();
    }
    window.addEventListener('hashchange',focusSearch);
    focusSearch();
    window.addEventListener('realm:progress',apply);
    search?.addEventListener('input',apply);sort?.addEventListener('change',apply);
    const filters=[...document.querySelectorAll('[data-filter]')];
    filters.forEach(button=>button.onclick=()=>{
      kind=button.dataset.filter;
      filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      for(const link of document.querySelectorAll('.qr-tabs a[href^="/categories.html"]')){
        if(location.pathname==='/categories.html'){
          const filter=new URL(link.href).searchParams.get('filter')||'all';
          if(kind===filter)link.setAttribute('aria-current','page');
          else link.removeAttribute('aria-current');
        }
      }
      const url=new URL(location.href);
      if(kind==='all')url.searchParams.delete('filter');else url.searchParams.set('filter',kind);
      history.replaceState(null,'',url);
      apply();
    });
    filters.find(button=>button.dataset.filter===params.get('filter'))?.click();apply();
  }
  function renderProgress(){
    if(!engine)return;const s=engine.getUserSnapshot();
    const saved=new Set(s.favorites);
    for(const button of favorites){
      const card=button.closest('.r-card'),active=saved.has(card.dataset.key);
      button.setAttribute('aria-pressed',String(active));
      button.setAttribute('aria-label',(active?'Remove from favorites · ':'Save ')+card.dataset.title);
      button.title=active?'Remove from favorites':'Save to favorites';
    }
    const picks=document.getElementById('saved-games');
    if(picks){
      const games=JSON.parse(document.getElementById('profile-library').textContent);
      const gameFor=h=>games.find(g=>h.key===g.key||(!h.key&&h.game===g.title));
      const link=(g,note='')=>'<a href="/'+esc(g.url)+'">'+esc(g.title)+'<small>'+esc(note||'Play again')+' →</small></a>';
      const list=games.filter(g=>saved.has(g.key));
      picks.innerHTML=list.length?list.map(g=>link(g,'Open')).join(''):'<p>Tap the heart on a game to keep it here.</p>';
      const best=new Map();
      for(const h of s.history){
        const g=gameFor(h);
        if(!g||h.accuracy===null||h.total<1)continue;
        if(!best.has(g)||best.get(g).accuracy<h.accuracy)best.set(g,h);
      }
      const highlights=document.getElementById('best-games');
      highlights.parentElement.hidden=!best.size;
      highlights.innerHTML=[...best].reverse().slice(0,6).map(([g,h])=>link(g,h.score+' / '+h.total+' · '+h.accuracy+'%')).join('');
      const form=document.querySelector('#nickname-form input');
      if(form!==document.activeElement)form.value=s.nickname;
    }
    const stats=document.getElementById('player-stats');
    if(stats)stats.innerHTML=[['Level',s.level],['Total XP',s.xp.toLocaleString()],['Games finished',s.stats.games],['Day streak',s.streak]].map(([label,value])=>`<div class="r-stat"><strong>${value}</strong><span>${label}</span></div>`).join('');
    const name=document.getElementById('player-name');if(name)name.textContent=s.nickname;
    const rank=document.getElementById('player-rank');if(rank)rank.textContent=`${s.rank} · ${s.nextLevelXP-s.xp} XP to level ${s.level+1}`;
    const level=document.getElementById('level-progress');if(level){level.style.width=`${(s.xp-s.levelStartXP)/(s.nextLevelXP-s.levelStartXP)*100}%`;level.parentElement.setAttribute('aria-valuenow',String(s.xp-s.levelStartXP));level.parentElement.setAttribute('aria-valuemax',String(s.nextLevelXP-s.levelStartXP));}
    const history=document.getElementById('game-history');
    if(history)history.innerHTML=s.history.length?`<table class="r-history"><thead><tr><th>Game</th><th>Result</th><th>XP</th><th>Date</th></tr></thead><tbody>${s.history.slice(-20).reverse().map(h=>`<tr><td>${esc(h.game)}</td><td>${h.accuracy===null?'Completed':h.score+'/'+h.total}</td><td>+${h.xp}</td><td>${new Date(h.timestamp).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</td></tr>`).join('')}</tbody></table>`:'<div class="r-empty"><h3>Your first game is waiting.</h3><p>Finish a round to start your history.</p><div class="r-actions"><a class="r-button" href="/daily.html">Try the Daily Ten</a></div></div>';
    const badges=document.getElementById('achievement-grid');if(badges)badges.innerHTML=engine.achievementProgress().map(b=>`<article class="r-badge ${b.unlocked?'unlocked':''}"><span class="r-badge-icon" aria-hidden="true">${b.unlocked?'✦':'◇'}</span><h3>${esc(b.title)}</h3><p>${esc(b.description)}</p><div class="r-progress" role="progressbar" aria-label="${esc(b.title)}" aria-valuemin="0" aria-valuemax="${b.goal}" aria-valuenow="${b.current}"><span style="width:${b.current/b.goal*100}%"></span></div><small>${b.unlocked?'Unlocked':b.current.toLocaleString()+' / '+b.goal.toLocaleString()}</small></article>`).join('');
    const daily=document.getElementById('daily-status');if(daily)daily.textContent=s.dailyDates.includes(engine.dailyKey())?'Today’s challenge is complete. Come back tomorrow for a new set, or replay for fun.':'Ten questions. One fresh set every day. Your first completion earns XP.';
  }
  renderProgress();window.addEventListener('realm:progress',renderProgress);
  const form=document.getElementById('nickname-form');if(form){form.addEventListener('submit',e=>{e.preventDefault();engine.setNickname(form.elements.nickname.value);document.getElementById('profile-message').textContent='Name saved.';});form.elements.nickname.value=engine.getUserSnapshot().nickname;}
  document.getElementById('export-progress')?.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([engine.exportData()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='quizrealm-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  document.getElementById('import-progress')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>1000000)throw new Error('Choose a backup smaller than 1 MB.');engine.importData(await f.text());document.getElementById('profile-message').textContent='Progress restored.';}catch(error){document.getElementById('profile-message').textContent=error.message;}e.target.value='';});
  const importLabel=document.querySelector('label[for="import-progress"]');if(importLabel){importLabel.tabIndex=0;importLabel.setAttribute('role','button');importLabel.classList.add('r-file-label');importLabel.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();document.getElementById('import-progress').click();}});}
  document.getElementById('reset-progress')?.addEventListener('click',()=>{document.getElementById('reset-confirm').hidden=false;});
  document.getElementById('reset-cancel')?.addEventListener('click',()=>{document.getElementById('reset-confirm').hidden=true;});
  document.getElementById('reset-yes')?.addEventListener('click',()=>{engine.reset();document.getElementById('reset-confirm').hidden=true;document.getElementById('profile-message').textContent='This browser’s progress has been reset.';});
  const dailyLinks=document.querySelectorAll('[data-daily]');if(dailyLinks.length){let done={};try{done=JSON.parse(localStorage.getItem('tqr:daily-done')||'{}')||{};}catch{}const today=new Date().toISOString().slice(0,10);dailyLinks.forEach(a=>{if(done[a.dataset.daily]===today){a.classList.add('is-done');a.setAttribute('aria-label',(a.querySelector('strong')||a).textContent+', played today');}});}
  const date=document.getElementById('daily-date');if(date)date.textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
  const timer=document.getElementById('daily-countdown');if(timer){const tick=()=>{const now=new Date();const next=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1);const seconds=Math.floor((next-now)/1000);timer.textContent=`${String(Math.floor(seconds/3600)).padStart(2,'0')}:${String(Math.floor(seconds%3600/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;};tick();setInterval(tick,1000);}
})();
