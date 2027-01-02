/* Guess the Top Answers online: 2 to 10 phones, the same board at the same time, most points wins.
   Uses the site's existing Firebase rooms. Each phone scores its own guesses and sends one total per round;
   the page of whoever made the link moves everyone on. Nothing is contacted until someone creates or joins. */
(function(){
  'use strict';
  const ROUNDS=5,SECONDS=45,PAUSE=8000,MOST=10,LETTERS='BCDFGHJKLMNPQRSTVWXZ',SEAT='qr_answers_seat',PATH='/guess-the-top-answers.html';
  const {esc,find,same,share,shuffle,plain}=window.ListGames,BOARDS=window.ANSWER_BOARDS;
  let root,back,fs,ref,uid,room=null,code='',host=false,me='',deck=[],stop=null,shown='',endsAt=0,busy=false,tries=0,game=0;
  let found=[],wrong=[],sent=-1;
  const timers=new Set();
  const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);fn();},ms);timers.add(t);};
  const quiet=()=>{timers.forEach(clearTimeout);timers.clear();};
  const link=()=>location.origin+PATH+'?room='+code;
  const board=()=>BOARDS[room.question.board];
  const mine=()=>found.reduce((s,i)=>s+board().answers[i][1],0);
  const ids=()=>Object.keys(room.players).sort((a,b)=>room.players[b].score-room.players[a].score||a.localeCompare(b));

  function clean(v){
    if(!v||!['LOBBY','QUESTION','REVEAL','GAMEOVER'].includes(v.status)||!Number.isInteger(v.index)||typeof v.hostUid!=='string')return null;
    if(v.category!=='top-answers'||v.status!=='LOBBY'&&!BOARDS[v.question?.board])return null;
    const players={},answers={};
    for(const [id,p] of Object.entries(v.players||{}))if(typeof p?.name==='string')players[id]={name:p.name.slice(0,20)||'Player',score:Math.max(0,Math.min(999,p.score|0)),last:Math.max(0,Math.min(200,p.last|0))};
    for(const [id,a] of Object.entries(v.answers||{}))if(Number.isInteger(a?.choice)&&a.round===v.index)answers[id]=Math.max(0,Math.min(200,a.choice));
    return {...v,players,answers};
  }
  const keep=()=>{try{sessionStorage.setItem(SEAT,JSON.stringify({code,host,me,deck,game,found,wrong,at:room?.index}));}catch{}};
  async function connect(){
    if(fs&&uid)return;let timeout;
    const load=async()=>{await import("/firebase-config.js?v=a86e2f61bb22");let user=await window.firebaseReady;if(!user)user=(await window.signInAnonymously(window.auth)).user;uid=user.uid;fs=await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');};
    try{await Promise.race([load(),new Promise((_,no)=>{timeout=setTimeout(()=>no(new Error('The online service did not respond. Check your connection and try again.')),15000);})]);}finally{clearTimeout(timeout);}
  }
  function listen(){
    stop?.();shown='';
    stop=fs.onSnapshot(ref,snap=>{
      const next=snap.exists()?clean(snap.data()):null;if(!next){leave();return note('This game has ended.','Start a new one and send a fresh link.');}
      const fresh=!room||room.status!==next.status||room.index!==next.index;room=next;
      if(fresh){quiet();if(room.status==='QUESTION'){endsAt=Date.now()+SECONDS*1000;if(sent!==room.index){found=[];wrong=[];}sent=-1;if(room.index===0)game++;keep();}}
      render();if(host)lead(fresh);
    },()=>{leave();note('The connection dropped.','Open the link again to rejoin, or start a new game.');});
  }
  function leave(){quiet();stop?.();stop=null;}
  function exit(){leave();room=null;host=false;try{sessionStorage.removeItem(SEAT);}catch{}history.replaceState(null,'',PATH);back();}
  function note(title,text){root.innerHTML=`<section class="lg-card lg-end"><h2>${esc(title)}</h2><p>${esc(text)}</p><button class="r-button" id="room-new">Start a new game</button></section>`;root.querySelector('#room-new').onclick=exit;}

  /* ---------- the host moves everyone on ---------- */
  function lead(fresh){
    if(room.status==='QUESTION'){
      if(Object.keys(room.players).every(id=>room.answers[id]!==undefined))later(reveal,300);
      else if(fresh)later(reveal,Math.max(0,endsAt-Date.now())+3500);
    }else if(room.status==='REVEAL'&&fresh)later(advance,PAUSE);
  }
  async function write(change){
    if(busy){later(()=>lead(true),400);return;}busy=true;
    try{await change();tries=0;}catch{if(++tries<6)later(()=>lead(true),1500);else{leave();note('The game could not continue.','The connection was lost. Start a new game and send a fresh link.');}}finally{busy=false;}
  }
  const ask=index=>write(()=>{
    const change={status:'QUESTION',index,question:{board:deck[index]},answers:{},deadline:Date.now()+SECONDS*1000};
    if(index===0)change.players=Object.fromEntries(Object.entries(room.players).slice(0,MOST).map(([id,p])=>[id,{name:p.name,score:0,last:0}]));
    return fs.updateDoc(ref,change);
  });
  function reveal(){
    if(room?.status!=='QUESTION')return;const index=room.index;
    return write(()=>fs.runTransaction(window.db,async t=>{
      const now=clean((await t.get(ref)).data());if(!now||now.status!=='QUESTION'||now.index!==index)return;
      t.update(ref,{status:'REVEAL',players:Object.fromEntries(Object.entries(now.players).map(([id,p])=>{const got=now.answers[id]||0;return [id,{name:p.name,score:p.score+got,last:got}];}))});
    }));
  }
  function advance(){if(room?.status!=='REVEAL')return;return room.index+1<ROUNDS?ask(room.index+1):write(()=>fs.updateDoc(ref,{status:'GAMEOVER'}));}
  const newDeck=()=>shuffle(BOARDS.map((_,i)=>i)).slice(0,ROUNDS);

  /* ---------- screens ---------- */
  function render(){
    const view=[room.status,room.index,Object.keys(room.players).length,Object.keys(room.answers).length].join('|');if(view===shown)return;
    const again=room.status==='QUESTION'&&shown.startsWith('QUESTION|'+room.index+'|');shown=view;
    if(room.status==='LOBBY')lobby();else if(room.status==='QUESTION')again?waiting():play();else if(room.status==='REVEAL')results();else finish();
  }
  const table=(last)=>`<ol class="lg-table">${ids().map((id,i)=>{const p=room.players[id];return `<li class="${id===uid?'me':''}"><b>${i+1}</b><span>${esc(p.name)}${id===uid?' (you)':''}</span>${last?`<em>+${p.last}</em>`:''}<strong>${p.score}</strong></li>`;}).join('')}</ol>`;
  function lobby(){
    const n=Object.keys(room.players).length,hostName=room.players[room.hostUid]?.name||'the host';
    root.innerHTML=`<section class="lg-card lg-end"><span class="lg-top">Game ${esc(code)}</span><h2>${host?'Send this link to your friends':'You’re in!'}</h2>
      ${host?`<input class="r-search lg-link" id="room-link" readonly aria-label="Game link" value="${esc(link())}"><button class="r-button" id="room-send">Send the link</button><p id="room-status" role="status"></p>`:`<p>Waiting for ${esc(hostName)} to start. Keep this page open.</p>`}
      <h3>${n} ${n===1?'player':'players'}</h3><ul class="lg-people">${Object.entries(room.players).map(([id,p])=>`<li>${esc(p.name)}${id===uid?' (you)':''}</li>`).join('')}</ul>
      ${host?`<button class="r-button ${n>1?'':'secondary'}" id="room-start" ${n>1?'':'disabled'}>${n>1?'Start the game':'Waiting for someone to join…'}</button>`:''}<button class="lg-quiet" id="room-leave">${host?'Cancel':'Leave'}</button></section>`;
    root.querySelector('#room-leave').onclick=exit;if(!host)return;
    root.querySelector('#room-link').onclick=e=>e.target.select();
    root.querySelector('#room-send').onclick=()=>share(`${me} invited you to Guess the Top Answers. Tap to join:`,link(),root.querySelector('#room-status'));
    root.querySelector('#room-start').onclick=e=>{e.currentTarget.disabled=true;deck=newDeck();keep();ask(0);};
  }
  const say=(text,tone='')=>{const el=root.querySelector('#answers-say');if(el){el.textContent=text;el.className='lg-say '+tone;}};
  function play(){
    const b=board(),left=Math.max(0,endsAt-Date.now());
    root.innerHTML=`<section class="lg-card"><div class="lg-top"><span>Round ${room.index+1} of ${ROUNDS}</span><span id="room-clock"></span></div><div class="lg-time" aria-hidden="true"><i style="animation-duration:${SECONDS}s;animation-delay:${left-SECONDS*1000}ms"></i></div>
      <h2 tabindex="-1">${esc(b.q)}</h2><form class="lg-form" autocomplete="off"><input class="r-search" id="answers-guess" maxlength="60" aria-label="Your guess" placeholder="Type an answer" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="r-button" type="submit">Guess</button></form>
      <p class="lg-say" id="answers-say" role="status">Guess as many as you can.</p><div id="room-board">${window.AnswersBoard.board(b,found,false)}</div></section>`;
    const input=root.querySelector('#answers-guess');input.focus({preventScroll:true});root.scrollIntoView({block:'start'});
    root.querySelector('form').onsubmit=e=>{e.preventDefault();const text=input.value;input.value='';input.focus();guess(text);};
    const tick=()=>{const el=root.querySelector('#room-clock');if(!el||room.status!=='QUESTION')return;const s=Math.max(0,Math.ceil((endsAt-Date.now())/1000));el.textContent=s+' seconds';if(!s)return send();later(tick,250);};tick();
  }
  function guess(text){
    if(!plain(text)||sent===room.index||room.status!=='QUESTION')return;
    const b=board(),i=find(text,window.AnswersBoard.names(b),true);
    if(found.includes(i))return say('You already have that one.','near');
    if(i<0){if(!wrong.some(w=>same(w,text)))wrong.push(text);return say(`${text.trim().slice(0,40)} is not on the board.`,'bad');}
    found.push(i);keep();root.querySelector('#room-board').innerHTML=window.AnswersBoard.board(b,found,false);root.querySelectorAll('.lg-board li')[i].classList.add('new');
    say(`${b.answers[i][0]}: ${b.answers[i][1]} points. You have ${mine()}.`,'good');try{navigator.vibrate?.(20);}catch{}
    if(found.length===b.answers.length)send();
  }
  async function send(){
    if(sent===room.index)return;sent=room.index;const form=root.querySelector('.lg-form');if(form)form.remove();waiting();
    for(let i=0;i<3;i++)try{await fs.updateDoc(ref,{['answers.'+uid]:{choice:mine(),round:room.index}});return;}catch{if(room?.status!=='QUESTION')return;await new Promise(r=>setTimeout(r,700));}
  }
  function waiting(){
    if(sent!==room.index)return;
    const out=Object.keys(room.players).filter(id=>room.answers[id]===undefined&&id!==uid).length;say(out?`You have ${mine()} points. Waiting for ${out} ${out===1?'player':'players'}…`:'All scores are in…','good');
  }
  function results(){
    root.innerHTML=`<section class="lg-card"><div class="lg-top"><span>After round ${room.index+1} of ${ROUNDS}</span><span>${room.index+1<ROUNDS?'Next board soon':'Final score next'}</span></div><h2 tabindex="-1">${esc(board().q)}</h2>${window.AnswersBoard.board(board(),found,true)}<h3>Scores</h3>${table(true)}</section>`;
    root.scrollIntoView({block:'start'});
  }
  function finish(){
    const order=ids(),top=room.players[order[0]].score,winners=order.filter(id=>room.players[id].score===top),won=winners.includes(uid);
    window.GameEngine?.completeGame('Guess the Top Answers',room.players[uid]?.score||0,ROUNDS*100,{attemptId:`answers-${code}-${room.createdAt}-${game}-${uid}`,scored:false});
    root.innerHTML=`<section class="lg-card lg-end"><span class="lg-top">Final score</span><h2 tabindex="-1">${winners.length>1?'It’s a tie!':won?'You win!':esc(room.players[order[0]].name)+' wins!'}</h2>${table(false)}
      ${host?'<button class="r-button" id="room-again">Play again</button>':`<p>If ${esc(room.players[room.hostUid]?.name||'the host')} starts another game, it opens here too.</p>`}
      <button class="r-button secondary" id="room-share">Share the score</button><p id="room-status" role="status"></p><button class="lg-quiet" id="room-leave">${host?'Close this game':'Start my own game'}</button></section>`;
    root.querySelector('#room-again')?.addEventListener('click',e=>{e.currentTarget.disabled=true;deck=newDeck();keep();ask(0);});
    root.querySelector('#room-leave').onclick=exit;
    root.querySelector('#room-share').onclick=()=>share(`Guess the Top Answers:\n${order.map((id,i)=>`${i+1}. ${room.players[id].name} ${room.players[id].score}`).join('\n')}\nStart your own game:`,'https://thequizrealm.com'+PATH+'?play=online',root.querySelector('#room-status'));
    root.scrollIntoView({block:'start'});
  }

  /* ---------- ways in ---------- */
  async function create({root:r,back:b,name}){
    root=r;back=b;me=name;host=true;room=null;game=0;await connect();
    for(let i=0;;i++){code=Array.from({length:4},()=>LETTERS[Math.floor(Math.random()*LETTERS.length)]).join('');ref=fs.doc(window.db,'group_rooms',code);if(!(await fs.getDoc(ref)).exists())break;if(i>10)throw new Error('No free game link right now. Please try again.');}
    await fs.setDoc(ref,{status:'LOBBY',hostUid:uid,players:{},answers:{},index:-1,total:ROUNDS,createdAt:Date.now(),category:'top-answers'});
    await fs.updateDoc(ref,{['players.'+uid]:{name:me,score:0}});
    keep();history.replaceState(null,'',PATH+'?room='+code);window.GameEngine?.trackEvent('answers_room_created',{});listen();
  }
  async function join(name){
    me=name;await connect();ref=fs.doc(window.db,'group_rooms',code);
    await fs.runTransaction(window.db,async t=>{
      const snap=await t.get(ref),now=snap.exists()?clean(snap.data()):null;
      if(!now||Date.now()-now.createdAt>864e5)throw new Error('This link has expired. Start your own game and send it round.');
      if(now.hostUid===uid)throw new Error('This is your own link. Send it to your friends.');
      if(now.players[uid])return;
      if(now.status!=='LOBBY')throw new Error('This game has already started. Ask for the next one, or start your own.');
      if(Object.keys(now.players).length>=MOST)throw new Error('This game is full. Start your own instead.');
      t.update(ref,{['players.'+uid]:{name:me,score:0}});
    });
    host=false;keep();window.GameEngine?.trackEvent('answers_room_joined',{});listen();
  }
  function enter(options){
    code=(new URLSearchParams(location.search).get('room')||'').toUpperCase();if(!/^[A-Z]{4}$/.test(code))return false;
    ({root,back}=options);let seat=null;try{seat=JSON.parse(sessionStorage.getItem(SEAT));}catch{}
    if(seat?.code===code){
      ({host,me,deck,game,found,wrong}=seat);sent=seat.at??-1;root.innerHTML='<section class="lg-card lg-end"><h2>Returning to your game…</h2></section>';
      connect().then(()=>{ref=fs.doc(window.db,'group_rooms',code);listen();}).catch(e=>note('Could not reconnect.',e.message));return true;
    }
    root.innerHTML=`<form class="lg-card lg-end"><h2>You’re invited!</h2><p>Guess the most obvious answers, everyone at the same time. Enter a name to join.</p><input class="r-search lg-link" id="room-name" maxlength="20" autocomplete="off" aria-label="Your name" placeholder="Your name" required><button class="r-button" type="submit">Join the game</button><p role="alert" id="answers-error"></p><button class="lg-quiet" type="button" id="room-own">Start my own game</button><p class="lg-basis">The other players will see this name. A nickname is fine.</p></form>`;
    root.querySelector('#room-own').onclick=exit;const button=root.querySelector('[type=submit]');
    root.querySelector('form').onsubmit=async e=>{e.preventDefault();const name=root.querySelector('#room-name').value.trim();if(!name)return;button.disabled=true;button.textContent='Joining…';
      try{await join(name);}catch(x){button.disabled=false;button.textContent='Join the game';root.querySelector('#answers-error').textContent=/permission|insufficient/i.test(x.message)?'This game can no longer be joined. Start your own instead.':x.message;}};
    return true;
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&stop&&host&&room&&!timers.size)lead(true);});
  window.AnswersOnline={create,enter};
})();
