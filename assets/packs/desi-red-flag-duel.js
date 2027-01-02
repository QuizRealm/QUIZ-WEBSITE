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
{"red":true,"text":"They check your phone \"because we are family now\"."},
{"red":true,"text":"Their parents want your salary slip before they want your name."},
{"red":true,"text":"They promised to quit smoking by Diwali. They didn't say which Diwali."},
{"red":true,"text":"They tell you to give up your job after the wedding, \"for a short time\"."},
{"red":true,"text":"They say the wedding will be simple, and then the guest list reaches nine hundred."},
{"red":true,"text":"They make fun of your accent in front of their friends."},
{"red":true,"text":"They have told their parents everything about you, except that you exist."},
{"red":true,"text":"They want the dowry to be called \"gifts, if you wish\"."},
{"red":true,"text":"They only call you when their mother is asleep."},
{"red":true,"text":"They read your horoscope before they read your messages."},
{"red":false,"text":"They wash up after dinner at your parents' house without being asked."},
{"red":false,"text":"They ask what you want before they ask what people will say."},
{"red":false,"text":"They tell their mother, kindly, that your career is not up for discussion."},
{"red":false,"text":"They learned to make your favourite dish and sent a photo of the first disaster."},
{"red":false,"text":"They tell you honestly about the debts of the family before the engagement."},
{"red":false,"text":"They are happy to live in your city, and not only in theirs."},
{"red":false,"text":"They tell the aunties that there will be good news when there is good news."},
{"red":false,"text":"They split the cost of the wedding, and they bring the spreadsheet."},
{"red":false,"text":"They ask about your day and remember the name of your terrible boss."},
{"red":false,"text":"They would rather have a small wedding and a big holiday."}
];
