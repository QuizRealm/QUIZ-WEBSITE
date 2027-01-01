(function(){
  'use strict';const root=document.getElementById('duel-app');if(!root)return;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let names=['Player one','Player two'],scores=[0,0],questions=[],turn=0,timed=false,timer=null,clock=null,locked=false,attemptId='';

  let topic=new URLSearchParams(location.search).get('category'),results=[[],[]];
  const hub='<a class="rd-hub" href="/duel-games.html">Explore all two-player games →</a>';
  const picks=[['mixed','Mixed'],['geography','Geography'],['food','Food'],['history','History'],['science','Science']];
  function setup(){
    root.innerHTML=`<form class="r-game-card" id="duel-settings">
      <h2>Choose your players</h2>
      <div class="rd-players">${names.map((name,i)=>`<label class="rd-seat" for="duel-p${i+1}"><span><b aria-hidden="true">${i+1}</b>Player ${i?'two':'one'}</span><input class="r-search" id="duel-p${i+1}" maxlength="20" value="${esc(name)}" autocomplete="off"></label>`).join('')}</div>
      <fieldset class="rd-picks"><legend>Pick a topic</legend>${picks.map(([id,name])=>`<button type="button" data-topic="${id}" aria-pressed="false">${name}</button>`).join('')}<button type="button" data-more aria-pressed="false">More</button></fieldset>
      <label class="rd-topic" for="duel-topic" hidden>All topics<select class="r-select" id="duel-topic"></select></label>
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
      names=names.map((_,i)=>root.querySelector('#duel-p'+(i+1)).value.trim()||(i?'Player two':'Player one'));
      timed=root.querySelector('#duel-timed').checked;
      topic=root.querySelector('#duel-topic').value;
      begin();
    };
  }
  function begin(){
    questions=window.RealmRounds.get(topic);
    if(questions.length!==10){
      if(!root.querySelector('form'))setup();
      root.querySelector('#duel-error').textContent='Choose another topic for a full round.';
      return;
    }
    window.GameEngine?.trackEvent('game_start',{game_name:'Same-Device Duel',category_id:topic,game_type:'duel'});
    scores=[0,0];results=[[],[]];turn=0;attemptId='duel-'+Date.now()+'-'+Math.random().toString(36).slice(2);handoff();
  }
  function clear(){clearTimeout(timer);clearInterval(clock);}
  function board(){
    return `<div class="rd-players" aria-label="Scoreboard">${names.map((name,i)=>`
      <div class="rd-seat rd-score" ${i===turn%2?'aria-current="true"':''}>
        <span><b aria-hidden="true">${i+1}</b>${esc(name)}</span>
        <strong>${scores[i]}<small> / 5</small></strong>
        <div class="rd-dots" aria-hidden="true">${Array.from({length:5},(_,k)=>`<i>${results[i][k]||'·'}</i>`).join('')}</div>
      </div>`).join('')}</div>`;
  }
  function handoff(){
    clear();locked=true;
    if(turn>=questions.length){finish();return;}
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff">
      <span class="r-eyebrow">Round ${Math.floor(turn/2)+1} / 5</span>
      <h2>Over to ${esc(names[turn%2])}.</h2>${board()}
      <p>${timed?'Your 15 seconds start when you’re ready.':'Take your time. No timer this round.'}</p>
      <button class="r-button" id="duel-ready">I’m ready <span aria-hidden="true">→</span></button></section>`;
    root.querySelector('button').onclick=question;root.querySelector('button').focus();
  }
  function question(){
    locked=false;const q=questions[turn];root.innerHTML=`<section class="r-game-card"><div class="r-game-status"><span>${esc(names[turn%2])} · Question ${Math.floor(turn/2)+1} / 5</span><span id="duel-clock">${timed?'15 seconds':'Take your time'}</span></div><h2 class="r-question" tabindex="-1">${esc(q.question)}</h2><div class="r-options">${q.options.map((text,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(text)}</span></button>`).join('')}</div><div id="duel-feedback" aria-live="polite"></div></section>`;
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));root.querySelector('h2').focus();
    if(timed){const until=performance.now()+15000;clock=setInterval(()=>{const el=root.querySelector('#duel-clock');if(el)el.textContent=Math.max(0,Math.ceil((until-performance.now())/1000))+' seconds';},200);timer=setTimeout(()=>answer(-1),15000);}
  }
  function answer(choice){if(locked)return;locked=true;clear();const q=questions[turn],correct=choice===q.correctIndex;results[turn%2].push(correct?'✓':'×');if(correct)scores[turn%2]++;root.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;if(i===q.correctIndex){b.classList.add('correct');b.querySelector('small').textContent='✓';}else if(i===choice){b.classList.add('wrong');b.querySelector('small').textContent='×';}});const feedback=root.querySelector('#duel-feedback');feedback.className='r-feedback';feedback.innerHTML=`<p><strong>${correct?'One point!':choice<0?'Time’s up.':'No point this time.'}</strong> The answer is ${esc(q.options[q.correctIndex])}.</p><div class="r-actions"><button class="r-button" id="duel-next">${turn===questions.length-1?'See the result':'Pass the device'} ↗</button></div>`;feedback.querySelector('button').onclick=e=>{if(!e.currentTarget.isConnected)return;turn++;handoff();};feedback.querySelector('button').focus();}
  function finish(){
    clear();
    window.GameEngine?.completeGame('Same-Device Duel',scores[0]+scores[1],questions.length,{attemptId,scored:false});
    const draw=scores[0]===scores[1],winner=scores[0]>scores[1]?0:1;
    const label=topic&&topic!=='mixed'&&typeof CATEGORY_CONFIG!=='undefined'&&CATEGORY_CONFIG[topic]?.label||'Mixed trivia';
    const row=i=>results[i].map(x=>`<i class="${x==='✓'?'hit':'miss'}">${x}</i>`).join('');
    root.innerHTML=`<section class="r-game-card r-result-card rd-final">
      <span class="r-eyebrow">${esc(label)} duel</span>
      <h2 tabindex="-1">${draw?'A well-matched draw.':esc(names[winner])+' wins!'}</h2>
      <div class="r-stat-grid rd-versus">${names.map((name,i)=>`<div class="r-stat rd-seat"><strong>${scores[i]}</strong><span>${esc(name)}</span><div class="rd-dots" aria-hidden="true">${row(i)}</div></div>`).join('')}</div>
      <div class="rd-again"><button class="r-button" id="duel-again">Rematch</button><button class="r-button secondary" id="duel-share" data-share>Share result</button></div>
      <p id="duel-shared" role="status"></p>
      <button class="rd-change" id="duel-change">Change players or topic</button>
      <a class="rd-nextgame" href="/tic-tac-toe-trivia.html"><span class="rd-nextart" aria-hidden="true">XO</span><span><small>Next game for two</small><strong>Tic-Tac-Toe Trivia</strong>Answer to claim a square</span></a>
      ${hub}</section>`;
    root.querySelector('#duel-share').onclick=async()=>{
      const squares=i=>results[i].map(x=>x==='✓'?'🟩':'🟥').join('');
      const text=`${draw?`${names[0]} and ${names[1]} drew ${scores[0]} to ${scores[1]}`:`${names[winner]} beat ${names[1-winner]} ${scores[winner]} to ${scores[1-winner]}`} in a ${label} duel.\n${squares(0)}\n${squares(1)}\nPlay someone:`;
      root.querySelector('#duel-shared').textContent=await window.GameEngine?.share(text,'https://thequizrealm.com/duel.html'+(topic&&topic!=='mixed'?'?category='+encodeURIComponent(topic):''))||'';
    };
    root.querySelector('#duel-again').onclick=begin;
    root.querySelector('#duel-change').onclick=()=>{setup();root.querySelector('#duel-topic').focus();};
    root.querySelector('#duel-again').focus();
  }
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||locked||!/^[1-4]$/.test(e.key))return;
    if(root.querySelector('[data-answer]'))answer(Number(e.key)-1);
  });
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!locked&&root.querySelector('[data-answer]'))handoff();});
  setup();
})();
