(() => {
  'use strict';
  const root = document.querySelector('#play-five');
  const {game, title} = root.dataset;
  const levels = window.ArcadeLevels[game];
  const rush = game === 'rush-hour-escape';
  const {moves,solve,outcome}=window.FlightRules;
  let frame,ignoreDragClick=false;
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
    if(ignoreDragClick&&e.detail)return;
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const id=b.dataset.action;
    if(id==='quit'||id==='levels'||id==='reset'){
      cancelAnimationFrame(frame);
      if(history.length&&!window.confirm('Discard your moves on this level?')){action('pause');return;}
      if(id==='quit')return intro();
      if(id==='levels')return library();
      return start(current);
    }
    action(id);
  });
  function intro(){
    show('<img src="/assets/'+game+'.svg" width="560" height="280" alt="">'+
      strip('100 '+(rush?'traffic jams':'missions'),scores.filter(Boolean).length+' solved')+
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
    cancelAnimationFrame(frame);
    if(rush)escapeLot(levels[index]);
    else orbit(levels[index]);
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
      (rush?'Road clear!':'Gate reached!')+'</h2>'+feedback(detail)+
      strip(scores.filter(Boolean).length+' / 100 solved',scores.reduce((a,b)=>a+b,0)+' stars')+
      (saved?'':'<p>Stars available for this visit only.</p>')+
      (target<0?'<p>Collection complete! Replay for three stars on every level.</p>':button('next','Next level · '+(target+1),'gold'))+
      button('again','Play again')+button('levels','All levels','quiet'),id=>start(id==='next'?target:current),true);
    window.GameEngine?.finishRound(title,earned,3);
  }

  const zones=['Harbor Garage','Market Lane','The Overpass','Station Square','Downtown'];


function escapeLot(board){
    let positions=board.cars.map(car=>car[0]),selected=-1,tip=-1;
    const palette=['#fb4a53','#50d3d1','#f5b948','#aa92fa','#70cf8c','#9dc6ff','#f98c57','#e786b5'];
    const cellName=n=>'ABCDEF'[n%6]+(1+Math.floor(n/6));
    let drag=null;
    function move(i,to){
      if(!moves(board,positions).some(([car,cell])=>car===i&&cell===to))return;
      history.push(positions);
      positions=positions.slice();
      positions[i]=to;
      selected=tip=-1;
      if(positions[0]===16){
        mistakes=Number(history.length>board.par);
        return complete('Jam '+(current+1)+' · '+history.length+' slides · par '+board.par+' · '+hints+' hints');
      }
      draw('Vehicle '+(i+1)+' moved to '+cellName(to)+'.');
    }
    function draw(message){
      const legal=moves(board,positions);
      const vehicles=board.cars.map(([,step,len],i)=>{
        const p=positions[i];
        const geometry='style="grid-area:'+(1+Math.floor(p/6))+' / '+(1+p%6)+' / span '+(step===6?len:1)+' / span '+(step===1?len:1)+';--paint:'+palette[i%palette.length]+'"';
        return button('car'+i,'<span>'+(i+1)+'</span>','rh-auto '+(step===6?'vertical ':'')+(len===3?'truck ':'')+(selected===i?'chosen':''),
          geometry+' aria-pressed="'+(selected===i)+'" aria-label="Vehicle '+(i+1)+', '+cellName(p)+', '+(step===6?'vertical':'horizontal')+', length '+len+'"');
      });
      const targets=legal.filter(([i])=>i===selected).map(([i,to])=>{
        const [,step,len]=board.cars[i];
        const end=to>positions[i]?to+(len-1)*step:to;
        return button('move'+to,step===1?(to>positions[i]?'→':'←'):(to>positions[i]?'↓':'↑'),
          'rh-mark '+(tip===to?'suggested':''),'style="grid-area:'+(1+Math.floor(end/6))+' / '+(1+end%6)+'" aria-label="Move vehicle '+(i+1)+' to '+cellName(to)+'"');
      });
      show(strip(zones[page]+' · '+(current+1),history.length+' moves · par '+board.par)+
        '<div class="rh-lot"><div class="rh-board">'+vehicles.join('')+targets.join('')+'</div><strong>»</strong></div>'+
        feedback(message)+tools(),id=>{
          tip=-1;
          if(id==='pause')return;
          if(id==='undo'){
            positions=history.pop();
            selected=-1;
            return draw('Slide reversed.');
          }
          if(id==='hint'){
            const path=solve(board,positions);
            hints++;
            [selected,tip]=path[0];
            const delta=tip-positions[selected],step=board.cars[selected][1];
            const way=step===6?(delta>0?'down':'up'):(delta>0?'right':'left');
            return draw('Slide '+(selected+1)+' '+way+' by '+Math.abs(delta)/step+'. '+path.length+' moves to exit.');
          }
          if(id.startsWith('move'))return move(selected,Number(id.slice(4)));
          const i=Number(id.slice(3));
          selected=i===selected?-1:i;
          draw(selected<0?'Select a vehicle.':targetsFor(i));
          function targetsFor(index){
            return legal.some(([j])=>j===index)?'Tap an arrow to park the leading end there.':'Boxed in. Clear a space beside this vehicle.';
          }
        });
    }
    root.onpointerdown=e=>{
      const car=e.target.closest('.rh-auto');
      if(!car||e.button!==0)return;
      const i=Number(car.dataset.action.slice(3));
      drag={i,x:e.clientX,y:e.clientY,id:e.pointerId,unit:car.parentElement.clientWidth/6};
      car.setPointerCapture(e.pointerId);
    };
    root.onpointercancel=()=>{drag=null;};
    root.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {x,y,i,unit}=drag;
      drag=null;
      const step=board.cars[i][1];
      const count=Math.round((step===6?e.clientY-y:e.clientX-x)/unit);
      if(!count)return;
      ignoreDragClick=true;
      setTimeout(()=>{ignoreDragClick=false;},0);
      const choices=moves(board,positions).filter(([j,to])=>j===i&&(to-positions[i])*count>0);
      if(choices.length)move(i,choices[Math.min(Math.abs(count),choices.length)-1][1]);
    };
    draw('Select red 1 or a blocker. Slide along the lane toward the exit »');
  }

  function orbit(level){
    let angle=0,power=5,trail=[],moving=false,previous='';
    const stars=list(64).map(i=>'<circle cx="'+(i*131%360)+'" cy="'+(i*i*17%320)+'" r="'+(.4+i%3*.38)+'" fill="#ffffff85"/>').join('');
    const planets=level.planets.map(([x,y,r],i)=>'<g transform="translate('+x+' '+y+')">'+
      '<circle r="'+(r+3)+'" fill="#fff1"/><circle r="'+r+'" fill="url(#orb'+(i%3)+')"/>'+
      '<path d="M-'+r+' 0Q0 '+r+' '+r+' 0" fill="none" stroke="#fff4" stroke-width="3"/></g>').join('');
    const gradients=['#a472ff','#fd935b','#3edac5'].map((c,i)=>'<radialGradient id="orb'+i+'" cx="30%" cy="24%" r="80%"><stop stop-color="#fff5ce"/><stop offset=".36" stop-color="'+c+'"/><stop offset="1" stop-color="#242057"/></radialGradient>').join('');
    const slider=(id,label,v,min,max)=>'<label for="db-'+id+'">'+label+' <output>'+v+(id==='angle'?'°':'')+'</output></label>'+
      '<input type="range" id="db-'+id+'" value="'+v+'" min="'+min+'" max="'+max+'">';
    const heading=()=> 'rotate('+(-angle)+' 22 '+level.launch+')';
    function draw(message){
      const [x,y]=level.gate;
      const beacons=level.beacons.map(([a,b],i)=>'<path id="orb-b'+i+'" transform="translate('+a+' '+b+')" d="M0-12L10 0 0 12 -10 0Z" fill="#ffc047" stroke="#fff4bd" stroke-width="2"/>').join('');
      show(strip('Mission '+(current+1)+' / 100',history.length+' flights · '+level.beacons.length+' ◆')+
        '<svg class="orb-sky" viewBox="0 0 360 320" role="img" aria-label="Launch from the left. Collect gold diamonds and finish at the mint ring."><defs>'+gradients+'</defs>'+
        stars+planets+'<circle cx="'+x+'" cy="'+y+'" r="15" stroke="#65fdda" stroke-width="5" stroke-dasharray="15 4" fill="#6fffd529"/>'+
        '<polyline id="orb-tail" points="'+trail.join(' ')+'" fill="none" stroke="#9cdfff" stroke-dasharray="3 4" stroke-width="2"/>'+
        beacons+'<path id="orb-aim" d="M22 '+level.launch+'h46" stroke="white" stroke-dasharray="4 3" transform="'+heading()+'"/>'+
        '<circle id="orb-ship" cx="22" cy="'+level.launch+'" r="6" fill="#fff" stroke="#8dcaff" stroke-width="3"/></svg>'+
        slider('angle','Angle',angle,-45,45)+slider('power','Thrust',power,1,10)+
        button('launch','Launch probe','gold')+feedback(message)+tools(),id=>{
          if(id==='pause'){if(moving){moving=false;history.pop();draw('Launch paused. Ready to retry.');}return;}
          if(moving)return;
          if(id==='undo'){
            ({angle,power,trail,previous}=history.pop());
            return draw('Previous settings restored.');
          }
          if(id==='hint'){
            hints++;
            angle=level.angle;
            power=level.power;
            return draw('Verified course selected. Launch at '+angle+'° with thrust '+power+'.');
          }
          const flight=outcome(level,angle,power);
          history.push({angle,power,trail,previous});
          previous=angle+'° · thrust '+power;
          moving=true;
          root.querySelectorAll('input,button:not(.quiet)').forEach(el=>el.disabled=true);
          const ship=root.querySelector('#orb-ship'),line=root.querySelector('#orb-tail');
          const startTime=performance.now();
          let scanned=0;
          const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
          function animate(time){
            const index=reduced?flight.path.length-1:Math.min(flight.path.length-1,Math.floor((time-startTime)/10));
            const [a,b]=flight.path[Math.max(0,index)];
            ship.setAttribute('cx',a);
            ship.setAttribute('cy',b);
            line.setAttribute('points',flight.path.slice(0,index+1).join(' '));
            level.beacons.forEach(([u,v],k)=>{
              if(flight.path.slice(scanned,index+1).some(([x,y])=>Math.hypot(u-x,v-y)<=12))root.querySelector('#orb-b'+k).setAttribute('fill','#74ffdb');
            });
            scanned=index+1;
            if(index<flight.path.length-1){
              frame=requestAnimationFrame(animate);
              return;
            }
            moving=false;
            if(flight.win){
              mistakes=Number(history.length>3);
              return complete('Mission '+(current+1)+' · '+history.length+' flights · '+previous);
            }
            trail=flight.path;
            draw(previous+' · '+flight.collected.size+'/'+level.beacons.length+' collected. '+(flight.collected.size===level.beacons.length?'Aim for the ring.':'Adjust angle or thrust.'));
          }
          frame=requestAnimationFrame(animate);
        });
      for(const field of root.querySelectorAll('input')){
        field.oninput=()=>{
          const degrees=field.id==='db-angle';
          if(degrees)angle=Number(field.value);else power=Number(field.value);
          field.previousElementSibling.querySelector('output').textContent=field.value+(degrees?'°':'');
          root.querySelector('#orb-aim').setAttribute('transform',heading());
        };
      }
    }
    draw('Gold diamonds first, then the mint ring. Aim up with + or down with −.');
  }
  intro();
})();
