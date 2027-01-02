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
{"a":"Only ever whisper to each other","b":"Only ever talk to each other in song"},
{"a":"Know exactly what your partner is thinking","b":"Let your partner know exactly what you are thinking"},
{"a":"Relive your first date once a year","b":"See one day from your life in twenty years"},
{"a":"Share one toothbrush for a month","b":"Share one phone for a month"},
{"a":"A weekend in a cabin without electricity","b":"A weekend in a luxury hotel without talking"},
{"a":"Cook together every evening for a year","b":"Never cook again, but eat the same dinner every day"},
{"a":"Always have to dance when your song comes on, anywhere","b":"Never hear your song again"},
{"a":"Meet ten years earlier","b":"Meet in a completely different country"},
{"a":"Have your first kiss again","b":"Have your last holiday again"},
{"a":"Read all of each other's old diaries","b":"Watch a film of each other's worst dates"},
{"a":"Be stuck in a lift together for eight hours","b":"Be stuck in an airport with both families for eight hours"},
{"a":"Win a lot of money and have to tell everybody","b":"Win a little money and tell nobody but each other"},
{"a":"Always hold hands in public","b":"Never hold hands in public again"},
{"a":"A surprise every week, sometimes a bad one","b":"No surprises ever, but everything goes to plan"},
{"a":"A partner who laughs at the wrong moments","b":"A partner who never laughs at your jokes"},
{"a":"Get a love letter every month","b":"Get breakfast in bed every Sunday"},
{"a":"Go back to the night you met and change one thing","b":"Leave everything exactly as it was"},
{"a":"Sleep in a bed that is too small","b":"Sleep in two beds in different rooms"},
{"a":"Tell your partner every small lie you have ever told","b":"Hear every small lie that your partner has told"},
{"a":"Be able to stop time for one hour a day, together","b":"Be able to travel anywhere for one hour a day, together"},
{"a":"Live in a tiny flat in your dream city","b":"Live in a big house in a town nobody knows"},
{"a":"Let your partner choose your clothes for a year","b":"Let your partner choose your haircut once"},
{"a":"Give up chocolate","b":"Give up watching series together"},
{"a":"Argue about small things every day","b":"Have one huge argument a year"},
{"a":"Be famous as a couple","b":"Be rich, and nobody knows your names"},
{"a":"Have your partner's memory","b":"Have your partner's patience"},
{"a":"Be ten minutes early to everything","b":"Be ten minutes late to everything, but relaxed"},
{"a":"Grow old by the sea","b":"Grow old in the mountains"},
{"a":"A dog that hates your partner","b":"A cat that loves only your partner"},
{"a":"Hear the truth, even if it hurts","b":"Hear something kind that is not quite true"},
{"a":"Get married tomorrow with two guests","b":"Get married in three years with two hundred guests"},
{"a":"Kiss in the rain","b":"Kiss on a rooftop"},
{"a":"Dance badly at every wedding","b":"Give a speech at every wedding"},
{"a":"Let your partner read your messages from today","b":"Let your mother read them"},
{"a":"Camp for a week in the rain","b":"Spend a week in a hotel with no windows"},
{"a":"Always drive","b":"Always be the one who reads the map"},
{"a":"Say \"I love you\" only once a year","b":"Say it every hour, with an alarm"},
{"a":"Be back at school together for a week","b":"Be eighty years old together for a week"},
{"a":"Know the day you will become grandparents","b":"Be surprised"},
{"a":"Spend every Christmas with your family","b":"Spend every Christmas with your partner's family"},
{"a":"Have one perfect day again and again","b":"Never have the same day twice"},
{"a":"Lose all your photos together","b":"Lose all your messages from the first year"},
{"a":"Share a dessert","b":"Get your own dessert, and it isn't as good"},
{"a":"Be tickled for one minute","b":"Have to be serious for one whole day"},
{"a":"Let your partner plan the whole holiday in secret","b":"Plan the whole holiday alone, and get all the blame"},
{"a":"Talk until the sun comes up","b":"Fall asleep together in the middle of a sentence"},
{"a":"Get a tattoo that your partner designs","b":"Design a tattoo that your partner has to wear"},
{"a":"Be the one who loves a little more","b":"Be the one who is loved a little more"},
{"a":"Fight about the temperature in the bedroom for ever","b":"Fight about the music in the car for ever"},
{"a":"Erase your most embarrassing moment","b":"Keep it, because your partner loves the story"}
];
