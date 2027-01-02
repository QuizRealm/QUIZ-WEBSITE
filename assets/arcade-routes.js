(() => {
  'use strict';
  const root = document.querySelector('#play-five');
  const {game, title} = root.dataset;
  const levels = window.ArcadeLevels[game];
  const arrows = game === 'arrow-exodus';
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
    const path=e.target.closest('.ax-hit');
    if(path){action('arrow'+path.dataset.path);return;}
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
      strip('100 '+(arrows?'arrow boards':'rail maps'),scores.filter(Boolean).length+' solved')+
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
    if(arrows)exodus(levels[index]);
    else metro(levels[index]);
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
      (arrows?'All arrows away!':'Service running!')+'</h2>'+feedback(detail)+
      strip(scores.filter(Boolean).length+' / 100 solved',scores.reduce((a,b)=>a+b,0)+' stars')+
      (saved?'':'<p>Stars available for this visit only.</p>')+
      (target<0?'<p>Collection complete! Replay for three stars on every level.</p>':button('next','Next level · '+(target+1),'gold'))+
      button('again','Play again')+button('levels','All levels','quiet'),id=>start(id==='next'?target:current),true);
    window.GameEngine?.finishRound(title,earned,3);
  }

const districts=['Willow Quay','Ember Hill','Blue Arcade','Copper Bay','Moonstone Heights'];
  const attr=s=>'aria-label="'+s+'"';
  function exodus({size,paths}){
    const colors=['#73efd9','#fadb75','#ffa3bb','#9ecaff','#d6afff'];
    const directions={1:'right','-1':'left',[size]:'down',[-size]:'up'};
    const center=i=>[(i%size)*50+25,Math.floor(i/size)*50+25];
    let active=list(paths.length),streak=0,best=0,highlight=[];
    function blocker(i){
      const path=paths[i];
      let cell=path.at(-1);
      const step=cell-path.at(-2);
      while(cell+step>=0&&cell+step<size*size&&
        (Math.abs(step)===size||Math.floor(cell/size)===Math.floor((cell+step)/size))){
        cell+=step;
        const hit=active.find(j=>paths[j].includes(cell));
        if(hit!==undefined)return hit;
      }
    }
    function draw(message){
      const board=list(size*size).map(cell=>{
        const i=active.find(j=>paths[j].includes(cell));
        if(i===undefined)return '<span class="ax-dot"></span>';
        const path=paths[i],head=path.at(-1),dir=directions[head-path.at(-2)];
        const label='Arrow '+(i+1)+' pointing '+dir;
        return '<span class="ax-hit" data-path="'+i+'">'+(head===cell?
          button('arrow'+i,'','',attr(label)):'')+'</span>';
      });
      const lines=active.map(i=>{
        const path=paths[i],head=path.at(-1),step=head-path.at(-2);
        const angle={1:0,'-1':180,[size]:90,[-size]:270}[step];
        const color=highlight.includes(i)?'#ffffff':colors[i%5];
        return '<g stroke="'+color+'" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">'+
          '<polyline points="'+path.map(center).join(' ')+'"/><path transform="translate('+center(head).join(' ')+') rotate('+angle+')" d="M-10 -12L4 0L-10 12"/></g>';
      });
      show(strip('Level '+(current+1)+' / 100',active.length+' arrows')+
        strip(districts[page],'Streak ×'+streak)+
        '<div class="ax-field" style="--side:'+size+'">'+board.join('')+
        '<svg aria-hidden="true" viewBox="0 0 '+size*50+' '+size*50+'">'+lines.join('')+'</svg></div>'+
        feedback(message)+tools(),id=>{
          highlight=[];
          if(id==='undo'){
            active=history.pop();
            streak=0;
            return draw('Arrow restored. Streak reset.');
          }
          if(id==='hint'){
            hints++;
            const safe=active.find(j=>blocker(j)===undefined);
            highlight=[safe];
            return draw('White arrow '+(safe+1)+' can leave. Follow its tip.');
          }
          const i=Number(id.slice(5)),hit=blocker(i);
          if(hit!==undefined){
            mistakes++;
            streak=0;
            highlight=[hit];
            return draw('Blocked by the white path. Clear that path first.');
          }
          history.push([...active]);
          active=active.filter(j=>j!==i);
          best=Math.max(best,++streak);
          if(!active.length)return complete(paths.length+' arrows cleared · Best streak '+best);
          draw('Clear exit! '+active.length+' remaining.');
        });
    }
    draw('Follow the pointed end straight to an open edge.');
  }

  function metro({width,height,links,routes,plan}){
    const station=i=>String.fromCharCode(65+i);
    const pos=i=>[40+100*(i%width),40+100*Math.floor(i/width)];
    const members=new Set(routes.flatMap(([a,b])=>[a,b]));
    let built=[],selected=-1,preview=[];
    function travel([start,end]){
      const queue=[start],seen=new Map([[start,[]]]);
      for(const here of queue){
        if(here===end)return seen.get(here);
        for(const i of built){
          const [a,b]=links[i];
          if(a!==here&&b!==here)continue;
          const next=a===here?b:a;
          if(!seen.has(next)){
            queue.push(next);
            seen.set(next,[...seen.get(here),i]);
          }
        }
      }
      return null;
    }
    function draw(message){
      const trips=routes.map(travel);
      const ready=routes.every((r,i)=>trips[i]&&trips[i].length<=r[2]);
      const segment=(i)=>{
        const [a,b]=links[i], [x,y]=pos(a),[u,v]=pos(b);
        const style=preview.includes(i)?'route-glow':built.includes(i)?'laid':'open';
        return button('link'+i,'','tm-link '+style+(x===u?' vert':''),
          'style="left:'+((x+u)/2/(width*100-20)*100)+'%;top:'+((y+v)/2/(height*100-20)*100)+'%" '+
          attr((built.includes(i)?'Remove ':'Build ')+station(a)+' to '+station(b)));
      };
      const stations=list(width*height).map(i=>{
        const [x,y]=pos(i);
        return '<span class="tm-stop '+(members.has(i)?'terminal':'')+'" style="left:'+x/(width*100-20)*100+'%;top:'+y/(height*100-20)*100+'%">'+station(i)+'</span>';
      });
      const tickets=routes.map(([a,b,limit],i)=>{
        const minutes=trips[i]?.length;
        return button('trip'+i,station(a)+' ↔ '+station(b)+' <small>'+(minutes||'–')+'/'+limit+
          (minutes&&minutes<=limit?' ✓':'')+'</small>',selected===i?'picked':'');
      });
      show(strip('Map '+(current+1)+' / 100',(plan.length-built.length)+' tracks left')+
        strip(districts[page],'Trips · min / limit')+'<div class="tm-tickets">'+tickets.join('')+'</div>'+
        '<div class="tm-map" style="--w:'+width+';aspect-ratio:'+(width*100-20)+'/'+(height*100-20)+'">'+
        links.map((_,i)=>segment(i)).join('')+stations.join('')+'</div>'+feedback(message)+
        button('open','Open the line','gold',ready?'':'disabled')+tools(),id=>{
          if(id==='open'&&ready)return complete(routes.length+' trips on time · '+built.length+' tracks');
          preview=[];
          selected=-1;
          if(id==='undo'){
            built=history.pop();
            return draw('Restored the previous network.');
          }
          if(id.startsWith('trip')){
            selected=Number(id.slice(4));
            const [a,b,limit]=routes[selected];
            preview=trips[selected]||[];
            return draw(station(a)+' to '+station(b)+' · '+(preview.length?preview.length+' min':'no connection')+' · limit '+limit+' min.');
          }
          if(id==='hint'){
            if(ready)return draw('All trips on time. Open the line!');
            hints++;
            const remove=built.find(i=>!plan.includes(i));
            const i=remove??plan.find(j=>!built.includes(j));
            preview=[i];
            return draw('One solution · '+(remove===undefined?'build ':'remove ')+links[i].map(station).join('–')+'.');
          }
          const i=Number(id.slice(4));
          if(built.length===plan.length&&!built.includes(i))return draw('Budget used. Tap an existing track to recover it.');
          history.push([...built]);
          if(built.includes(i))built=built.filter(j=>j!==i);
          else built.push(i);
          draw(routes.every(r=>travel(r)?.length<=r[2])?'Every trip is ready. Open the line!':'Tap a ticket to inspect the shortest built route.');
        });
    }
    draw('Build between stops. Each track takes one minute.');
  }
  intro();
})();
