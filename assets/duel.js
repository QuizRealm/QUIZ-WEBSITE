(function(){
  'use strict';const root=document.getElementById('duel-app');if(!root)return;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let names=['Player one','Player two'],scores=[0,0],questions=[],turn=0,timed=false,timer=null,clock=null,locked=false,attemptId='';

  let topic=new URLSearchParams(location.search).get('category'),results=[[],[]];
  const hub='<a class="rd-hub" href="/duel-games.html">Explore all two-player games →</a>';
  function setup(){
    root.innerHTML=`<form class="r-game-card" id="duel-settings">
      <h2>Choose your players</h2>
      <div class="rd-players">${names.map((name,i)=>`<label class="rd-seat" for="duel-p${i+1}"><span><b aria-hidden="true">${i+1}</b>Player ${i?'two':'one'}</span><input class="r-search" id="duel-p${i+1}" maxlength="20" value="${esc(name)}" autocomplete="off"></label>`).join('')}</div>
      <label class="rd-topic" for="duel-topic">Topic<select class="r-select" id="duel-topic"></select></label>
      <label class="rd-timer"><input type="checkbox" id="duel-timed" ${timed?'checked':''}>15 seconds per question</label>
      <div role="alert" id="duel-error"></div>
      <button class="r-button" type="submit">Start the duel <span aria-hidden="true">→</span></button>
      ${hub}</form>`;
    window.RealmRounds.fill(root.querySelector('#duel-topic'),topic);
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
  function finish(){clear();window.GameEngine?.completeGame('Same-Device Duel',scores[0]+scores[1],questions.length,{attemptId,scored:false});const title=scores[0]===scores[1]?'A well-matched draw.':esc(names[scores[0]>scores[1]?0:1])+' takes the round.';root.innerHTML=`<section class="r-game-card r-result-card"><span class="r-eyebrow" style="justify-content:center">Good game</span><h2>${title}</h2><div class="r-stat-grid" style="grid-template-columns:1fr 1fr"><div class="r-stat"><strong>${scores[0]}</strong><span>${esc(names[0])}</span></div><div class="r-stat"><strong>${scores[1]}</strong><span>${esc(names[1])}</span></div></div><p>Five questions each. Ready for another match?</p><div class="r-actions" style="justify-content:center"><button class="r-button" id="duel-again">Play again</button><button class="r-button secondary" id="duel-change">Change settings</button></div>${hub}</section>`;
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
