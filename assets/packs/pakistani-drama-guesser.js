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
{"plot":"A rich boy takes everything for granted, until a proud girl from a poor home gets better marks than he does.","options":["Zindagi Gulzar Hai","Humsafar","Diyar-e-Dil","Yaqeen Ka Safar"],"correct":0},
{"plot":"The bridegroom lets everybody down, so his useless younger brother marries the bride. Then the two of them have to pay the rent.","options":["Kabhi Main Kabhi Tum","Suno Chanda","Tere Bin","Ishq Murshid"],"correct":0},
{"plot":"A rich man pretends to be poor in order to be near a girl, which is not how most people solve this.","options":["Ishq Murshid","Parizaad","Tere Bin","Khaani"],"correct":0},
{"plot":"Two people in a very large house shout at each other for fifty episodes and call it love.","options":["Tere Bin","Humsafar","Meem Se Mohabbat","Suno Chanda"],"correct":0},
{"plot":"A strict doctor and a cheerful beginner work in the same hospital in the 1980s. He never smiles. She never stops.","options":["Dhoop Kinare","Yaqeen Ka Safar","Tanhaiyaan","Alpha Bravo Charlie"],"correct":0},
{"plot":"Two sisters want to buy back the house they lost, and their aunt makes everything more complicated.","options":["Tanhaiyaan","Ankahi","Dhoop Kinare","Khuda Ki Basti"],"correct":0},
{"plot":"A hospital in the mountains, two sad doctors, and a lot of wind.","options":["Yaqeen Ka Safar","Dhoop Kinare","Sang-e-Mah","Diyar-e-Dil"],"correct":0},
{"plot":"A young wife learns from her mother's story that patience was not as easy as it looked.","options":["Durr-e-Shehwar","Humsafar","Zindagi Gulzar Hai","Man Mayal"],"correct":0},
{"plot":"Women from very different homes join the army and find out that getting up at five is the hardest part.","options":["Sinf-e-Aahan","Ehd-e-Wafa","Alpha Bravo Charlie","Khuda Aur Muhabbat"],"correct":0},
{"plot":"Four friends are thrown out of college and have to grow up. It takes the whole season.","options":["Ehd-e-Wafa","Sinf-e-Aahan","Parizaad","Alpha Bravo Charlie"],"correct":0},
{"plot":"Ramadan, two cousins, one divorce plan, and about forty relatives who can hear everything.","options":["Suno Chanda","Chupke Chupke","Bulbulay","Kabhi Main Kabhi Tum"],"correct":0},
{"plot":"A shy man with beautiful words and an unlucky face loves people who don't look twice.","options":["Parizaad","Ranjha Ranjha Kardi","Khaani","Ishq Murshid"],"correct":0}
];
