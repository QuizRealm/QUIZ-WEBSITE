/* Snake on a canvas: arrows, swipe or the on-screen pad. */
(function(){
  'use strict';
  const {root,$,$$,picks,keep,share,begin,done,buzz}=window.NG,N=17;
  const SPEEDS={slow:['Slow',170],normal:['Normal',125],fast:['Fast',88]},DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  let speed=window.NG.saved.speed||'normal',walls=window.NG.saved.walls??true,snake,dir,queue,food,score,state,last=0,frame=0;if(!SPEEDS[speed])speed='normal';
  const key=()=>`best-${speed}-${walls?'walls':'open'}`;
  function start(){snake=[[8,9],[7,9],[6,9]];dir='right';queue=[];score=0;state='ready';feed();begin();draw();paint();}
  function feed(){const open=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!snake.some(s=>s[0]===x&&s[1]===y))open.push([x,y]);food=open[Math.floor(Math.random()*open.length)]||null;}
  function draw(){
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('speed',Object.entries(SPEEDS).map(([k,v])=>[k,v[0]]),speed)}<label class="ng-check"><input type="checkbox" id="sn-walls" ${walls?'checked':''}> Walls are deadly</label>
      <div class="ng-bar"><span>Score <b id="sn-score">0</b></span><span>Best <b id="sn-best">${window.NG.saved[key()]||0}</b></span></div>
      <div class="sn-field"><canvas id="sn" width="850" height="850" aria-label="Snake playing field"></canvas><button type="button" class="r-button" id="sn-go">Start</button></div>
      <div class="sn-pad" role="group" aria-label="Steer">${[['up','↑'],['left','←'],['right','→'],['down','↓']].map(([d,a])=>`<button type="button" data-dir="${d}" aria-label="${d}">${a}</button>`).join('')}</div>
      <p class="ng-say" id="sn-say" role="status">Arrow keys, swipe on the field, or use the buttons. Space pauses.</p><p id="ng-shared" role="status"></p></section>`;
    $$('[data-speed]').forEach(b=>b.onclick=()=>{speed=b.dataset.speed;keep({speed});start();});$('#sn-walls').onchange=e=>{walls=e.target.checked;keep({walls});start();};
    $$('[data-dir]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();steer(b.dataset.dir);});$('#sn-go').onclick=go;
    const c=$('.sn-field');let x,y,live=false;c.onpointerdown=e=>{if(e.target.closest('button'))return;x=e.clientX;y=e.clientY;live=true;};
    c.onpointermove=e=>{if(!live)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;steer(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');x=e.clientX;y=e.clientY;};c.onpointerup=c.onpointercancel=c.onpointerleave=()=>{live=false;};
  }
  function go(){if(state==='over')start();state='on';$('#sn-go').hidden=true;last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);}
  function pause(){if(state==='on'){state='paused';const b=$('#sn-go');b.textContent='Carry on';b.hidden=false;}else if(state==='paused'||state==='ready')go();}
  function steer(d){if(state==='ready'||state==='paused')go();if(state!=='on')return;const was=queue.at(-1)||dir;if(DIR[d][0]===-DIR[was][0]&&DIR[d][1]===-DIR[was][1]||d===was)return;if(queue.length<2)queue.push(d);}
  function loop(t){if(state!=='on')return;frame=requestAnimationFrame(loop);const gap=Math.max(55,SPEEDS[speed][1]-score*.9);if(t-last<gap)return;last=t;step();paint();}
  function step(){
    if(queue.length)dir=queue.shift();let [x,y]=snake[0];x+=DIR[dir][0];y+=DIR[dir][1];
    if(!walls){x=(x+N)%N;y=(y+N)%N;}
    const eats=food&&x===food[0]&&y===food[1],body=eats?snake:snake.slice(0,-1);
    if(x<0||y<0||x>=N||y>=N||body.some(s=>s[0]===x&&s[1]===y))return crash();
    snake.unshift([x,y]);if(eats){score++;buzz(12);$('#sn-score').textContent=score;feed();if(!food)crash(true);}else snake.pop();
  }
  function crash(full){
    state='over';buzz([50,40,80]);const old=window.NG.saved[key()]||0,best=score>old;if(best)keep({[key()]:score});done(Math.min(score,50),50);
    const b=$('#sn-go');b.textContent='Play again';b.hidden=false;$('#sn-best').textContent=Math.max(old,score);
    const s=$('#sn-say');s.className='ng-say '+(best?'good':'');s.innerHTML=`${full?'You filled the whole field!':best&&score?'A new best!':'Crash!'} You ate ${score}. <button type="button" class="ng-link" id="sn-share">Share your score</button>`;$('#sn-share').onclick=()=>share(`I scored ${score} in Snake (${SPEEDS[speed][0].toLowerCase()}). Can you beat it?`);
  }
  function paint(){
    const c=$('#sn'),x=c.getContext('2d'),u=850/N;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){x.fillStyle=(i+j)%2?'#17493b':'#1b5243';x.fillRect(i*u,j*u,u+1,u+1);}
    if(food){const fx=(food[0]+.5)*u,fy=(food[1]+.5)*u;x.fillStyle='#ff6a5b';x.beginPath();x.arc(fx,fy+2,u*.36,0,7);x.fill();x.fillStyle='#ffb3a8';x.beginPath();x.arc(fx-u*.12,fy-u*.1,u*.09,0,7);x.fill();x.strokeStyle='#a7ef7c';x.lineWidth=5;x.beginPath();x.moveTo(fx,fy-u*.3);x.quadraticCurveTo(fx+2,fy-u*.48,fx+u*.2,fy-u*.5);x.stroke();}
    x.lineCap=x.lineJoin='round';x.lineWidth=u*.74;x.strokeStyle='#a7ef7c';x.beginPath();
    snake.forEach((s,i)=>{const px=(s[0]+.5)*u,py=(s[1]+.5)*u,p=snake[i-1];if(!p||Math.abs(p[0]-s[0])>1||Math.abs(p[1]-s[1])>1){x.moveTo(px,py);x.lineTo(px+.1,py);}else x.lineTo(px,py);});x.stroke();
    const h=snake[0],d=DIR[dir],hx=(h[0]+.5)*u,hy=(h[1]+.5)*u;x.fillStyle=state==='over'?'#ffd0c8':'#d8ffb8';x.beginPath();x.arc(hx,hy,u*.44,0,7);x.fill();
    x.fillStyle='#10241d';for(const k of [-1,1]){x.beginPath();x.arc(hx+d[0]*u*.13+d[1]*k*u*.18,hy+d[1]*u*.13+d[0]*k*u*.18,u*.075,0,7);x.fill();}
  }
  document.addEventListener('keydown',e=>{const d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'}[e.key];if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='checkbox')return;if(d){e.preventDefault();steer(d);}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();pause();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='on')pause();});
  start();
})();
