/* Checkers (draughts) on 8 by 8. Taking is compulsory, kings move both ways. */
(function(){
  'use strict';
  // 1 light man, 2 dark man, 3 light king, 4 dark king. Light is at the bottom and moves up.
  const side=v=>v?(v-1)%2+1:0,king=v=>v>2,dark=i=>(Math.floor(i/8)+i)%2===1;
  const setup=()=>Array.from({length:64},(_,i)=>!dark(i)?0:i<24?2:i>39?1:0);
  const dirs=v=>king(v)?[[-1,-1],[1,-1],[-1,1],[1,1]]:side(v)===1?[[-1,-1],[1,-1]]:[[-1,1],[1,1]];
  const step=(i,dx,dy,n=1)=>{const x=i%8+dx*n,y=Math.floor(i/8)+dy*n;return x<0||y<0||x>7||y>7?-1:y*8+x;};
  /* a move is {from, path:[squares], taken:[squares]} */
  function jumps(b,i,v=b[i],taken=[]){
    const out=[];for(const [dx,dy] of dirs(v)){const m=step(i,dx,dy),t=step(i,dx,dy,2);if(t<0||!b[m]||side(b[m])===side(v)||taken.includes(m)||b[t])continue;
      const c=b.slice();c[i]=0;c[t]=v;const all=[...taken,m],crown=!king(v)&&(side(v)===1?t<8:t>55),more=crown?[]:jumps(c,t,v,all).map(j=>({path:[t,...j.path],taken:j.taken}));
      out.push(...(more.length?more:[{path:[t],taken:all}]));}
    return out;
  }
  function moves(b,who){
    const take=[],walk=[];b.forEach((v,i)=>{if(side(v)!==who)return;jumps(b,i).forEach(j=>take.push({from:i,...j}));if(!take.length)for(const [dx,dy] of dirs(v)){const t=step(i,dx,dy);if(t>=0&&!b[t])walk.push({from:i,path:[t],taken:[]});}});
    return take.length?take:walk;
  }
  function play(b,m){const n=b.slice(),v=n[m.from],to=m.path[m.path.length-1];n[m.from]=0;m.taken.forEach(t=>n[t]=0);n[to]=!king(v)&&(side(v)===1?to<8:to>55)?v+2:v;return n;}
  function rate(b,me){let s=0;for(let i=0;i<64;i++){const v=b[i];if(!v)continue;const y=Math.floor(i/8),x=i%8,adv=side(v)===1?7-y:y;let p=king(v)?26:10+adv*.45+(adv===0?1.4:0);if(x>1&&x<6&&y>1&&y<6)p+=.5;s+=side(v)===me?p:-p;}return s;}
  function look(b,who,me,depth,low,high){const list=moves(b,who);if(!list.length)return who===me?-900-depth:900+depth;if(depth<=0&&!list[0].taken.length||depth<-6)return rate(b,me);let best=who===me?-1e5:1e5;for(const m of list){const v=look(play(b,m),3-who,me,depth-1,low,high);if(who===me){best=Math.max(best,v);low=Math.max(low,v);}else{best=Math.min(best,v);high=Math.min(high,v);}if(low>=high)break;}return best;}
  function choose(b,who,level,random=Math.random){
    const list=moves(b,who);if(list.length<2)return list[0];if(level==='easy'&&random()<.4)return list[Math.floor(random()*list.length)];
    let at=list;const run=depth=>{let best=-1e6,found=[];for(const m of list){const v=look(play(b,m),3-who,who,depth-1,best-.01,1e6);if(v>best+.01){best=v;found=[m];}else if(Math.abs(v-best)<=.01)found.push(m);}at=found;};
    if(level==='hard'){const t=Date.now();for(let d=3;d<=9;d++){run(d);if(Date.now()-t>140)break;}}else run(level==='medium'?3:1);return at[Math.floor(random()*at.length)];
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={setup,moves,play,choose,side,king};return;}
  const {root,$,$$,picks,keep,share,begin,done,buzz}=window.NG;
  let mode=window.NG.saved.mode||'medium',b,turn,from,past,over,busy,last,quiet,score=window.NG.saved.score||{};
  const solo=()=>mode!=='two',names=()=>solo()?['','You','Computer']:['','Light','Dark'];
  function start(){b=setup();turn=1;from=-1;past=[];over=null;busy=false;last=[];quiet=0;begin();draw();}
  function draw(){
    const n=names(),s=score[mode]||[0,0,0],list=over||busy?[]:moves(b,turn),froms=new Set(list.map(m=>m.from)),to=new Map();if(from>=0)list.filter(m=>m.from===from).forEach(m=>{const end=m.path[m.path.length-1];if(!to.has(end)||to.get(end).taken.length<m.taken.length)to.set(end,m);});
    const flip=mode==='two'&&window.NG.saved.flip&&turn===2;
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('mode',[['easy','Easy'],['medium','Medium'],['hard','Hard'],['two','Two players']],mode)}
      <div class="fr-score ck-score"><span class="p1 ${turn===1&&!over?'on':''}"><i></i>${n[1]} <b>${s[0]}</b></span><span class="p2 ${turn===2&&!over?'on':''}"><i></i>${n[2]} <b>${s[1]}</b></span></div>
      <div class="ck-board" role="group" aria-label="Checkers board">${Array.from({length:64},(_,k)=>{const i=flip?63-k:k,v=b[i];return dark(i)?`<button type="button" data-i="${i}" class="${to.has(i)?'to':''} ${i===from?'at':''} ${froms.has(i)?'can':''} ${last.includes(i)?'last':''}" aria-label="Row ${Math.floor(i/8)+1}, column ${i%8+1}: ${v?`${side(v)===1?'light':'dark'} ${king(v)?'king':'piece'}`:'empty'}">${v?`<i class="p${side(v)} ${king(v)?'king':''}"></i>`:''}</button>`:'<span></span>';}).join('')}</div>
      <p class="ng-say ${over?'good':''}" role="status">${over?over.text:busy?'The computer is thinking…':`${solo()?'Your turn.':n[turn]+' to play.'}${list[0]?.taken.length?' You must take.':''}`}</p>
      <div class="ng-tools"><button type="button" id="ck-undo" ${past.length&&!busy&&!over?'':'disabled'}>Undo</button><button type="button" id="ck-new">${over?'Play again':'Start over'}</button>${mode==='two'?`<button type="button" id="ck-flip" aria-pressed="${!!window.NG.saved.flip}">Turn the board</button>`:''}${over?'<button type="button" id="ck-share">Share</button>':''}</div><p id="ng-shared" role="status"></p></section>`;
    $$('[data-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;keep({mode});start();});$('#ck-new').onclick=start;const fl=$('#ck-flip');if(fl)fl.onclick=()=>{keep({flip:!window.NG.saved.flip});draw();};
    $('#ck-undo').onclick=()=>{const k=solo()?2:1;for(let i=0;i<k&&past.length;i++)({b,turn}=past.pop());last=[];from=-1;draw();};const sh=$('#ck-share');if(sh)sh.onclick=()=>share(`${over.who===1&&solo()?`I beat the computer (${mode})`:'We played'} at Checkers. Your move:`);
    $$('[data-i]').forEach(x=>x.onclick=()=>{const i=Number(x.dataset.i);if(to.has(i))return go(to.get(i));if(froms.has(i)){from=from===i?-1:i;draw();}else if(side(b[i])===turn&&list[0]?.taken.length){from=-1;draw();$('.ng-say').textContent='Another piece has to take first.';}});
  }
  function go(m){
    past.push({b,turn});const man=!king(b[m.from]);b=play(b,m);last=[m.from,...m.path];from=-1;turn=3-turn;quiet=m.taken.length||man?0:quiet+1;buzz(m.taken.length?[20,30,20]:10);
    const stuck=!moves(b,turn).length;if(stuck||quiet>=80){const who=stuck?3-turn:0,n=names(),s=(score[mode]||[0,0,0]).slice();s[who?who-1:2]++;score={...score,[mode]:s};keep({score});over={who,text:!who?'No piece taken for a long time. It’s a draw.':solo()?who===1?'You win!':'The computer wins this one.':n[who]+' wins!'};done(who===1?1:0,1);}
    draw();if(!over&&solo()&&turn===2){busy=true;const now=b;draw();setTimeout(()=>{if(b!==now)return;const mv=choose(b,2,mode);busy=false;go(mv);},420);}
  }
  start();
})();
