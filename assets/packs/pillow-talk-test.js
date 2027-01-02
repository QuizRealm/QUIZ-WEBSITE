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
{"q":"What would I save first if the house were on fire, after you?","options":["My phone","The photo albums","A piece of clothing","The snacks"]},
{"q":"What do I do first when I come home?","options":["Take off my shoes and lie down","Open the fridge","Talk about my day","Look at my phone"]},
{"q":"What is my perfect Sunday morning?","options":["Sleeping until eleven","A long breakfast","Sport, and then feeling superior","A walk with coffee"]},
{"q":"What do I do when I am angry?","options":["Go quiet","Clean something loudly","Say everything at once","Make a joke that isn't one"]},
{"q":"Which superpower would I choose?","options":["Flying","Being invisible","Stopping time","Reading thoughts"]},
{"q":"What would I never share, not even with you?","options":["My dessert","My password","My pillow","My headphones"]},
{"q":"What am I most afraid of?","options":["Spiders","Heights","Speaking in front of people","An empty battery"]},
{"q":"Which compliment makes me happiest?","options":["That I am funny","That I am clever","That I look good","That I am a good friend"]},
{"q":"What would I do with a completely free week?","options":["Travel","Sleep","Learn something new","Tidy everything and then sleep"]},
{"q":"What is my worst habit, in my own opinion?","options":["Being late","Worrying too much","Starting things and not finishing them","Interrupting people"]},
{"q":"Which meal could I eat every day?","options":["Pizza","Pasta","Something with rice","Breakfast, at any time"]},
{"q":"What do I do when I can't sleep?","options":["Look at my phone","Think about the past","Eat something","Wake you up"]},
{"q":"What kind of present do I really like?","options":["Something practical","Something made by hand","A surprise trip","Something I have put on a list"]},
{"q":"What would be my theme park?","options":["Roller coasters","Water slides","Food stands","A bench in the shade"]},
{"q":"At a party, where can you find me?","options":["On the dance floor","In the kitchen","In a deep talk in a corner","Already at home"]},
{"q":"What do I think about in the shower?","options":["What I should have said in an argument","What we will eat","Nothing at all","A song"]},
{"q":"Which job would I secretly love?","options":["Detective","Chef","Musician","Person who tests beds"]},
{"q":"What makes me cry?","options":["Films","Weddings","Videos with animals","Nothing, or so I say"]},
{"q":"How do I show that I love somebody?","options":["I say it","I cook or help","I give presents","I annoy them"]},
{"q":"What is my opinion about camping?","options":["Wonderful","Only with a real bed","Only in films","I would do it for you, once"]},
{"q":"What do I hate about mornings?","options":["The alarm","The light","Other people's good mood","Nothing, I love mornings"]},
{"q":"Which emoji do I use too often?","options":["The laughing one","A heart","The thumbs up","The one with the rolling eyes"]},
{"q":"What would I do first if I were invisible for a day?","options":["Listen to what people say about me","Go into the cinema for free","Scare you","Sleep undisturbed"]},
{"q":"Which word describes our first date?","options":["Nervous","Funny","Long","Delicious"]},
{"q":"What would I be as an animal?","options":["A cat","A dog","An owl","A sloth"]},
{"q":"Who am I in an emergency?","options":["The one with the plan","The one who calls somebody","The one who laughs nervously","The one who has to be calmed down"]},
{"q":"What would I choose for my last meal?","options":["Something from my childhood","Something expensive","Everything fried","Dessert only"]},
{"q":"What do I do on a long car journey?","options":["Drive","Sing","Sleep","Ask whether we are there yet"]},
{"q":"What do I want to learn one day?","options":["A language","An instrument","To dance properly","To say no"]},
{"q":"What is the quickest way to cheer me up?","options":["Food","A hug","Leaving me alone for an hour","A silly video"]},
{"q":"What did I want to be as a child?","options":["Something with animals","Famous","Astronaut","A teacher or doctor"]},
{"q":"Which household job do I avoid?","options":["Washing up","Ironing","The bathroom","All of them, and I thought you hadn't noticed"]},
{"q":"How do I behave when I am ill?","options":["As if I were dying","As if nothing were wrong","I want soup and attention","I want to be left alone"]},
{"q":"What would I grab at a free buffet?","options":["The cheese","The sweets","Some of everything","Something for later, in my bag"]},
{"q":"What am I proudest of?","options":["My family","My work","Something I did alone","That I found you"]},
{"q":"What do I say too often?","options":["\"Just a second\"","\"What are we eating?\"","\"I'm fine\"","\"Did you hear that?\""]}
];
