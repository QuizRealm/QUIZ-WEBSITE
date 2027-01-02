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

  let topic=new URLSearchParams(location.search).get('category')||document.getElementById('duel-app')?.dataset.topic,results=[[],[]];
  const hub='<a class="rd-hub" href="/duel-games.html">Explore all two-player games →</a>';
  const picks=[['mixed','Mixed'],['movies','Films'],['sport','Sport'],['music','Music'],['bollywood','Bollywood'],['romance','Love'],['geography','Geography'],['history','History'],['science','Science'],['food','Food']];
  /* A challenge link names five questions, so a friend far away can play the same ones. */
  let solo=null;
  // one phone passed back and forth, or two phones joined by a link (duel-online.js)
  let online=new URLSearchParams(location.search).get('play')==='online';
  const hash=s=>{let h=5381;for(const c of s)h=(h*33+c.codePointAt(0))>>>0;return h.toString(36);};
  const levelWord=()=>level==='easy'?'':levels.find(([id])=>id===level)[1].toLowerCase()+' ';
  const topicName=()=>topic&&topic!=='mixed'&&CATEGORY_CONFIG[window.RealmRounds.resolve(topic)]?.label||'Mixed trivia';
  function pool(){
    const id=window.RealmRounds.resolve(topic);if(!id)return [];
    const ids=id==='mixed'?Object.keys(CATEGORY_CONFIG).filter(k=>CATEGORY_CONFIG[k].mixed):[id];
    return ids.flatMap(k=>QUESTION_BANKS[k]?.[level]||[]);
  }
  async function sendChallenge(list,score,who_,status){
    const query=new URLSearchParams();if(topic&&topic!=='mixed')query.set('category',topic);if(level!=='easy')query.set('level',level);
    query.set('c',list.map(q=>hash(q.question)).join('.'));query.set('beat',score);
    window.GameEngine?.trackEvent('challenge_sent',{game_name:'Same-Device Duel',category_id:topic||'mixed'});
    status.textContent=await window.GameEngine?.share(`${who_} scored ${score} out of 5 on a ${levelWord()}${topicName()} trivia duel. Same five questions: can you beat it?`,'https://thequizrealm.com/duel.html?'+query)||'';
  }
  function setup(){
    focusMode(false);solo=null;
    root.innerHTML=`<form class="r-game-card" id="duel-settings">
      <div class="rd-mode" role="group" aria-label="How do you want to play?"><button type="button" data-mode="same">One phone<small>Pass it back and forth</small></button><button type="button" data-mode="online">Two phones<small>Send a link, play live</small></button></div>
      <h2 class="sr-only">Choose your players</h2>
      <div class="rd-players">${names.map((name,i)=>`<label class="rd-seat" for="duel-p${i+1}"><span><b aria-hidden="true">${i+1}</b>Player ${i?'two':'one'}</span><input class="r-search" id="duel-p${i+1}" maxlength="20" value="${esc(name)}" autocomplete="off"></label>`).join('')}</div>
      <fieldset class="rd-picks"><legend>Pick a topic</legend>${picks.map(([id,name])=>`<button type="button" data-topic="${id}" aria-pressed="false">${name}</button>`).join('')}<button type="button" data-more aria-pressed="false">More</button></fieldset>
      <label class="rd-topic" for="duel-topic" hidden>All topics<select class="r-select" id="duel-topic"></select></label>
      <fieldset class="rd-levels"><legend class="sr-only">Level</legend>${levels.map(([id,name])=>`<label><input type="radio" name="duel-level" value="${id}" ${id===level?'checked':''}><span>${name}</span></label>`).join('')}</fieldset>
      <label class="rd-timer" data-same><input type="checkbox" id="duel-timed" ${timed?'checked':''}>15 seconds per question</label>
      <div role="alert" id="duel-error"></div>
      <button class="r-button" type="submit"></button>
      <button class="r-button secondary" type="button" id="duel-solo" data-same>Playing alone? Challenge a friend</button>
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
    const submit=root.querySelector('form [type=submit]');
    const mode=next=>{
      online=next;
      root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='online')===online)));
      root.querySelector('.rd-players').classList.toggle('one',online);
      root.querySelectorAll('[data-same],.rd-players .rd-seat:nth-child(2)').forEach(el=>el.hidden=online);
      root.querySelector('.rd-players .rd-seat span').lastChild.textContent=online?'Your name':'Player one';
      const first=root.querySelector('#duel-p1');first.placeholder=online?'Your name':'Player one';
      if(online&&first.value==='Player one')first.value='';else if(!online&&!first.value)first.value='Player one';
      submit.innerHTML=(online?'Create a duel link':'Start the duel')+' <span aria-hidden="true">→</span>';
      root.querySelector('#duel-error').textContent='';
    };
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode==='online'));
    mode(online);
    root.querySelector('#duel-solo').onclick=()=>{
      level=root.querySelector('[name=duel-level]:checked').value;timed=root.querySelector('#duel-timed').checked;topic=root.querySelector('#duel-topic').value;
      const list=draw(5);
      if(list.length<5){root.querySelector('#duel-error').textContent='Choose another topic for a full round.';return;}
      soloStart(list,null);
    };
    root.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const before=names.join('\n');
      names=names.map((_,i)=>root.querySelector('#duel-p'+(i+1)).value.trim()||(i?'Player two':'Player one'));
      if(names.join('\n')!==before){wins=[0,0];played=0;}
      level=root.querySelector('[name=duel-level]:checked').value;
      timed=root.querySelector('#duel-timed').checked;
      topic=root.querySelector('#duel-topic').value;
      if(online){
        if(!root.querySelector('#duel-p1').value.trim()){root.querySelector('#duel-error').textContent='Enter your name, so your friend knows who it is.';root.querySelector('#duel-p1').focus();return;}
        submit.disabled=true;submit.textContent='Creating your link…';
        window.DuelOnline.create({root,back:setup,name:names[0],topic,level}).catch(error=>{if(!submit.isConnected)return;submit.disabled=false;mode(true);root.querySelector('#duel-error').textContent=error.message||'The online service is unavailable. Try again, or play on one phone.';});
        return;
      }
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
    solo=null;questions=draw(10);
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
  /* one player answering five questions: either to send them, or to beat a friend's score */
  function soloStart(list,target){
    solo={list,target,at:0,score:0,marks:[]};attemptId='duel-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    focusMode(true);soloQuestion();
  }
  function soloQuestion(){
    clear();locked=false;const q=solo.list[solo.at];
    root.innerHTML=`<section class="r-game-card rd-play" data-seat="1">
      <div class="r-game-status"><span>Question ${solo.at+1} of 5 · score ${solo.score}${solo.target===null?'':` · to beat ${solo.target}`}</span><span id="duel-clock">${timed?'15 seconds':''}</span></div>
      ${timed?'<div class="rd-time" aria-hidden="true"><i></i></div>':''}
      <h2 class="r-question" tabindex="-1">${esc(q.question)}</h2>
      <div class="r-options">${q.options.map((text,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(text)}</span></button>`).join('')}</div>
      <div id="duel-feedback" aria-live="polite"></div></section>`;
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>soloAnswer(Number(b.dataset.answer)));root.querySelector('h2').focus({preventScroll:true});
    window.scrollTo({top:0});
    if(timed){const until=performance.now()+15000;clock=setInterval(()=>{const el=root.querySelector('#duel-clock');if(el)el.textContent=Math.max(0,Math.ceil((until-performance.now())/1000))+' seconds';},200);timer=setTimeout(()=>soloAnswer(-1),15000);}
  }
  function soloAnswer(choice){
    if(locked)return;locked=true;clear();
    const q=solo.list[solo.at],correct=choice===q.correctIndex;
    if(correct)solo.score++;solo.marks.push(correct);solo.at++;
    root.querySelector('.rd-time')?.classList.add('stop');
    root.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;if(i===q.correctIndex){b.classList.add('correct');b.querySelector('small').textContent='✓';}else if(i===choice){b.classList.add('wrong');b.querySelector('small').textContent='×';}});
    const feedback=root.querySelector('#duel-feedback');feedback.className='r-feedback '+(correct?'good':'bad');
    feedback.innerHTML=`<p><strong>${correct?'Correct!':choice<0?'Time’s up.':'Not this time.'}</strong> ${correct?'':`The answer is ${esc(q.options[q.correctIndex])}.`}</p>
      <button class="r-button" id="duel-next">${solo.at===5?'See your score':'Next question'} <span aria-hidden="true">→</span></button>`;
    const next=feedback.querySelector('button');next.onclick=()=>{if(next.isConnected)solo.at===5?soloDone():soloQuestion();};
    next.focus({preventScroll:true});feedback.scrollIntoView({block:'nearest'});
  }
  function soloDone(){
    clear();window.GameEngine?.completeGame('Same-Device Duel',solo.score,5,{attemptId,scored:false});
    const {score,target,list,marks}=solo;
    const title=target===null?`You scored ${score} out of 5.`:score>target?'You beat your friend!':score<target?'Your friend keeps the crown.':'It’s a tie.';
    root.innerHTML=`<section class="r-game-card r-result-card rd-final">
      <span class="r-eyebrow">${esc(topicName())} challenge</span>
      <h2 tabindex="-1">${title}</h2>
      <p class="rd-series">${target===null?'':`You ${score}, your friend ${target}. `}${marks.map(m=>m?'🟩':'🟥').join('')}</p>
      <div class="rd-again"><button class="r-button" id="duel-send">${target===null?'Send it to a friend':'Challenge them back'}</button><button class="r-button secondary" id="duel-pair">Play a two-player duel</button></div>
      <p id="duel-shared" role="status"></p>${hub}</section>`;
    root.querySelector('#duel-send').onclick=()=>sendChallenge(list,score,'I',root.querySelector('#duel-shared'));
    root.querySelector('#duel-pair').onclick=()=>{setup();root.querySelector('.rd-picks button').focus();};
    window.scrollTo({top:0});root.querySelector('#duel-send').focus({preventScroll:true});
  }
  /* arriving from a friend's link */
  function invited(){
    const query=new URLSearchParams(location.search),wanted=(query.get('c')||'').split('.'),target=Number(query.get('beat'));
    if(wanted.length!==5||!query.has('beat')||!Number.isInteger(target)||target<0||target>5)return false;
    const byHash=new Map(pool().map(q=>[hash(q.question),q])),found=[...new Set(wanted)].map(h=>byHash.get(h)).filter(Boolean);
    if(found.length!==5)return false;
    const list=window.RealmRounds.round(found,{difficulty:level,count:5});if(list.length!==5)return false;
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff">
      <span class="r-eyebrow">${esc(topicName())} challenge</span>
      <h2>A friend scored ${target} out of 5.</h2>
      <p>You get the same five questions. Can you beat it?</p>
      <div class="rd-again"><button class="r-button" id="duel-accept">Take the challenge</button><button class="r-button secondary" id="duel-pair">Start a two-player duel instead</button></div></section>`;
    root.querySelector('#duel-accept').onclick=()=>{window.GameEngine?.trackEvent('challenge_taken',{game_name:'Same-Device Duel'});soloStart(list,target);};
    root.querySelector('#duel-pair').onclick=()=>{setup();root.querySelector('.rd-picks button').focus();};
    return true;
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
      <button class="r-button secondary" id="duel-challenge">Challenge a friend with these questions</button>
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
    root.querySelector('#duel-challenge').onclick=()=>{
      const seat=draw?0:winner;
      sendChallenge(questions.filter((q,t)=>t<10&&(t+first)%2===seat),scores[seat],names[seat],root.querySelector('#duel-shared'));
    };
    root.querySelector('#duel-again').onclick=begin;
    root.querySelector('#duel-change').onclick=()=>{setup();root.querySelector('.rd-picks button').focus();};
    window.scrollTo({top:0});root.querySelector('#duel-again').focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if(window.DuelOnline?.active()||e.repeat||e.ctrlKey||e.altKey||e.metaKey||locked||!/^[1-4]$/.test(e.key))return;
    if(root.querySelector('[data-answer]'))(solo?soloAnswer:answer)(Number(e.key)-1);
  });
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!locked&&root.querySelector('[data-answer]'))solo?soloQuestion():question();});
  if(!window.DuelOnline?.enter({root,back:setup})&&!invited())setup();
})();
