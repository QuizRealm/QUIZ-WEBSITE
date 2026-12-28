/* Ten short games, one round lifecycle. No backend, timers or sign-in required. */
(function(){
  'use strict';
  const root=document.getElementById('ten-game');
  if(!root)return;
  const game=root.dataset.game;
  const title=game.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');
  const pick=n=>Math.floor(Math.random()*n);
  function shuffle(xs){
    const a=xs.slice();
    for(let i=a.length-1;i>0;i--){
      const j=pick(i+1);
      [a[j],a[i]]=[a[i],a[j]];
    }
    return a;
  }
  const range=n=>Array.from({length:n},(_,i)=>i);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // All HTML fragments below come from game definitions. Text entered by players stays in native controls.
  const button=(action,label,cls='',attrs='')=>'<button type="button" class="tg-btn '+cls+'" data-do="'+action+'" '+attrs+'>'+label+'</button>';
  const main=(action,label,disabled=false)=>button(action,label,'tg-primary',disabled?'disabled':'');
  const grid=(w,body,cls='')=>'<div class="tg-grid '+cls+'" style="--cols:'+w+'">'+body+'</div>';
  const hint=text=>'<p class="tg-hint">'+text+'</p>';
  const headline=text=>'<h2 class="tg-heading">'+text+'</h2>';
  const bar=text=>'<div class="tg-bar">'+text+'</div>';
  const row=body=>'<div class="tg-row">'+body+'</div>';
  const pressed=on=>'aria-pressed="'+on+'"';
  const cellName=(i,w)=>'Row '+(Math.floor(i/w)+1)+', column '+(i%w+1);
  const label=t=>'aria-label="'+escape(t)+'"';
  const status=text=>'<div role="status" class="tg-status">'+text+'</div>';
  let stage='start',round=0,score=0,actions=null,keys=null,dispose=null;
  let plan=[],speed=matchMedia('(prefers-reduced-motion: reduce)').matches?'step':'easy';
  function paint(body,refocus=false){
    const prior=root.contains(document.activeElement)?document.activeElement.dataset.do:'';
    const oldInput=root.querySelector('input')===document.activeElement;
    const steps=stage==='play'||stage==='feedback'?
      bar('<span>'+(single?'One challenge':'Round '+(round+1)+' of 5')+'</span><strong>'+(single?title:score+' points')+'</strong>'):'';
    root.innerHTML=steps+body;
    const previous=prior&&[...root.querySelectorAll('button:enabled')].find(b=>b.dataset.do===prior);
    const el=refocus?root:(oldInput?root.querySelector('input'):previous);
    if(el)el.focus({preventScroll:true});
    if(refocus){
      const rect=root.getBoundingClientRect();
      if(rect.top<0||rect.bottom>innerHeight-8) root.scrollIntoView({block:'start'});
    }
  }
  function stop(){
    if(dispose)dispose();
    dispose=null;actions=keys=null;
  }
  function finish(summary=''){
    if(stage==='done')return;
    stop();
    stage='done';
    if(single)window.GameEngine?.finishRound(title);
    else window.GameEngine?.finishRound(title,score,5);
    paint(bar('<strong>Game complete</strong>')+headline(single?summary:score+' out of 5')+
      (!single?hint(summary||(['Try a new set when you’re ready.','Off the mark!','Keep exploring.','Nice work!','So close!','A perfect round!'][score])):'')+
      row(main('again','Play again')+'<a class="tg-more" href="/categories.html">All games →</a>'),true);
  }
  function judge(won,detail){
    if(stage!=='play')return;
    stop();
    stage='feedback';
    if(won)score++;
    paint(headline(won?'Point earned!':'No point this time')+hint(detail)+main('next',round===4?'See results':'Next round'),true);
  }
  function startRound(){
    stop();
    stage='play';
    games[game]();
  }
  function start(){
    if(stage!=='start'&&stage!=='done')return;
    score=round=0;
    plan=game==='alphabet-soup'?shuffle(words):game==='word-weld'?shuffle(links):[];
    window.GameEngine?.beginRound(title);
    startRound();
  }
  function dispatch(action){
    if(stage==='start'&&action.startsWith('speed-')){speed=action.slice(6);intro();return;}
    if(action==='play'||action==='again'){start();return;}
    if(stage==='feedback'&&action==='next'){
      if(round===4)finish();
      else{round++;startRound();}
      return;
    }
    if(stage==='play')actions?.(action);
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('button[data-do]');
    if(b&&root.contains(b)&&!b.disabled)dispatch(b.dataset.do);
  });
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return;}
    if(e.target===root&&e.key==='Enter'&&(stage==='feedback'||stage==='done')){
      e.preventDefault();dispatch(stage==='done'?'again':'next');return;
    }
    if(stage==='play'&&keys?.(e.key))e.preventDefault();
  });
  function sumSafari(){
    const nums=shuffle(range(14+round*3).map(i=>i+1)).slice(0,9);
    const example=shuffle(nums).slice(0,3),target=sum(example),chosen=[];
    function draw(initial=false){
      paint(headline('Make '+target)+hint('Pick exactly three numbers.')+
        grid(3,nums.map((n,i)=>button(i,n,'',pressed(chosen.includes(i)))).join(''))+
        status((chosen.map(i=>nums[i]).join(' + ')||'0')+' = '+sum(chosen.map(i=>nums[i])))+
        main('check','Check sum',chosen.length!==3),initial);
    }
    actions=a=>{
      if(a==='check'&&chosen.length===3){
        const selection=chosen.map(i=>nums[i]),won=sum(selection)===target;
        judge(won,(won?'':'One solution is ')+(won?selection:example).join(' + ')+' = '+target+'.');return;
      }
      const i=+a;
      if(!nums[i])return;
      if(chosen.includes(i))chosen.splice(chosen.indexOf(i),1);
      else if(chosen.length<3)chosen.push(i);
      draw();
    };
    draw(true);
  }
  const dirs=['↑','←','↓','→'],direction=['Up','Left','Down','Right'];
  function neighbor(i,d,w){
    const x=i%w,y=Math.floor(i/w),nx=x+[0,-1,0,1][d],ny=y+[-1,0,1,0][d];
    return nx<0||nx>=w||ny<0||ny>=w?-1:ny*w+nx;
  }
  function compass(){
    const w=5,goal=24;
    let walls,par;
    // Keep only connected maps. Fall back to an open route if a random source repeats.
    for(let attempt=0;attempt<=32;attempt++){
      walls=new Set(attempt===32?[1,6,11]:shuffle(range(23).map(i=>i+1)).slice(0,5+round));
      const queue=[0],dist=new Map([[0,0]]);
      for(const here of queue)for(const d of range(4)){
        const n=neighbor(here,d,w);
        if(n>=0&&!walls.has(n)&&!dist.has(n)){dist.set(n,dist.get(here)+1);queue.push(n);}
      }
      par=dist.get(goal);
      if(par)break;
    }
    let pos=0,steps=0,note='';
    function draw(initial=false){
      const desc=i=>i===pos?'You':walls.has(i)?'Tree':i===goal?'Tent':'Path';
      paint(headline('Reach the tent')+
        grid(w,range(w*w).map(i=>'<span class="tg-map tg-'+desc(i)+'" role="img" '+label(cellName(i,w)+', '+desc(i))+'>'+
          (i===pos?'●':walls.has(i)?'♠':i===goal?'⛺':'·')+'</span>').join(''),'tg-trail')+
        status('Steps '+steps+' / '+par+' · '+cellName(pos,w)+(note?' · '+note:''))+
        grid(4,dirs.map((v,i)=>button(i,v,'',label(direction[i]))).join(''))+
        hint('● You &nbsp; ♠ Tree &nbsp; ⛺ Tent')+button('reset','Restart trail','tg-secondary'),initial);
    }
    actions=a=>{
      note='';
      if(a==='reset'){pos=steps=0;draw();return;}
      const n=neighbor(pos,+a,w);
      if(n<0||walls.has(n))note=n<0?'Edge of map':'Tree ahead';
      else{steps++;pos=n;}
      if(pos===goal)judge(steps===par,'You took '+steps+' steps. The shortest route took '+par+'.');
      else draw();
    };
    keys=k=>{const i=direction.findIndex(d=>k==='Arrow'+d);if(i<0)return false;actions(String(i));return true;};
    draw(true);
  }
  const words=[
    ['APRON','Wear it to keep flour off your clothes.'],['KITE','It flies on a string.'],['CANDLE','Blow it out on your birthday.'],
    ['PLANET','Earth is one of these.'],['ACORN','An oak tree grows from it.'],['SHELL','A snail carries this on its back.'],
    ['POCKET','A place in your jeans for coins.'],['BRUSH','Use this to paint a picture.'],['TURTLE','A reptile with a shell.'],
    ['ANCHOR','It holds a boat in place.'],['BREAD','Slice it for a sandwich.'],['PENCIL','It writes and often has an eraser.'],
    ['RIVER','Water that flows to a lake or sea.'],['HONEY','Sweet food made by bees.'],['BUTTON','It fits through a hole in a shirt.'],
    ['PILLOW','Rest your head on it at night.'],['TICKET','It gets you into a show.'],['BANANA','A curved fruit with a peel.'],
    ['GLASS','A windowpane is often made of this.'],['LADDER','Climb its rungs.'],['SPIDER','An animal that spins a web.'],
    ['CROWN','Royal headwear.'],['CHEESE','A topping that melts on pizza.'],['BROOM','Sweep the floor with it.'],
    ['WINDOW','Look through it to see outdoors.'],['PEACH','A fuzzy fruit with a stone inside.'],
    ['VIOLIN','A four-stringed instrument played with a bow.'],['CASTLE','A fortress with towers.'],['SPOON','Scoop up soup with it.'],
    ['GLOVE','It keeps fingers warm.'],['MIRROR','You see yourself in it.'],['CARROT','An orange root vegetable.']
  ];
  function soup(){
    const [answer,clue]=plan[round],letters=shuffle([...answer]),used=[];
    if(letters.join('')===answer)letters.push(letters.shift());
    const guess=()=>used.map(i=>letters[i]).join('');
    function draw(initial=false){
      paint(headline(clue)+status(guess().padEnd(answer.length,'_').split('').join(' '))+
        grid(3,letters.map((letter,i)=>button(i,letter,'',used.includes(i)?'disabled':'')).join(''))+
        row(button('undo','Undo','tg-secondary',used.length?'':'disabled')+main('check','Check word',used.length!==answer.length)),initial);
      if(!initial&&document.activeElement===document.body)root.focus({preventScroll:true});
    }
    actions=a=>{
      if(a==='undo')used.pop();
      else if(a==='check'&&used.length===answer.length){judge(guess()===answer,'The word was '+answer+'.');return;}
      else if(letters[+a]&&!used.includes(+a))used.push(+a);
      draw();
    };
    keys=k=>{
      if(k==='Backspace'){actions('undo');return true;}
      if(!/^[a-z]$/i.test(k))return false;
      const i=letters.findIndex((l,j)=>l===k.toUpperCase()&&!used.includes(j));
      if(i>=0)actions(String(i));
      return true;
    };
    draw(true);
  }
function lanterns(){
    const masks=range(9).map(i=>[i,...range(4).map(d=>neighbor(i,d,3))].filter(n=>n>=0).reduce((m,n)=>m|(1<<n),0));
    // Enumerate all subsets of the nine switches and keep the minimum tap count per board.
    const all=511,mins=new Map([[all,0]]);
    for(const mask of masks)for(const [state,taps] of [...mins]){
      const next=state^mask;
      mins.set(next,Math.min(mins.get(next)??Infinity,taps+1));
    }
    const par=round+1;
    const start=shuffle([...mins].filter(([,n])=>n===par))[0][0];
    let state=start,taps=0;
    function draw(initial=false){
      paint(headline('Light all nine')+hint('A tap switches that lantern and its direct neighbors.')+
        grid(3,range(9).map(i=>{
          const on=!!(state&(1<<i));
          return button(i,on?'☀':'○','tg-lamp',label(cellName(i,3)+', '+(on?'lit':'unlit'))+' '+pressed(on));
        }).join(''))+status('Taps '+taps+' · Target '+par)+button('reset','Restart board','tg-secondary'),initial);
    }
    actions=a=>{
      if(a==='reset'){state=start;taps=0;}
      else if(masks[+a]){state^=masks[+a];taps++;}
      if(state===all)judge(taps<=par,'All lit in '+taps+(taps===1?' tap.':' taps.')+' Target '+par+'.');
      else draw();
    };
    draw(true);
  }
  function pairs(){
    const icons=[['★','Star'],['◆','Diamond'],['☂','Umbrella'],['♣','Club'],['☀','Sun'],['♫','Music'],['♥','Heart'],['⚑','Flag'],['●','Circle']];
    const pack=shuffle(icons).slice(0,6),cards=shuffle([...pack,...pack]),found=new Set();
    let face=[],turns=0,note='';
    function draw(initial=false){
      paint(headline('Find six pairs')+
        grid(4,cards.map(([icon,name],i)=>{
          const known=found.has(i),shown=known||face.includes(i);
          return button(i,shown?icon:'?',known?'tg-found':shown?'tg-face':'',
            label('Card '+(i+1)+', '+(shown?name:'hidden')+(known?', matched':''))+(known?' disabled':''));
        }).join(''))+
        status('Pairs '+found.size/2+' / 6 · Turns '+turns)+
        (face.length===2?main('hide','Hide pair'):'')+hint(note||'Turn over two cards.'),initial);
      if(!initial&&document.activeElement===document.body)root.focus({preventScroll:true});
    }
    actions=a=>{
      if(a==='hide'){face=[];note='';draw();return;}
      const i=+a;
      if(!cards[i]||found.has(i)||face.includes(i)||face.length===2)return;
      face.push(i);
      note=cards[i][1]+' · Choose one more.';
      if(face.length===2){
        turns++;
        if(cards[face[0]]===cards[i]){
          face.forEach(n=>found.add(n));face=[];
          note='You found the '+cards[i][1].toLowerCase()+' pair!';
        }else note=cards[face[0]][1]+' and '+cards[i][1]+'. Remember their places.';
      }
      if(found.size===cards.length)finish('Six pairs in '+turns+' turns!');
      else draw();
    };
    draw(true);
  }
  function harbor(){
    const step=speed==='step',zone=3+pick(5),end=zone+Math.max(1,3-Math.floor(round/2));
    let frame=0,position=0,last=null,elapsed=0;
    const boat='<svg viewBox="0 0 52 46" fill="currentColor" aria-hidden="true"><path d="M24 1v30H3z" fill="#ffca51"/><path d="M28 10v21h18zM1 34h50l-8 11H10z"/></svg>';
    paint(headline('Aim for the gold dock')+hint('Land between '+zone+' and '+end+', including both edges.')+
      '<div class="tg-sea"><div class="tg-zone" style="left:'+zone*10+'%;width:'+(end-zone)*10+'%"></div><div class="tg-boat">'+boat+'</div></div>'+
      '<div class="tg-scale" aria-hidden="true">'+range(11).map(i=>'<span>'+i+'</span>').join('')+'</div>'+
      (step?status('Boat at 0'):'')+row((step?button('move','Move one','tg-secondary'):'')+main('dock','Dock'))+
      (step?hint('Move one space at a time. The boat turns at 10 and 0.'):button('step','Use step mode','tg-secondary')),true);
    const marker=root.querySelector('.tg-boat');
    const period=(speed==='easy'?4200:2600)-round*220;
    function move(progress){
      position=10-Math.abs(10-progress%20);
      marker.style.left=position*10+'%';
    }
    function tick(now){
      if(last!==null)elapsed+=Math.min(60,now-last);
      last=now;move(elapsed/period*20);
      frame=requestAnimationFrame(tick);
    }
    dispose=()=>cancelAnimationFrame(frame);
    if(!step)frame=requestAnimationFrame(tick);
    actions=a=>{
      if(a==='step'){speed='step';startRound();return;}
      if(a==='move'&&step){move(++elapsed);root.querySelector('.tg-status').textContent='Boat at '+position;return;}
      if(a==='dock'){
        const landed=position>=zone&&position<=end;
        const place=Number.isInteger(position)?position:(landed?position.toFixed(2):position<zone?'before '+zone:'past '+end);
        judge(landed,'The boat stopped '+(typeof place==='string'&&/^[a-z]/.test(place)?'':'at ')+place+'. The dock ran from '+zone+' to '+end+'.');
      }
    };
    keys=k=>{if(k!==' '||document.activeElement!==root)return false;actions('dock');return true;};
  }
  // Each triple forms two closed compounds, with the shared part at the join.
  const links=[
    ['sun','flower','pot'],['snow','ball','park'],['foot','ball','room'],['day','light','house'],
    ['sea','horse','shoe'],['rain','bow','string'],['snow','man','hole'],['rain','water','fall'],
    ['book','worm','hole'],['butter','fly','trap'],['star','fish','bowl'],['door','bell','hop'],
    ['out','side','walk'],['sand','box','car'],['cup','cake','walk'],['hand','bag','pipe'],
    ['bed','time','line'],['work','bench','mark'],['arm','chair','man'],['note','book','case'],
    ['wall','paper','back'],['air','port','hole'],['tree','house','boat'],['sleep','walk','way'],
    ['water','fall','out'],['ear','ring','tone'],['key','board','walk'],['wood','land','slide'],
    ['home','work','shop'],['milk','shake','down'],['play','ground','hog'],['black','board','room']
  ];
  function weld(){
    const [left,answer,right]=plan[round];
    const choices=shuffle([answer,...shuffle(['scarf','palm','beam','kite','drum','frost','pearl','pear','twig','leaf']).slice(0,3)]);
    paint(headline('Find the link')+
      '<div class="tg-join">'+left+'<strong>?</strong> · <strong>?</strong>'+right+'</div>'+
      hint('The same word fills both gaps.')+grid(2,choices.map((s,i)=>button(i,s)).join('')),true);
    actions=a=>judge(choices[+a]===answer,left+answer+' and '+answer+right+'.');
  }
  function meadow(){
    const size=4;
    const flip=i=>i+size-1-2*(i%size);
    const pattern=new Set(shuffle(range(16)).slice(0,4+round));
    if([...pattern].every(n=>pattern.has(flip(n)))){
      pattern.delete([...pattern][0]);
    }
    const target=new Set([...pattern].map(flip)),filled=new Set();
    function picture(set){
      return grid(size,range(16).map(i=>'<span class="tg-square '+(set.has(i)?'tg-pixel':'')+'" role="img" '+label(cellName(i,4)+(set.has(i)?', filled':', empty'))+'>'+(set.has(i)?'✦':'·')+'</span>').join(''),'tg-photo');
    }
    function draw(initial=false){
      paint(headline('Reverse left and right')+
        '<div class="tg-mirrors"><div>'+hint('Original')+picture(pattern)+'</div><div>'+hint('Your reflection')+
        grid(size,range(16).map(i=>button(i,filled.has(i)?'✦':'·','',label(cellName(i,4))+' '+pressed(filled.has(i)))).join(''))+'</div></div>'+
        status(filled.size+' of '+target.size+' filled')+main('check','Check picture',filled.size!==target.size),initial);
    }
    actions=a=>{
      if(a==='check'&&filled.size===target.size){
        const won=[...filled].every(i=>target.has(i));
        judge(won,won?'Every tile is in its mirrored place.':'Here’s the correct reflection.');
        if(!won)root.querySelector('[data-do=next]').insertAdjacentHTML('beforebegin',picture(target));
        return;
      }
      if(filled.has(+a))filled.delete(+a);
      else if(filled.size<target.size)filled.add(+a);
      draw();
    };
    draw(true);
  }
  function summit(){
    const answer=1+pick(63),clues=[];
    let lo=1,hi=63;
    function draw(initial=false){
      paint(headline(lo===hi?'One number left: '+lo:'Guess from '+lo+' to '+hi)+
        hint('Guess '+(clues.length+1)+' of 6')+
        row('<label class="tg-guess">Your guess<input type="number" step="1" min="'+lo+'" max="'+hi+'" inputmode="numeric" autocomplete="off"></label>'+main('guess','Guess'))+
        status(clues.slice(-1)[0]||'Tip: Try the middle of the range.')+
        hint(clues.slice(0,-1).join(' · ')),initial);
    }
    actions=a=>{
      if(a!=='guess')return;
      const field=root.querySelector('input'),n=field.valueAsNumber;
      if(!Number.isInteger(n)||n<lo||n>hi){
        field.focus();root.querySelector('.tg-status').textContent='Enter a whole number from '+lo+' to '+hi+'.';return;
      }
      if(n===answer||clues.length===5){judge(n===answer,'The secret number was '+answer+'.');return;}
      if(n<answer){lo=n+1;clues.push(n+' was too low');}
      else{hi=n-1;clues.push(n+' was too high');}
      draw();root.querySelector('input').focus({preventScroll:true});
    };
    keys=k=>{if(k!=='Enter'||document.activeElement.tagName!=='INPUT')return false;actions('guess');return true;};
    draw(true);
  }
  function tower(){
    const labels=['Left','Middle','Right'],poles=[[3,2,1],[],[]],history=[];
    let held=-1,note='';
    function draw(initial=false){
      paint(headline('Move the tower to the right')+
        hint('Small rings go above large ones. Aim for 7 moves.')+
        grid(3,poles.map((stack,i)=>button(i,'<span class="tg-pole">'+stack.map(n=>'<span class="tg-ring tg-r'+n+'">'+n+'</span>').join('')+'</span>'+labels[i],
          'tg-column',pressed(i===held)+' '+label(labels[i]+', '+(stack.length?'rings from bottom to top '+stack.join(', '):'empty')))).join(''))+
        status('Moves '+history.length+' · '+(note||(held<0?'Choose a ring to move.':'Choose where to put ring '+poles[held].at(-1)+'.')))+
        row(button('undo','Undo','tg-secondary',history.length?'':'disabled')+button('reset','Restart tower','tg-secondary')),initial);
    }
    actions=a=>{
      const i=+a;note='';
      if(a==='reset'){startRound();return;}
      if(a==='undo'&&history.length){const [from,to]=history.pop();poles[from].push(poles[to].pop());held=-1;}
      else if(!poles[i])return;
      else if(held===i)held=-1;
      else if(held===-1){
        if(poles[i].length)held=i;
        else note='Choose a tower with a ring.';
      }else if(poles[i].at(-1)<poles[held].at(-1))note='Choose a larger ring or an empty tower.';
      else{
        poles[i].push(poles[held].pop());history.push([held,i]);held=-1;
      }
      if(poles[2].length===3)finish('Tower moved in '+history.length+' moves!');
      else draw();
    };
    keys=k=>{if(!/^[123]$/.test(k))return false;actions(String(+k-1));return true;};
    draw(true);
  }
  const games={'sum-safari':sumSafari,'compass-camp':compass,'alphabet-soup':soup,'lantern-lane':lanterns,
    'pocket-pairs':pairs,'harbor-hop':harbor,'word-weld':weld,'mirror-meadow':meadow,'secret-summit':summit,'tower-trek':tower};
  const single=game==='tower-trek'||game==='pocket-pairs';
  function intro(){
    paint(bar('<strong>'+(single?'One challenge':'Five rounds')+'</strong><span>'+(game==='harbor-hop'?'Choose your pace':'No time limit')+'</span>')+
      (game==='harbor-hop'?row(['easy','fast','step'].map((s,i)=>button('speed-'+s,['Gentle','Fast','Step'][i],'tg-secondary',pressed(speed===s))).join('')):'')+
      main('play','Play now'));
  }
  root.tabIndex=-1;
  root.setAttribute('role','region');
  root.setAttribute('aria-label',title);
  if(Object.hasOwn(games,game))intro();
  else root.innerHTML='<a href="/categories.html">Find a game in the library</a>';
})();
