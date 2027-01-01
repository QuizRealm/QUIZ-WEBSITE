/* Unlockable levels for short quizzes. Level 1 is the page's own set.
   A level opens when you get 60% on the one before; best scores stay on this device. */
(function(root){
  'use strict';
  function init({id,bank,more,row:make,onLevel}){
    const doc=root.document, start=doc.querySelector('button[onclick^="start"]');
    if(!start||!Array.isArray(bank)||!bank.length)return;
    const sample=bank[0], pick=keys=>keys.find(k=>k in sample);
    const qk=pick(['question','q','plot','riddle','scenario']), ok=pick(['options','a']), ak=pick(['correct','answer','c']);
    if(!make&&(!qk||!ok||ak===undefined))return;
    const levels=[bank.slice(),...more.map(set=>set.map(make||(([q,right,w1,w2,w3,note])=>{
      const options=[right,w1,w2,w3].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
      return {[qk]:q,[ok]:options,[ak]:options.indexOf(right),...('note' in sample?{note:note||''}:{})};
    })))];
    const KEY='qr_levels_'+id;
    let best=[];
    try{const saved=JSON.parse(root.localStorage.getItem(KEY));if(Array.isArray(saved))best=saved;}catch{}
    const passed=i=>(best[i]||0)>=Math.ceil(levels[i].length*0.6);
    const open=i=>i===0||passed(i-1);
    const stars=i=>{const b=best[i]||0,n=levels[i].length;return b>=n?3:b>=Math.ceil(n*0.8)?2:passed(i)?1:0;};
    let current=0;
    while(current<levels.length-1&&passed(current))current++;
    const row=doc.createElement('div');row.className='qr-levels';row.setAttribute('role','group');row.setAttribute('aria-label','Choose a level');
    function choose(i){current=i;bank.splice(0,bank.length,...levels[i]);onLevel?.(levels[i]);draw();}
    function draw(){
      row.replaceChildren(...levels.map((set,i)=>{
        const b=doc.createElement('button');b.type='button';b.disabled=!open(i);b.setAttribute('aria-pressed',String(i===current));
        const name=doc.createElement('strong');name.textContent='Level '+(i+1);
        const info=doc.createElement('span');
        info.textContent=!open(i)?'Locked':best[i]===undefined?set.length+' questions':'★'.repeat(stars(i))+'☆'.repeat(3-stars(i))+' '+best[i]+'/'+set.length;
        b.append(name,info);b.onclick=()=>choose(i);return b;
      }));
      const hint=doc.createElement('p');
      const next=levels.findIndex((_,i)=>!open(i));
      hint.textContent=next>0?'Get '+Math.ceil(levels[next-1].length*0.6)+' right on level '+next+' to open level '+(next+1)+'.':'All levels are open. Can you get three stars on each?';
      row.append(hint);
    }
    choose(current);
    start.parentNode.insertBefore(row,start);
    root.addEventListener('realm:result',e=>{
      const {score,total}=e.detail;
      if(total!==levels[current].length)return;
      const was=open(current+1)||current+1>=levels.length;
      best[current]=Math.max(best[current]||0,score);
      try{root.localStorage.setItem(KEY,JSON.stringify(best));}catch{}
      const unlocked=!was&&open(current+1);
      root.setTimeout(()=>{
        const box=doc.getElementById('qr-share');
        if(box&&unlocked){
          box.querySelector('p').textContent='Level '+(current+2)+' is open!';
          const go=doc.createElement('button');go.type='button';go.className='qr-share-go';go.textContent='Play level '+(current+2);go.onclick=()=>root.location.reload();
          box.querySelector('p').after(go);
        }
        draw();
      },1000);
    });
  }
  root.RealmLevels={init};
})(window);
