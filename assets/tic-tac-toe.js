/* Tic Tac Toe, and the larger nine-board version. Against the computer or a friend. */
(function(){
  'use strict';
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const won=b=>{for(const l of L)if(b[l[0]]&&b[l[0]]!==3&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return{who:b[l[0]],line:l};return b.every(Boolean)?{who:3,line:[]}:null;};
  const open=b=>b.map((v,i)=>v?-1:i).filter(i=>i>=0);
  function value(b,who,me){const w=won(b);if(w)return w.who===3?0:w.who===me?1:-1;const list=open(b).map(i=>{b[i]=who;const v=value(b,3-who,me);b[i]=0;return v*.95;});return who===me?Math.max(...list):Math.min(...list);}
  function small(b,who,level,random=Math.random){
    const o=open(b);if(level==='easy'&&random()<.6||level==='medium'&&random()<.22)return o[Math.floor(random()*o.length)];
    let best=-9,at=[];for(const i of o){b[i]=who;const v=value(b,3-who,who);b[i]=0;if(v>best+1e-9){best=v;at=[i];}else if(Math.abs(v-best)<1e-9)at.push(i);}return at[Math.floor(random()*at.length)];
  }
  /* big game: 81 squares, big[] holds who took each small board */
  const moves=g=>{const out=[];for(let k=0;k<9;k++)if(!g.big[k]&&(g.next<0||g.next===k))for(let i=0;i<9;i++)if(!g.b[k*9+i])out.push(k*9+i);return out;};
  function play(g,m){const k=Math.floor(m/9),i=m%9,b=g.b.slice(),big=g.big.slice();b[m]=g.turn;const w=won(b.slice(k*9,k*9+9));if(w)big[k]=w.who;return{b,big,turn:3-g.turn,next:big[i]?-1:i,end:won(big)};}
  const near=(b,who)=>L.reduce((s,l)=>{let a=0,o=0;for(const i of l)b[i]===who?a++:b[i]&&o++;return s+(o?0:a===2?3:a===1?1:0);},0);
  function rate(g,me){if(g.end)return g.end.who===me?1000:g.end.who===3?0:-1000;let s=20*(near(g.big,me)-near(g.big,3-me));for(let k=0;k<9;k++){if(g.big[k]===me)s+=18;else if(g.big[k]===3-me)s-=18;else if(!g.big[k]){const b=g.b.slice(k*9,k*9+9);s+=near(b,me)-near(b,3-me);}}return s;}
  function look(g,depth,low,high,me){if(!depth||g.end)return rate(g,me);const max=g.turn===me;let best=max?-1e5:1e5;for(const m of moves(g)){const v=look(play(g,m),depth-1,low,high,me);if(max){best=Math.max(best,v);low=Math.max(low,v);}else{best=Math.min(best,v);high=Math.min(high,v);}if(low>=high)break;}return best;}
  function large(g,level,random=Math.random){const all=moves(g);if(level==='easy'&&random()<.5)return all[Math.floor(random()*all.length)];const depth=level==='hard'?(all.length>12?3:4):level==='medium'?2:1;let best=-1e6,at=[];for(const m of all){const v=look(play(g,m),depth-1,-1e6,1e6,g.turn);if(v>best){best=v;at=[m];}else if(v===best)at.push(m);}return at[Math.floor(random()*at.length)];}
  if(typeof module!=='undefined'&&module.exports){module.exports={won,small,moves,play,large};return;}
  const {root,$,$$,picks,keep,share,begin,done,buzz}=window.NG;
  let kind=window.NG.saved.kind||'small',mode=window.NG.saved.mode||'medium',g,first=1,busy=false,score=window.NG.saved.score||{};
  const solo=()=>mode!=='two',names=()=>solo()?['','You','Computer']:['','X','O'],mark=v=>v===1?'<svg viewBox="0 0 20 20" class="x"><path d="M4 4l12 12M16 4L4 16"/></svg>':v===2?'<svg viewBox="0 0 20 20" class="o"><circle cx="10" cy="10" r="6.3"/></svg>':'';
  function start(){g={b:Array(kind==='big'?81:9).fill(0),big:Array(9).fill(0),turn:first,next:-1,end:null,last:-1};busy=false;begin();draw();if(solo()&&g.turn===2)think();}
  function draw(){
    const n=names(),key=kind+mode,s=score[key]||[0,0,0],can=new Set(g.end||busy?[]:kind==='big'?moves(g):open(g.b));
    const cell=(i,label)=>`<button type="button" data-m="${i}" class="${i===g.last?'last':''}" ${can.has(i)?'':'disabled'} aria-label="${label}: ${['empty','X','O'][g.b[i]]}">${mark(g.b[i])}</button>`;
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('kind',[['small','Classic 3×3'],['big','Nine boards']],kind)}${picks('mode',[['easy','Easy'],['medium','Medium'],['hard','Hard'],['two','Two players']],mode)}
      <div class="fr-score tt-score"><span class="p1 ${g.turn===1&&!g.end?'on':''}">${mark(1)}${n[1]} <b>${s[0]}</b></span><span class="p2 ${g.turn===2&&!g.end?'on':''}">${mark(2)}${n[2]} <b>${s[1]}</b></span></div>
      ${kind==='big'?`<div class="tt-nine">${g.big.map((w,k)=>`<div class="tt-sub ${w?'w'+w:''} ${!g.end&&!w&&(g.next<0||g.next===k)?'go':''} ${g.end?.line.includes(k)?'win':''}">${Array.from({length:9},(_,i)=>cell(k*9+i,`Board ${k+1}, square ${i+1}`)).join('')}${w?`<span>${mark(w)||'–'}</span>`:''}</div>`).join('')}</div>`
        :`<div class="tt-one">${g.b.map((_,i)=>cell(i,`Square ${i+1}`)).join('')}</div>`}
      <p class="ng-say ${g.end?'good':''}" role="status">${g.end?g.end.who===3?'It’s a draw.':solo()?g.end.who===1?'You win!':'The computer wins this one.':n[g.end.who]+' wins!':busy?'The computer is thinking…':(solo()?'Your turn.':n[g.turn]+' to play.')+(kind==='big'?g.next<0?' Any board.':' Play in the bright board.':'')}</p>
      <div class="ng-tools"><button type="button" id="tt-new">${g.end?'Play again':'Start over'}</button>${g.end?'<button type="button" id="tt-share">Share</button>':''}</div><p id="ng-shared" role="status"></p></section>`;
    if(g.end&&kind==='small')g.end.line.forEach(i=>$(`[data-m="${i}"]`).classList.add('win'));
    $$('[data-kind]').forEach(x=>x.onclick=()=>{kind=x.dataset.kind;keep({kind});first=1;start();});$$('[data-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;keep({mode});first=1;start();});$$('[data-m]').forEach(x=>x.onclick=()=>go(Number(x.dataset.m)));
    $('#tt-new').onclick=()=>{if(g.end)first=3-first;start();};const sh=$('#tt-share');if(sh)sh.onclick=()=>share(`${g.end.who===1&&solo()?'I beat the computer':'A close game'} at ${kind==='big'?'nine-board ':''}Tic Tac Toe. Your turn:`);
  }
  function go(m){
    if(g.end||busy)return;buzz(12);
    if(kind==='big')g={...play(g,m),last:m};else{const b=g.b.slice();b[m]=g.turn;g={...g,b,turn:3-g.turn,end:won(b),last:m};}
    if(g.end){const key=kind+mode,s=(score[key]||[0,0,0]).slice();s[g.end.who-1]++;score={...score,[key]:s};keep({score});done(g.end.who===1?1:0,1);}
    draw();if(!g.end&&solo()&&g.turn===2)think();
  }
  function think(){busy=true;const now=g;draw();setTimeout(()=>{if(g!==now)return;const m=kind==='big'?large(g,mode):small(g.b.slice(),2,mode);busy=false;go(m);},380);}
  start();
})();
