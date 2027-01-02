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
{"s":"How good is it to fall asleep in the same minute?"},
{"s":"How much do you like being called by a pet name in public?"},
{"s":"How romantic is a walk in the rain without an umbrella?"},
{"s":"How important is a goodnight kiss, even after an argument?"},
{"s":"How good is my singing in the car?"},
{"s":"How much do you enjoy meeting my whole family at once?"},
{"s":"How attractive is somebody who can really cook?"},
{"s":"How romantic is a handwritten letter these days?"},
{"s":"How nice is it when I steal your jumper?"},
{"s":"How much fun is it to shop for furniture together?"},
{"s":"How good are we at keeping a secret?"},
{"s":"How important is it to eat dinner at the same table?"},
{"s":"How sweet are long messages in the middle of the day?"},
{"s":"How much do you like dancing with me when people are watching?"},
{"s":"How exciting is a weekend without any plan?"},
{"s":"How romantic is it to share one dessert with two spoons?"},
{"s":"How good am I at choosing presents for you?"},
{"s":"How much do you like cold feet under the blanket?"},
{"s":"How important is it that we laugh at the same things?"},
{"s":"How nice is silence when we are together?"},
{"s":"How romantic are fireworks?"},
{"s":"How much would you enjoy a week without phones with me?"},
{"s":"How good is breakfast for dinner?"},
{"s":"How much do you like it when I am a bit jealous?"},
{"s":"How romantic is a sunrise, if you have to get up at four for it?"},
{"s":"How good are we as a team in an emergency?"},
{"s":"How much do you enjoy playing board games against me?"},
{"s":"How important are anniversaries to you?"},
{"s":"How sweet is it when I fall asleep during the film?"},
{"s":"How good was our first kiss?"},
{"s":"How much do you like surprises?"},
{"s":"How attractive is a good sense of humour compared with good looks?"},
{"s":"How nice is it to hold hands in the cinema?"},
{"s":"How good is the food that I cook?"},
{"s":"How romantic is a night under the stars, with mosquitoes?"},
{"s":"How much do you like my friends?"},
{"s":"How good am I at saying sorry?"},
{"s":"How exciting would it be to move to another country together?"},
{"s":"How much do you enjoy gossiping with me after a party?"},
{"s":"How important is it to say \"I love you\" before hanging up?"},
{"s":"How cosy is it when it is raining and we don't have to go out?"},
{"s":"How good are my massages?"}
];
