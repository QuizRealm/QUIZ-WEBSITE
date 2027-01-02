/* Block Puzzle: drop three pieces at a time on an 8 by 8 board and clear full rows and columns. */
(function(){
  'use strict';
  const N=8;
  // each shape is a list of [x,y]
  const row=n=>Array.from({length:n},(_,i)=>[i,0]),col=n=>Array.from({length:n},(_,i)=>[0,i]),rect=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
  const SHAPES=[[[0,0]],row(2),col(2),row(3),col(3),row(4),col(4),row(5),col(5),rect(2,2),rect(3,3),rect(2,3),rect(3,2),
    [[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],
    [[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[1,2],[0,2]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],
    [[0,0],[0,1],[0,2],[1,2],[2,2]],[[2,0],[2,1],[2,2],[0,2],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]]];
  const WEIGHT=[3,4,4,5,5,4,4,2,2,6,2,3,3,4,4,4,4,3,3,3,3,2,2,3,3,2,2];
  const fits=(b,shape,x,y)=>shape.every(([dx,dy])=>{const a=x+dx,c=y+dy;return a>=0&&c>=0&&a<N&&c<N&&!b[c*N+a];});
  const anywhere=(b,shape)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(b,shape,x,y))return[x,y];return null;};
  function put(b,shape,x,y,colour){
    const n=b.slice();shape.forEach(([dx,dy])=>n[(y+dy)*N+x+dx]=colour);
    const rows=[],cols=[];for(let i=0;i<N;i++){if(n.slice(i*N,i*N+N).every(Boolean))rows.push(i);if(Array.from({length:N},(_,y)=>n[y*N+i]).every(Boolean))cols.push(i);}
    const gone=new Set();rows.forEach(r=>{for(let x=0;x<N;x++)gone.add(r*N+x);});cols.forEach(c=>{for(let y=0;y<N;y++)gone.add(y*N+c);});gone.forEach(i=>n[i]=0);
    return{board:n,lines:rows.length+cols.length,gone:[...gone]};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={SHAPES,WEIGHT,fits,anywhere,put,N};return;}
  const {root,$,$$,keep,share,begin,done,buzz}=window.NG;
  let b,hand,score,chain,over,past;
  const pick=()=>{let r=Math.random()*WEIGHT.reduce((a,c)=>a+c);return WEIGHT.findIndex(w=>(r-=w)<0);};
  // never deal a hand where nothing at all can be placed
  function deal(){for(let t=0;t<40;t++){hand=[0,1,2].map(()=>({s:pick(),c:1+Math.floor(Math.random()*6)}));if(hand.some(h=>anywhere(b,SHAPES[h.s])))return;}hand[0]={s:0,c:1};}
  function start(){b=Array(64).fill(0);score=0;chain=0;over=false;past=null;deal();begin();draw();}
  const store=()=>keep({game:over?null:{b,hand,score,chain},best:Math.max(window.NG.saved.best||0,score)});
  const piece=(h,i)=>{if(!h)return `<span class="bp-slot"></span>`;const s=SHAPES[h.s],w=Math.max(...s.map(c=>c[0]))+1,t=Math.max(...s.map(c=>c[1]))+1;return `<button type="button" class="bp-slot ${anywhere(b,s)?'':'stuck'}" data-p="${i}" aria-label="Piece ${i+1}, ${s.length} squares"><span class="bp-piece" style="--w:${w};--t:${t}">${s.map(([x,y])=>`<i class="c${h.c}" style="grid-area:${y+1}/${x+1}"></i>`).join('')}</span></button>`;};
  function draw(){
    root.innerHTML=`<section class="ng-card ng-narrow"><div class="tf-top"><div><small>Score</small><strong>${score}</strong></div><div><small>Best</small><strong>${Math.max(window.NG.saved.best||0,score)}</strong></div><button type="button" class="r-button secondary" id="bp-new">New game</button></div>
      <div class="bp-board" role="img" aria-label="Board, eight by eight">${b.map((c,i)=>`<i data-i="${i}" class="${c?'c'+c:''}"></i>`).join('')}</div>
      <div class="bp-hand">${hand.map(piece).join('')}</div><p class="ng-say" id="bp-say" role="status">${over?'':'Drag a piece onto the board.'}</p><div class="ng-tools"><button type="button" id="bp-undo" ${past&&!over?'':'disabled'}>Undo</button></div></section>`;
    $('#bp-new').onclick=start;$('#bp-undo').onclick=()=>{if(!past)return;({b,hand,score,chain}=past);past=null;store();draw();};
    $$('[data-p]').forEach(el=>{el.onpointerdown=e=>lift(e,Number(el.dataset.p),el);el.onclick=e=>{if(e.detail)return;const i=Number(el.dataset.p),at=anywhere(b,SHAPES[hand[i].s]);if(at)place(i,...at);};});
  }
  function lift(e,i,el){
    if(over||e.button)return;e.preventDefault();const shape=SHAPES[hand[i].s],board=$('.bp-board'),r=board.getBoundingClientRect(),u=r.width/N,w=Math.max(...shape.map(c=>c[0]))+1,t=Math.max(...shape.map(c=>c[1]))+1;
    const g=el.querySelector('.bp-piece').cloneNode(true);g.classList.add('bp-held');g.style.setProperty('--u',u+'px');document.body.append(g);el.classList.add('away');
    // on a touch screen the piece floats above the finger
    const up=e.pointerType==='touch'?u*1.6:0;let at=null;
    const move=ev=>{const left=ev.clientX-w*u/2,top=ev.clientY-t*u/2-up-(e.pointerType==='touch'?t*u/2:0);g.style.transform=`translate(${left}px,${top}px)`;const x=Math.round((left-r.left)/u),y=Math.round((top-r.top)/u);at=fits(b,shape,x,y)?[x,y]:null;
      const on=new Set(at?shape.map(([dx,dy])=>(y+dy)*N+x+dx):[]),will=at?new Set(put(b,shape,x,y,1).gone):new Set();board.querySelectorAll('i').forEach((c,k)=>{c.classList.toggle('ghost',on.has(k));c.classList.toggle('will',will.has(k));});};
    const drop=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',drop);removeEventListener('pointercancel',drop);g.remove();el.classList.remove('away');board.querySelectorAll('i').forEach(c=>c.classList.remove('ghost','will'));if(ev.type==='pointerup'&&at)place(i,...at);};
    move(e);addEventListener('pointermove',move);addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  }
  function place(i,x,y){
    past={b,hand:hand.slice(),score,chain};const h=hand[i],r=put(b,SHAPES[h.s],x,y,h.c),size=SHAPES[h.s].length;
    chain=r.lines?chain+1:0;const gained=size+(r.lines?r.lines*r.lines*10*chain:0);score+=gained;b=r.board;hand[i]=null;if(hand.every(p=>!p))deal();over=!hand.some(p=>p&&anywhere(b,SHAPES[p.s]));
    buzz(r.lines?[20,30,40]:12);store();draw();
    r.gone.forEach(k=>$(`[data-i="${k}"]`).classList.add('pop'));const say=$('#bp-say');
    if(r.lines){say.textContent=`${r.lines>1?r.lines+' lines':'A line'}${chain>1?`, ${chain} in a row`:''}: +${gained}`;say.className='ng-say good';}
    if(over)finish();
  }
  function finish(){
    done(Math.min(100,Math.round(score/10)),100);const e=document.createElement('div');e.className='ng-end';e.innerHTML=`<h2 tabindex="-1">${score} points</h2><p>None of the pieces left will fit.</p><button class="r-button" id="bp-again">Play again</button><button class="r-button secondary" id="bp-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.ng-tools').replaceWith(e);$('#bp-again').onclick=start;$('#bp-share').onclick=()=>share(`I scored ${score} in Block Puzzle. Can you beat it?`);
  }
  const old=window.NG.saved.game;if(old?.b?.length===64&&old.hand?.length===3){({b,hand,score,chain}=old);over=false;past=null;begin();draw();}else start();
})();
