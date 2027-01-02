/* Typing Test: words per minute and accuracy, on a keyboard or a phone. */
(function(){
  'use strict';
  const TEXTS=[
    'The first train of the morning was almost empty. A man in a green coat slept against the window, and a woman read the same page of her book three times. Nobody spoke. When the doors opened at the last station, they all stood up at once, as if they had been waiting for a signal.',
    'Bread is one of the simplest things you can make, and one of the easiest to get wrong. Flour, water, salt and time are all it needs. The difficult part is patience. If you rush the dough it will stay flat and heavy, but if you leave it alone for a few hours it does most of the work for you.',
    'Cats spend about two thirds of their lives asleep. The rest is divided between eating, washing and staring at walls. People who live with cats often wonder what they can see there. The honest answer is probably nothing at all, but the cat would like you to keep wondering.',
    'There is a small island where the post arrives once a week by boat. Everyone goes down to the harbour to meet it, even those who are not expecting a letter. They carry boxes for each other, swap the latest news, and then walk slowly back up the hill before the rain begins.',
    'A good question is worth more than a quick answer. Quick answers close the door, while a good question leaves it open. Children understand this very well. They ask why again and again until the adults run out of things to say, and that is usually when the conversation gets interesting.',
    'The old clock in the square has been five minutes slow for as long as anyone can remember. Every few years somebody offers to repair it, and every time the town says no. Half the people set their watches by it. If it were suddenly correct, they say, everyone would be late.',
    'Learning to swim as an adult takes courage. The water is cold, the other swimmers seem to know exactly what they are doing, and your own legs refuse to listen. Then one day, without any warning, you reach the far wall and realise that you forgot to be afraid on the way there.',
    'Rain in the desert is rare enough to be a celebration. Seeds that have waited in the sand for years open within days, and the ground turns yellow, pink and white. Two weeks later the flowers are gone. They have already dropped new seeds, which will wait just as patiently for the next storm.',
    'My grandmother never wrote down a recipe. She measured with her hands and timed things by how the kitchen smelled. When I asked how much salt to add, she said enough. It took me ten years of cooking to understand that this was not a joke, and that she had told me everything I needed.',
    'The best view in the city is free. You have to climb two hundred steps to reach it, and there is nowhere to sit when you arrive. From the top you can see the river, the bridges and the long line of hills beyond the last houses. Most visitors stay for an hour without noticing the time.',
    'Chess players talk about seeing several moves ahead, but the strongest ones often say they only look at one, the right one. What they mean is that practice has taught them which ideas to ignore. Knowing what not to think about turns out to be a useful skill far away from the board.',
    'Every street has one house that children invent stories about. Ours had a red door and a garden full of stone birds. We were sure that a wizard lived there. Years later I met the owner, a retired bus driver who liked birds, and I am still a little disappointed that he could not do magic.'
  ];
  const WORDS='about after again air all along also always another answer around ask back because before began being below between book both boy bring build call came change children city close cold come could country cut day did different does door down each early earth eat enough every example eye face far father few find first follow food found four friend from garden gave girl give good great green group grow had hand hard have head hear help here high home house idea important into just keep kind know land large last later learn leave left letter life light like line list little live long look made make many mean might mile miss more most mother mountain move much music must name near need never new next night number off often old once only open other our out over own page paper part people picture place plant play point question quick quiet rain read ready real right river road room run said same school sea second see seem sentence set she should show side simple sing sit sleep small some song soon sound spell stand start state still stop story street strong study sun such take talk teach tell than thank their them then there these they thing think those thought three through time together took tree true try turn under until use very voice walk want warm watch water way week well went were what when where which while white who why will window with without word work world would write year yellow young your'.split(' ');
  const clean=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/\u00a0/g,' ');
  /* net words per minute: five characters make a word, and only right ones count */
  function rate(target,typed,secs){let right=0;for(let i=0;i<typed.length;i++)if(typed[i]===target[i])right++;return{wpm:secs>0?Math.round(right/5/(secs/60)):0,right};}
  if(typeof module!=='undefined'&&module.exports){module.exports={rate,TEXTS};return;}
  const {root,$,$$,picks,keep,shuffle,esc,share,begin,done}=window.NG;
  let secs=window.NG.saved.secs||60,kind=window.NG.saved.kind||'text',target,typed,began,timer,over,keys,slips;
  const more=()=>kind==='words'?Array.from({length:60},()=>WORDS[Math.floor(Math.random()*WORDS.length)]).join(' '):shuffle(TEXTS).slice(0,2).join(' ');
  function start(){clearInterval(timer);target=more();while(target.length<secs*12)target+=' '+more();typed='';began=0;over=false;keys=slips=0;begin();draw();}
  function draw(){
    root.innerHTML=`<section class="ng-card">${picks('secs',[[15,'15 sec'],[30,'30 sec'],[60,'1 min'],[180,'3 min']],secs)}${picks('kind',[['text','Sentences'],['words','Easy words']],kind)}
      <div class="ng-bar"><span><b id="ty-left">${secs}</b> seconds</span><span><b id="ty-wpm">0</b> wpm</span><span><b id="ty-acc">100</b>% right</span></div>
      <div class="ty-box"><div class="ty-text" aria-hidden="true"></div><textarea id="ty-in" aria-label="Type the text shown here. ${esc(target.slice(0,160))}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea></div>
      <p class="ng-say" id="ty-say" role="status">Tap the text and start typing. The clock starts with your first letter.</p><div class="ng-tools"><button type="button" id="ty-new">New text</button></div></section>`;
    $$('[data-secs]').forEach(b=>b.onclick=()=>{secs=Number(b.dataset.secs);keep({secs});start();});$$('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;keep({kind});start();});$('#ty-new').onclick=()=>{start();$('#ty-in').focus();};
    const box=$('#ty-in');box.oninput=()=>{
      if(over)return;const next=clean(box.value.replace(/\n/g,' ')).slice(0,target.length);if(box.value!==next)box.value=next;
      if(next.length>typed.length)for(let i=typed.length;i<next.length;i++){keys++;if(next[i]!==target[i])slips++;}
      typed=next;if(!began&&typed){began=Date.now();timer=setInterval(tick,200);$('#ty-say').textContent='';}
      paint();};
    box.onpaste=e=>e.preventDefault();box.onselect=()=>box.setSelectionRange(box.value.length,box.value.length);paint();
  }
  function paint(){
    const from=Math.max(0,typed.length-90),start=from?target.lastIndexOf(' ',from)+1:0;
    $('.ty-text').innerHTML=[...target.slice(start,start+420)].map((c,k)=>{const i=start+k;return `<span class="${i<typed.length?typed[i]===c?'ok':'no':i===typed.length?'at':''}">${esc(c)}</span>`;}).join('');
    $('#ty-acc').textContent=keys?Math.round((keys-slips)/keys*100):100;
  }
  function tick(){const gone=(Date.now()-began)/1000,left=Math.max(0,secs-gone);if(!$('#ty-left'))return clearInterval(timer);$('#ty-left').textContent=Math.ceil(left);if(gone>1)$('#ty-wpm').textContent=rate(target,typed,Math.min(gone,secs)).wpm;if(!left)finish();}
  function finish(){
    over=true;clearInterval(timer);const {wpm,right}=rate(target,typed,secs),acc=keys?Math.round((keys-slips)/keys*100):0,key=`best-${kind}-${secs}`,old=window.NG.saved[key]||0;if(wpm>old)keep({[key]:wpm});done(right,Math.max(right,typed.length,1));$('#ty-in').blur();$('#ty-in').disabled=true;$('#ty-wpm').textContent=wpm;
    const e=document.createElement('div');e.className='ng-end';e.innerHTML=`<h2 tabindex="-1">${wpm} words per minute</h2><p>${acc}% of your keystrokes were right.${old?` Your best for this test is ${Math.max(old,wpm)}.`:''}</p><button class="r-button" id="ty-again">Try again</button><button class="r-button secondary" id="ty-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.ng-tools').before(e);$('#ty-again').onclick=()=>{start();$('#ty-in').focus();};$('#ty-share').onclick=()=>share(`I typed ${wpm} words per minute with ${acc}% accuracy. How fast are you?`);$('h2',e).focus({preventScroll:true});
  }
  if(![15,30,60,180].includes(secs))secs=60;start();
})();
