/* Name the Top 10: one list a day, ten places, five lives. */
(function(){
  'use strict';
  const root=document.getElementById('top10-app'),LISTS=window.TOP10_LISTS;if(!root||!LISTS)return;root.dataset.share='own';
  const {esc,find,same,share,lives,plain}=window.ListGames;
  const LIVES=5,HINTS=2,DAY=864e5,KEY='qr_top10',FIRST=Date.UTC(2027,0,2)/DAY;
  const today=()=>Math.floor(Date.now()/DAY),at=day=>LISTS[((day-FIRST)%LISTS.length+LISTS.length)%LISTS.length];
  let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{};}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}};
  let list,day=null,found,missed,hints,over,clock=null,begun=false;
  const slot=()=>day===null?list.id:'day-'+day;

  function open(next,onDay=null){
    clearInterval(clock);list=next;day=onDay;begun=false;
    const old=saved[slot()];
    ({found,missed,hints,over}=old&&(day!==null||!old.over)?{found:[...old.found],missed:[...old.missed],hints:[...old.hints],over:old.over}:{found:[],missed:[],hints:[],over:false});
    draw();if(over)finish(false);
  }
  const store=()=>{saved[slot()]={found,missed,hints,over};for(const k of Object.keys(saved))if(k.startsWith('day-')&&Number(k.slice(4))<today()-40)delete saved[k];keep();};
  function row([name,detail],i){
    const got=found.includes(i),show=got||over;
    return `<li class="${got?'got':over?'missed':''}"><b>${i+1}</b><span>${show?`<strong>${esc(name)}</strong><small>${esc(detail)}</small>`:hints.includes(i)?`<em>${esc(name.replace(/^The /,'')[0])}…</em>`:'<i></i>'}</span></li>`;
  }
  function draw(){
    root.innerHTML=`<section class="lg-card">
      <div class="lg-top"><span>${day===null?'Extra list':`Daily list #${day-FIRST+1}`} · ${esc(list.group)}</span>${lives(LIVES-missed.length,LIVES)}</div>
      <h2 tabindex="-1">${esc(list.title)}</h2><p class="lg-hint">${esc(list.hint)}</p>
      <form class="lg-form" autocomplete="off"><input class="r-search" id="top10-guess" maxlength="60" aria-label="Your guess" placeholder="Type a guess" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="r-button" type="submit">Guess</button></form>
      <p class="lg-say" id="top10-say" role="status">${found.length||missed.length?`${found.length} of 10 found.`:'Any order. Small spelling mistakes are fine.'}</p>
      <ol class="lg-board ten">${list.rows.map(row).join('')}</ol>
      <div class="lg-tools"><button type="button" id="top10-hint">First letter (${HINTS-hints.length} left)</button><button type="button" id="top10-end">Give up</button></div>
      <p class="lg-basis">${esc(list.basis)}.</p></section><div id="top10-more"></div>`;
    const form=root.querySelector('form'),input=root.querySelector('#top10-guess');
    form.onsubmit=e=>{e.preventDefault();guess(input.value);input.value='';if(!over)input.focus();};
    const hint=root.querySelector('#top10-hint');hint.disabled=hints.length>=HINTS;
    hint.onclick=()=>{const hidden=list.rows.map((_,i)=>i).filter(i=>!found.includes(i)&&!hints.includes(i));if(!hidden.length||hints.length>=HINTS)return;hints.push(hidden[Math.floor(Math.random()*hidden.length)]);store();draw();root.querySelector('#top10-guess').focus();};
    root.querySelector('#top10-end').onclick=()=>end();
    more();
  }
  const say=(text,tone='')=>{const el=root.querySelector('#top10-say');el.textContent=text;el.className='lg-say '+tone;};
  function guess(text){
    if(over||!plain(text))return;
    if(!begun){begun=true;window.GameEngine?.beginRound('Name the Top 10');}
    const names=[...list.rows,...list.near].map(([name,,also])=>[name,...also]);
    let i=find(text,names,false);
    // two rows can share a short name (two presidents called Adams): give the one still hidden
    if(found.includes(i)){const other=names.findIndex((n,k)=>k<10&&!found.includes(k)&&n.some(x=>same(x,text)));if(other>=0)i=other;}
    if(i>=10){const [name,note]=list.near[i-10];return say(/^\d/.test(note)?`So close. ${name} is ${note}. No life lost.`:`${name}: ${note}. No life lost.`,'near');}
    if(found.includes(i))return say(`You already have ${list.rows[i][0]}.`,'near');
    if(i>=0){
      found.push(i);store();
      const li=root.querySelectorAll('.lg-board li')[i];li.outerHTML=row(list.rows[i],i);root.querySelectorAll('.lg-board li')[i].classList.add('new');
      say(`Yes! ${list.rows[i][0]} is number ${i+1}.`,'good');try{navigator.vibrate?.(25);}catch{}
      if(found.length===10)end();return;
    }
    if(missed.some(m=>same(m,text)))return say('You already tried that.','near');
    missed.push(text.trim().slice(0,60));store();
    root.querySelector('.lg-lives').outerHTML=lives(LIVES-missed.length,LIVES);
    say(`${text.trim().slice(0,60)} is not in the top ten.`,'bad');try{navigator.vibrate?.([40,40,40]);}catch{}
    if(missed.length>=LIVES)end();
  }
  function end(){over=true;store();if(day!==null)try{const d=new Set(JSON.parse(localStorage.getItem('qr_daily_days'))||[]);d.add(day);localStorage.setItem('qr_daily_days',JSON.stringify([...d].sort((a,b)=>a-b).slice(-400)));}catch{}if(begun)window.GameEngine?.finishRound('Name the Top 10',found.length,10);finish(true);}
  function finish(fresh){
    const n=found.length,best=n===10?'A perfect ten!':n>=8?'So close to perfect.':n>=5?'A solid list.':'A tough one.';
    root.querySelector('.lg-form').outerHTML=`<div class="lg-end"><strong>${n}<small>/10</small></strong><p>${best}</p><button class="r-button" id="top10-share">Challenge a friend</button><p id="top10-shared" role="status"></p>${day===null?'':'<p class="lg-next">Next list in <b id="top10-clock"></b></p>'}</div>`;
    root.querySelector('.lg-tools').remove();say(missed.length?'Wrong guesses: '+missed.join(', '):'');
    root.querySelector('.lg-board').innerHTML=list.rows.map(row).join('');
    root.querySelector('#top10-share').onclick=()=>share(`Name the Top 10${day===null?'':' #'+(day-FIRST+1)}: ${list.title}\n${list.rows.map((_,i)=>found.includes(i)?'🟩':'⬛').join('')} ${n}/10\nCan you beat it?`,'https://thequizrealm.com/name-the-top-10.html'+(day===null?'?list='+list.id:''),root.querySelector('#top10-shared'));
    if(day!==null){
      const tick=()=>{const left=Math.max(0,(today()+1)*DAY-Date.now()),el=root.querySelector('#top10-clock');if(!el||day!==today()){clearInterval(clock);if(el)el.parentNode.innerHTML='<a href="/name-the-top-10.html">A new list is ready →</a>';return;}el.textContent=[left/36e5,left/6e4%60,left/1e3%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');};
      tick();clock=setInterval(tick,1000);
    }
    more();if(fresh){root.querySelector('.lg-card h2').focus({preventScroll:true});root.scrollIntoView({block:'start'});}
  }
  /* the lists that came before today's, so there is always something more to play */
  function more(){
    const earlier=Array.from({length:Math.floor(LISTS.length/2)},(_,i)=>at(today()-1-i));
    root.querySelector('#top10-more').innerHTML=`<section class="lg-more"><h2>${day===null?'More lists':'Play more lists'}</h2>${day===null?'<p><button type="button" class="r-button" data-list="">Back to today’s list</button></p>':''}<div>${earlier.map(l=>{const s=saved[l.id];return `<button type="button" data-list="${l.id}" ${l===list?'aria-current="true"':''}><small>${esc(l.group)}</small>${esc(l.title)}${s?.over?`<em>${s.found.length}/10</em>`:''}</button>`;}).join('')}</div></section>`;
    root.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{b.dataset.list?open(LISTS.find(l=>l.id===b.dataset.list)):open(at(today()),today());root.scrollIntoView({block:'start'});root.querySelector('.lg-card h2').focus({preventScroll:true});});
  }
  const wanted=LISTS.find(l=>l.id===new URLSearchParams(location.search).get('list'));
  wanted&&wanted!==at(today())?open(wanted):open(at(today()),today());
})();
