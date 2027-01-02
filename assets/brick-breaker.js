/* Brick Breaker on a canvas. Move with a finger, the mouse or the arrow keys. */
(function(){
  'use strict';
  const {root,$,$$,picks,keep,share,begin,done,buzz}=window.NG,W=700,H=860,COLS=10,BW=W/COLS,BH=34,TOP=70;
  const SPEED={easy:['Easy',430],normal:['Normal',540],fast:['Fast',660]},COLOUR=['','#64e5b4','#ffcc58','#ff9d5c','#ff6a5b','#a98bff'];
  const LEVELS=['1111111111/2222222222/1111111111','.11....11./122....221/1223333221/.12222221./..111111..','3.3.3.3.3./.2.2.2.2.2/3.3.3.3.3./.2.2.2.2.2/1111111111','....33..../...3223.../..321123../.32111123./3211111123','4444444444/1........1/1.222222.1/1.233332.1/1.222222.1/1........1/3333333333','5.5.55.5.5/4444444444/..333333../.22222222./1111111111/.1.1.11.1.'];
  let speed=window.NG.saved.speed||'normal',s,frame=0,last=0,keys={};if(!SPEED[speed])speed='normal';
  const key=()=>'best-'+speed;
  function level(n){const map=LEVELS[n%LEVELS.length].split('/');return map.flatMap((r,y)=>[...r].map((c,x)=>c==='.'?null:{x:x*BW,y:TOP+y*BH,hit:Number(c)+(n>=LEVELS.length?1:0)}).filter(Boolean));}
  const ball=()=>({x:s?.px??W/2,y:H-70,vx:0,vy:0,stuck:true});
  function start(){s=null;s={level:0,lives:3,score:0,bricks:level(0),px:W/2,pw:130,wide:0,drops:[],state:'ready',balls:[]};s.balls=[ball()];begin();draw();paint();}
  function draw(){
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('speed',Object.entries(SPEED).map(([k,v])=>[k,v[0]]),speed)}<div class="ng-bar"><span>Level <b id="bb-level">1</b></span><span>Score <b id="bb-score">0</b></span><span>Lives <b id="bb-lives">3</b></span><span>Best <b>${window.NG.saved[key()]||0}</b></span></div>
      <div class="bb-field"><canvas id="bb" width="${W}" height="${H}" aria-label="Brick breaker playing field"></canvas><button type="button" class="r-button" id="bb-go">Start</button></div><p class="ng-say" id="bb-say" role="status">Slide to move. Tap, or press space, to launch.</p><p id="ng-shared" role="status"></p></section>`;
    $$('[data-speed]').forEach(b=>b.onclick=()=>{speed=b.dataset.speed;keep({speed});cancelAnimationFrame(frame);start();});$('#bb-go').onclick=e=>{e.stopPropagation();go();};
    const f=$('.bb-field'),to=e=>{const r=$('#bb').getBoundingClientRect();s.px=Math.max(s.pw/2,Math.min(W-s.pw/2,(e.clientX-r.left)/r.width*W));if(s.state==='ready')paint();};
    f.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)to(e);};f.onpointerdown=e=>{if(e.target.closest('button'))return;to(e);if(s.state==='on')launch();else if(s.state!=='over')go();};
  }
  function go(){if(s.state==='over')start();s.state='on';$('#bb-go').hidden=true;last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);setTimeout(launch,350);}
  function launch(){const v=SPEED[speed][1]*(1+Math.min(s.level,8)*.04);s.balls.forEach(b=>{if(!b.stuck)return;const a=(-90+(Math.random()*40-20))*Math.PI/180;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.stuck=false;});}
  function pause(){if(s.state!=='on')return;s.state='paused';const b=$('#bb-go');b.textContent='Carry on';b.hidden=false;}
  function loop(t){if(s.state!=='on')return;frame=requestAnimationFrame(loop);let dt=Math.min(.034,(t-last)/1000);last=t;if(keys.left)s.px-=780*dt;if(keys.right)s.px+=780*dt;s.px=Math.max(s.pw/2,Math.min(W-s.pw/2,s.px));for(let k=0;k<4&&s.state==='on';k++)tick(dt/4);paint();}
  function tick(dt){
    const R=11,py=H-52;if(s.wide>0){s.wide-=dt;if(s.wide<=0)s.pw=130;}
    for(const b of s.balls){
      if(b.stuck){b.x=s.px;b.y=py-R-2;continue;}
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx);}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy);}
      if(b.vy>0&&b.y>py-R&&b.y<py+18&&Math.abs(b.x-s.px)<s.pw/2+R){const v=Math.hypot(b.vx,b.vy),a=(b.x-s.px)/(s.pw/2)*62*Math.PI/180;b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;b.y=py-R;}
      for(let i=s.bricks.length-1;i>=0;i--){const q=s.bricks[i],cx=Math.max(q.x+2,Math.min(b.x,q.x+BW-2)),cy=Math.max(q.y+2,Math.min(b.y,q.y+BH-2)),dx=b.x-cx,dy=b.y-cy;if(dx*dx+dy*dy>R*R)continue;
        if(Math.abs(dx)>Math.abs(dy))b.vx=Math.abs(b.vx)*(Math.sign(dx)||1);else b.vy=Math.abs(b.vy)*(Math.sign(dy)||-1);
        s.score+=10;buzz(8);if(--q.hit<1){s.bricks.splice(i,1);if(Math.random()<.13)s.drops.push({x:q.x+BW/2,y:q.y,kind:Math.random()<.45?'wide':Math.random()<.75?'three':'life'});}$('#bb-score').textContent=s.score;break;}
    }
    s.drops=s.drops.filter(d=>{d.y+=190*dt;if(d.y>py-14&&d.y<py+20&&Math.abs(d.x-s.px)<s.pw/2+14){if(d.kind==='wide'){s.pw=210;s.wide=14;}else if(d.kind==='life'){s.lives=Math.min(5,s.lives+1);$('#bb-lives').textContent=s.lives;}else{const b=s.balls.find(b=>!b.stuck);if(b&&s.balls.length<6)for(const k of [-.5,.5]){const c=Math.cos(k),n=Math.sin(k);s.balls.push({x:b.x,y:b.y,vx:b.vx*c-b.vy*n,vy:b.vx*n+b.vy*c,stuck:false});}}buzz(25);return false;}return d.y<H+20;});
    s.balls=s.balls.filter(b=>b.y<H+30);
    if(!s.bricks.length){s.level++;s.score+=100;s.bricks=level(s.level);s.drops=[];s.balls=[ball()];$('#bb-level').textContent=s.level+1;$('#bb-score').textContent=s.score;say(`Level ${s.level+1}!`,'good');s.state='ready';const g=$('#bb-go');g.textContent='Next level';g.hidden=false;return;}
    if(!s.balls.length){s.lives--;$('#bb-lives').textContent=s.lives;buzz([40,40,80]);if(s.lives<1)return end();s.pw=130;s.wide=0;s.drops=[];s.balls=[ball()];setTimeout(()=>s.state==='on'&&launch(),800);}
  }
  const say=(t,c='')=>{const e=$('#bb-say');e.textContent=t;e.className='ng-say '+c;};
  function end(){
    s.state='over';const old=window.NG.saved[key()]||0,best=s.score>old;if(best)keep({[key()]:s.score});done(Math.min(s.level,10),10);const g=$('#bb-go');g.textContent='Play again';g.hidden=false;
    const e=$('#bb-say');e.className='ng-say '+(best?'good':'');e.innerHTML=`${best?'A new best! ':''}${s.score} points, level ${s.level+1}. <button type="button" class="ng-link" id="bb-share">Share your score</button>`;$('#bb-share').onclick=()=>share(`I scored ${s.score} in Brick Breaker and reached level ${s.level+1}. Can you beat it?`);
  }
  function paint(){
    const x=$('#bb')?.getContext('2d');if(!x)return;x.fillStyle='#0d1a36';x.fillRect(0,0,W,H);
    for(const q of s.bricks){x.fillStyle=COLOUR[Math.min(5,q.hit)];x.beginPath();x.roundRect(q.x+3,q.y+3,BW-6,BH-6,7);x.fill();x.fillStyle='#fff5';x.fillRect(q.x+9,q.y+7,BW-18,4);}
    for(const d of s.drops){x.fillStyle={wide:'#64e5b4',three:'#8fb7ff',life:'#ff6a5b'}[d.kind];x.beginPath();x.arc(d.x,d.y,17,0,7);x.fill();x.fillStyle='#10203f';x.font='800 20px system-ui';x.textAlign='center';x.fillText({wide:'↔',three:'3',life:'♥'}[d.kind],d.x,d.y+7);}
    x.fillStyle=s.wide>0?'#64e5b4':'#ffcc58';x.beginPath();x.roundRect(s.px-s.pw/2,H-52,s.pw,18,9);x.fill();
    for(const b of s.balls){x.fillStyle='#fff';x.beginPath();x.arc(b.stuck?s.px:b.x,b.stuck?H-65:b.y,11,0,7);x.fill();}
  }
  const field=()=>{const r=$('.bb-field')?.getBoundingClientRect();return r&&r.bottom>0&&r.top<innerHeight;};
  document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!field())return;if(e.key==='ArrowLeft')keys.left=true;else if(e.key==='ArrowRight')keys.right=true;else if(e.key===' '&&e.target.tagName!=='BUTTON'){if(s.state==='on'){if(s.balls.some(b=>b.stuck))launch();else pause();}else go();}else return;e.preventDefault();});
  document.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')keys.left=false;if(e.key==='ArrowRight')keys.right=false;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});start();
})();
