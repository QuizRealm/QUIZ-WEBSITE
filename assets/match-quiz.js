/* Two people, one phone: both answer the same questions in secret, then compare. Reads its questions from the list on the page. */
(function(){
  'use strict';
  const root=document.getElementById('match-app');if(!root)return;root.dataset.share='own';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rounds=[...document.querySelectorAll('.qp-round')].map(s=>({name:s.querySelector('h2').textContent,items:[...s.querySelectorAll('.qp-list>li')].filter(li=>li.dataset.options).map(li=>({q:li.dataset.q,o:li.dataset.options.split(' / ')}))}));
  const all=rounds.flatMap(r=>r.items.map(x=>({...x,r:r.name})));
  let names=['Player one','Player two'],count=10,deck=[],picks=[[],[]],who=0,at=0;
  // the same number from every round, in the order of the page
  function deal(n){const per=rounds.map(r=>{const a=r.items.map((x,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;});const out=[];let k=0;while(out.length<n&&per.some(a=>a.length)){const a=per[k%per.length];if(a.length)out.push([k%per.length,a.pop()]);k++;}return out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(([r,i])=>({...rounds[r].items[i],r:rounds[r].name}));}
  function show(html){root.innerHTML='<section class="mq">'+html+'</section>';root.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});}
  function setup(){
    show(`<h2 tabindex="-1">Play it together</h2><p>One phone. First one answers, then the other.</p><form class="mq-form"><div class="mq-names"><label>First name<input id="mq-a" maxlength="18" autocomplete="off" placeholder="Player one"></label><label>Second name<input id="mq-b" maxlength="18" autocomplete="off" placeholder="Player two"></label></div><fieldset><legend>How many questions?</legend>${[10,20,all.length].map(n=>`<label class="mq-count"><input type="radio" name="n" value="${n}" ${n===count?'checked':''}><span>${n===all.length?'All '+n:n}</span></label>`).join('')}</fieldset><button class="r-button" type="submit">Start</button></form>`);
    root.querySelector('form').onsubmit=e=>{e.preventDefault();const a=root.querySelector('#mq-a').value.trim(),b=root.querySelector('#mq-b').value.trim();names=[a||'Player one',b||'Player two'];count=Number(new FormData(e.target).get('n'));deck=deal(count);picks=[[],[]];who=at=0;window.GameEngine?.beginRound('Compatibility quiz');hand();};
  }
  function hand(){show(`<h2 tabindex="-1">${esc(names[who])}, it is your turn</h2><p>${who?`${esc(names[0])} has finished. Take the phone. No peeking, no asking.`:`${esc(names[1])} looks away. Answer for yourself, and not what the other one would like to hear.`}</p><button class="r-button" type="button" id="mq-go">I am ready</button>`);root.querySelector('#mq-go').onclick=()=>{at=0;ask();};}
  function ask(){
    const c=deck[at];
    show(`<div class="mq-top"><span>${esc(names[who])}</span><span>${at+1} of ${deck.length}</span></div><div class="mq-bar"><i style="width:${at/deck.length*100}%"></i></div><p class="mq-q" tabindex="-1">${esc(c.q)}</p><div class="mq-options">${c.o.map((o,i)=>`<button type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div>${at?'<button type="button" class="mq-back">Back</button>':''}`);
    root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{picks[who][at]=Number(b.dataset.o);at++;if(at<deck.length)ask();else if(who===0){who=1;hand();}else result();});
    if(at)root.querySelector('.mq-back').onclick=()=>{at--;ask();};
  }
  function result(){
    const same=deck.map((c,i)=>picks[0][i]===picks[1][i]),n=same.filter(Boolean).length,share=n/deck.length;
    const word=share>=.8?'You are almost the same person. Who annoys whom?':share>=.55?'A lot in common, and enough left to talk about.':share>=.3?'You are different in many ways. That can be very useful.':'You hardly agree on anything. That makes for lively evenings.';
    window.GameEngine?.finishRound('Compatibility quiz',n,deck.length);
    const row=(c,i)=>`<li class="${same[i]?'yes':''}"><b>${esc(c.q)}</b>${same[i]?`<span>Both: ${esc(c.o[picks[0][i]])}</span>`:`<span><em>${esc(names[0])}</em> ${esc(c.o[picks[0][i]])}</span><span><em>${esc(names[1])}</em> ${esc(c.o[picks[1][i]])}</span>`}</li>`;
    const groups=rounds.map(r=>{const k=deck.map((c,i)=>[c,i]).filter(([c])=>c.r===r.name);return k.length?`<li><span>${esc(r.name)}</span><b>${k.filter(([,i])=>same[i]).length} of ${k.length}</b></li>`:'';}).join('');
    show(`<p class="mq-score" tabindex="-1"><strong>${n} of ${deck.length}</strong> answers match</p><p>${word}</p><ul class="mq-groups">${groups}</ul><h3>Talk about these</h3><ol class="mq-list">${deck.map((c,i)=>[c,i]).filter(([,i])=>!same[i]).map(([c,i])=>row(c,i)).join('')||'<li class="yes"><b>Nothing. You agreed on everything.</b></li>'}</ol>${n?`<h3>Here you agree</h3><ol class="mq-list">${deck.map((c,i)=>[c,i]).filter(([,i])=>same[i]).map(([c,i])=>row(c,i)).join('')}</ol>`:''}<p class="mq-note">This counts matching answers. It does not measure love.</p><div class="mq-end"><button class="r-button" type="button" id="mq-again">Play again</button><button class="r-button secondary" type="button" id="mq-share">Share the result</button></div><p id="mq-said" role="status"></p>`);
    root.querySelector('#mq-again').onclick=setup;
    root.querySelector('#mq-share').onclick=()=>window.GameEngine?.share(`We matched on ${n} of ${deck.length} questions in the compatibility quiz. And you two?`,'https://thequizrealm.com/couples-compatibility-test.html').then(t=>{root.querySelector('#mq-said').textContent=t||'';});
  }
  setup();
})();
