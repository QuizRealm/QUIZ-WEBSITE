/* Made by tools/couple_packs.py from site/couple-packs.txt */
/* Takes items that this browser has not shown yet. When all have been used, it begins again. */
window.freshPick=window.freshPick||function(list,key,count=1){
  const name=x=>typeof x==='string'?x:JSON.stringify(x),store='tqr:used:'+key;let used=[];
  try{used=JSON.parse(localStorage.getItem(store)||'[]');if(!Array.isArray(used))used=[];}catch{}
  const code=x=>{let h=5381;for(const c of name(x))h=Math.imul(h,33)^c.charCodeAt(0);return (h>>>0).toString(36);};
  const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  let fresh=mix(list.filter(x=>!used.includes(code(x)))),old=mix(list.filter(x=>used.includes(code(x))));
  if(fresh.length<count){const mine=list.map(code);used=used.filter(h=>!mine.includes(h));}
  const out=[...fresh,...old].slice(0,count);
  try{localStorage.setItem(store,JSON.stringify([...new Set([...used,...out.map(code)])].slice(-400)));}catch{}
  return count===1?out[0]:mix(out);
};
window.PACK=[
{"q":"Who made the first move?","options":["You did","I did","A friend pushed us","We still argue about it"]},
{"q":"What was I wearing when we first met?","options":["Jeans","Something smart","Something I am ashamed of now","You have no idea, and you should say so"]},
{"q":"What did I think of you in the first five minutes?","options":["That you were attractive","That you were funny","That you talked a lot","That you didn't like me"]},
{"q":"When did I know that it was serious?","options":["On the first evening","When you were ill and I didn't run away","When I met your family","I am still thinking about it"]},
{"q":"What do I love most about your face?","options":["The eyes","The smile","The way you look when you think","The sleepy version"]},
{"q":"Which of your jokes do I pretend to hate?","options":["The one you tell every guest","The puns","The ones about my cooking","All of them"]},
{"q":"What is my favourite time of day with you?","options":["Early morning","After work","Late in the evening","The moment when the phones are away"]},
{"q":"What was our longest conversation about?","options":["The future","Our families","Something completely silly","An argument that ended well"]},
{"q":"Which smell reminds me of you?","options":["Your perfume or shower gel","Coffee","Your jumper","Something you always cook"]},
{"q":"What do I miss first when you are away?","options":["The warm bed","Your voice","The food","Somebody to complain to"]},
{"q":"Where would I like to be kissed right now?","options":["On the forehead","On the neck","On the lips","In another country"]},
{"q":"What would I call a film about us?","options":["It Was Going So Well","Two Stubborn People","Love and Leftovers","Who Took the Charger?"]},
{"q":"What was the first meal you cooked for me?","options":["Pasta","Something burnt","Something really good","You have never cooked for me"]},
{"q":"What do I find most attractive?","options":["When you concentrate","When you laugh","When you carry something heavy","When you tidy up"]},
{"q":"Which photo of me would you delete first, in my opinion?","options":["The one with my eyes closed","The one from that party","The one in my passport","You would keep them all"]},
{"q":"What do I say about you to other people?","options":["Only good things","Good things and one story","That story, always","Nothing, I keep you to myself"]},
{"q":"What is the best way to wake me up?","options":["With a kiss","With coffee","Very slowly","Don't"]},
{"q":"How do I like to be comforted?","options":["A hug without words","Good advice","Food","A joke at the right moment"]},
{"q":"What would I like to do again that we did in our first year?","options":["Talk all night","That one trip","Dress up for each other","Be nervous before we meet"]},
{"q":"What small thing do you do that I love?","options":["The messages in the middle of the day","The hand on my back","The last piece that you leave me","The way you say my name"]},
{"q":"What would I change about our bedroom?","options":["The light","The temperature","The number of pillows","The phones"]},
{"q":"Which song would I choose for a slow dance?","options":["An old classic","Something from our first summer","Something silly on purpose","I would rather just hold you"]},
{"q":"What is our best place for a kiss?","options":["The kitchen","The front door","The car","Anywhere, if nobody is looking"]},
{"q":"How long can I stay angry with you?","options":["Ten minutes","Until dinner","A whole day","Longer than I say"]},
{"q":"Which secret did I tell you first?","options":["One from my childhood","One about an ex","One about money","One that I said was not important"]},
{"q":"What do I think when you walk into a room?","options":["There you are","What have you done?","Nice","Did you bring food?"]},
{"q":"What would I do for you that I would do for nobody else?","options":["Get up at five","Hold the spider glass","Watch that series","Share my dessert"]},
{"q":"What makes an evening romantic for me?","options":["Candles","No phones","Good food","Not having to organise it"]}
];
