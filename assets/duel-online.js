/* Online duel: two phones, one link. Each duel is a short-lived room in the site's existing Firebase project.
   The page of whoever made the link asks the questions and keeps the score.
   Nothing is contacted until someone creates or joins a duel. */
(function(){
  'use strict';
  const COUNT=7,EXTRA=3,SECONDS=20,PAUSE=3400,LETTERS='BCDFGHJKLMNPQRSTVWXZ',SEAT='qr_duel_seat';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link=code=>location.origin+'/duel.html?room='+code;
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let root,back,fs,ref,uid,room=null,code='',host=false,me='',topic='mixed',level='easy',deck=[];
  let stop=null,shown='',endsAt=0,busy=false,picked=null,silent=0,tries=0,round=0,pageTitle='';
  const timers=new Set(),seen=new Set();
  const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);fn();},ms);timers.add(t);return t;};
  const quiet=()=>{timers.forEach(clearTimeout);timers.clear();};

  /* ---------- data ---------- */
  function clean(value){
    if(!value||!['LOBBY','QUESTION','REVEAL','GAMEOVER'].includes(value.status)||!Number.isInteger(value.index)||typeof value.hostUid!=='string')return null;
    const q=value.question;
    if(value.status!=='LOBBY'&&(!q||typeof q.question!=='string'||!Array.isArray(q.options)||q.options.length!==4||!q.options.every(o=>typeof o==='string')||!Number.isInteger(q.correctIndex)))return null;
    const players={},answers={};
    for(const [id,p] of Object.entries(value.players||{}))if(typeof p?.name==='string')players[id]={name:p.name.slice(0,20)||'Player',score:Math.max(0,Math.min(99,p.score|0)),marks:String(p.marks||'').replace(/[^01-]/g,'').slice(0,20)};
    for(const [id,a] of Object.entries(value.answers||{}))if(Number.isInteger(a?.choice)&&a.round===value.index)answers[id]=a.choice;
    return {...value,players,answers};
  }
  // the host always sits first, so both phones show the same board
  const seats=()=>Object.keys(room?.players||{}).sort((a,b)=>(b===room.hostUid)-(a===room.hostUid)||a.localeCompare(b)).slice(0,2);
  const rival=()=>seats().find(id=>id!==uid);
  const nameOf=id=>room.players[id]?.name||'Your friend';
  const label=()=>topic&&topic!=='mixed'&&CATEGORY_CONFIG[window.RealmRounds.resolve(topic)]?.label||'Mixed trivia';
  function newDeck(){
    const list=[];
    for(let i=0;i<30&&list.length<COUNT+EXTRA;i++)for(const q of window.RealmRounds.get(topic,level))if(list.length<COUNT+EXTRA&&!seen.has(q.question)){seen.add(q.question);list.push(q);}
    if(list.length<COUNT+EXTRA){seen.clear();list.length=0;for(const q of window.RealmRounds.get(topic,level)){seen.add(q.question);list.push(q);}}
    return list.slice(0,COUNT+EXTRA).map(q=>({question:q.question,options:q.options,correctIndex:q.correctIndex}));
  }
  function keepSeat(){try{sessionStorage.setItem(SEAT,JSON.stringify({code,host,me,topic,level,deck,round}));}catch{}}
  function savedSeat(wanted){try{const s=JSON.parse(sessionStorage.getItem(SEAT));return s?.code===wanted?s:null;}catch{return null;}}

  async function connect(){
    if(fs&&uid)return;
    let timeout;
    const load=async()=>{
      await import("/firebase-config.js?v=a86e2f61bb22");
      let user=await window.firebaseReady;
      if(!user)user=(await window.signInAnonymously(window.auth)).user;
      uid=user.uid;fs=await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    };
    try{await Promise.race([load(),new Promise((_,no)=>{timeout=setTimeout(()=>no(new Error('The online service did not respond. Check your connection and try again.')),15000);})]);}
    finally{clearTimeout(timeout);}
  }
  function listen(){
    stop?.();shown='';
    stop=fs.onSnapshot(ref,snap=>{
      const next=snap.exists()?clean(snap.data()):null;
      if(!next){leave();note('This duel has ended.','Start a new one and send a fresh link.');return;}
      const fresh=!room||room.status!==next.status||room.index!==next.index;
      room=next;
      if(fresh){quiet();if(next.status==='QUESTION'){endsAt=Date.now()+SECONDS*1000;picked=next.answers[uid]??null;if(next.index===0){round++;keepSeat();}}}
      render();if(host)lead(fresh);
    },()=>{leave();note('The connection dropped.','Open the link again to rejoin, or start a new duel.');});
  }
  function leave(){quiet();stop?.();stop=null;if(pageTitle)document.title=pageTitle;document.body.classList.remove('rd-playing');}
  function exit(){leave();room=null;host=false;round=0;try{sessionStorage.removeItem(SEAT);}catch{}history.replaceState(null,'','/duel.html');back();}
  function note(title,text){
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="rd-again"><button class="r-button" id="online-new">Start a new duel</button></div></section>`;
    root.querySelector('#online-new').onclick=exit;
  }

  /* ---------- the host's side: ask, reveal, move on ---------- */
  function lead(fresh){
    if(room.status==='LOBBY'){if(seats().length===2&&fresh!==null&&!lead.soon){lead.soon=true;later(()=>{lead.soon=false;ask(0);},2600);}return;}
    if(room.status==='QUESTION'){
      if(Object.keys(room.answers).filter(id=>seats().includes(id)).length===2)later(reveal,350);
      else if(fresh)later(reveal,Math.max(0,endsAt-Date.now())+900);
      return;
    }
    if(room.status==='REVEAL'&&fresh)later(advance,PAUSE);
  }
  async function write(change){
    if(busy){later(()=>lead(true),400);return false;}busy=true;
    try{await change();tries=0;return true;}
    catch{if(++tries<6)later(()=>lead(true),1500);else{leave();note('The duel could not continue.','The connection was lost. Start a new duel and send a fresh link.');}return false;}
    finally{busy=false;}
  }
  function ask(index){
    return write(async()=>{
      const change={status:'QUESTION',index,question:deck[index],answers:{},deadline:Date.now()+SECONDS*1000};
      if(index===0){silent=0;change.players=Object.fromEntries(seats().map(id=>[id,{name:nameOf(id),score:0,marks:''}]));}
      await fs.updateDoc(ref,change);
    });
  }
  function reveal(){
    if(room?.status!=='QUESTION')return;const index=room.index;
    return write(()=>fs.runTransaction(window.db,async t=>{
      const now=clean((await t.get(ref)).data());if(!now||now.status!=='QUESTION'||now.index!==index)return;
      const players={};
      for(const [id,p] of Object.entries(now.players)){const c=now.answers[id],ok=c===now.question.correctIndex;players[id]={name:p.name,score:p.score+(ok?1:0),marks:p.marks+(c===undefined?'-':ok?'1':'0')};}
      const other=Object.keys(players).find(id=>id!==uid);silent=other&&now.answers[other]===undefined?silent+1:0;
      t.update(ref,{status:'REVEAL',players});
    }));
  }
  function advance(){
    if(room?.status!=='REVEAL')return;
    const [a,b]=seats().map(id=>room.players[id].score),next=room.index+1;
    const more=next<COUNT||(a===b&&next<COUNT+EXTRA);
    if(more&&silent<3)return ask(next);
    return write(()=>fs.updateDoc(ref,{status:'GAMEOVER'}));
  }

  /* ---------- screens ---------- */
  function board(){
    const count=Math.max(COUNT,room.index+1);
    return `<div class="rd-players rd-board" aria-label="Scoreboard">${seats().map((id,i)=>{const p=room.players[id];return `
      <div class="rd-seat rd-score" ${id===uid?'aria-current="true"':''}><span><b aria-hidden="true">${i+1}</b><em>${esc(p.name)}${id===uid?' (you)':''}</em></span><strong>${p.score}</strong>
      <div class="rd-dots" aria-hidden="true">${Array.from({length:count},(_,k)=>dot(p.marks[k])).join('')}</div></div>`;}).join('')}</div>`;
  }
  const dot=m=>m===undefined?'<i></i>':`<i class="${m==='1'?'hit':'miss'}">${m==='1'?'✓':'×'}</i>`;
  function render(){
    const view=[room.status,room.index,Object.keys(room.players).length,Object.keys(room.answers).sort().join()].join('|');
    if(view===shown)return;
    const sameQuestion=room.status==='QUESTION'&&shown.startsWith('QUESTION|'+room.index+'|');shown=view;
    if(room.status==='LOBBY')return lobby();
    document.body.classList.add('rd-playing');
    if(room.status==='QUESTION')return sameQuestion?progress():question();
    if(room.status==='REVEAL')return answerScreen();
    finish();
  }
  function lobby(){
    if(seats().length===2){
      if(document.hidden)document.title='● '+nameOf(rival())+' joined your duel';
      root.innerHTML=`<section class="r-game-card r-result-card rd-handoff"><span class="r-eyebrow">${esc(label())} duel</span><h2>${esc(nameOf(seats()[0]))} vs ${esc(nameOf(seats()[1]))}</h2><p>Seven questions. You both answer at the same time.</p>
        <p class="rd-wait" role="status">${host?'Get ready…':`Starting. If nothing happens, ${esc(nameOf(room.hostUid))} needs to open the duel on their phone.`}</p></section>`;
      if(!host)later(()=>{root.querySelector('.rd-handoff')?.insertAdjacentHTML('beforeend','<button class="rd-change" id="online-own">Start your own duel instead</button>');root.querySelector('#online-own')?.addEventListener('click',exit);},20000);
      return;
    }
    root.innerHTML=`<section class="r-game-card r-result-card rd-handoff"><span class="r-eyebrow">${esc(label())} duel is ready</span><h2>Send this link to your friend</h2>
      <p>The duel starts by itself when they join. Keep this page open.</p>
      <input class="r-search rd-link" id="online-link" readonly aria-label="Duel link" value="${esc(link(code))}">
      <div class="rd-again"><button class="r-button" id="online-send">Send the link</button><button class="r-button secondary" id="online-copy">Copy link</button></div>
      <p id="online-status" role="status"></p><p class="rd-wait">Waiting for your friend…</p><button class="rd-change" id="online-cancel">Cancel</button></section>`;
    const say=text=>{const el=root.querySelector('#online-status');if(el)el.textContent=text;};
    root.querySelector('#online-send').onclick=async()=>say(await window.GameEngine?.share(`${me} challenged you to a live trivia duel (${label()}). Tap to play:`,link(code))||'');
    root.querySelector('#online-copy').onclick=async()=>{try{await navigator.clipboard.writeText(link(code));say('Link copied.');}catch{const f=root.querySelector('#online-link');f.focus();f.select();say('Press and hold the link to copy it.');}};
    root.querySelector('#online-link').onclick=e=>e.target.select();
    root.querySelector('#online-cancel').onclick=exit;
    root.querySelector('#online-send').focus({preventScroll:true});
  }
  function question(){
    document.title=pageTitle;
    const q=room.question,mine=seats().indexOf(uid)+1,left=Math.max(0,endsAt-Date.now());
    root.innerHTML=`<section class="r-game-card rd-play" data-seat="${mine}">${board()}
      <div class="r-game-status"><span>${room.index>=COUNT?'Tie-breaker':`Question ${room.index+1} of ${COUNT}`}</span><span id="duel-clock">${Math.ceil(left/1000)} seconds</span></div>
      <div class="rd-time" aria-hidden="true"><i style="animation-duration:${SECONDS}s"></i></div>
      <h2 class="r-question" tabindex="-1">${esc(q.question)}</h2>
      <div class="r-options">${q.options.map((text,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(text)}</span></button>`).join('')}</div>
      <p class="rd-wait" id="online-progress" role="status"></p></section>`;
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.answer)));
    root.querySelector('h2').focus({preventScroll:true});window.scrollTo({top:0});
    const count=()=>{const el=root.querySelector('#duel-clock');if(!el||room.status!=='QUESTION')return;const s=Math.max(0,Math.ceil((endsAt-Date.now())/1000));el.textContent=s+' seconds';if(!s){root.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);if(!host)later(()=>say(`Waiting for ${nameOf(room.hostUid)}…`),6000);return;}later(count,250);};
    count();progress();
  }
  const say=text=>{const el=root.querySelector('#online-progress');if(el)el.textContent=text;};
  function progress(){
    const other=rival(),theirs=other&&room.answers[other]!==undefined;
    if(picked!==null){root.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;b.classList.toggle('picked',i===picked);});say(theirs?'Both answers are in…':`Waiting for ${nameOf(other)}…`);}
    else if(theirs)say(`${nameOf(other)} has answered!`);
  }
  async function choose(i){
    if(picked!==null||room.status!=='QUESTION'||Date.now()>endsAt)return;
    picked=i;progress();const index=room.index;
    try{navigator.vibrate?.(15);}catch{}
    try{await fs.updateDoc(ref,{['answers.'+uid]:{choice:i,round:index}});}
    catch{if(room?.status==='QUESTION'&&room.index===index){picked=null;root.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=false;b.classList.remove('picked');});say('That did not send. Tap your answer again.');}}
  }
  function answerScreen(){
    const q=room.question,mine=room.answers[uid],ok=mine===q.correctIndex,other=rival();
    const who=i=>seats().filter(id=>room.answers[id]===i).map(id=>`<em class="rd-chip s${seats().indexOf(id)+1}">${esc(id===uid?'You':nameOf(id))}</em>`).join('');
    root.innerHTML=`<section class="r-game-card rd-play" data-seat="${seats().indexOf(uid)+1}">${board()}
      <h2 class="r-question">${esc(q.question)}</h2>
      <div class="r-options">${q.options.map((text,i)=>`<button class="r-option ${i===q.correctIndex?'correct':i===mine?'wrong':''}" disabled><small>${i===q.correctIndex?'✓':i===mine?'×':String.fromCharCode(65+i)}</small><span>${esc(text)}</span>${who(i)}</button>`).join('')}</div>
      <div class="r-feedback ${ok?'good':'bad'}" role="status"><p><strong>${ok?'Correct! One point.':mine===undefined?'Time’s up.':'Not this time.'}</strong> ${ok?'':`The answer is ${esc(q.options[q.correctIndex])}.`} ${other&&room.answers[other]===undefined?esc(nameOf(other))+' did not answer.':''}</p></div></section>`;
    try{navigator.vibrate?.(ok?30:[50,40,50]);}catch{}
  }
  function finish(){
    const ids=seats(),[a,b]=ids,pa=room.players[a],pb=room.players[b]||{name:'Your friend',score:0,marks:''};
    const draw=pa.score===pb.score,winner=pa.score>pb.score?a:b,won=!draw&&winner===uid,mine=room.players[uid]||{score:0,marks:''};
    window.GameEngine?.completeGame('Online Trivia Duel',Math.min(mine.score,mine.marks.length),mine.marks.length||COUNT,{attemptId:`online-${code}-${room.createdAt}-${round}-${uid}`});
    const gone=silent>=3||room.players[rival()]?.marks.endsWith('---');
    root.innerHTML=`<section class="r-game-card r-result-card rd-final">${won&&!calm()?confetti():''}<span class="r-eyebrow">${esc(label())} duel</span>
      <h2 tabindex="-1">${draw?'It’s a draw.':won?'You win!':esc(nameOf(winner))+' wins!'}</h2>
      <div class="r-stat-grid rd-versus">${ids.map(id=>{const p=room.players[id];return `<div class="r-stat rd-seat ${!draw&&id===winner?'won':''}"><strong>${p.score}</strong><span>${esc(p.name)}${id===uid?' (you)':''}</span><div class="rd-dots" aria-hidden="true">${[...p.marks].map(dot).join('')}</div></div>`;}).join('')}</div>
      ${gone?`<p class="rd-series">${esc(nameOf(rival()))} stopped answering.</p>`:''}
      <div class="rd-again">${host?'<button class="r-button" id="online-again">Rematch</button>':`<p class="rd-wait">If ${esc(nameOf(room.hostUid))} taps Rematch, it starts here too.</p>`}<button class="r-button ${host?'secondary':''}" id="online-new">${host?'New duel link':'Challenge another friend'}</button><button class="r-button secondary" id="online-share">Share result</button></div>
      <p id="duel-shared" role="status"></p><a class="rd-hub" href="/duel-games.html">Explore all two-player games →</a></section>`;
    root.querySelector('#online-again')?.addEventListener('click',e=>{e.currentTarget.disabled=true;deck=newDeck();keepSeat();ask(0);});
    root.querySelector('#online-new').onclick=exit;
    root.querySelector('#online-share').onclick=async()=>{
      const line=m=>[...m].map(x=>x==='1'?'🟩':'🟥').join('');
      const text=(draw?`${pa.name} and ${pb.name} drew ${pa.score} to ${pb.score}`:`${nameOf(winner)} beat ${nameOf(winner===a?b:a)} ${Math.max(pa.score,pb.score)} to ${Math.min(pa.score,pb.score)}`)+` in a live ${label()} duel.\n${line(pa.marks)}\n${line(pb.marks)}\nDuel your own friend:`;
      root.querySelector('#duel-shared').textContent=await window.GameEngine?.share(text,'https://thequizrealm.com/duel.html')||'';
    };
    window.scrollTo({top:0});root.querySelector('h2').focus({preventScroll:true});
  }
  function confetti(){const c=['#64e5cb','#ffcc58','#fff8e9'];return `<div class="rd-confetti" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${c[i%3]};animation-delay:${(i%9)*70}ms;--spin:${i%2?'':'-'}${200+i*17}deg"></i>`).join('')}</div>`;}

  /* ---------- ways in ---------- */
  function prepare(options){root=options.root;back=options.back;pageTitle=pageTitle||document.title;room=null;lead.soon=false;silent=0;tries=0;}
  async function create(options){
    prepare(options);({name:me,topic,level}=options);host=true;round=0;deck=newDeck();
    if(deck.length<COUNT+EXTRA)throw new Error('Choose another topic for a full duel.');
    await connect();
    for(let i=0;;i++){
      code=Array.from({length:4},()=>LETTERS[Math.floor(Math.random()*LETTERS.length)]).join('');ref=fs.doc(window.db,'group_rooms',code);
      if(!(await fs.getDoc(ref)).exists())break;
      if(i>10)throw new Error('No free duel link right now. Please try again.');
    }
    await fs.setDoc(ref,{status:'LOBBY',hostUid:uid,players:{},answers:{},index:-1,total:COUNT+EXTRA,createdAt:Date.now(),category:topic});
    await fs.updateDoc(ref,{['players.'+uid]:{name:me,score:0}});
    keepSeat();history.replaceState(null,'','/duel.html?room='+code);
    window.GameEngine?.trackEvent('online_duel_created',{category_id:topic});listen();
  }
  async function join(name){
    me=name;await connect();ref=fs.doc(window.db,'group_rooms',code);
    await fs.runTransaction(window.db,async t=>{
      const snap=await t.get(ref),now=snap.exists()?clean(snap.data()):null;
      if(!now||Date.now()-now.createdAt>864e5)throw new Error('This duel link has expired. Start your own and send it back.');
      if(now.hostUid===uid)throw new Error('This is your own duel link. Send it to a friend.');
      topic=window.RealmRounds.resolve(now.category)||'mixed';
      if(now.players[uid])return;
      if(now.status!=='LOBBY'||Object.keys(now.players).length>=2)throw new Error('Someone has already joined this duel. Start your own instead.');
      t.update(ref,{['players.'+uid]:{name:me,score:0}});
    });
    host=false;deck=[];keepSeat();window.GameEngine?.trackEvent('online_duel_joined',{category_id:topic});listen();
  }
  /* Opening a duel link, or coming back to one after the phone closed the tab. Returns false when there is no link. */
  function enter(options){
    const wanted=(new URLSearchParams(location.search).get('room')||'').toUpperCase();
    if(!/^[A-Z]{4}$/.test(wanted))return false;
    prepare(options);code=wanted;
    const seat=savedSeat(code);
    if(seat){
      ({host,me,topic,level,deck,round}=seat);
      root.innerHTML='<section class="r-game-card r-result-card rd-handoff"><h2>Returning to your duel…</h2></section>';
      connect().then(()=>{ref=fs.doc(window.db,'group_rooms',code);listen();}).catch(e=>note('Could not reconnect.',e.message));
      return true;
    }
    root.innerHTML=`<form class="r-game-card r-result-card rd-handoff"><span class="r-eyebrow">Live trivia duel</span><h2>You’ve been challenged!</h2><p>Seven questions, both of you at the same time.</p>
      <input class="r-search rd-link" id="online-name" maxlength="20" autocomplete="off" aria-label="Your name" placeholder="Your name, or leave it empty">
      <div class="rd-again"><button class="r-button" type="submit">Join the duel <span aria-hidden="true">→</span></button><button class="r-button secondary" type="button" id="online-own">Start my own duel</button></div>
      <p role="alert" id="duel-error"></p><p class="r-footnote">Your friend will see this name. A nickname is fine.</p></form>`;
    const form=root.querySelector('form'),button=form.querySelector('[type=submit]');root.querySelector('#online-name').value=keptName();
    root.querySelector('#online-own').onclick=exit;
    form.onsubmit=async e=>{
      e.preventDefault();const name=nickname(root.querySelector('#online-name').value.trim());
      button.disabled=true;button.textContent='Joining…';root.querySelector('#duel-error').textContent='';
      try{await join(name);}catch(error){button.disabled=false;button.textContent='Join the duel →';root.querySelector('#duel-error').textContent=/permission|insufficient/i.test(error.message)?'This duel can no longer be joined. Start your own instead.':error.message;}
    };
    return true;
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&stop){if(pageTitle)document.title=pageTitle;if(host&&room&&!timers.size)lead(true);}});
  document.addEventListener('keydown',e=>{if(stop&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-4]$/.test(e.key)&&root.querySelector('[data-answer]:not(:disabled)'))choose(Number(e.key)-1);});
  // No name typed? Nobody should have to stop for that, so the seat gets a nickname. A typed name is kept for the next duel.
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const nickname=typed=>{
    const key='tqr:duel-name';let kept='';
    try{if(typed)localStorage.setItem(key,typed.slice(0,20));else kept=localStorage.getItem(key)||'';}catch{}
    return typed||kept||pick(['Clever','Sleepy','Lucky','Brave','Grumpy','Quick','Secret','Hungry'])+' '+pick(['Fox','Otter','Panda','Owl','Goat','Koala','Tiger','Penguin']);
  };
  const keptName=()=>{try{return localStorage.getItem('tqr:duel-name')||'';}catch{return'';}};
  window.DuelOnline={create,enter,nickname,keptName,active:()=>Boolean(stop)};
})();
