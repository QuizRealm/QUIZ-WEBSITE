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
{"red":true,"text":"The photo they sent is from 2009, and there is a cousin cut out of it."},
{"red":true,"text":"His mother answers every question that you ask him."},
{"red":true,"text":"They ask how fair your sister is, and why she couldn't come."},
{"red":true,"text":"He says that he helps at home. His sister coughs."},
{"red":true,"text":"They want to know the value of the house before they have taken off their shoes."},
{"red":true,"text":"\"We don't want anything\", says the father, and looks at the car."},
{"red":true,"text":"He earns in dollars, they say. Nobody says how many."},
{"red":true,"text":"They tell you that the last girl was \"too educated\"."},
{"red":true,"text":"The auntie says he is thirty-two. She has said so for five years."},
{"red":true,"text":"They ask whether you can be a little less loud when guests come."},
{"red":false,"text":"He offers to carry the tray, and the room falls silent."},
{"red":false,"text":"His mother asks what you want to do after your degree, and listens to the answer."},
{"red":false,"text":"They ask whether you two would like to talk alone for a while, with the door open."},
{"red":false,"text":"He tells you that he can cook three things, and that one of them is good."},
{"red":false,"text":"They say that they don't believe in dowry, and mean it."},
{"red":false,"text":"He asks what annoys you most, and writes it down."},
{"red":false,"text":"His sister whispers that he really is nice."},
{"red":false,"text":"They don't need an answer today, and not next week either."},
{"red":false,"text":"He tells the auntie to please stop mentioning his salary."},
{"red":false,"text":"He drinks the terrible tea and asks for another cup."}
];
