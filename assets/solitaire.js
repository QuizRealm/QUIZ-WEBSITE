/* Klondike solitaire. Tap a card to send it to the best place, or drag it. */
(function(){
  'use strict';
  const SUITS='♠♥♣♦',NAMES=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const rank=c=>c%13+1,suit=c=>Math.floor(c/13),red=c=>suit(c)%2===1;
  const onPile=(c,t)=>t===undefined?rank(c)===13:red(c)!==red(t)&&rank(c)===rank(t)-1;
  const onHome=(c,home)=>home[suit(c)]===rank(c)-1;
  function deal(deck,draw){
    const piles=Array.from({length:7},()=>({down:[],up:[]}));let k=0;
    for(let i=0;i<7;i++){for(let j=0;j<i;j++)piles[i].down.push(deck[k++]);piles[i].up.push(deck[k++]);}
    return{draw,stock:deck.slice(k),waste:[],home:[0,0,0,0],piles,moves:0};
  }
  const clone=g=>({...g,stock:g.stock.slice(),waste:g.waste.slice(),home:g.home.slice(),piles:g.piles.map(p=>({down:p.down.slice(),up:p.up.slice()}))});
  const flip=p=>{if(!p.up.length&&p.down.length)p.up.push(p.down.pop());};
  /* from: 'w' | 'h0' | 'p3:2' (pile 3, third face-up card).  to: 'h' | 'p3' */
  function move(g,from,to){
    let cards,src=null;
    if(from==='w')cards=g.waste.slice(-1);
    else if(from[0]==='h'){const s=Number(from[1]);cards=g.home[s]?[s*13+g.home[s]-1]:[];}
    else{const [p,i]=from.slice(1).split(':').map(Number);src=g.piles[p];cards=src.up.slice(i);}
    if(!cards.length)return null;
    const n=clone(g);
    if(to==='h'){if(cards.length!==1||from[0]==='h'||!onHome(cards[0],g.home))return null;n.home[suit(cards[0])]++;}
    else{const t=Number(to[1]);if(from.startsWith('p'+t+':')||!onPile(cards[0],g.piles[t].up.at(-1)))return null;n.piles[t].up.push(...cards);}
    if(from==='w')n.waste.pop();else if(from[0]==='h')n.home[Number(from[1])]--;else{const [p,i]=from.slice(1).split(':').map(Number);n.piles[p].up.length=i;flip(n.piles[p]);}
    n.moves++;return n;
  }
  function turn(g){const n=clone(g);if(n.stock.length){for(let i=0;i<n.draw&&n.stock.length;i++)n.waste.push(n.stock.pop());}else if(n.waste.length){n.stock=n.waste.reverse();n.waste=[];}else return null;n.moves++;return n;}
  /* useful moves, best first */
  function options(g){
    const list=[];
    const add=(from,c,single,uncovers)=>{if(single&&onHome(c,g.home))list.push([from,'h',100]);g.piles.forEach((p,t)=>{if(from.startsWith('p'+t+':'))return;if(onPile(c,p.up.at(-1))&&(p.up.length||!p.down.length)){if(rank(c)===13&&uncovers===0)return;list.push([from,'p'+t,(uncovers>0?60+uncovers:from==='w'?40:uncovers===0?30:5)]);}});};
    if(g.waste.length)add('w',g.waste.at(-1),true,-1);
    g.piles.forEach((p,i)=>p.up.forEach((c,k)=>add(`p${i}:${k}`,c,k===p.up.length-1,k===0?p.down.length:-1)));
    return list.sort((a,b)=>b[2]-a[2]);
  }
  const won=g=>g.home.every(h=>h===13);
  if(typeof module!=='undefined'&&module.exports){module.exports={deal,move,turn,options,won,rank,suit};return;}
  const {root,$,$$,picks,keep,shuffle,clock,share,begin,done,buzz}=window.NG;
  let g,past=[],draw3=window.NG.saved.draw||1,secs=0,timer=null,running=false,busy=false;
  const label=c=>`${NAMES[rank(c)]} of ${['spades','hearts','clubs','diamonds'][suit(c)]}`;
  const face=(c,from,y=0)=>`<button type="button" class="so-card ${red(c)?'red':''}" data-from="${from}" style="--y:${y}" aria-label="${label(c)}"><b>${NAMES[rank(c)]}<i>${SUITS[suit(c)]}\uFE0E</i></b><em aria-hidden="true">${SUITS[suit(c)]}\uFE0E</em></button>`;
  function start(){g=deal(shuffle(Array.from({length:52},(_,i)=>i)),draw3);past=[];secs=0;running=false;busy=false;begin();draw();}
  const store=()=>keep({game:won(g)?null:{g,secs}});
  function draw(text=''){
    const w=g.waste.slice(-(g.draw===3?3:1));
    root.innerHTML=`<section class="ng-card so-card-wrap"><div class="so-top">${picks('draw',[['1','Draw 1'],['3','Draw 3']],g.draw)}<div class="ng-bar"><span>${g.moves} moves</span><strong id="so-time">${clock(secs)}</strong></div></div>
      <div class="so-table"><div class="so-row"><button type="button" class="so-stock ${g.stock.length?'back':''}" id="so-stock" aria-label="${g.stock.length?`Draw from the stock, ${g.stock.length} left`:'Turn the pile over'}">${g.stock.length?'':'↻'}</button><div class="so-waste" style="--c:${w.length}">${w.map((c,i)=>i===w.length-1?face(c,'w',i):`<span class="so-card ${red(c)?'red':''}" style="--y:${i}"><b>${NAMES[rank(c)]}<i>${SUITS[suit(c)]}\uFE0E</i></b></span>`).join('')}</div>
      ${[0,1,2,3].map(s=>`<div class="so-home" data-to="h" aria-label="${['Spades','Hearts','Clubs','Diamonds'][s]} pile">${g.home[s]?face(s*13+g.home[s]-1,'h'+s):`<span>${SUITS[s]}\uFE0E</span>`}</div>`).join('')}</div>
      <div class="so-piles">${g.piles.map((p,i)=>{let y=0;return `<div class="so-pile" data-to="p${i}">${p.down.map(()=>{const v=y;y+=.34;return `<span class="so-card back" style="--y:${v}"></span>`;}).join('')}${p.up.map((c,k)=>{const v=y;y+=p.up.length>8?.8:1;return face(c,`p${i}:${k}`,v);}).join('')}</div>`;}).join('')}</div></div>
      <p class="ng-say" id="so-say" role="status">${text}</p>
      <div class="ng-tools"><button type="button" id="so-undo" ${past.length?'':'disabled'}>Undo</button><button type="button" id="so-hint">Hint</button><button type="button" id="so-new">New game</button></div></section>`;
    const tall=Math.max(...g.piles.map(p=>p.down.length*.34+p.up.length*(p.up.length>8?.8:1)));$('.so-piles').style.setProperty('--tall',Math.max(7,tall));
    $$('[data-draw]').forEach(b=>b.onclick=()=>{draw3=Number(b.dataset.draw);keep({draw:draw3});start();});
    $('#so-stock').onclick=()=>{const n=turn(g);if(n)go(n);};$('#so-new').onclick=start;
    $('#so-undo').onclick=()=>{g=past.pop();store();draw();};
    $('#so-hint').onclick=()=>{const o=options(g).find(x=>x[2]>5);if(!o){const more=g.stock.length||g.waste.length;$('#so-say').textContent=more?'Try the stock pile.':'No useful moves left. Undo, or deal a new game.';$('#so-stock').classList.add('glow');return;}$(`[data-from="${o[0]}"]`)?.classList.add('glow');(o[1]==='h'?null:$(`[data-to="${o[1]}"]`))?.classList.add('glow');$('#so-say').textContent=o[1]==='h'?'That card can go up to its suit pile.':'Move that card across.';};
    drag();
  }
  function tick(){if(running)return;running=true;clearInterval(timer);timer=setInterval(()=>{if(document.hidden||!running)return;secs++;const el=$('#so-time');if(el)el.textContent=clock(secs);},1000);}
  function go(n,text){past.push(g);if(past.length>300)past.shift();g=n;tick();store();draw(text);if(won(g))return finish();
    // everything is face up: finish the routine part
    if(!g.stock.length&&!g.waste.length&&g.piles.every(p=>!p.down.length))auto();}
  function auto(){if(busy)return;busy=true;const step=()=>{for(let i=0;i<7;i++){const p=g.piles[i];if(!p.up.length)continue;const n=move(g,`p${i}:${p.up.length-1}`,'h');if(n){g=n;draw();if(won(g)){busy=false;store();finish();}else setTimeout(step,70);return;}}busy=false;};setTimeout(step,200);}
  function tap(from){
    const best=from[0]==='h'?null:options(g).filter(o=>o[0]===from)[0];
    if(best){const n=move(g,best[0],best[1]);if(n){buzz(12);return go(n);}}
    const el=$(`[data-from="${from}"]`);el?.classList.add('shake');$('#so-say').textContent='That card has nowhere to go yet.';
  }
  function drag(){
    const table=$('.so-table');
    $$('[data-from]').forEach(el=>{el.onclick=e=>{if(e.detail===0)tap(el.dataset.from);};el.onpointerdown=e=>{
      if(busy||e.button)return;const from=el.dataset.from,x=e.clientX,y=e.clientY;let moved=false;
      const group=from[0]==='p'?$$('[data-from]',el.parentNode).filter(c=>Number(c.dataset.from.split(':')[1])>=Number(from.split(':')[1])):[el];
      const go_=ev=>{if(!moved&&Math.hypot(ev.clientX-x,ev.clientY-y)<8)return;moved=true;group.forEach(c=>{c.classList.add('held');c.style.translate=`${ev.clientX-x}px ${ev.clientY-y}px`;});};
      const up=ev=>{removeEventListener('pointermove',go_);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
        if(ev.type==='pointercancel')return draw();if(!moved)return tap(from);
        group.forEach(c=>c.style.pointerEvents='none');const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-to]'),n=over&&table.contains(over)?move(g,from,over.dataset.to):null;n?go(n):draw();};
      addEventListener('pointermove',go_);addEventListener('pointerup',up);addEventListener('pointercancel',up);};});
  }
  function finish(){
    running=false;clearInterval(timer);done(1,1);const wins=(window.NG.saved.wins||0)+1,old=window.NG.saved.best;keep({wins,best:old?Math.min(old,secs):secs,game:null});
    const end=document.createElement('div');end.className='ng-end';end.innerHTML=`<h2 tabindex="-1">You won!</h2><p>${clock(secs)}, ${g.moves} moves. Games won on this device: ${wins}. Best time: ${clock(window.NG.saved.best)}.</p><button class="r-button" id="so-again">Deal again</button><button class="r-button secondary" id="so-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.ng-tools').replaceWith(end);$('#so-again').onclick=start;$('#so-share').onclick=()=>share(`I won a game of solitaire in ${clock(secs)} and ${g.moves} moves. Can you beat that?`);$('h2',end).focus({preventScroll:true});
  }
  const old=window.NG.saved.game;
  if(old?.g?.piles?.length===7){g=old.g;secs=old.secs||0;draw3=g.draw;begin();draw('Welcome back. Your game is where you left it.');}else start();
})();
