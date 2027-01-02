(() => {
  'use strict';
  const root = document.querySelector('#play-five');
  const {game, title} = root.dataset;
  const levels = window.ArcadeLevels[game];
  const detective = game === 'the-witness-board';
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
      if(history.length&&!window.confirm('Discard your moves on this level?'))return;
      if(id==='quit')return intro();
      if(id==='levels')return library();
      return start(current);
    }
    action(id);
  });
  function intro(){
    show('<img src="/assets/'+game+'.svg" width="560" height="280" alt="">'+
      strip('100 '+(detective?'cases':'puzzles'),scores.filter(Boolean).length+' solved')+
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
    if(detective)investigate(levels[index]);
    else sortGlass(levels[index]);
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
      (detective?'Case closed':'Perfect separation')+'</h2>'+feedback(detail)+
      strip(scores.filter(Boolean).length+' / 100 solved',scores.reduce((a,b)=>a+b,0)+' stars')+
      (saved?'':'<p>Stars available for this visit only.</p>')+
      (target<0?'<p>Collection complete! Replay for three stars on every level.</p>':button('next','Next level · '+(target+1),'gold'))+
      button('again','Play again')+button('levels','All levels','quiet'),id=>start(id==='next'?target:current),true);
    window.GameEngine?.finishRound(title,earned,3);
  }

  const archives=[
    ['The silent bell','The bell fell silent during rehearsal. Rebuild the order of the sound checks.'],
    ['A missing negative','A photograph vanished from the darkroom. Put the visitors in order.'],
    ['The brass key','The hotel key changed hands. Trace the guests at the front desk.'],
    ['The empty plinth','A statue was moved before dawn. Sort the gate records.'],
    ['Last ferry home','A ticket was stamped twice. Reconstruct the boarding queue.'],
    ['The torn score','A page disappeared backstage. Order the arrivals at the piano.'],
    ['A second signature','A painting carries two names. Rebuild the studio visits.'],
    ['The blue envelope','A letter arrived without a seal. Trace the postal counter queue.'],
    ['The midnight edition','A headline changed before printing. Restore the newsroom log.'],
    ['The last transmission','A distress call cut through the broadcast. Sequence the radio operators.']
  ];
  function investigate({answer,clues}){
    const n=answer.length;
    const names=list(n).map(i=>['Ada','Ben','Cleo','Dara','Eli','Fay','Gio','Hana','Ida','Jin','Kit','Luca'][(current*5+i*7)%12]);
    const [heading,brief]=archives[Math.floor(current/10)];
    const reports=clues.map(([kind,a,b])=>{
      const who=names[a],other=names[b];
      return {
        at:who+' arrived in slot '+(b+1)+'.',
        out:who+' was outside slot '+(b+1)+'.',
        before:who+' arrived earlier than '+other+'.',
        next:who+' arrived immediately before '+other+'.',
        apart:who+' and '+other+' had at least one arrival between them.',
        beside:who+' and '+other+' arrived in consecutive slots, in either order.'
      }[kind];
    });
    let grid=list(n*n).map(()=>0),cross=false,marked=new Set();
    function draw(message){
      let board='<span>Time →</span>'+list(n).map(i=>'<b>'+(i+1)+'</b>').join('');
      for(let i=0;i<n;i++){
        board+='<strong>'+names[i]+'</strong>';
        for(let j=0;j<n;j++){
          const v=grid[i*n+j];
          board+=button('cell'+i+'-'+j,['','✓','×'][v],['','picked','excluded'][v],
            'aria-label="'+names[i]+', slot '+(j+1)+', '+['blank','confirmed','excluded'][v]+'"');
        }
      }
      const ready=grid.filter(v=>v===1).length===n;
      show(strip('Case '+(current+1)+' / 100',n+' witnesses')+
        '<div class="duo-case"><h2>'+heading+'</h2><p>'+brief+'</p></div>'+
        '<div class="duo-clues">'+reports.map((s,i)=>button('mark'+i,s,marked.has(i)?'marked':'','aria-pressed="'+marked.has(i)+'"')).join('')+'</div>'+
        '<div class="frow">'+button('yes','✓ Confirm',cross?'':'picked')+button('no','× Exclude',cross?'picked':'')+'</div>'+
        '<div class="duo-grid" style="--people:'+n+'">'+board+'</div>'+feedback(message)+
        button('submit','Submit timeline','gold',ready?'':'disabled')+tools(),id=>{
          if(id.startsWith('mark')){
            const i=Number(id.slice(4));
            if(marked.has(i))marked.delete(i);else marked.add(i);
            return draw(message);
          }
          if(id==='yes'||id==='no'){
            cross=id==='no';
            return draw(cross?'Tap a square to rule it out.':'Choose an arrival for each witness.');
          }
          if(id==='undo'){grid=history.pop();return draw('Last edit undone.');}
          const incorrect=answer.findIndex((slot,i)=>grid[i*n+slot]!==1);
          if(id==='submit'){
            if(incorrect<0)return complete(answer.map((slot,i)=>[slot,names[i]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(' → '));
            mistakes++;
            const order=answer.map((_,i)=>grid.slice(i*n,i*n+n).indexOf(1));
            const j=clues.findIndex(([k,a,b])=>{
              const x=order[a],y=order[b];
              return {at:x!==b,out:x===b,before:x>=y,next:x+1!==y,apart:Math.abs(x-y)<=1,beside:Math.abs(x-y)!==1}[k];
            });
            marked.delete(j);
            return draw('Check this clue again — '+reports[j]);
          }
          if(id==='hint'&&incorrect<0)return draw('Your timeline is ready. Submit it.');
          history.push([...grid]);
          const [i,j]=id==='hint'?[incorrect,answer[incorrect]]:id.slice(4).split('-').map(Number);
          const index=i*n+j;
          if(id==='hint')hints++;
          if(cross&&id!=='hint')grid[index]=grid[index]===2?0:2;
          else if(grid[index]===1)grid[index]=0;
          else{
            for(let k=0;k<n;k++){
              if(grid[i*n+k]===1)grid[i*n+k]=0;
              if(grid[k*n+j]===1)grid[k*n+j]=0;
            }
            grid[index]=1;
          }
          draw(id==='hint'?names[i]+' belongs in slot '+(j+1)+'.': 'Tap a clue to mark it as used.');
        });
    }
    draw('Slot 1 is earliest. Every clue is true.');
  }

  function sortGlass({tubes,steps}){
    const labels=['Ruby','Sky','Mint','Sun','Lilac','Peach','Rose'];
    const copy=board=>board.map(t=>[...t]);
    let board=copy(tubes),selected=-1;
    const top=t=>t[t.length-1];
    const full=t=>t.length===4&&t.every(v=>v===t[0]);
    function pour(state,a,b){
      const src=state[a],dest=state[b];
      const color=top(src);
      if(!src.length||dest.length===4||(dest.length&&top(dest)!==color))return 0;
      let count=0;
      while(dest.length<4&&top(src)===color){
        dest.push(src.pop());
        count++;
      }
      return count;
    }
    const route=new Map();
    const model=copy(tubes);
    for(const [a,b] of steps){
      route.set(JSON.stringify(model),[a,b]);
      pour(model,a,b);
    }
    function draw(message){
      const colors=tubes.length-2;
      const bottles=board.map((tube,i)=>{
        const bands=tube.map(v=>'<span class="liquid tone'+v+'">'+(v+1)+'</span>').join('');
        const description=tube.slice().reverse().map(v=>labels[v]+' '+(v+1)).join(', ')||'empty';
        return button('tube'+i,'<span class="flask">'+bands+'</span><small>'+(i+1)+(full(tube)?' ✓':'')+'</small>',
          'bottle','aria-pressed="'+(selected===i)+'" aria-label="Bottle '+(i+1)+' from top, '+description+'"');
      });
      const firstRow=Math.ceil(board.length/2);
      show(strip('Level '+(current+1)+' / 100',history.length+' pours')+
        strip(board.filter(full).length+' / '+colors+' filled',hints+' hints')+
        '<div class="glass-rack">'+bottles.slice(0,firstRow).join('')+'</div>'+
        '<div class="glass-rack">'+bottles.slice(firstRow).join('')+'</div>'+
        feedback(message)+tools(),id=>{
          if(id==='undo'){
            board=history.pop();
            selected=-1;
            return draw('Pour reversed.');
          }
          if(id==='hint'){
            let step=route.get(JSON.stringify(board));
            let count=0;
            while(!step&&history.length){
              board=history.pop();
              count++;
              step=route.get(JSON.stringify(board));
            }
            hints++;
            selected=step[0];
            return draw((count?'Rewound '+count+' pours. ':'')+'Pour '+(selected+1)+' into '+(step[1]+1)+'.');
          }
          const dest=Number(id.slice(4));
          if(selected===dest){selected=-1;return draw('Choose a source bottle.');}
          if(selected<0){
            if(!board[dest].length)return draw('Pick a bottle containing a color first.');
            selected=dest;
            return draw('Bottle '+(dest+1)+' selected. Choose a destination.');
          }
          const prior=copy(board);
          const moved=pour(board,selected,dest);
          if(!moved)return draw('Choose a matching top or empty space. Tap the source to cancel.');
          history.push(prior);
          selected=-1;
          if(board.every(t=>!t.length||full(t))){
            return complete('Level '+(current+1)+' · '+history.length+' pours · '+hints+' hints');
          }
          draw('Moved '+moved+' '+labels[top(board[dest])]+' to bottle '+(dest+1)+'.');
        });
    }
    draw('Pick a bottle. Matching numbers share a color.');
  }
  intro();
})();
