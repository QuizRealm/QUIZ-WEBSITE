/* 2048: slide the tiles, join matching numbers. */
(function(){
  'use strict';
  const N=4;
  // tiles are {id,v}; the board is 16 places
  const lineOf=(dir,k)=>Array.from({length:N},(_,i)=>dir==='left'?k*N+i:dir==='right'?k*N+N-1-i:dir==='up'?i*N+k:(N-1-i)*N+k);
  function slide(board,dir){
    const next=Array(N*N).fill(null),gone=[];let gained=0,moved=false,made=[];
    for(let k=0;k<N;k++){const line=lineOf(dir,k);let put=0,last=null;
      for(const from of line){const t=board[from];if(!t)continue;
        if(last&&last.v===t.v&&!last.joined){const to=line[put-1];gone.push({id:t.id,at:to});const up={id:last.id,v:t.v*2,joined:true};next[to]=up;last=up;gained+=up.v;made.push(up.v);moved=true;}
        else{const to=line[put++];const keep={id:t.id,v:t.v};next[to]=keep;last=keep;if(to!==from)moved=true;}}}
    return{board:next,gained,moved,gone,made};
  }
  const stuck=b=>b.every(Boolean)&&['left','up'].every(d=>!slide(b,d).moved);
  if(typeof module!=='undefined'&&module.exports){module.exports={slide,stuck};return;}
  const {root,$,$$,keep,share,begin,done,buzz}=window.NG;
  let b,score,past,over,reached,ids=1;
  const fresh=()=>{const open=b.map((t,i)=>t?-1:i).filter(i=>i>=0),i=open[Math.floor(Math.random()*open.length)];b[i]={id:ids++,v:Math.random()<.9?2:4,fresh:true};};
  const top=()=>Math.max(...b.map(t=>t?.v||0));
  function start(){b=Array(16).fill(null);score=0;past=[];over=false;reached=false;fresh();fresh();begin();draw();}
  const store=()=>keep({game:over?null:{b:b.map(t=>t?.v||0),score,reached},best:Math.max(window.NG.saved.best||0,score)});
  function draw(){
    root.innerHTML=`<section class="ng-card ng-narrow"><div class="tf-top"><div><small>Score</small><strong id="tf-score"></strong></div><div><small>Best</small><strong id="tf-best"></strong></div><button type="button" class="r-button secondary" id="tf-new">New game</button></div>
      <div class="tf-board" id="tf-board" tabindex="0" role="application" aria-label="2048 board. Use the arrow keys or swipe.">${'<i></i>'.repeat(16)}</div>
      <p class="ng-say" id="tf-say" role="status">Swipe, or use the arrow keys.</p><div class="ng-tools"><button type="button" id="tf-undo">Undo</button></div></section>`;
    $('#tf-new').onclick=start;$('#tf-undo').onclick=()=>{const p=past.pop();if(!p)return;b=p.b.map(v=>v?{id:ids++,v}:null);score=p.score;over=false;$('.ng-end')?.remove();store();paint();};
    const el=$('#tf-board');let x,y,live=false;
    el.onpointerdown=e=>{x=e.clientX;y=e.clientY;live=true;el.setPointerCapture(e.pointerId);};
    el.onpointermove=e=>{if(!live)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<28)return;live=false;go(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');};
    el.onpointerup=el.onpointercancel=()=>{live=false;};paint();
  }
  function paint(gone=[]){
    const el=$('#tf-board'),live=new Set();
    const place=(n,i)=>{n.style.setProperty('--x',i%4);n.style.setProperty('--y',Math.floor(i/4));};
    b.forEach((t,i)=>{if(!t)return;live.add(String(t.id));let n=el.querySelector(`[data-id="${t.id}"]`);if(!n){n=document.createElement('b');n.dataset.id=t.id;el.append(n);}n.className='t'+Math.min(t.v,4096)+(t.fresh?' pop':'')+(t.joined?' join':'');n.textContent=t.v;place(n,i);delete t.fresh;delete t.joined;});
    gone.forEach(g=>{const n=el.querySelector(`[data-id="${g.id}"]`);if(n){place(n,g.at);n.classList.add('under');live.add(String(g.id));setTimeout(()=>n.remove(),130);}});
    el.querySelectorAll('b').forEach(n=>{if(!live.has(n.dataset.id))n.remove();});
    $('#tf-score').textContent=score;$('#tf-best').textContent=Math.max(window.NG.saved.best||0,score);$('#tf-undo').disabled=!past.length;
  }
  function go(dir){
    if(over)return;const r=slide(b,dir);if(!r.moved)return;
    past=[{b:b.map(t=>t?.v||0),score}];b=r.board;score+=r.gained;fresh();paint(r.gone);if(r.made.length)buzz(12);
    if(!reached&&top()>=2048){reached=true;$('#tf-say').textContent='You made 2048! Keep going as long as you like.';$('#tf-say').className='ng-say good';}
    if(stuck(b)){over=true;done(Math.min(11,Math.log2(top())),11);
      const e=document.createElement('div');e.className='ng-end';e.innerHTML=`<h2 tabindex="-1">${score} points</h2><p>No moves left. Your biggest tile was ${top()}.</p><button class="r-button" id="tf-again">Play again</button><button class="r-button secondary" id="tf-share">Share</button><p id="ng-shared" role="status"></p>`;
      $('.ng-tools').before(e);$('#tf-again').onclick=start;$('#tf-share').onclick=()=>share(`I scored ${score} in 2048 with a ${top()} tile. Can you beat it?`);}
    store();
  }
  document.addEventListener('keydown',e=>{const d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(!d||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const r=$('#tf-board').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;e.preventDefault();go(d);});
  const old=window.NG.saved.game;
  if(old?.b?.length===16){b=old.b.map(v=>v?{id:ids++,v}:null);score=old.score;reached=old.reached;past=[];over=false;begin();draw();}else start();
})();
