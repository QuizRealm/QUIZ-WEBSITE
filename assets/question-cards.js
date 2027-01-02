/* One question at a time, taken from the list on the page. Works for quizzes (with answers) and party prompts. */
(function(){
  'use strict';
  const root=document.getElementById('cards-app');if(!root||!root.dataset.kind)return;root.dataset.share='own';
  const quiz=root.dataset.kind==='qa',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),name=document.querySelector('h1').textContent;
  const rounds=[...document.querySelectorAll('.qp-round')].map(s=>({name:s.querySelector('h2').textContent,items:[...s.querySelectorAll('.qp-list>li')].map(li=>quiz?{q:li.querySelector('summary').textContent,a:li.querySelector('details p').textContent}:{q:li.textContent})}));
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const all=rounds.reduce((n,r)=>n+r.items.length,0);let pick=-1,deck=[],at=0,right=0,open=false,asked=0;
  const source=()=>rounds.flatMap((r,i)=>pick<0||pick===i?r.items.map(x=>({...x,r:r.name})):[]);
  function start(){deck=shuffle(source());at=right=asked=0;open=false;if(quiz)window.GameEngine?.beginRound(name);draw();}
  function draw(){
    const c=deck[at];
    root.innerHTML=`<section class="qp-card"><div class="qp-top"><label>${quiz?'Round':'From'} <select class="r-select" aria-label="Choose a section"><option value="-1">Everything, mixed</option>${rounds.map((r,i)=>`<option value="${i}" ${i===pick?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label><span>${at<deck.length?`${at+1} of ${deck.length}`:''}${quiz&&asked?` · ${right} right`:''}</span></div>
      ${c?`<p class="qp-q ${/[a-z]/i.test(c.q)?'':'big'}" tabindex="-1">${esc(c.q)}</p>${quiz?open?`<p class="qp-a">${esc(c.a)}</p><div class="qp-go"><button type="button" class="r-button" data-got="1">I got it</button><button type="button" class="r-button secondary" data-got="0">Missed it</button></div>`:'<div class="qp-go"><button type="button" class="r-button" id="qp-show">Show the answer</button></div>'
        :`<div class="qp-go"><button type="button" class="r-button secondary" id="qp-back" ${at?'':'disabled'}>Back</button><button type="button" class="r-button" id="qp-next">Next</button></div>${all>=60?`<form class="qp-num"><label>Pick a number, 1 to ${all}<input type="number" inputmode="numeric" min="1" max="${all}" required aria-label="A number from 1 to ${all}"></label><button type="submit" class="r-button secondary">Go</button></form>`:''}`}`
        :`<p class="qp-q" tabindex="-1">${quiz?`${right} out of ${asked}`:'That was all of them.'}</p><div class="qp-go"><button type="button" class="r-button" id="qp-again">Shuffle and start again</button></div>`}
      <div class="qp-tools"><button type="button" id="qp-share">${quiz&&!c?'Share the score':'Share this list'}</button><button type="button" id="qp-print">Print the list</button></div><p id="qp-said" role="status"></p></section>`;
    const $=q=>root.querySelector(q);$('select').onchange=e=>{pick=Number(e.target.value);start();};
    const go=()=>{draw();$('.qp-q')?.focus({preventScroll:true});};
    if($('#qp-show'))$('#qp-show').onclick=()=>{open=true;draw();$('[data-got="1"]').focus({preventScroll:true});};
    root.querySelectorAll('[data-got]').forEach(b=>b.onclick=()=>{asked++;right+=Number(b.dataset.got);at++;open=false;if(at>=deck.length)window.GameEngine?.finishRound(name,right,asked);go();});
    if($('#qp-next'))$('#qp-next').onclick=()=>{at++;go();};if($('#qp-back'))$('#qp-back').onclick=()=>{at--;go();};if($('#qp-again'))$('#qp-again').onclick=start;
    if($('.qp-num'))$('.qp-num').onsubmit=e=>{e.preventDefault();const n=Math.round(Number($('.qp-num input').value));if(!(n>=1&&n<=all))return;const x=rounds.flatMap(r=>r.items)[n-1];deck=deck.filter((c,i)=>i<=at||c.q!==x.q);deck.splice(at+1,0,{...x,n});at++;go();$('#qp-said').textContent='Number '+n;};
    $('#qp-print').onclick=()=>{document.querySelectorAll('.qp-list details').forEach(d=>d.open=true);window.print();};
    $('#qp-share').onclick=()=>window.GameEngine?.share(quiz&&!c?`I got ${right} out of ${asked} in ${name}. Your turn:`:c&&!quiz?`${c.q} More like this:`:`${name}:`,'https://thequizrealm.com'+location.pathname).then(t=>{$('#qp-said').textContent=t||'';});
  }
  root.hidden=false;start();
})();
