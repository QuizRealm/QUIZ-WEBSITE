/* Guess the Top Answers: solo, two sides on one screen, or online (answers-online.js). */
(function(){
  'use strict';
  const root=document.getElementById('answers-app'),BOARDS=window.ANSWER_BOARDS;if(!root||!BOARDS)return;root.dataset.share='own';
  const {esc,find,same,share,shuffle,lives,plain}=window.ListGames;
  const PAGE='https://thequizrealm.com/guess-the-top-answers.html',NAME='Guess the Top Answers',STRIKES=3;
  const names=b=>b.answers.map(([a,,also])=>[a,...also]);
  const board=(b,found,all)=>`<ol class="lg-board">${b.answers.map(([a,p],i)=>{const got=found.includes(i);return `<li class="${got?'got':all?'missed':''}"><b>${i+1}</b><span>${got||all?`<strong>${esc(a)}</strong>`:'<i></i>'}</span>${got||all?`<u>${p}</u>`:''}</li>`;}).join('')}</ol>`;
  window.AnswersBoard={board,names};
  let mode=new URLSearchParams(location.search).get('play')||'solo',sides=['Team One','Team Two'],me='';
  if(!['solo','teams','online'].includes(mode))mode='solo';
  let deck=[],seen=new Set(),round=0,rounds=5,cur,found,wrong,over;
  function deal(n){
    let pool=BOARDS.filter(b=>!seen.has(b.q));if(pool.length<n){seen.clear();pool=BOARDS;}
    const pick=shuffle(pool).slice(0,n);pick.forEach(b=>seen.add(b.q));return pick;
  }
  const say=(text,tone='')=>{const el=root.querySelector('#answers-say');if(el){el.textContent=text;el.className='lg-say '+tone;}};

  function setup(){
    root.innerHTML=`<form class="lg-card" id="answers-setup"><h2 class="sr-only">Choose how to play</h2>
      <div class="lg-modes" role="group" aria-label="How do you want to play?">${[['solo','Solo','Five boards, three lives each'],['teams','Two teams','One screen, take turns, steal'],['online','Online','2 to 10 phones, one link']].map(([id,t,d])=>`<button type="button" data-mode="${id}">${t}<small>${d}</small></button>`).join('')}</div>
      <div id="answers-fields"></div><p role="alert" id="answers-error"></p><button class="r-button" type="submit"></button></form>`;
    const fields=root.querySelector('#answers-fields'),go=root.querySelector('[type=submit]');
    const choose=next=>{
      mode=next;root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
      fields.innerHTML=mode==='solo'?'<p class="lg-hint">Guess the most obvious answers to each question. The more obvious the answer, the more points it is worth.</p>'
        :mode==='teams'?`<p class="lg-hint">Two players or two teams. Put the screen where everyone can see it, shout your answers and have someone type them.</p><div class="lg-two">${sides.map((s,i)=>`<label>${i?'Second':'First'} side<input class="r-search" id="side-${i}" maxlength="18" value="${esc(s)}" autocomplete="off"></label>`).join('')}</div>`
        :`<p class="lg-hint">Everyone gets the same board at the same time on their own phone. 45 seconds each round. Most points wins.</p><label class="lg-one">Your name<input class="r-search" id="answers-me" maxlength="20" value="${esc(me)}" autocomplete="off" placeholder="Your name"></label>`;
      go.textContent=mode==='solo'?'Start playing':mode==='teams'?'Start the game':'Create a game link';root.querySelector('#answers-error').textContent='';
    };
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode));choose(mode);
    root.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      if(mode==='online'){
        me=root.querySelector('#answers-me').value.trim();const error=root.querySelector('#answers-error');
        if(!me){error.textContent='Enter your name, so your friends know who it is.';root.querySelector('#answers-me').focus();return;}
        go.disabled=true;go.textContent='Creating your link…';
        try{await window.AnswersOnline.create({root,back:setup,name:me});}catch(x){if(go.isConnected){go.disabled=false;choose('online');root.querySelector('#answers-error').textContent=x.message||'The online service is unavailable right now.';}}
        return;
      }
      if(mode==='teams')sides=sides.map((_,i)=>root.querySelector('#side-'+i).value.trim()||(i?'Team Two':'Team One'));
      begin();
    };
  }
  let total=[0,0],log=[];
  function begin(){
    rounds=mode==='solo'?5:4;deck=deal(rounds);round=0;total=[0,0];log=[];
    window.GameEngine?.beginRound(NAME);next();
  }
  const teams=()=>mode==='teams',turn=()=>round%2,pot=()=>found.reduce((s,i)=>s+cur.answers[i][1],0)*(teams()&&round===rounds-1?2:1);
  let stealing=false;
  function next(){cur=deck[round];found=[];wrong=[];over=false;stealing=false;draw();}
  function head(){
    return teams()?`<div class="lg-sides">${sides.map((s,i)=>`<div class="s${i+1} ${i===(stealing?1-turn():turn())&&!over?'on':''}"><span>${esc(s)}</span><strong>${total[i]}</strong></div>`).join('')}</div><div class="lg-top"><span>Round ${round+1} of ${rounds}${round===rounds-1?' · double points':''}</span>${lives(STRIKES-Math.min(STRIKES,wrong.length),STRIKES)}</div>`
      :`<div class="lg-top"><span>Board ${round+1} of ${rounds} · ${total[0]} points</span>${lives(STRIKES-wrong.length,STRIKES)}</div>`;
  }
  function draw(){
    const who=teams()?(stealing?`${esc(sides[1-turn()])}: one guess to steal ${pot()} points`:`${esc(sides[turn()])} to answer`):'';
    root.innerHTML=`<section class="lg-card">${head()}<h2 tabindex="-1">${esc(cur.q)}</h2>${who?`<p class="lg-turn">${who}</p>`:''}
      ${over?'':`<form class="lg-form" autocomplete="off"><input class="r-search" id="answers-guess" maxlength="60" aria-label="Your guess" placeholder="${teams()?'Type what they say':'Type an answer'}" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="r-button" type="submit">${stealing?'Steal':'Guess'}</button></form>`}
      <p class="lg-say" id="answers-say" role="status"></p>${board(cur,found,over)}
      ${over?`<button class="r-button lg-wide" id="answers-next">${round+1<rounds?'Next board':'See the result'} <span aria-hidden="true">→</span></button>`:`<div class="lg-tools"><button type="button" id="answers-pass">${stealing?'No steal':teams()?'End this board':'Show the answers'}</button></div>`}</section>`;
    const form=root.querySelector('form'),input=root.querySelector('#answers-guess');
    if(form){form.onsubmit=e=>{e.preventDefault();const text=input.value;input.value='';guess(text);root.querySelector('#answers-guess')?.focus();};if(matchMedia('(hover:hover)').matches||found.length||wrong.length)input.focus({preventScroll:true});}
    root.querySelector('#answers-pass')?.addEventListener('click',()=>stealing?settle(turn(),'No steal.'):teams()&&found.length<cur.answers.length&&!wrong.length&&!found.length?settle(turn(),''):close());
    const on=root.querySelector('#answers-next');if(on){on.onclick=()=>{round++;round<rounds?next():finish();};on.focus({preventScroll:true});}
  }
  function guess(text){
    if(!plain(text)||over)return;
    const i=find(text,names(cur),true);
    if(found.includes(i))return say('That one is already on the board.','near');
    if(i>=0){
      found.push(i);const [a,p]=cur.answers[i];
      if(stealing)return settle(1-turn(),`${a} is there! ${sides[1-turn()]} steals the points.`);
      if(found.length===cur.answers.length)return close();
      draw();root.querySelectorAll('.lg-board li')[i].classList.add('new');say(`${a}: ${p} points.`,'good');return;
    }
    if(stealing)return settle(turn(),`${text.trim().slice(0,40)} is not there. ${sides[turn()]} keeps the points.`);
    if(wrong.some(w=>same(w,text)))return say('You already tried that.','near');
    wrong.push(text);try{navigator.vibrate?.([40,40,40]);}catch{}
    if(wrong.length>=STRIKES)return close();
    draw();say(`${text.trim().slice(0,40)} is not on the board.`,'bad');
  }
  /* out of lives, board cleared, or given up */
  function close(){
    if(teams()&&found.length&&found.length<cur.answers.length){stealing=true;draw();say('Out of lives.','bad');return;}
    settle(turn(),found.length===cur.answers.length?'Board cleared!':'');
  }
  function settle(side,text){
    const gained=pot();total[teams()?side:0]+=gained;log.push([found.length,cur.answers.length]);over=true;stealing=false;
    draw();say([text,gained?`${teams()?sides[side]+' scores':'You score'} ${gained}.`:'No points this time.'].filter(Boolean).join(' '),gained?'good':'bad');
  }
  function finish(){
    const max=deck.reduce((s,b)=>s+b.answers.reduce((t,a)=>t+a[1],0),0),hit=log.reduce((s,[a])=>s+a,0),all=log.reduce((s,[,b])=>s+b,0);
    window.GameEngine?.finishRound(NAME,hit,all);
    const draw_=total[0]===total[1],win=total[0]>total[1]?0:1;
    root.innerHTML=`<section class="lg-card lg-end"><span class="lg-top">${teams()?'Final score':'Your total'}</span>
      ${teams()?`<h2 tabindex="-1">${draw_?'It’s a tie!':esc(sides[win])+' wins!'}</h2><div class="lg-sides">${sides.map((s,i)=>`<div class="s${i+1} ${!draw_&&i===win?'on':''}"><span>${esc(s)}</span><strong>${total[i]}</strong></div>`).join('')}</div>`
        :`<h2 tabindex="-1">${total[0]} points</h2><p>You found ${hit} of ${all} answers, out of a possible ${max} points.</p>`}
      <button class="r-button" id="answers-again">Play again</button><button class="r-button secondary" id="answers-share">Share the score</button><p id="answers-shared" role="status"></p>
      <button class="r-button secondary" id="answers-modes">${teams()?'Change teams or mode':'Play with friends'}</button></section>`;
    root.querySelector('#answers-again').onclick=begin;
    root.querySelector('#answers-modes').onclick=()=>{if(!teams())mode='online';setup();};
    root.querySelector('#answers-share').onclick=()=>share(teams()?`${sides[0]} ${total[0]}, ${sides[1]} ${total[1]} in Guess the Top Answers. Get your own team together:`:`I scored ${total[0]} out of ${max} in Guess the Top Answers.\n${log.map(([a,b])=>'🟩'.repeat(a)+'⬛'.repeat(b-a)).join('\n')}\nCan you think more like everyone else?`,PAGE,root.querySelector('#answers-shared'));
    root.querySelector('h2').focus({preventScroll:true});root.scrollIntoView({block:'start'});
  }
  if(!window.AnswersOnline?.enter({root,back:setup}))setup();
})();
