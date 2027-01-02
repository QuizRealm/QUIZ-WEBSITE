/* Guess the Country from its outline: six tries, with distance and direction after each. */
(function(){
  'use strict';
  const plain=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,' ').trim();
  const rad=Math.PI/180;
  const km=(a,b)=>{const h=Math.sin((b[4]-a[4])*rad/2)**2+Math.cos(a[4]*rad)*Math.cos(b[4]*rad)*Math.sin((b[5]-a[5])*rad/2)**2;return 12742*Math.asin(Math.sqrt(h));};
  const ARROWS=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'],SIDES=['north','north east','east','south east','south','south west','west','north west'];
  const way=(a,b)=>{const d=(b[5]-a[5])*rad,y=Math.sin(d)*Math.cos(b[4]*rad),x=Math.cos(a[4]*rad)*Math.sin(b[4]*rad)-Math.sin(a[4]*rad)*Math.cos(b[4]*rad)*Math.cos(d);return Math.round(((Math.atan2(y,x)/rad+360)%360)/45)%8;};
  if(typeof module!=='undefined'&&module.exports){module.exports={km,way,plain};return;}
  const {root,$,$$,picks,keep,seeded,today,share,begin,done,buzz,esc,logDay}=window.NG,ALL=window.COUNTRY_SHAPES,TRIES=6;
  const order=()=>{const n=ALL.length,a=ALL.map((_,i)=>i),r=seeded(2027);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const ofToday=()=>order()[today()%ALL.length],lookup=new Map();
  ALL.forEach((c,i)=>[c[0],...c[3]].forEach(n=>lookup.set(plain(n),i)));
  let mode='daily',at,tries,hints,over,area=window.NG.saved.area||'All';const seen=[];
  function start(next){
    mode=next;
    if(mode==='daily'){at=ofToday();const d=window.NG.saved.daily;({tries,hints,over}=d?.day===today()?{tries:[...d.tries],hints:d.hints,over:d.over}:{tries:[],hints:0,over:false});}
    else{const pool=ALL.map((_,i)=>i).filter(i=>(area==='All'||ALL[i][1]===area)&&!seen.includes(i)&&i!==ofToday());at=pool[Math.floor(Math.random()*pool.length)]??0;seen.push(at);if(seen.length>20)seen.shift();tries=[];hints=0;over=false;}
    begin();draw();
  }
  const store=()=>{if(mode!=='daily')return;keep({daily:{day:today(),tries,hints,over}});if(over)logDay(over==='won'?`${tries.length} of ${TRIES} guesses`:'Not this time');};
  const row=i=>{const c=ALL[i],t=ALL[at],d=Math.round(km(c,t)),p=i===at?100:Math.max(0,Math.min(99,Math.round(100-d/200)));return `<li class="${i===at?'hit':''}"><span>${esc(c[0])}</span><small>${i===at?'Correct':d.toLocaleString('en')+' km'}</small><b aria-label="${i===at?'correct':SIDES[way(c,t)]}">${i===at?'🎉':ARROWS[way(c,t)]}</b><i style="--p:${p}%"></i></li>`;};
  function draw(){
    const c=ALL[at],areas=['All',...new Set(ALL.map(x=>x[1]))].sort((a,b)=>a==='All'?-1:a.localeCompare(b));
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('mode',[['daily','Today’s country'],['free','Keep playing']],mode)}
      ${mode==='free'?`<label class="gc-area">Part of the world<select class="r-select" id="gc-area">${areas.map(a=>`<option ${a===area?'selected':''}>${a}</option>`).join('')}</select></label>`:''}
      <div class="gc-shape"><svg viewBox="0 0 500 500" role="img" aria-label="${over?'Outline of '+esc(c[0]):'Outline of the mystery country'}"><path d="${c[6]}"/></svg></div>
      ${hints?`<p class="gc-hints">It is in <b>${c[1]}</b>.${hints>1?` The capital is <b>${esc(c[2])}</b>.`:''}</p>`:''}
      ${over?'':`<form class="gc-form" autocomplete="off"><div><input class="r-search" id="gc-in" aria-label="Name a country" placeholder="Name a country" autocapitalize="words" autocorrect="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="gc-list"><ul id="gc-list" role="listbox" hidden></ul></div><button class="r-button">Guess</button></form>`}
      <p class="ng-say" id="gc-say" role="status">${over?'':`${TRIES-tries.length} ${TRIES-tries.length===1?'guess':'guesses'} left.${tries.length?' The arrow points to the answer.':''}`}</p>
      <ol class="gc-tries">${tries.map(row).join('')}</ol>
      ${over?'':`<div class="ng-tools"><button type="button" id="gc-hint" ${hints>1?'disabled':''}>${hints?'Show the capital':'Show the continent'}</button><button type="button" id="gc-skip">Give up</button></div>`}</section>`;
    $$('[data-mode]').forEach(b=>b.onclick=()=>start(b.dataset.mode));const ar=$('#gc-area');if(ar)ar.onchange=()=>{area=ar.value;keep({area});seen.length=0;start('free');};
    if(over)return end();
    const box=$('#gc-in'),list=$('#gc-list');let pick=-1;
    const show=()=>{const q=plain(box.value),found=q.length<1?[]:ALL.map((x,i)=>[i,[x[0],...x[3]].map(plain)]).filter(([i,n])=>!tries.includes(i)&&n.some(t=>t.startsWith(q)||t.includes(' '+q))).slice(0,6);pick=-1;list.hidden=!found.length;box.setAttribute('aria-expanded',String(!!found.length));list.innerHTML=found.map(([i])=>`<li role="option" data-k="${i}">${esc(ALL[i][0])}</li>`).join('');};
    box.oninput=show;list.onpointerdown=e=>{const li=e.target.closest('[data-k]');if(li){e.preventDefault();guess(Number(li.dataset.k));}};
    box.onkeydown=e=>{const li=[...list.children];if(!/^Arrow(Up|Down)$/.test(e.key)||!li.length)return;e.preventDefault();pick=(pick+(e.key==='ArrowDown'?1:li.length-1)+(pick<0&&e.key==='ArrowUp'?1:0))%li.length;li.forEach((x,i)=>x.setAttribute('aria-selected',String(i===pick)));};
    $('form').onsubmit=e=>{e.preventDefault();const li=[...list.children],chosen=pick>=0?Number(li[pick].dataset.k):lookup.get(plain(box.value))??(li.length===1?Number(li[0].dataset.k):undefined);if(chosen===undefined)return void($('#gc-say').textContent=box.value.trim()?'Pick a country from the list.':'Type the name of a country.');guess(chosen);};
    $('#gc-hint').onclick=()=>{hints++;store();draw();};$('#gc-skip').onclick=()=>{over='lost';store();done(0,TRIES);draw();};
  }
  function guess(i){
    if(tries.includes(i))return void($('#gc-say').textContent='You already tried that one.');
    tries.push(i);if(i===at){over='won';done(TRIES-tries.length+1,TRIES);buzz(30);}else if(tries.length>=TRIES){over='lost';done(0,TRIES);}store();draw();if(!over&&matchMedia('(hover:hover)').matches)$('#gc-in').focus({preventScroll:true});
  }
  function end(){
    const c=ALL[at],won=over==='won',e=document.createElement('div');e.className='ng-end';
    e.innerHTML=`<h2 tabindex="-1">${won?'Yes, it’s ':'It was '}${esc(c[0])}</h2><p>${c[1]}. Capital: ${esc(c[2])}.${won?` You needed ${tries.length} ${tries.length===1?'guess':'guesses'}.`:''}</p><button class="r-button" id="gc-next">${mode==='daily'?'Play another country':'Next country'}</button><button class="r-button secondary" id="gc-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('#gc-say').before(e);$('#gc-next').onclick=()=>start('free');
    $('#gc-share').onclick=()=>share(`Guess the Country${mode==='daily'?' (today)':''}: ${won?tries.length:'X'}/${TRIES}\n${tries.map(i=>{const p=i===at?5:Math.max(0,Math.min(4,Math.floor((100-km(ALL[i],c)/200)/20)));return '🟩'.repeat(p)+'⬛'.repeat(5-p)+(i===at?'🎉':ARROWS[way(ALL[i],c)]);}).join('\n')}\nCan you get it?`);
  }
  start(new URLSearchParams(location.search).get('play')==='free'?'free':'daily');
})();
