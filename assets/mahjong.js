/* Mahjong solitaire: take away matching free tiles. Every deal is built backwards, so it can always be finished. */
(function(){
  'use strict';
  /* a place is [x, y, z] in half-tile steps, so layers can sit between the tiles below */
  const layer=(rows,z,dx=0,dy=0)=>rows.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[[x*2+dx,y*2+dy,z]]:[]));
  const LAYOUTS={
    small:['Small',[...layer(['######','######','######','######'],0),...layer(['####','####'],1,2,2),...layer(['##'],2,4,3)].slice(0,34)],
    medium:['Medium',[...layer(['.######.','########','########','########','.######.'],0),...layer(['######','######','######'],1,2,2),...layer(['####','####'],2,4,3)]],
    large:['Large',[...layer(['.######.','########','########','########','########','########','.######.'],0),...layer(['######','######','######','######','######'],1,2,2),...layer(['####','####','####'],2,4,4),...layer(['##'],3,6,6)]]
  };
  for(const k of Object.keys(LAYOUTS)){const p=LAYOUTS[k][1];if(p.length%2)p.pop();}
  const over=(a,b)=>Math.abs(a[0]-b[0])<2&&Math.abs(a[1]-b[1])<2;
  function free(places,on,i){
    const p=places[i];let left=false,right=false;
    for(let k=0;k<places.length;k++){if(!on[k]||k===i)continue;const q=places[k];if(q[2]===p[2]+1&&over(p,q))return false;if(q[2]===p[2]&&Math.abs(q[1]-p[1])<2){if(q[0]===p[0]-2)left=true;if(q[0]===p[0]+2)right=true;}}
    return !(left&&right);
  }
  const KINDS=34;
  function deal(places,random=Math.random){
    for(let t=0;t<200;t++){
      const on=places.map(()=>true),face=Array(places.length).fill(-1);let kinds=[];while(kinds.length<places.length/2)kinds.push(...Array.from({length:KINDS},(_,i)=>i).sort(()=>random()-.5));
      let left=places.length,ok=true;
      while(left){const f=places.map((_,i)=>i).filter(i=>on[i]&&free(places,on,i));if(f.length<2){ok=false;break;}const a=f.splice(Math.floor(random()*f.length),1)[0],b=f[Math.floor(random()*f.length)],k=kinds.pop();face[a]=face[b]=k;on[a]=on[b]=false;left-=2;}
      if(ok)return face;
    }
    return null;
  }
  const pairs=(places,on,face)=>{const f=places.map((_,i)=>i).filter(i=>on[i]&&free(places,on,i)),out=[];f.forEach((a,i)=>f.slice(i+1).forEach(b=>{if(face[a]===face[b])out.push([a,b]);}));return out;};
  if(typeof module!=='undefined'&&module.exports){module.exports={LAYOUTS,free,deal,pairs};return;}
  const {root,$,$$,picks,keep,clock,share,begin,done,buzz}=window.NG;
  // own tile faces: nine circles, nine sticks, nine numbers, seven symbols
  const spots=n=>({1:[[2,2]],2:[[2,1],[2,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[3,1],[1,3],[3,3]],5:[[1,1],[3,1],[2,2],[1,3],[3,3]],6:[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]],7:[[1,1],[2,1],[3,1],[2,2],[1,3],[2,3],[3,3]],8:[[1,1],[2,1],[3,1],[1,2],[3,2],[1,3],[2,3],[3,3]],9:[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]]}[n]);
  const NAMES=['North','East','South','West','Sun','Moon','Star'];
  const face=k=>{
    const n=k%9+1;
    if(k<9)return[`${n} circles`,spots(n).map(([x,y],i)=>`<circle cx="${x*10}" cy="${y*13+4}" r="4.6" fill="${['#1f6fd1','#d23b4b','#1e8a5a'][(i+n)%3]}"/><circle cx="${x*10}" cy="${y*13+4}" r="1.6" fill="#fff"/>`).join('')];
    if(k<18)return[`${n} sticks`,spots(n).map(([x,y],i)=>`<rect x="${x*10-2.2}" y="${y*13-2.5}" width="4.4" height="12" rx="2.2" fill="${i%2?'#1e8a5a':'#39a86f'}"/>`).join('')];
    if(k<27)return[`number ${n}`,`<text x="20" y="40" font-size="32" font-weight="900" text-anchor="middle" fill="#b3273a" font-family="Georgia,serif">${n}</text><path d="M10 47h20" stroke="#16213a" stroke-width="2.5"/>`];
    const s=k-27;return[NAMES[s],s<4?`<text x="20" y="41" font-size="31" font-weight="900" text-anchor="middle" fill="#20407c" font-family="Georgia,serif">${NAMES[s][0]}</text>`:s===4?`<circle cx="20" cy="29" r="9" fill="#f0a21c"/>${Array.from({length:8},(_,i)=>`<path d="M20 15v-4" stroke="#f0a21c" stroke-width="3" stroke-linecap="round" transform="rotate(${i*45} 20 29)"/>`).join('')}`:s===5?'<path d="M26 40A13 13 0 1 1 26 16A15 15 0 0 0 26 40Z" fill="#5a55b8"/>':'<path d="M20 12l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#d23b4b"/>'];
  };
  let size=window.NG.saved.size||(innerWidth<600?'small':'medium'),places,faces,on,sel,past,began,timer,hints;if(!LAYOUTS[size])size='small';
  function start(){places=LAYOUTS[size][1];faces=deal(places);on=places.map(()=>true);sel=-1;past=[];began=0;hints=0;clearInterval(timer);begin();draw();}
  function draw(){
    const w=Math.max(...places.map(p=>p[0]))+2,h=Math.max(...places.map(p=>p[1]))+2,top=Math.max(...places.map(p=>p[2]));
    root.innerHTML=`<section class="ng-card">${picks('size',Object.entries(LAYOUTS).map(([k,v])=>[k,`${v[0]} (${v[1].length})`]),size)}<div class="ng-bar"><span id="mj-left"></span><strong id="mj-time">0:00</strong></div>
      <div class="mj-table" style="--w:${w};--h:${h};--z:${top}">${places.map((p,i)=>{const [name,art]=face(faces[i]);return `<button type="button" data-i="${i}" style="--x:${p[0]};--y:${p[1]};--k:${p[2]};z-index:${p[2]*1000+p[1]*20+(40-p[0])}" aria-label="${name}"><svg viewBox="0 0 40 58">${art}</svg></button>`;}).join('')}</div>
      <p class="ng-say" id="mj-say" role="status">Tap two tiles that match. A tile is free when its left or right side is open and nothing is on top.</p><div class="ng-tools"><button type="button" id="mj-undo">Undo</button><button type="button" id="mj-hint">Hint</button><button type="button" id="mj-mix">Shuffle</button><button type="button" id="mj-new">New game</button></div></section>`;
    $$('[data-size]').forEach(x=>x.onclick=()=>{size=x.dataset.size;keep({size});start();});$$('[data-i]').forEach(x=>x.onclick=()=>tap(Number(x.dataset.i)));$('#mj-new').onclick=start;
    $('#mj-undo').onclick=()=>{const p=past.pop();if(p){p.forEach(i=>on[i]=true);sel=-1;paint();}};
    $('#mj-hint').onclick=()=>{const p=pairs(places,on,faces)[0];if(!p)return say('No pairs are free. Shuffle the tiles that are left.');hints++;$$('.glow').forEach(x=>x.classList.remove('glow'));p.forEach(i=>$(`[data-i="${i}"]`).classList.add('glow'));};
    $('#mj-mix').onclick=mix;paint();
  }
  const say=(t,c='')=>{const e=$('#mj-say');e.textContent=t;e.className='ng-say '+c;};
  function paint(){const n=on.filter(Boolean).length;$$('[data-i]').forEach((x,i)=>{x.hidden=!on[i];x.className=(on[i]&&free(places,on,i)?'free':'shut')+(i===sel?' on':'');});$('#mj-left').textContent=`${n} tiles left`;$('#mj-undo').disabled=!past.length;}
  function mix(){const left=places.map((_,i)=>i).filter(i=>on[i]),sub=left.map(i=>places[i]),f=deal(sub);if(!f)return say('These last tiles cannot be rearranged. Undo a few moves.');hints++;left.forEach((i,k)=>faces[i]=f[k]);past=[];const keepOn=on.slice(),time=began;draw();on=keepOn;began=time;paint();say('Shuffled. It can be finished from here.','good');}
  function tap(i){
    if(!began){began=Date.now();timer=setInterval(()=>{const e=$('#mj-time');if(!e)return clearInterval(timer);if(on.some(Boolean))e.textContent=clock((Date.now()-began)/1000);},500);}
    if(!free(places,on,i)){const e=$(`[data-i="${i}"]`);e.classList.add('shake');setTimeout(()=>e.classList.remove('shake'),320);return say('That tile is not free yet.');}
    if(sel===i)sel=-1;else if(sel<0||faces[sel]!==faces[i])sel=i;else{on[i]=on[sel]=false;past.push([sel,i]);sel=-1;buzz(15);say('');if(!on.some(Boolean)){paint();return finish();}if(!pairs(places,on,faces).length)say('No pairs are free. Use Undo or Shuffle.');}
    paint();
  }
  function finish(){
    clearInterval(timer);const secs=Math.round((Date.now()-began)/1000),key='best-'+size,old=window.NG.saved[key];if(!hints&&(!old||secs<old))keep({[key]:secs});done(1,1);
    const e=document.createElement('div');e.className='ng-end';e.innerHTML=`<h2 tabindex="-1">Board cleared in ${clock(secs)}</h2><p>${hints?`You used ${hints} ${hints===1?'bit':'bits'} of help.`:old?`No help at all. Your best is ${clock(Math.min(old,secs))}.`:'No help at all.'}</p><button class="r-button" id="mj-again">New board</button><button class="r-button secondary" id="mj-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.mj-table').replaceWith(e);$('.ng-tools').remove();say('');$('#mj-again').onclick=start;$('#mj-share').onclick=()=>share(`I cleared a ${LAYOUTS[size][0].toLowerCase()} Mahjong board in ${clock(secs)}. Can you?`);
  }
  start();
})();
