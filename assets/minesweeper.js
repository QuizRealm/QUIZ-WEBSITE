/* Minesweeper. The first tap is always safe and opens a space around it. */
(function(){
  'use strict';
  const LEVELS={easy:['Easy',9,9,10],medium:['Medium',12,16,30],hard:['Hard',16,22,66]};
  const around=(i,w,h)=>{const x=i%w,y=Math.floor(i/w),out=[];for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const a=x+dx,b=y+dy;if((dx||dy)&&a>=0&&b>=0&&a<w&&b<h)out.push(b*w+a);}return out;};
  function lay(w,h,mines,safe,random=Math.random){
    const keepOut=new Set([safe,...around(safe,w,h)]),spots=Array.from({length:w*h},(_,i)=>i).filter(i=>!keepOut.has(i));
    for(let i=spots.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]];}
    const mine=Array(w*h).fill(false);spots.slice(0,mines).forEach(i=>mine[i]=true);
    return{mine,count:mine.map((m,i)=>m?-1:around(i,w,h).filter(k=>mine[k]).length)};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={lay,around,LEVELS};return;}
  const {root,$,$$,picks,keep,clock,share,begin,done,buzz}=window.NG;
  let level=window.NG.saved.level||'easy',w,h,mines,field,open,flag,over,began,timer,flags=false;if(!LEVELS[level])level='easy';
  function start(){[,w,h,mines]=LEVELS[level];field=null;open=new Set();flag=new Set();over=null;began=0;clearInterval(timer);begin();draw();}
  function draw(){
    root.innerHTML=`<section class="ng-card">${picks('level',Object.entries(LEVELS).map(([k,v])=>[k,v[0]]),level)}
      <div class="ng-bar"><span id="ms-left"></span><strong id="ms-time">0:00</strong></div>
      <div class="ms-scroll"><div class="ms-grid" style="--w:${w}" role="grid" aria-label="Minefield, ${w} by ${h}">${Array.from({length:w*h},(_,i)=>`<button type="button" data-i="${i}" role="gridcell" tabindex="${i?-1:0}"></button>`).join('')}</div></div>
      <p class="ng-say" id="ms-say" role="status">Tap a square to start. The first one is always safe.</p>
      <div class="ng-tools"><button type="button" id="ms-flag" aria-pressed="${flags}">🚩 Flag mode</button><button type="button" id="ms-new">New game</button></div></section>`;
    $$('[data-level]').forEach(b=>b.onclick=()=>{level=b.dataset.level;keep({level});start();});$('#ms-new').onclick=start;
    $('#ms-flag').onclick=e=>{flags=!flags;e.currentTarget.setAttribute('aria-pressed',flags);$('#ms-say').textContent=flags?'Flag mode: taps place flags.':'Taps open squares. Hold a square to flag it.';};
    const grid=$('.ms-grid');let held=null,skip=false;
    grid.onpointerdown=e=>{const b=e.target.closest('[data-i]');skip=false;if(!b||e.button)return;held=setTimeout(()=>{skip=true;buzz(35);mark(Number(b.dataset.i));},380);};
    grid.onpointerup=grid.onpointerleave=grid.onpointercancel=()=>clearTimeout(held);
    grid.oncontextmenu=e=>{e.preventDefault();clearTimeout(held);const b=e.target.closest('[data-i]');if(b&&!skip)mark(Number(b.dataset.i));};
    grid.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;if(skip){skip=false;return;}const i=Number(b.dataset.i);flags&&!open.has(i)?mark(i):dig(i);};
    grid.onkeydown=e=>{const i=Number(document.activeElement.dataset.i),to={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-w,ArrowDown:i+w}[e.key];if(e.key==='f'){mark(i);}else if(to>=0&&to<w*h){e.preventDefault();const b=$$('[data-i]');b[i].tabIndex=-1;b[to].tabIndex=0;b[to].focus();}};
    paint();
  }
  function paint(){
    $$('[data-i]').forEach((b,i)=>{const seen=open.has(i),n=field?.count[i],boom=over&&field.mine[i]&&!flag.has(i);b.className=seen?'open n'+n:flag.has(i)?'flag'+(over&&!field.mine[i]?' wrong':''):boom?'mine':'';b.textContent=seen?(n>0?n:''):flag.has(i)?'🚩':boom?'✹':'';b.setAttribute('aria-label',`Row ${Math.floor(i/w)+1}, column ${i%w+1}: ${seen?n||'clear':flag.has(i)?'flag':'closed'}`);});
    $('#ms-left').textContent=`${mines-flag.size} mines left`;
  }
  function mark(i){if(over||open.has(i))return;flag.has(i)?flag.delete(i):flag.add(i);paint();}
  function dig(i){
    if(over||flag.has(i))return;
    if(!field){field=lay(w,h,mines,i);began=Date.now();timer=setInterval(()=>{const el=$('#ms-time');if(!el||over)return clearInterval(timer);el.textContent=clock((Date.now()-began)/1000);},500);$('#ms-say').textContent='Each number counts the mines touching it.';}
    let list=[i];
    // tapping a number whose flags are all placed opens the rest around it
    if(open.has(i)){const near=around(i,w,h);if(field.count[i]<1||near.filter(k=>flag.has(k)).length!==field.count[i])return;list=near.filter(k=>!flag.has(k)&&!open.has(k));}
    while(list.length){const k=list.pop();if(open.has(k)||flag.has(k))continue;if(field.mine[k])return lose(k);open.add(k);if(!field.count[k])list.push(...around(k,w,h));}
    paint();if(open.size===w*h-mines)win();
  }
  function lose(i){over='lost';clearInterval(timer);buzz([60,40,120]);paint();$$('[data-i]')[i].classList.add('boom');done(0,1);end('Boom. That one was a mine.',`You had cleared ${Math.round(open.size/(w*h-mines)*100)}% of the field.`);}
  function win(){over='won';clearInterval(timer);const secs=Math.round((Date.now()-began)/1000),key='best-'+level,old=window.NG.saved[key];if(!old||secs<old)keep({[key]:secs});field.mine.forEach((m,i)=>m&&flag.add(i));paint();done(1,1);end(`Cleared in ${clock(secs)}`,old?`Your best on ${LEVELS[level][0].toLowerCase()} is ${clock(Math.min(old,secs))}.`:'That is your first win at this level.',`I cleared a ${LEVELS[level][0].toLowerCase()} minefield in ${clock(secs)}. Can you beat it?`);}
  function end(title,text,note){const e=document.createElement('div');e.className='ng-end';e.innerHTML=`<h2 tabindex="-1">${title}</h2><p>${text}</p><button class="r-button" id="ms-again">Play again</button>${note?'<button class="r-button secondary" id="ms-share">Share</button>':''}<p id="ng-shared" role="status"></p>`;$('.ng-tools').before(e);$('#ms-say').textContent='';$('#ms-again').onclick=start;if(note)$('#ms-share').onclick=()=>share(note);$('h2',e).focus({preventScroll:true});}
  start();
})();
