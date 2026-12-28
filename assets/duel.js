(function(){
  'use strict';const root=document.getElementById('duel-app');if(!root)return;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let names=['Player one','Player two'],scores=[0,0],questions=[],turn=0,timed=false,timer=null,clock=null,locked=false,attemptId='';
  function setup(){
    root.innerHTML='<form class="r-game-card" id="duel-settings"><h2>Two players. One screen.</h2><p style="margin-top:14px">Take turns with five different questions each. Correct answers earn one point. Pass the device between turns.</p><div class="r-form-row"><label for="duel-p1">Player one</label><input class="r-search" id="duel-p1" maxlength="20" value="Player one" required></div><div class="r-form-row"><label for="duel-p2">Player two</label><input class="r-search" id="duel-p2" maxlength="20" value="Player two" required></div><div class="r-form-row"><label for="duel-topic">Topic</label><select class="r-select" id="duel-topic"></select></div><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="duel-timed"> Add a 15-second limit per question</label><div class="r-actions"><button class="r-button" type="submit">Start the duel ↗</button></div></form>';
    window.RealmRounds.fill(root.querySelector('#duel-topic'),new URLSearchParams(location.search).get('category'));
    root.querySelector('form').onsubmit=e=>{e.preventDefault();names=[root.querySelector('#duel-p1').value.trim()||'Player one',root.querySelector('#duel-p2').value.trim()||'Player two'];timed=root.querySelector('#duel-timed').checked;const key=root.querySelector('#duel-topic').value;questions=window.RealmRounds.get(key);
      if(questions.length!==10){root.querySelector('form p').textContent='Choose another topic for a full round.';return;}
      window.GameEngine?.trackEvent('game_start',{game_name:'Same-Device Duel',category_id:key,game_type:'duel'});
      scores=[0,0];turn=0;attemptId='duel-'+Date.now();handoff();};
  }
  function clear(){clearTimeout(timer);clearInterval(clock);}
  function handoff(){clear();if(turn>=questions.length){finish();return;}root.innerHTML=`<section class="r-game-card r-result-card"><span class="r-eyebrow" style="justify-content:center">Round ${Math.floor(turn/2)+1} / 5</span><h2>Over to ${esc(names[turn%2])}.</h2><p style="margin-top:20px">${esc(names[0])}: ${scores[0]} · ${esc(names[1])}: ${scores[1]}</p><div class="r-actions" style="justify-content:center"><button class="r-button" id="duel-ready">I’m ready ↗</button></div></section>`;root.querySelector('button').onclick=question;root.querySelector('button').focus();}
  function question(){
    locked=false;const q=questions[turn];root.innerHTML=`<section class="r-game-card"><div class="r-game-status"><span>${esc(names[turn%2])} · Question ${Math.floor(turn/2)+1} / 5</span><span id="duel-clock">${timed?'15 seconds':'Take your time'}</span></div><h2 class="r-question" tabindex="-1">${esc(q.question)}</h2><div class="r-options">${q.options.map((text,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(text)}</span></button>`).join('')}</div><div id="duel-feedback" aria-live="polite"></div></section>`;
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));root.querySelector('h2').focus();
    if(timed){const until=performance.now()+15000;clock=setInterval(()=>{const el=root.querySelector('#duel-clock');if(el)el.textContent=Math.max(0,Math.ceil((until-performance.now())/1000))+' seconds';},200);timer=setTimeout(()=>answer(-1),15000);}
  }
  function answer(choice){if(locked)return;locked=true;clear();const q=questions[turn],correct=choice===q.correctIndex;if(correct)scores[turn%2]++;root.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;if(i===q.correctIndex)b.classList.add('correct');else if(i===choice)b.classList.add('wrong');});const feedback=root.querySelector('#duel-feedback');feedback.className='r-feedback';feedback.innerHTML=`<p><strong>${correct?'One point!':choice<0?'Time’s up.':'No point this time.'}</strong> The answer is ${esc(q.options[q.correctIndex])}.</p><div class="r-actions"><button class="r-button" id="duel-next">${turn===questions.length-1?'See the result':'Pass the device'} ↗</button></div>`;feedback.querySelector('button').onclick=()=>{turn++;handoff();};feedback.querySelector('button').focus();}
  function finish(){clear();window.GameEngine?.completeGame('Same-Device Duel',scores[0]+scores[1],questions.length,{attemptId,scored:false});const title=scores[0]===scores[1]?'A well-matched draw.':esc(names[scores[0]>scores[1]?0:1])+' takes the round.';root.innerHTML=`<section class="r-game-card r-result-card"><span class="r-eyebrow" style="justify-content:center">Good game</span><h2>${title}</h2><div class="r-stat-grid" style="grid-template-columns:1fr 1fr"><div class="r-stat"><strong>${scores[0]}</strong><span>${esc(names[0])}</span></div><div class="r-stat"><strong>${scores[1]}</strong><span>${esc(names[1])}</span></div></div><p>Ten different questions. A little friendly competition.</p><div class="r-actions" style="justify-content:center"><button class="r-button" id="duel-again">Play again ↗</button><a class="r-button secondary" href="/categories.html?filter=social">More games for friends</a></div></section>`;root.querySelector('button').onclick=setup;}
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||locked||!/^[1-4]$/.test(e.key))return;
    if(root.querySelector('[data-answer]'))answer(Number(e.key)-1);
  });
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!locked&&root.querySelector('[data-answer]'))handoff();});
  setup();
})();
