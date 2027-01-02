/* Four in a Row: two people on one screen, or against the computer. */
(function(){
  'use strict';
  const W=7,H=6,ORDER=[3,2,4,1,5,0,6],LINES=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const ex=x+dx*3,ey=y+dy*3;if(ex<W&&ey<H&&ey>=0)LINES.push([0,1,2,3].map(k=>(y+dy*k)*W+x+dx*k));}
  const THROUGH=Array.from({length:W*H},(_,i)=>LINES.filter(l=>l.includes(i)));
  const drop=(b,c)=>{for(let y=H-1;y>=0;y--)if(!b[y*W+c])return y*W+c;return -1;};
  const wins=(b,i)=>{const v=b[i];for(const l of THROUGH[i])if(b[l[0]]===v&&b[l[1]]===v&&b[l[2]]===v&&b[l[3]]===v)return l;return null;};
  const FLAT=Int8Array.from(LINES.flat());
  // worth of a board for `me`: open threes and twos, plus the middle column
  function rate(b,me){
    let s=0;
    for(let i=0;i<FLAT.length;i+=4){
      const p=b[FLAT[i]],q=b[FLAT[i+1]],r=b[FLAT[i+2]],t=b[FLAT[i+3]],o=p|q|r|t;if(!o||o===3)continue;
      const n=(p?1:0)+(q?1:0)+(r?1:0)+(t?1:0);if(n<2)continue;const v=n===3?9:2;s+=o===me?v:-v;
    }
    for(let y=0;y<H;y++){const c=b[y*W+3];if(c)s+=c===me?2:-2;}
    return s;
  }
  function search(b,who,me,depth,low,high){
    let any=false,best=-1e6;
    for(const c of ORDER){const i=drop(b,c);if(i<0)continue;any=true;b[i]=who;
      const v=wins(b,i)?1000+depth:depth?-search(b,3-who,me,depth-1,-high,-low):rate(b,who);
      b[i]=0;if(v>best)best=v;if(v>low)low=v;if(low>=high)break;}
    return any?best:0;
  }
  function choose(b,who,level,random=Math.random){
    const open=ORDER.filter(c=>drop(b,c)>=0);
    if(level==='easy'&&random()<.45)return open[Math.floor(random()*open.length)];
    let at=[];
    const look=depth=>{let best=-1e9,found=[];for(const c of open){const i=drop(b,c);b[i]=who;const v=wins(b,i)?2000:-search(b,3-who,who,depth-1,-1e6,1e6);b[i]=0;if(v>best){best=v;found=[c];}else if(v===best)found.push(c);}at=found;return best;};
    // hard looks further ahead for as long as the phone keeps up
    if(level==='hard'){const t=Date.now();for(let d=4;d<=12;d++){const v=look(d);if(Math.abs(v)>900||Date.now()-t>160)break;}}else look(level==='easy'?1:3);
    return level==='hard'?at[0]:at[Math.floor(random()*at.length)];
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={choose,drop,wins,W,H};return;}
  const {root,$,$$,picks,keep,share,begin,done,buzz}=window.NG;
  let mode=window.NG.saved.mode||'medium',b,turn,over,past,first=1,score=window.NG.saved.score||{},busy=false,at=3;
  const solo=()=>mode!=='two',names=()=>solo()?['','You','Computer']:['','Red','Yellow'];
  function start(){b=Array(W*H).fill(0);turn=first;over=null;past=[];busy=false;begin();draw();if(solo()&&turn===2)think();}
  function draw(){
    const s=score[mode]||[0,0,0],n=names();
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('mode',[['easy','Easy'],['medium','Medium'],['hard','Hard'],['two','Two players']],mode)}
      <div class="fr-score"><span class="p1 ${turn===1&&!over?'on':''}"><i></i>${n[1]} <b>${s[0]}</b></span><span class="p2 ${turn===2&&!over?'on':''}"><i></i>${n[2]} <b>${s[1]}</b></span></div>
      <div class="fr-board" role="group" aria-label="Board, seven columns">${Array.from({length:W},(_,c)=>`<button type="button" data-col="${c}" aria-label="Column ${c+1}">${Array.from({length:H},(_,y)=>{const i=y*W+c;return `<i class="${b[i]?'p'+b[i]:''}${over?.line?.includes(i)?' win':''}${past[past.length-1]===i?' last':''}" style="--y:${y+1}"></i>`;}).join('')}</button>`).join('')}</div>
      <p class="ng-say ${over?'good':''}" role="status">${over?over.text:solo()?turn===1?'Your turn. Tap a column.':'The computer is thinking…':`${n[turn]} to play.`}</p>
      <div class="ng-tools"><button type="button" id="fr-undo" ${past.length&&!busy&&!over?'':'disabled'}>Undo</button><button type="button" id="fr-new">${over?'Play again':'Start over'}</button>${over?'<button type="button" id="fr-share">Share</button>':''}</div><p id="ng-shared" role="status"></p></section>`;
    $$('[data-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;keep({mode});first=1;start();});$$('[data-col]').forEach(x=>x.onclick=()=>{at=Number(x.dataset.col);play(at);$(`[data-col="${at}"]`)?.focus({preventScroll:true});});
    $('#fr-new').onclick=()=>{if(over)first=3-first;start();};
    $('#fr-undo').onclick=()=>{for(let k=solo()?2:1;k&&past.length;k--){b[past.pop()]=0;turn=3-turn;}if(solo()&&turn===2){turn=1;}draw();};
    const sh=$('#fr-share');if(sh)sh.onclick=()=>share(solo()?`${over.who===1?'I beat':'I played'} the computer on ${mode} at Four in a Row. Can you win?`:`${over.text} Four in a Row, two players on one phone:`);
  }
  function play(c){
    if(over||busy)return;const i=drop(b,c);if(i<0){$('.ng-say').textContent='That column is full.';return;}
    b[i]=turn;past.push(i);buzz(15);const line=wins(b,i);
    if(line||past.length===W*H){
      const who=line?turn:0,n=names(),s=score[mode]||[0,0,0];s[who?who-1:2]++;score={...score,[mode]:s};keep({score});
      over={line,who,text:who?solo()?who===1?'You win!':'The computer wins this one.':`${n[who]} wins!`:'The board is full. It’s a draw.'};done(who===1?1:0,1);draw();return;
    }
    turn=3-turn;draw();if(solo()&&turn===2)think();
  }
  function think(){busy=true;const game=b;draw();setTimeout(()=>{if(game!==b)return;const c=choose(b,2,mode);busy=false;play(c);},420);}
  root.addEventListener('keydown',e=>{const c=Number(document.activeElement?.dataset?.col);if(!Number.isInteger(c)||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();$(`[data-col="${(c+(e.key==='ArrowLeft'?W-1:1))%W}"]`).focus();});
  start();
})();
