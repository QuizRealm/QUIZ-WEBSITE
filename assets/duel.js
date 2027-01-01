(function(){
  'use strict';const root=document.getElementById('duel-app');if(!root)return;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let names=['Player one','Player two'],scores=[0,0],questions=[],turn=0,timed=false,timer=null,clock=null,locked=false,attemptId='';
  // wins and played run across rematches; first is the player who starts this duel.
  let wins=[0,0],played=0,first=0,tie=null;const seen=new Set();
  const levels=[['easy','Easy'],['medium','Medium'],['hard','Hard']];
  let level=levels.some(([id])=>id===new URLSearchParams(location.search).get('level'))?new URLSearchParams(location.search).get('level'):'easy';
  const who=()=>(turn+first)%2;
  const focusMode=on=>document.body.classList.toggle('rd-playing',on);

  let topic=new URLSearchParams(location.search).get('category'),results=[[],[]];
  const hub='<a class="rd-hub" href="/duel-games.html">Explore all two-player games →</a>';
  const picks=[['mixed','Mixed'],['geography','Geography'],['food','Food'],['history','History'],['science','Science']];
  function setup(){
    focusMode(false);
    root.innerHTML=`<form class="r-game-card" id="duel-settings">
      <h2>Choose your players</h2>
      <div class="rd-players">${names.map((name,i)=>`<label class="rd-seat" for="duel-p${i+1}"><span><b aria-hidden="true">${i+1}</b>Player ${i?'two':'one'}</span><input class="r-search" id="duel-p${i+1}" maxlength="20" value="${esc(name)}" autocomplete="off"></label>`).join('')}</div>
      <fieldset class="rd-picks"><legend>Pick a topic</legend>${picks.map(([id,name])=>`<button type="button" data-topic="${id}" aria-pressed="false">${name}</button>`).join('')}<button type="button" data-more aria-pressed="false">More</button></fieldset>
      <label class="rd-topic" for="duel-topic" hidden>All topics<select class="r-select" id="duel-topic"></select></label>
      <fieldset class="rd-levels"><legend class="sr-only">Level</legend>${levels.map(([id,name])=>`<label><input type="radio" name="duel-level" value="${id}" ${id===level?'checked':''}><span>${name}</span></label>`).join('')}</fieldset>
      <label class="rd-timer"><input type="checkbox" id="duel-timed" ${timed?'checked':''}>15 seconds per question</label>
      <div role="alert" id="duel-error"></div>
      <button class="r-button" type="submit">Start the duel <span aria-hidden="true">→</span></button>
      ${hub}</form>`;
    window.RealmRounds.fill(root.querySelector('#duel-topic'),topic);
    const select=root.querySelector('#duel-topic'),all=root.querySelector('.rd-topic'),more=root.querySelector('[data-more]');
    const sync=open=>{
      const listed=picks.some(([id])=>id===select.value);
      if(open!==undefined)all.hidden=!open;else if(!listed)all.hidden=false;
      root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(all.hidden&&b.dataset.topic===select.value)));
      more.setAttribute('aria-pressed',String(!all.hidden));
    };
    root.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{select.value=b.dataset.topic;sync(false);});
    more.onclick=()=>{sync(true);select.focus();};
    sync();
    root.querySelectorAll('input.r-search').forEach(input=>input.onfocus=()=>input.select());
    root.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const before=names.join('\n');
      names=names.map((_,i)=>root.querySelector('#duel-p'+(i+1)).value.trim()||(i?'Player two':'Player one'));
      if(names.join('\n')!==before){wins=[0,0];played=0;}
      level=root.querySelector('[name=duel-level]:checked').value;
      timed=root.querySelector('#duel-timed').checked;
      topic=root.querySelector('#duel-topic').value;
      begin();
    };
  }
  // Fresh questions for this visit. A topic starts over only when it runs out.
  function draw(count){
    const list=[];
    const collect=()=>{for(let i=0;i<40&&list.length<count;i++)for(const q of window.RealmRounds.get(topic,level))if(list.length<count&&!seen.has(q.question)){seen.add(q.question);list.push(q);}};
    collect();
    if(list.length<count){seen.clear();list.forEach(q=>seen.add(q.question));collect();}
    return list;
  }
  function begin(){
    questions=draw(10);
    if(questions.length!==10){
      if(!root.querySelector('form'))setup();
      root.querySelector('#duel-error').textContent='Choose another topic for a full round.';
      return;
    }
    window.GameEngine?.trackEvent('game_start',{game_name:'Same-Device Duel',category_id:topic,game_type:'duel'});
    scores=[0,0];results=[[],[]];turn=0;tie=null;first=played%2;attemptId='duel-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    focusMode(true);ready();
  }
  function clear(){clearTimeout(timer);clearInterval(clock);}
  function board(){
    return `<div class="rd-players rd-board" aria-label="Scoreboard">${names.map((name,i)=>`
      <div class="rd-seat rd-score" ${i===who()?'aria-current="true"':''}>
        <span><b aria-hidden="true">${i+1}</b><em>${esc(name)}</em></span>
        <strong>${scores[i]}</strong>
        <div class="rd-dots" aria-hidden="true">${Array.from({length:5},(_,k)=>results[i][k]?`<i class="${results[i][k]==='✓'?'hit':'miss'}">${results[i][k]}</i>`:'<i></i>').join('')}</div>
      </div>`).join('')}</div>`;
  }
  function ready(){
    clear();locked=true;
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff">
      <span class="r-eyebrow">${played?`Duel ${played+1}`:'Five questions each'}</span>
      <h2>${esc(names[who()])} goes first.</h2>${board()}
      <p>${timed?'You have 15 seconds for each question.':'No timer. Take your time.'}</p>
      <button class="r-button" id="duel-ready">I’m ready <span aria-hidden="true">→</span></button></section>`;
    root.querySelector('button').onclick=question;root.querySelector('button').focus();
    root.scrollIntoView({block:'nearest'});
  }
  function question(){
    clear();locked=false;const q=questions[turn];
    root.innerHTML=`<section class="r-game-card rd-play" data-seat="${who()+1}">${board()}
      <div class="r-game-status"><span>${esc(names[who()])}, ${tie?'tie-breaker':`question ${Math.floor(turn/2)+1} of 5`}</span><span id="duel-clock">${timed?'15 seconds':''}</span></div>
      ${timed?'<div class="rd-time" aria-hidden="true"><i></i></div>':''}
      <h2 class="r-question" tabindex="-1">${esc(q.question)}</h2>
      <div class="r-options">${q.options.map((text,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(text)}</span></button>`).join('')}</div>
      <div id="duel-feedback" aria-live="polite"></div></section>`;
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));root.querySelector('h2').focus({preventScroll:true});
    window.scrollTo({top:0});
    if(timed){const until=performance.now()+15000;clock=setInterval(()=>{const el=root.querySelector('#duel-clock');if(el)el.textContent=Math.max(0,Math.ceil((until-performance.now())/1000))+' seconds';},200);timer=setTimeout(()=>answer(-1),15000);}
  }
  function answer(choice){
    if(locked)return;locked=true;clear();
    const q=questions[turn],p=who(),correct=choice===q.correctIndex;
    if(tie)tie[p]=correct?1:0;
    else{results[p].push(correct?'✓':'×');if(correct)scores[p]++;}
    root.querySelector('.rd-time')?.classList.add('stop');
    root.querySelector('.rd-board').outerHTML=board();
    root.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;if(i===q.correctIndex){b.classList.add('correct');b.querySelector('small').textContent='✓';}else if(i===choice){b.classList.add('wrong');b.querySelector('small').textContent='×';}});
    try{navigator.vibrate?.(correct?30:[50,40,50]);}catch{}
    turn++;
    const pairDone=turn%2===0,tieWon=tie&&pairDone&&tie[0]!==tie[1],over=tie?tieWon:turn===10;
    const feedback=root.querySelector('#duel-feedback');feedback.className='r-feedback '+(correct?'good':'bad');
    feedback.innerHTML=`<p><strong>${correct?(tie?'Correct!':'Correct! One point.'):choice<0?'Time’s up.':'Not this time.'}</strong> ${correct?'':`The answer is ${esc(q.options[q.correctIndex])}.`}</p>
      ${over?'':`<p class="rd-pass">Pass the phone to <b>${esc(names[who()])}</b>.</p>`}
      <button class="r-button" id="duel-next">${over?'See the result':`${esc(names[who()])}, tap when ready`} <span aria-hidden="true">→</span></button>`;
    feedback.querySelector('button').onclick=e=>{
      if(!e.currentTarget.isConnected)return;
      if(over){scores[0]===scores[1]&&!tie?tied():finish();return;}
      if(tie&&pairDone){tie=[null,null];}
      if(turn>=questions.length)questions.push(...draw(2));
      question();
    };
    feedback.querySelector('button').focus({preventScroll:true});feedback.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function tied(){
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff">
      <span class="r-eyebrow">${scores[0]} to ${scores[1]}</span>
      <h2>It’s a tie!</h2>${board()}
      <p>One question each. If only one of you gets it right, that player wins.</p>
      <div class="rd-again"><button class="r-button" id="duel-tie">Play the tie-breaker</button><button class="r-button secondary" id="duel-draw">Call it a draw</button></div></section>`;
    root.querySelector('#duel-tie').onclick=()=>{const more=draw(2);if(more.length<2){finish();return;}questions.push(...more);tie=[null,null];question();};
    root.querySelector('#duel-draw').onclick=finish;
    root.querySelector('#duel-tie').focus();
  }
  function confetti(seat){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return '';
    const colors=[seat?'#ff987c':'#64e5cb','#ffcc58','#fff8e9'];
    return `<div class="rd-confetti" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${colors[i%3]};animation-delay:${(i%9)*70}ms;--spin:${i%2?'':'-'}${200+i*17}deg"></i>`).join('')}</div>`;
  }
  function finish(){
    clear();
    window.GameEngine?.completeGame('Same-Device Duel',scores[0]+scores[1],10,{attemptId,scored:false});
    const final=tie||scores,level_=level==='easy'?'':levels.find(([id])=>id===level)[1].toLowerCase()+' ';
    const draw=final[0]===final[1],winner=final[0]>final[1]?0:1;
    played++;if(!draw)wins[winner]++;
    const label=topic&&topic!=='mixed'&&typeof CATEGORY_CONFIG!=='undefined'&&CATEGORY_CONFIG[topic]?.label||'Mixed trivia';
    const row=i=>results[i].map(x=>`<i class="${x==='✓'?'hit':'miss'}">${x}</i>`).join('');
    root.innerHTML=`<section class="r-game-card r-result-card rd-final">${draw?'':confetti(winner)}
      <span class="r-eyebrow">${esc(label)} duel</span>
      <h2 tabindex="-1">${draw?'It’s a draw.':esc(names[winner])+' wins!'}</h2>
      <div class="r-stat-grid rd-versus">${names.map((name,i)=>`<div class="r-stat rd-seat ${!draw&&i===winner?'won':''}"><strong>${scores[i]}</strong><span>${esc(name)}</span><div class="rd-dots" aria-hidden="true">${row(i)}</div></div>`).join('')}</div>
      ${tie?'<p class="rd-series">Won on the tie-breaker</p>':''}
      ${played>1?`<p class="rd-series">Duels won: <b>${esc(names[0])} ${wins[0]}</b>, <b>${esc(names[1])} ${wins[1]}</b></p>`:''}
      <div class="rd-again"><button class="r-button" id="duel-again">${played>1?'Play again':'Rematch'}</button><button class="r-button secondary" id="duel-share" data-share>Share result</button></div>
      <p id="duel-shared" role="status"></p>
      <button class="rd-change" id="duel-change">Change players, topic or level</button>
      <a class="rd-nextgame" href="/tic-tac-toe-trivia.html"><span class="rd-nextart" aria-hidden="true">XO</span><span><small>Next game for two</small><strong>Tic-Tac-Toe Trivia</strong>Answer to claim a square</span></a>
      ${hub}</section>`;
    root.querySelector('#duel-share').onclick=async()=>{
      const squares=i=>results[i].map(x=>x==='✓'?'🟩':'🟥').join('');
      const text=`${draw?`${names[0]} and ${names[1]} drew ${scores[0]} to ${scores[1]}`:`${names[winner]} beat ${names[1-winner]} ${scores[winner]} to ${scores[1-winner]}${tie?' on a tie-breaker':''}`} in a ${level_}${label} duel.\n${squares(0)}\n${squares(1)}\nPlay someone:`;
      const query=new URLSearchParams();if(topic&&topic!=='mixed')query.set('category',topic);if(level!=='easy')query.set('level',level);
      root.querySelector('#duel-shared').textContent=await window.GameEngine?.share(text,'https://thequizrealm.com/duel.html'+(query.size?'?'+query:''))||'';
    };
    root.querySelector('#duel-again').onclick=begin;
    root.querySelector('#duel-change').onclick=()=>{setup();root.querySelector('.rd-picks button').focus();};
    window.scrollTo({top:0});root.querySelector('#duel-again').focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||locked||!/^[1-4]$/.test(e.key))return;
    if(root.querySelector('[data-answer]'))answer(Number(e.key)-1);
  });
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!locked&&root.querySelector('[data-answer]'))question();});
  setup();
})();
