(() => {
  'use strict';
  const root = document.querySelector('#play-five');
  const {game, title} = root.dataset;
  const levels = window.ArcadeLevels[game];
  const factory = game === 'magnet-factory';
  const {pulse,solve,signal}=window.ShiftRules;
  let timer, live=false;
  const key = 'qr.levels.' + game + '.v1';
  const list = n => Array.from({length:n}, (_,i) => i);
  const button = (action, label, style='', attrs='') =>
    '<button type="button" class="'+style+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
  const strip = (a,b) => '<div class="fbar"><strong>'+a+'</strong><span>'+b+'</span></div>';
  const feedback = message => '<div class="duo-note" role="status">'+message+'</div>';
  const tools = () => '<div class="duo-tools">'+button('undo','Undo','',history.length?'':'disabled')+
    button('hint','Hint')+button('reset','Restart')+'</div>'+button('levels','All levels','quiet')+button('quit','Leave game','quiet');
  const scores = Array(100).fill(0);
  let current = 0, page = 0, history = [], hints = 0, mistakes = 0, action, saved = true;

  function readProgress(){
    try{
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      scores.forEach((v,i)=>{
        if([1,2,3].includes(data[i]))scores[i]=Math.max(v,data[i]);
      });
    }catch{saved=false;}
  }
  readProgress();
  const first = scores.indexOf(0);
  current = first===-1?0:first;
  function show(html,listener,move=false){
    const focus = document.activeElement?.dataset.action;
    root.innerHTML=html;
    action=listener;
    if(move){
      root.focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    }else if(focus){
      (root.querySelector('[data-action="'+focus+'"]')||root).focus({preventScroll:true});
    }
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const id=b.dataset.action;
    if(id==='quit'||id==='levels'||id==='reset'){
      clearInterval(timer);
      if(history.length&&!window.confirm('Discard your moves on this level?')){action('pause');return;}
      if(id==='quit')return intro();
      if(id==='levels')return library();
      return start(current);
    }
    action(id);
  });
  function intro(){
    show('<img src="/assets/'+game+'.svg" width="560" height="280" alt="">'+
      strip('100 '+(factory?'factory floors':'traffic shifts'),scores.filter(Boolean).length+' solved')+
      '<p>'+document.querySelector('.five-help p').textContent+'</p>'+
      button('start','Play now','gold')+button('levels','All levels','quiet'),()=>start(current));
  }
  function library(){
    history=[];
    const tabs=list(5).map(i=>button('page'+i,(20*i+1)+'–'+(20*i+20),page===i?'picked':'')).join('');
    const cards=list(20).map(i=>{
      const n=20*page+i;
      return button('level'+n,(n+1)+'<small>'+('★'.repeat(scores[n])||'·')+'</small>',n===current?'picked':'');
    });
    show(strip('Level library',scores.reduce((a,b)=>a+b,0)+' / 300 ★')+
      '<div class="duo-tabs">'+tabs+'</div><div class="duo-levels">'+cards.join('')+'</div>'+
      feedback('Choose any level. Stars show your best result.')+button('quit','Leave game','quiet'),id=>{
        if(id.startsWith('page')){page=Number(id.slice(4));library();}
        else start(Number(id.slice(5)));
      },true);
  }
  function start(index){
    current=index;
    page=Math.floor(index/20);
    history=[];
    hints=mistakes=0;
    window.GameEngine?.beginRound(title);
    clearInterval(timer);
    if(factory)magnet(levels[index]);
    else traffic(levels[index]);
    root.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
  }
  function complete(detail){
    const earned=Math.max(1,3-hints-mistakes);
    readProgress();
    scores[current]=Math.max(scores[current],earned);
    try{localStorage.setItem(key,JSON.stringify(scores));}catch{saved=false;}
    history=[];
    const next=scores.indexOf(0,current+1);
    const target=next===-1?scores.indexOf(0):next;
    show(strip('Final score',earned+' / 3')+
      '<div class="duo-stars">'+'★'.repeat(earned)+'☆'.repeat(3-earned)+'</div><h2>'+
      (factory?'Cores aligned!':'Shift complete!')+'</h2>'+feedback(detail)+
      strip(scores.filter(Boolean).length+' / 100 solved',scores.reduce((a,b)=>a+b,0)+' stars')+
      (saved?'':'<p>Stars available for this visit only.</p>')+
      (target<0?'<p>Collection complete! Replay for three stars on every level.</p>':button('next','Next level · '+(target+1),'gold'))+
      button('again','Play again')+button('levels','All levels','quiet'),id=>start(id==='next'?target:current),true);
    window.GameEngine?.finishRound(title,earned,3);
  }

const zones=['Copper Wharf','Lantern Hill','Central Exchange','North Terminal','Crown District'];
  const labels=['North','East','South','West'];
  const compass=['N','E','S','W'];
  function magnet(board){
    let cores=board.cores, push=false, glow=-1;
    const {n,walls,magnets,goals,par}=board;
    function draw(message){
      const squares=list(n*n).map(i=>{
        const m=magnets.indexOf(i);
        const here=cores.includes(i),goal=goals.includes(i);
        if(m>=0)return button('mag'+m,'<span>'+(push?'−':'+')+'</span><small>'+String.fromCharCode(65+m)+'</small>',
          'mf-pad '+(push?'mf-red ':'')+(glow===m?'mf-hint':''),'aria-label="'+(push?'Push':'Pull')+' magnet '+String.fromCharCode(65+m)+', row '+(1+Math.floor(i/n))+', column '+(1+i%n)+'"');
        const kind=walls.includes(i)?'wall':here?'core':'floor';
        return '<span class="mf-'+kind+(goal?' mf-goal':'')+'" aria-label="'+kind+(goal?' socket':'')+'">'+
          (here?'<i>'+(goal?'✓':'')+'</i>':'')+'</span>';
      });
      show(strip('Floor '+(current+1)+' / 100',history.length+' pulses · par '+par)+
        strip(zones[page],cores.filter(v=>goals.includes(v)).length+' / '+goals.length+' docked')+
        '<div class="frow">'+button('pull','+ Pull',push?'':'picked','aria-pressed="'+!push+'"')+
        button('push','− Push',push?'mf-red':'','aria-pressed="'+push+'"')+'</div>'+
        '<div class="mf-grid" style="--side:'+n+'">'+squares.join('')+'</div>'+
        feedback(message)+tools(),id=>{
          glow=-1;
          if(id==='pause')return;
          if(id==='undo'){
            cores=history.pop();
            return draw('Pulse reversed. You can try another direction.');
          }
          if(id==='hint'){
            const path=solve(board,cores);
            if(!path)return draw('No route from here. Undo a pulse or restart the floor.');
            hints++;
            glow=Math.floor(path[0]/2);
            push=Boolean(path[0]%2);
            return draw((push?'Push':'Pull')+' at '+String.fromCharCode(65+glow)+' · '+path.length+' pulses to finish.');
          }
          if(id==='pull'||id==='push'){
            push=id==='push';
            return draw(push?'Push cores one space away from a magnet.':'Pull cores one space closer to a magnet.');
          }
          const index=Number(id.slice(3));
          const after=pulse(board,cores,2*index+Number(push));
          if(after.join()===cores.join())return draw('No clear move. Check the nearest core and the square beyond it.');
          history.push(cores);
          cores=after;
          if(cores.every(v=>goals.includes(v))){
            mistakes=Number(history.length>par);
            return complete('Floor '+(current+1)+' · '+history.length+' pulses · par '+par+' · '+hints+' hints');
          }
          draw('Pulse '+String.fromCharCode(65+index)+' · '+(push?'pushed':'pulled')+'. Watch both axes.');
        });
    }
    draw('Tap a letter to pull steel onto the gold rings. Magnets pass pulses through each other.');
  }

  function traffic({waves,par,plan}){
    let queues=[0,0,0,0],axis=0,paused=true,over=false,served=0;
    const total=waves.reduce((sum,w)=>sum+w.length,0);
    const interval=3800-page*400;
    const axisName=i=>i?'East + West':'North + South';
    function tick(){
      const wave=waves[history.length];
      history.push({queues,axis,served});
      queues=signal(queues,wave,axis);
      const left=queues.reduce((a,b)=>a+b,0);
      served=history.at(-1).served+wave.length+history.at(-1).queues.reduce((a,b)=>a+b,0)-left;
      if(Math.max(...queues)>=4){
        clearInterval(timer);
        paused=over=true;
        return draw(labels[queues.indexOf(4)]+' backed up. Undo to rescue the shift.');
      }
      if(history.length===waves.length){
        clearInterval(timer);
        mistakes=Number(left>par);
        return complete(served+' of '+total+' cars through · '+left+' waiting · target ≤ '+par);
      }
      draw('Wave '+history.length+' cleared · '+served+' cars through.');
    }
    function draw(message){
      const lanes=queues.map((count,i)=>{
        const cars=list(count).map(()=>'<i></i>').join('');
        return '<div class="tc-lane lane'+i+(i%2===axis?' go':'')+'"><b>'+compass[i]+' '+count+'</b>'+
          '<div>'+cars+'</div><small>'+(i%2===axis?'GO':'STOP')+'</small></div>';
      });
      const upcoming=waves.slice(history.length,history.length+3).map((w,i)=>
        '<div><small>'+['Incoming','Then','Later'][i]+'</small><strong>'+w.map(v=>compass[v]).join(' · ')+'</strong></div>');
      const controls=button('axis0','↕ North + South',axis===0?'picked':'','aria-pressed="'+(axis===0)+'"')+
        button('axis1','↔ East + West',axis===1?'picked':'','aria-pressed="'+(axis===1)+'"');
      show(strip('Shift '+(current+1)+' / 100',history.length+' / '+waves.length+' waves')+
        '<div class="tc-days">'+upcoming.join('')+'</div>'+
        '<div class="tc-road">'+lanes.join('')+'<span class="tc-hub">'+(axis?'↔':'↕')+'</span></div>'+
        strip(served+' passed','Finish with ≤ '+par+' waiting')+
        (over?button('recover','Undo last wave','gold'):'<div class="frow">'+controls+'</div>'+
          '<div class="frow">'+button('tick','Step','gold',paused?'':'disabled')+
          button('live',paused?'Live · '+(interval/1000).toFixed(1)+'s':'Pause')+'</div>')+
        feedback(message)+tools(),id=>{
          if(id.startsWith('axis')){
            axis=Number(id.at(-1));
            return draw(axisName(axis)+' green. One car per green lane.');
          }
          if(id==='tick')return tick();
          clearInterval(timer);
          if(id==='live'&&paused){
            paused=false;
            timer=setInterval(tick,interval);
            return draw('Live signals running. Switch before the next wave.');
          }
          paused=true;
          if(id==='undo'||id==='recover'){
            const prev=history.pop();
            queues=prev.queues;
            served=prev.served;
            axis=prev.axis;
            over=false;
            return draw('Wave reversed. Choose a signal.');
          }
          if(id==='hint'){
            if(!history.every((s,i)=>s.axis===plan[i])){
              return draw('Undo to wave '+(history.findIndex((s,i)=>s.axis!==plan[i])+1)+' to follow the reference route.');
            }
            hints++;
            axis=plan[history.length];
            return draw(axisName(axis)+' selected. Step to apply the hint.');
          }
          draw('Paused. Use Step or resume Live.');
        });
    }
    draw('Choose green, then Step. Four waiting in one lane ends the shift.');
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&timer){clearInterval(timer);timer=null;if(root.querySelector('[data-action=live]'))action('pause');}
  });
  intro();
})();
