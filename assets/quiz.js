(function(){
  'use strict';
  const el=document.getElementById('quiz-app');if(!el)return;
  const params=new URLSearchParams(location.search);
  const mode=params.get('mode')||'standard';
  const registry=window.RealmRounds;
  // ?mode=daily is the Daily Ten; with a subject that has its own daily set, it is that subject's quiz of the day.
  const themeId=mode==='daily'&&Object.hasOwn(registry.themes,(params.get('category')||'').toLowerCase())?params.get('category').toLowerCase():'';
  const theme=themeId?registry.themes[themeId]:null,today=new Date().toISOString().slice(0,10);
  const daily=mode==='daily'&&!theme;
  let subject=theme?theme.duel:daily?'mixed':(params.get('category')||params.get('id')||'mixed');
  const difficulty=daily?'easy':['easy','medium','hard'].includes(params.get('difficulty')||params.get('diff')) ? (params.get('difficulty')||params.get('diff')) : 'easy';
  let seed=Array.from((daily||theme?today+themeId:Date.now().toString())+subject).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const config=CATEGORY_CONFIG;
  // Old personality quiz bookmarks used the trivia player. Offer the closest
  // current activity explicitly when the original quiz is unavailable.
  const legacy=new Map([
    ['social_battery',['Social Recharge','social-battery-test.html']],
    ['ick_factor',['The Ick Test','ick-test.html']],
    ['birth_order',['Family Roles','family-trauma-test.html']],
    ['eq_test',['Communication Style','toxic-radar-test.html']],
    ['red_flags',['Communication Style','toxic-radar-test.html']]
  ]).get(subject.toLowerCase());
  subject=registry.resolve(subject)||'unknown';
  // Shuffle the whole bank once per cycle and take the next ten each day, so nothing repeats until it runs out.
  function dailySet(){
    const day=Math.floor(Date.parse(new Date().toISOString().slice(0,10))/864e5),days=Math.floor(DAILY_BANK.length/10),order=DAILY_BANK.slice();
    let s=Math.imul(Math.floor(day/days)+1,2654435761)>>>0;
    for(let i=order.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=Math.floor(s/4294967296*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    const at=day%days*10;return order.slice(at,at+10);
  }
  const pool=theme?registry.round(registry.themed(themeId,Math.floor(Date.parse(today)/864e5)),{random}):daily?registry.round(dailySet(),{random}):registry.get(subject,difficulty,random);
  const questions=pool.map(q=>({question:q.question,
    answers:q.options.map((text,i)=>({text,correct:i===q.correctIndex})),
    explanation:q.explanation||q.explain||null}));
  let index=0,score=0,locked=false;
  const review=[];
  let streak=0,bestStreak=0;
  function trail(){
    return questions.map((_,i)=>`<i class="${review[i]?(review[i].ok?'hit':'miss'):i===index?'here':''}">${review[i]?(review[i].ok?'✓':'×'):i+1}</i>`).join('');
  }
  const attemptId=theme?'daily-'+themeId+'-'+today:daily?'daily-'+new Date().toISOString().slice(0,10):'quiz-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  const label=theme?'Daily '+theme.label+' Quiz':subject==='mixed'?'Mixed knowledge':(config[subject]?.label||subject.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]/g,' '));
  document.getElementById('quiz-topic').textContent=!questions.length?'Choose a quiz':daily?'The Daily Ten':label;
  // The guide below the quiz is written for a mixed round. Name the real subject instead.
  const guide=document.getElementById('round-guide');
  if(guide&&questions.length&&(theme||subject!=='mixed')){
    guide.textContent='How the '+(theme?label:label+' quiz').replace(/^Daily/,'daily')+' works';
    const text=guide.nextElementSibling;if(text)text.textContent=text.textContent.replace(/^A mixed round draws ten questions from [^.]*\./,theme?'Everybody gets the same ten questions today: four easy, four medium and two hard. New ones come at midnight UTC.':'This round has '+questions.length+' questions about '+label+'.');
  }
  if(theme)document.title=label+': ten new questions today | TheQuizRealm';
  const roundUrl=theme?'/quiz.html?category='+themeId+'&mode=daily':daily?'/quiz.html?category=mixed&mode=daily':'/quiz.html?category='+encodeURIComponent(subject)+'&difficulty='+difficulty;
  function render(){
    if(!questions.length && legacy){
      el.innerHTML=`<section class="r-game-card"><h2>Looking for a personality quiz?</h2><p>This older quiz is no longer available here. Try a related activity or explore the full collection.</p><div class="r-actions"><a class="r-button" href="/${legacy[1]}">${legacy[0]}</a><a class="r-button secondary" href="/identity-lab.html">All personality quizzes</a></div></section>`;
      return;
    }
    if(!questions.length){el.innerHTML='<div class="r-game-card"><h2>This quiz is unavailable.</h2><p>Try a mixed round or pick a different topic.</p><div class="r-actions"><a class="r-button" href="/quiz.html?category=mixed">Play mixed trivia</a><a class="r-button secondary" href="/categories.html?filter=trivia">Find a quiz</a></div></div>';return;}
    locked=false;const q=questions[index];
    el.innerHTML=`<section class="r-game-card" aria-label="Quiz question"><div class="r-game-status"><span>Question ${index+1} of ${questions.length}</span><span><b id="quiz-score">${score}</b> correct${daily||theme?'':' · '+escape(difficulty)}</span></div><div class="r-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${index}"><span style="width:${index/questions.length*100}%"></span></div><div aria-hidden="true" class="rd-dots rd-trail">${trail()}</div><h2 class="r-question" tabindex="-1">${escape(q.question)}</h2><p class="hub-choice" id="quiz-hint">Choose one answer. No timer.</p><div class="r-options" role="group" aria-describedby="quiz-hint" aria-label="Choose an answer">${q.answers.map((a,i)=>`<button class="r-option" data-answer="${i}"><small>${String.fromCharCode(65+i)}</small><span>${escape(a.text)}</span></button>`).join('')}</div><div id="answer-feedback" aria-live="polite"></div></section>`;
    el.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));
    if(index>0)el.querySelector('.r-question').focus();
  }
  function answer(choice){
    if(locked)return;locked=true;const q=questions[index],correct=q.answers[choice].correct;if(correct)score++;
    review.push({question:q.question,correct:q.answers.find(a=>a.correct).text,yours:q.answers[choice].text,ok:correct,explanation:q.explanation});
    streak=correct?streak+1:0;bestStreak=Math.max(streak,bestStreak);
    el.querySelector('.rd-trail').innerHTML=trail();
    el.querySelectorAll('[data-answer]').forEach((b,i)=>{b.disabled=true;if(q.answers[i].correct)b.classList.add('correct');else if(i===choice)b.classList.add('wrong');});
    el.querySelector('#quiz-score').textContent=String(score);
    const progress=el.querySelector('[role=progressbar]');
    progress.setAttribute('aria-valuenow',String(index+1));
    progress.firstElementChild.style.width=(index+1)/questions.length*100+'%';
    el.querySelector('#quiz-hint').textContent=correct?(streak>=2?streak+' correct in a row!':'One point earned.'):'The check mark shows the correct answer.';
    el.querySelector('.correct small').textContent='✓';
    if(!correct)el.querySelector('.wrong small').textContent='×';
    const feedback=el.querySelector('#answer-feedback');feedback.className='r-feedback';
    feedback.innerHTML=`<p><strong>${correct?'Correct!':'The answer is '+escape(q.answers.find(a=>a.correct).text)+'.'}</strong>${q.explanation?' '+escape(q.explanation):''}</p><div class="r-actions"><button class="r-button" id="quiz-next">${index===questions.length-1?'See my results':'Next question'} <span aria-hidden="true">→</span></button></div>`;
    feedback.querySelector('button').onclick=event=>{
      if(!event.currentTarget.isConnected||event.currentTarget.disabled)return;
      event.currentTarget.disabled=true;
      index++;index<questions.length?render():finish();
    };feedback.querySelector('button').focus();
  }
  function finish(){
    const recorded=window.GameEngine?.completeGame(daily?'Daily Challenge':theme?label:label+' Quiz',score,questions.length,{daily,attemptId,gameId:daily?'daily':theme?'daily/'+themeId:'trivia/'+subject});
    try{const done=JSON.parse(localStorage.getItem('tqr:daily-done')||'{}');done[themeId||(daily?'ten':'')]=today;delete done[''];localStorage.setItem('tqr:daily-done',JSON.stringify(done));}catch{}
    const duel='/duel.html?category='+encodeURIComponent(subject);
    const nextLevel=difficulty==='easy'?'medium':'hard';
    const challenge=daily||theme?'<a href="/daily.html#subjects">More daily quizzes →</a>':difficulty==='hard'?'':`<a href="/quiz.html?category=${encodeURIComponent(subject)}&amp;difficulty=${nextLevel}">Try ${nextLevel} →</a>`;
    el.innerHTML=`<section class="r-game-card r-result-card"><span class="r-eyebrow" style="justify-content:center">Round complete</span><h2>${score===questions.length?'A clean sweep.':score>=questions.length*.7?'Nicely played.':'Curiosity wins.'}</h2><div class="r-result-score">${score}<span style="font-size:30px;color:var(--r-muted)"> / ${questions.length}</span></div><div class="rd-dots rd-trail" aria-hidden="true">${trail()}</div><p class="rd-streak">Best streak · ${bestStreak} correct in a row</p><p>${recorded?'Your XP and results have been saved in this browser.':daily||theme?'Today’s challenge is already in your history. Replays are always welcome.':'Your round is complete.'}</p><div class="r-actions"><a class="r-button" href="${escape(roundUrl)}">${daily?'Replay the Daily Ten':theme?'Replay this quiz':'Play another round'}</a><a class="r-button secondary" href="/profile.html">My progress</a><button class="r-button secondary" id="share-score" data-share>Share result</button></div><p class="r-footnote" id="share-status" aria-live="polite"></p><nav class="rd-next" aria-label="More ways to play">${challenge}<a href="${duel}">Play a duel →</a><a href="/duel-games.html">All two-player games →</a></nav></section><section class="r-prose r-section"><h2>Your answer review</h2>${review.map((r,i)=>`<details><summary>${r.ok?'✓':'○'} ${i+1}. ${escape(r.question)}</summary><p>Correct answer: <strong>${escape(r.correct)}</strong>${r.explanation?`<br>${escape(r.explanation)}`:''}${r.ok?'':`<br>Your answer: ${escape(r.yours)}`}</p></details>`).join('')}</section>`;
    el.querySelector('#share-score').onclick=async()=>{const marks=review.map(x=>x.ok?'🟩':'🟥').join('');const text=`I scored ${score}/${questions.length} on ${daily?'the Daily Ten':theme?'the '+label:label} at TheQuizRealm.\n${marks}\nCan you beat me?`;el.querySelector('#share-status').textContent=await window.GameEngine?.share(text,'https://thequizrealm.com'+roundUrl)||'';};
    el.querySelector('h2').tabIndex=-1;el.querySelector('h2').focus();
  }
  document.addEventListener('keydown',event=>{if(locked||event.repeat||event.ctrlKey||event.altKey||event.metaKey||/input|textarea|select/i.test(document.activeElement?.tagName))return;const i=['1','2','3','4'].indexOf(event.key);if(i>=0&&questions[index]?.answers[i])answer(i);});
  if(questions.length)window.GameEngine?.trackEvent('game_start',{game_name:daily?'Daily Challenge':theme?label:label+' Quiz',game_type:'trivia'});
  render();
})();
