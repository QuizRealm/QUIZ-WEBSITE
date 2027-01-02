/* Sudoku: every puzzle is made on the device and checked to have exactly one answer. */
(function(){
  'use strict';
  const BOX=i=>Math.floor(i/27)*3+Math.floor(i%9/3),ROW=i=>Math.floor(i/9),COL=i=>i%9;
  const LEVELS={easy:['Easy',41],medium:['Medium',34],hard:['Hard',29],expert:['Expert',25]};
  /* counts answers up to `limit`, filling the cell with the fewest choices first */
  function solve(start,limit,random){
    const g=start.slice(),rows=Array(9).fill(0),cols=Array(9).fill(0),boxes=Array(9).fill(0);let count=0,first=null;
    for(let i=0;i<81;i++)if(g[i]){const b=1<<g[i];if((rows[ROW(i)]|cols[COL(i)]|boxes[BOX(i)])&b)return{count:0};rows[ROW(i)]|=b;cols[COL(i)]|=b;boxes[BOX(i)]|=b;}
    (function step(){
      let at=-1,best=10,mask=0;
      for(let i=0;i<81;i++)if(!g[i]){const free=1022&~(rows[ROW(i)]|cols[COL(i)]|boxes[BOX(i)]);let n=0;for(let m=free;m;m&=m-1)n++;if(n<best){best=n;at=i;mask=free;if(n<2)break;}}
      if(at<0){count++;if(!first)first=g.slice();return;}
      if(!best)return;
      let options=[];for(let n=1;n<10;n++)if(mask>>n&1)options.push(n);
      if(random)options=options.sort(()=>random()-.5);
      for(const n of options){const b=1<<n;g[at]=n;rows[ROW(at)]|=b;cols[COL(at)]|=b;boxes[BOX(at)]|=b;step();g[at]=0;rows[ROW(at)]^=b;cols[COL(at)]^=b;boxes[BOX(at)]^=b;if(count>=limit)return;}
    })();
    return{count,first};
  }
  function make(clues,random=Math.random){
    let best=null;
    for(let attempt=0;attempt<4;attempt++){
      const full=solve(Array(81).fill(0),1,random).first,g=full.slice();let left=81;
      const order=Array.from({length:41},(_,i)=>i).map(i=>[random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
      for(const i of order){
        if(left<=clues)break;const j=80-i,a=g[i],b=g[j];g[i]=g[j]=0;
        if(solve(g,2).count===1)left-=i===j?1:2;else{g[i]=a;g[j]=b;}
      }
      if(!best||left<best.left)best={puzzle:g,answer:full,left};if(left<=clues+1)break;
    }
    return best;
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={make,solve};return;}
  const {root,$,$$,picks,keep,seeded,today,clock,share,begin,done,buzz,logDay}=window.NG;
  let g,level='easy',daily=false,at=-1,notes=false,timer=null,won=false;
  const now=()=>g.time+(g.started?(Date.now()-g.started)/1000:0);
  function start(next,day){
    level=next;daily=day;const made=make(LEVELS[level][1],day?seeded(today()*7+3):Math.random);
    g={level,day:day?today():0,puzzle:made.puzzle,answer:made.answer,now:made.puzzle.slice(),marks:Array(81).fill(0),past:[],hints:0,slips:0,time:0,started:0};won=false;at=-1;begin();draw();
  }
  const store=()=>keep({game:won?null:{...g,time:now(),started:0,past:[]}});
  function draw(){
    clearInterval(timer);
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('level',[...Object.entries(LEVELS).map(([k,v])=>[k,v[0]]),['daily','Daily']],daily?'daily':level)}
      <div class="ng-bar"><span>${daily?'Today’s puzzle':LEVELS[level][0]}</span><strong id="sd-time">0:00</strong><span id="sd-slips"></span></div>
      <div class="sd-grid" role="grid" aria-label="Sudoku grid">${Array.from({length:81},(_,i)=>`<button type="button" role="gridcell" data-i="${i}"></button>`).join('')}</div>
      <div class="sd-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-n="${n}">${n}<small></small></button>`).join('')}</div>
      <div class="ng-tools"><button type="button" id="sd-undo">Undo</button><button type="button" id="sd-clear">Erase</button><button type="button" id="sd-notes" aria-pressed="${notes}">Notes</button><button type="button" id="sd-hint">Hint</button></div>
      <p class="ng-say" id="sd-say" role="status">Pick a square, then a number.</p></section>`;
    $$('[data-level]').forEach(b=>b.onclick=()=>b.dataset.level==='daily'?start('medium',true):start(b.dataset.level,false));
    $$('[data-i]').forEach(b=>b.onclick=()=>{at=Number(b.dataset.i);paint();});$$('[data-n]').forEach(b=>b.onclick=()=>put(Number(b.dataset.n)));
    $('#sd-undo').onclick=undo;$('#sd-clear').onclick=()=>put(0);$('#sd-notes').onclick=e=>{notes=!notes;e.currentTarget.setAttribute('aria-pressed',notes);say(notes?'Notes on. Numbers go in small.':'Notes off.');};$('#sd-hint').onclick=hint;
    timer=setInterval(()=>{const el=$('#sd-time');if(!el)return clearInterval(timer);if(!won)el.textContent=clock(now());},500);paint();
  }
  const say=(t,tone='')=>{const el=$('#sd-say');el.textContent=t;el.className='ng-say '+tone;};
  function paint(){
    const same=at>=0?g.now[at]:0;
    $$('[data-i]').forEach((b,i)=>{const v=g.now[i],bad=v&&v!==g.answer[i];
      b.className=[g.puzzle[i]?'given':'',at>=0&&i!==at&&(ROW(i)===ROW(at)||COL(i)===COL(at)||BOX(i)===BOX(at))?'near':'',same&&v===same?'same':'',i===at?'at':'',bad?'bad':''].join(' ');
      b.innerHTML=v?v:g.marks[i]?`<span>${[1,2,3,4,5,6,7,8,9].map(n=>`<i>${g.marks[i]>>n&1?n:''}</i>`).join('')}</span>`:'';
      b.setAttribute('aria-label',`Row ${ROW(i)+1}, column ${COL(i)+1}: ${v||'empty'}${bad?', does not fit':''}`);b.tabIndex=i===Math.max(0,at)?0:-1;});
    $$('[data-n]').forEach(b=>{const n=Number(b.dataset.n),left=9-g.now.filter((v,i)=>v===n&&v===g.answer[i]).length;b.disabled=left<1;$('small',b).textContent=left;});
    $('#sd-slips').textContent=g.slips?`${g.slips} ${g.slips===1?'slip':'slips'}`:'No slips';$('#sd-undo').disabled=!g.past.length;
  }
  function put(n){
    if(won)return;if(at<0)return say('Pick a square first.');if(g.puzzle[at])return say('That number was there from the start.');
    if(!g.started)g.started=Date.now();
    g.past.push([at,g.now[at],g.marks.slice()]);
    if(notes&&n){g.marks[at]^=1<<n;g.now[at]=0;say('');}
    else{
      g.now[at]=g.now[at]===n?0:n;g.marks[at]=0;const v=g.now[at];
      if(v&&v!==g.answer[at]){g.slips++;buzz([40,40,40]);say('That one does not fit here.','bad');}
      else if(v){buzz(15);say('');for(let i=0;i<81;i++)if(ROW(i)===ROW(at)||COL(i)===COL(at)||BOX(i)===BOX(at))g.marks[i]&=~(1<<v);}
    }
    paint();store();if(g.now.every((v,i)=>v===g.answer[i]))finish();
  }
  function undo(){const p=g.past.pop();if(!p)return;at=p[0];g.now[at]=p[1];g.marks=p[2];paint();store();}
  function hint(){
    if(won)return;let i=at>=0&&g.now[at]!==g.answer[at]?at:-1;
    if(i<0){const open=g.now.map((v,k)=>v===g.answer[k]?-1:k).filter(k=>k>=0);i=open[Math.floor(Math.random()*open.length)];}
    at=i;g.hints++;if(!g.started)g.started=Date.now();g.now[i]=g.answer[i];g.marks[i]=0;paint();store();say(`It is ${g.answer[i]}.`,'good');if(g.now.every((v,k)=>v===g.answer[k]))finish();
  }
  function finish(){
    const secs=Math.round(now());won=true;g.time=secs;g.started=0;clearInterval(timer);store();done(81-Math.min(40,g.slips+g.hints*2),81);
    if(daily)logDay(clock(secs));const name=daily?'daily':level,old=window.NG.saved['best-'+name],clean=!g.hints;if(clean&&(!old||secs<old))keep({['best-'+name]:secs});
    const end=document.createElement('div');end.className='ng-end';end.innerHTML=`<h2 tabindex="-1">Solved in ${clock(secs)}</h2><p>${g.slips?g.slips+(g.slips===1?' slip':' slips'):'No slips'}, ${g.hints?g.hints+(g.hints===1?' hint':' hints'):'no hints'}.${clean&&old?` Your best is ${clock(Math.min(old,secs))}.`:''}</p><button class="r-button" id="sd-again">New puzzle</button><button class="r-button secondary" id="sd-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.sd-pad').replaceWith(end);$('.ng-tools').remove();say('');$('#sd-time').textContent=clock(secs);$('#sd-again').onclick=()=>start(level,false);
    $('#sd-share').onclick=()=>share(`I solved ${daily?'today’s':'a '+LEVELS[level][0].toLowerCase()} sudoku in ${clock(secs)}${g.slips?'':' with no slips'}. Can you beat it?`);$('h2',end).focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if(won||!g||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(/^[1-9]$/.test(e.key)){put(Number(e.key));e.preventDefault();}else if(['Backspace','Delete','0'].includes(e.key)){put(0);e.preventDefault();}
    else if(e.key.startsWith('Arrow')&&root.contains(document.activeElement)){const d={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key];at=((at<0?0:at+d)+81)%81;paint();$$('[data-i]')[at].focus();e.preventDefault();}
  });
  document.addEventListener('visibilitychange',()=>{if(!g||won)return;if(document.hidden){g.time=now();g.started=0;store();}else if(g.past.length)g.started=Date.now();});
  const old=window.NG.saved.game,wanted=new URLSearchParams(location.search).get('play')==='daily';
  if(wanted&&old?.day!==today())start('medium',true);
  else if(old&&old.puzzle?.length===81&&(!old.day||old.day===today())){g={...old,past:[],started:0};level=g.level;daily=!!g.day;begin();draw();if(g.now.some((v,i)=>v!==g.puzzle[i]))say('Welcome back. Your puzzle is where you left it.');}else start('easy',false);
})();
