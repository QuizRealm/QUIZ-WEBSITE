(() => {
 'use strict';
 const root=document.querySelector('#play-five');
 if(!root)return;
 const {game,title}=root.dataset;
 const range=n=>Array.from({length:n},(_,i)=>i);
 const pick=n=>Math.floor(Math.random()*n);
 function shuffle(a){
   for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]];}
   return a;
 }
 const btn=(id,label,style='',attrs='')=>`<button type="button" class="${style}" data-action="${id}" ${attrs}>${label}</button>`;
 const gold=(id,label)=>btn(id,label,'gold');
 const row=body=>'<div class="frow">'+body+'</div>';
 const bar=(a,b)=>'<div class="fbar"><strong>'+a+'</strong><span>'+b+'</span></div>';
 const note=s=>'<p class="fnote" role="status">'+s+'</p>';
 const back=()=>btn('quit','Leave game','quiet');
 let handle, finished=false;
 function paint(html,fn){
   const el=document.activeElement, focus=root.contains(el)?el.dataset.action:null;
   root.innerHTML=html;
   handle=fn;
   if(focus)(root.querySelector('[data-action="'+focus+'"]')||root).focus({preventScroll:true});
 }
 function position(){
   root.focus({preventScroll:true});
   root.scrollIntoView({block:'start'});
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b||b.disabled)return;
   if(b.dataset.action==='quit'){
     if(window.confirm('Leave this round without saving a score?'))intro();
     return;
   }
   handle(b.dataset.action);
 });
 function intro(){
   const help=document.querySelector('.five-help p').textContent;
   paint(`<img src="/assets/${game}.svg" width="560" height="280" alt=""><p>${help}</p>`+gold('start','Play now'),start);
 }
 function start(){
     finished=false;
     window.GameEngine?.beginRound(title);
     games[game]();
     position();
 }
 function result(score,total,label,detail){
   if(finished)return;
   finished=true;
   paint(bar('Final score',score+' / '+total)+'<h2>'+label+'</h2>'+note(detail)+gold('again','Play again')+
   '<a class="quiet" href="/arcade.html">More arcade games →</a>',start);
   position();
   window.GameEngine?.finishRound(title,score,total);
 }
 function wind(){
   let island=1,score=0,angle=40,power=65,wind,target,shots,trail,msg;
   function setup(){
     wind=pick(11)-5;target=44+pick(32)+island*4;shots=0;trail='';
     msg='Aim within 6 m of the flag.';draw();
   }
   function draw(){
     const slider=(key,name,value,min,max,unit)=>`<label>${name} <output>${value}${unit}</output><input aria-label="${name}" type="range" min="${min}" max="${max}" value="${value}" data-unit="${unit}" id="f-${key}"></label>`;
     const landed=shots===3||msg.startsWith('Delivered');
     paint(bar('Island '+island+' / 5',score+' delivered')+bar('Flag '+target+' m',wind?'Wind '+Math.abs(wind)+' '+(wind<0?'← headwind':'→ tailwind'):'Calm')+
       `<svg viewBox="0 0 360 152" aria-hidden="true"><rect width="360" height="152" rx="14" fill="#204766"/><circle cx="301" cy="33" r="20" fill="#ffe490"/><path d="M0 119H360V152H0Z" fill="#13789c"/><path d="M0 119V106H20L31 119M${target*3-2} 119l5-9h26l5 9" fill="#7fd8a3"/><path d="M${16+target*3} 110v-35" stroke="white" stroke-width="2"/><path d="M${16+target*3} 75l18 6-18 6" fill="#ff746d"/>${trail}</svg>`+
       note(msg)+(landed?gold('next',island===5?'See score':'Next island'):slider('a','Angle',angle,15,75,'°')+slider('p','Power',power,30,100,'')+gold('fire','Launch · '+(3-shots)+' left'))+back(),id=>{
       if(id==='next'){if(++island>5)return result(score,5,score===5?'Perfect deliveries':'Flight log',score+' of 5 islands supplied.');return setup();}
       const rad=angle*Math.PI/180;
       const d=Math.round(power*Math.sin(2*rad)+wind*2);
       const h=Math.round(power*Math.sin(rad)**2);
       trail=`<path d="M16 110 q${1.5*d} -${2*h} ${3*d} 0" fill="none" stroke="#ffe294" stroke-width="3" stroke-dasharray="4 4"/><circle cx="${16+3*d}" cy="110" r="5" fill="#ffc250"/>`;
       shots++;
       if(Math.abs(d-target)<=6){score++;msg='Delivered at '+d+' m!';}
       else msg=d+' m · '+Math.abs(d-target)+(d<target?' m short.':' m long.')+(shots===3?' Out of shots.':' Adjust and try again.');
       draw();
     });
     root.querySelectorAll('input').forEach(el=>el.oninput=()=>{
       if(el.id==='f-a')angle=Number(el.value);else power=Number(el.value);
       el.previousElementSibling.textContent=el.value+el.dataset.unit;
     });
   }
   setup();
 }
 function dive(){
   let level=1,bank=0,cards,haul,hits,msg,end;
   function setup(){
     cards=shuffle([1,1,2,2,3,3,4,4,5,5,0,0,0]);haul=hits=0;end=false;
     msg='Choose a shell to start.';draw();
   }
   function draw(){
     paint(bar('Dive '+level+' / 5',bank+' banked · goal 45')+bar('Bag · '+haul,hits?'⚠ Warning '+hits+' / 2':'No stings')+
     '<div class="shells">'+cards.map((v,i)=>btn('s'+i,v===null?'·':end?(v||'🪼'):'🐚','',`aria-label="Shell ${i+1}" ${end||v===null?'disabled':''}`)).join('')+'</div>'+
     note(msg)+(end?gold('next',level===5?'See total':'Next dive'):btn('bank','Surface with '+haul,'gold',haul?'':'disabled'))+back(),id=>{
       if(id==='next'){if(++level>5)return result(bank,150,bank>=45?'Treasure recovered':'Back at the pier','You banked '+bank+' pearls. The goal was 45. The full five decks hold 150.');return setup();}
       if(id==='bank'){bank+=haul;msg='Safely banked '+haul+' pearls.';end=true;}
       else{
         const i=Number(id.slice(1)),v=cards[i];cards[i]=null;
         if(!v){hits++;msg='Jellyfish! One more loses this bag.';}
         else {haul+=v;msg='Found '+v+(v===1?' pearl.':' pearls.');}
         if(hits===2){msg='Second sting! Lost '+haul+' pearls.';haul=0;end=true;}
         if(haul===30){bank+=haul;msg='All 30 recovered and banked!';end=true;}
       }
       draw();
     });
   }
   setup();
 }
 function loom(){
   const designs=[
    ['Heart','0101011111111110111000100'],['Tree','0010001110111110010000100'],
    ['Mug','1111010011111011111100000'],['House','0010001110111111101111011'],
    ['Arrow','0010000010111110001000100'],['Boat','0010000110011110000011111'],
    ['Key','0111010001011100010000110'],['Letter T','1111100100001000010000100'],
    ['Cross','0010000100111110010000100'],['Crown','1010111111011100111011111']];
   const puzzles=shuffle(designs).slice(0,3);
   let level=0,score=0,marks,mode=1,hint,msg,solved;
   function setup(){
     marks=range(25).map(()=>0);hint=solved=false;msg='Fill the runs. Crosses are optional.';draw();
   }
   function draw(){
     const [name,bits]=puzzles[level];
     const clues=s=>(s.match(/1+/g)||['']).map(x=>x.length).join(' ');
     const cols=range(5).map(x=>clues(range(5).map(y=>bits[y*5+x]).join('')));
     let grid='<b></b>'+cols.map(c=>'<b>'+c.replaceAll(' ','<br>')+'</b>').join('');
     for(let y=0;y<5;y++){
       const clue=clues(bits.slice(y*5,y*5+5));
       grid+='<b>'+clue+'</b>';
       for(let x=0;x<5;x++){
         const i=y*5+x,v=marks[i];
         grid+=btn('t'+i,v===2?'×':'',v===1?'ink':'',`aria-label="Row ${y+1} clue ${clue}, column ${x+1} clue ${cols[x]}, ${['empty','filled','cross'][v]}" ${solved?'disabled':''}`);
       }
     }
     paint(bar('Picture '+(level+1)+' / 3',score+' unassisted')+'<div class="loom">'+grid+'</div>'+note(msg)+
       (solved?gold('next',level===2?'See results':'Next picture'):row(btn('fill','Fill',mode===1?'picked':'')+btn('cross','Cross',mode===2?'picked':'')+btn('hint','Hint'))+gold('check','Check picture'))+back(),id=>{
       if(id==='next'){if(++level===3)return result(score,3,'Three pictures revealed',score+' solved without hints.');return setup();}
       const wrong=marks.findIndex((v,i)=>(v===1)!==(bits[i]==='1'));
       if(id==='check'||id==='hint'){
         if(wrong===-1){solved=true;if(!hint)score++;msg='Picture complete · '+name;}
         else if(id==='hint'){
           hint=true;marks[wrong]=bits[wrong]==='1'?1:2;
           msg='Corrected row '+(Math.floor(wrong/5)+1)+', column '+(wrong%5+1)+'. Assisted picture.';
         }else msg='Some runs still differ. Check the edges.';
       }else if(id==='fill'||id==='cross')mode=id==='fill'?1:2;
       else{const i=Number(id.slice(1));marks[i]=marks[i]===mode?0:mode;}
       draw();
     });
   }
   setup();
 }
function brunch(){
   const dishes=['🥞 Pancakes','🍳 Eggs','🥓 Bacon','🥯 Bagel','🍄 Mushrooms','🍅 Tomatoes','🧇 Waffles'];
   let level=1,score=0,queue,orders,stove,served;
   function setup(){
     const clocks=[0,0];queue=[];stove=0;served=false;
     orders=shuffle(shuffle([...dishes]).slice(0,level+2).map((name,i)=>{
       const time=2+pick(5),side=clocks[0]<=clocks[1]?0:1;
       clocks[side]+=time;
       return {name,time,due:clocks[side]+pick(2)};
     }));
     draw();
   }
   function draw(){
     const clocks=[0,0];
     let late=0;
     const plan=queue.map(([i,b])=>{
       const {name,time,due}=orders[i];
       clocks[b]+=time;
       const miss=clocks[b]>due;
       if(miss)late++;
       return `<div class="ticket ${miss?'late':''}">${'AB'[b]} · ${name}<span>${clocks[b]} / ${due} ${miss?'late':'✓'}</span></div>`;
     });
     paint(bar('Service '+level+' / 5',score+' perfect')+
       (served?'':row(clocks.map((v,i)=>btn('b'+i,'Burner '+'AB'[i]+' · '+v+'m',stove===i?'picked':'')).join(''))+
       '<div class="orders">'+orders.map((o,i)=>queue.some(([k])=>k===i)?'':btn('o'+i,o.name+'<small>'+o.time+' min · due '+o.due+'</small>')).join('')+'</div>')+
       plan.join('')+note(served?(late?late+' late. Try earlier deadlines first.':'Every dish on time!'):'Choose a burner, then a dish. Tickets show finish / due.')+
       (served?gold('next',level===5?'See score':'Next service'):row(btn('undo','Undo','',queue.length?'':'disabled')+btn('serve','Serve','gold',queue.length===orders.length?'':'disabled')))+back(),id=>{
       if(id==='next'){if(++level>5)return result(score,5,'Kitchen closed',score+' of 5 services on time.');return setup();}
       if(id==='serve'){served=true;if(!late)score++;}
       else if(id==='undo'){stove=queue.pop()[1];}
       else if(id.startsWith('b'))stove=Number(id[1]);
       else{
         const index=Number(id.slice(1));
         queue.push([index,stove]);
         clocks[stove]+=orders[index].time;
         stove=clocks[0]<=clocks[1]?0:1;
       }
       draw();
     });
   }
   setup();
 }
 function park(){
   const edges=range(49).filter(i=>(i%7+Math.floor(i/7))%2===1);
   const squares=range(9).map(i=>8+2*(i%3)+14*Math.floor(i/3));
   const state={},sides=i=>[i-7,i+7,i-1,i+1];
   const count=i=>sides(i).filter(k=>state[k]).length;
   const points=p=>squares.filter(i=>state[i]===p).length;
   const free=()=>edges.filter(k=>!state[k]);
   function move(k,p){
     state[k]=p;
     let won=0;
     for(const i of squares)if(!state[i]&&count(i)===4){state[i]=p;won++;}
     return won;
   }
   function pickEdge(){
     const value=k=>squares.filter(i=>sides(i).includes(k)).reduce((s,i)=>s+[0,0,-1,5][count(i)],0);
     return shuffle(free()).sort((a,b)=>value(b)-value(a))[0];
   }
   function draw(msg){
     const you=points('you'),cpu=points('cpu'),done=!free().length;
     const grid=range(49).map(i=>{
       const p=state[i],x=i%7,y=Math.floor(i/7);
       if(edges.includes(i))return btn('e'+i,'',`fence ${x%2?'h':'v'} ${p||''}`,`aria-label="${x%2?'Horizontal':'Vertical'} fence row ${Math.floor(y/2)+1} column ${Math.floor(x/2)+1} ${p||'open'}" ${p?'disabled':''}`);
       return squares.includes(i)?'<span class="garden '+(p||'')+'">'+(p==='you'?'Y':p?'C':'')+'</span>':'<i></i>';
     }).join('');
     paint(bar('You · '+you,'Computer · '+cpu)+'<div class="park">'+grid+'</div>'+note(msg)+(done?gold('score','See results'):back()),id=>{
       if(id==='score')return result(you,9,you>cpu?'You won the park!':'Computer wins','Final gardens · You '+you+' to '+cpu+'.');
       const taken=move(Number(id.slice(1)),'you');
       if(taken)return draw(free().length?'You closed '+taken+'! Take another turn.':'Last fence placed.');
       let n=0;
       while(free().length){
         const got=move(pickEdge(),'cpu');n+=got;if(!got)break;
       }
       draw('Computer claimed '+n+'. '+(free().length?'Your turn.':'Park complete.'));
     });
   }
   draw('You play gold. Choose a dashed fence.');
 }
 function bestRun(value,unit){
   const key='qr.arcade.best.'+game;
   try{
     const previous=Number(localStorage.getItem(key))||0;
     if(value>previous)localStorage.setItem(key,String(value));
     return value>previous&&previous?' New personal best!':' Best here: '+Math.max(value,previous)+' '+unit+'.';
   }catch{return '';}
 }

 function honeyfall(){
   const fruit=['🍓','🍇','🍊','🍏'],names=['strawberry','grapes','orange','apple'];
   const cells=range(36).map(()=>pick(4));
   let turns=18,honey=0,last=-1,bonus=0,selected=[],message='Pick a bunch of matching fruit.';
   function group(start){
     const found=new Set([start]);
     for(const i of found){
       for(const n of [i-6,i+6,i-1,i+1]){
         if(cells[i]===cells[n] && (Math.abs(n-i)===6||Math.floor(i/6)===Math.floor(n/6)))found.add(n);
       }
     }
     return [...found];
   }
   function nextBonus(type){
     return last===-1||type===last?0:Math.min(15,bonus+5);
   }
   function harvest(type){
     bonus=nextBonus(type);
     const gain=selected.length**2+bonus;
     last=type;
     honey+=gain;
     turns--;
     if(!turns){
       return result(Math.min(honey,600),600,honey>=600?'Golden harvest!':'Basket filled',
         'You gathered '+honey+' honey in 18 moves.'+bestRun(honey,'honey'));
     }
     for(let x=0;x<6;x++){
       const keep=range(6).map(y=>y*6+x).filter(i=>!selected.includes(i)).map(i=>cells[i]);
       for(let y=5;y>=0;y--)cells[y*6+x]=keep.length?keep.pop():pick(4);
     }
     selected=[];
     message='+'+gain+' honey! Switch fruit for +'+Math.min(15,bonus+5)+'.';
   }
   function draw(){
     if(!cells.some((_,i)=>group(i).length>1)){
       shuffle(cells);
       if(!cells.some((_,i)=>group(i).length>1))cells[1]=cells[0];
       message+=' Fresh bunches shuffled.';
     }
     const tiles=cells.map((type,i)=>{
       const count=group(i).length;
       return btn('p'+i,fruit[type],'hf-tile hf-'+type,
         'aria-label="'+names[type]+', row '+(1+Math.floor(i/6))+', column '+(1+i%6)+', group of '+count+'" aria-pressed="'+selected.includes(i)+'" '+(count===1?'disabled':''));
     });
     paint(bar('🍯 '+honey+' / 600',turns+' moves left')+
       '<progress class="hf-meter" max="600" value="'+honey+'" aria-label="Honey collected"></progress>'+
       '<div class="hf-grid">'+tiles.join('')+'</div>'+
       bar(last<0?'First harvest':'Last fruit '+fruit[last],'Switch bonus +'+(last<0?0:Math.min(15,bonus+5)))+
       note(message)+back(),id=>{
       const i=Number(id.slice(1)),type=cells[i];
       if(selected.includes(i)){
         harvest(type);
         if(!finished)draw();
         return;
       }
       selected=group(i);
       const extra=nextBonus(type);
       message=selected.length+' × '+selected.length+' + '+extra+' = '+(selected.length**2+extra)+' honey. Tap again to harvest.';
       draw();
     });
   }
   draw();
 }

 function market(){
   const names=['Chilli','Mint','Cinnamon'],icons=['🌶️','🌿','🪵'];
   const bands=[[4,12],[2,8],[8,20]];
   const priceRow=()=>bands.map(([lo,hi])=>lo+pick(hi-lo+1));
   const prices=range(10).map(priceRow);
   const tips=range(9).map((_,d)=>{
     // Keep a useful change visible, including on the opening night.
     const choices=range(3).filter(i=>d===0?prices[1][i]>prices[0][i]:prices[d+1][i]!==prices[d][i]);
     if(choices.length)return choices[pick(choices.length)];
     const i=pick(3);
     prices[d][i]=d===0?bands[i][0]:prices[d][i];
     prices[d+1][i]=prices[d][i]===bands[i][1]?bands[i][0]:bands[i][1];
     return i;
   });
   let day=0,cash=60,cart=[0,0,0],message='Start with the tip. Keep an eye on cart space.';
   let opening={cash,cart:[...cart]};
   const value=()=>cart.reduce((sum,n,i)=>sum+n*prices[day][i],cash);
   function draw(){
     const total=cart.reduce((a,b)=>a+b,0),tip=tips[day];
     const forecast=day===9?'Closing night · all bags sell at today’s prices.':
       'Tomorrow · '+names[tip]+' will cost '+prices[day+1][tip]+' coins';
     const stalls=names.map((name,i)=>{
       const price=prices[day][i],delta=day?price-prices[day-1][i]:0;
       const change=day?(delta===0?'same':(delta>0?'↑ ':'↓ ')+Math.abs(delta)):'opening';
       const control=(buy,disabled)=>btn((buy?'buy':'sell')+i,buy?'Buy':'Sell',buy?'mm-buy':'',
         'aria-label="'+(buy?'Buy ':'Sell ')+name+'" '+(disabled?'disabled':''));
       return '<div class="mm-stall"><strong>'+icons[i]+' '+name+'<small>'+price+' coins · '+change+'</small></strong>'+
         '<span>'+cart[i]+'<small>held</small></span>'+control(false,!cart[i])+control(true,total===8||cash<price)+'</div>';
     });
     paint(bar('Night '+(day+1)+' / 10','Worth '+value()+' / 180')+
       '<div class="mm-tip">'+forecast+'</div>'+bar(cash+' coins',total+' / 8 bags')+stalls.join('')+
       note(message)+row(btn('undo','Reset trades')+gold('night',day===9?'Close market':'Next night'))+back(),id=>{
       if(id==='night'){
         if(day===9){
           const coins=value();
           return result(Math.min(180,coins),180,coins>=180?'Market master!':'Market closed',
             'You finished with '+coins+' coins.'+bestRun(coins,'coins'));
         }
         const before=value();
         day++;
         opening={cash,cart:[...cart]};
         const delta=value()-before;
         message='Overnight change · '+(delta>0?'+':'')+delta+' coins.';
       }else if(id==='undo'){
         cash=opening.cash;cart=[...opening.cart];
         message='Restored the start of this night.';
       }else{
         const i=Number(id.slice(-1)),buy=id.startsWith('buy');
         cart[i]+=buy?1:-1;
         cash+=buy?-prices[day][i]:prices[day][i];
         message=(buy?'Bought ':'Sold ')+names[i]+' for '+prices[day][i]+' coins.';
       }
       draw();
     });
   }
   draw();
 }
 const games={'honeyfall':honeyfall,'midnight-market':market,'windward':wind,'pearl-descent':dive,'ink-loom':loom,'brunch-rush':brunch,'parcel-park':park};
 intro();
})();
