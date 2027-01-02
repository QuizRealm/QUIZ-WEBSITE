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
{"premise":"A hot dog is a sandwich.","p1":"Argue that bread with something in it is a sandwich, and that the law must be the same for all.","p2":"Argue that nobody has ever ordered a hot dog by asking for a sandwich."},
{"premise":"Mornings should be illegal before ten o'clock.","p1":"Argue that nothing good has ever happened at seven.","p2":"Argue that the night people have had their way for too long."},
{"premise":"Cats are only pretending to be pets.","p1":"Argue that they are guests who never paid.","p2":"Argue that humans are the pets, and quite happy about it."},
{"premise":"Pineapple belongs on pizza.","p1":"Argue that sweet and salty is the whole secret of good cooking.","p2":"Argue that fruit should know its place."},
{"premise":"Being five minutes late is more polite than being on time.","p1":"Argue that the host is still looking for the corkscrew.","p2":"Argue that time is the only present you can't give back."},
{"premise":"The person who cooked should never have to wash up.","p1":"Argue that cooking is art and washing up is justice.","p2":"Argue that some cooks use eleven pans on purpose."},
{"premise":"Reclining your seat on a plane is a crime.","p1":"Argue that those centimetres belong to the knees behind you.","p2":"Argue that the button is there, so it is a right."},
{"premise":"Socks with sandals are the height of fashion.","p1":"Argue that comfort always wins in the end.","p2":"Argue that the world still has a few rules, and this is one."},
{"premise":"Aliens have visited us and were simply bored.","p1":"Argue that they saw our television programmes first.","p2":"Argue that they are still here, and work in offices."},
{"premise":"Every film would be better if it were half an hour shorter.","p1":"Argue with the last film you saw.","p2":"Argue that the boring parts are what makes it art."},
{"premise":"A surprise party is an attack.","p1":"Argue that nobody should be shouted at by friends in their own kitchen.","p2":"Argue that people who hate surprises need them most."},
{"premise":"The best part of a holiday is coming home.","p1":"Argue for your own bed, your own shower and your own kettle.","p2":"Argue that somebody who says this has booked the wrong hotel."},
{"premise":"The middle seat should get both armrests.","p1":"Argue that suffering must be rewarded.","p2":"Argue that the window and the aisle have paid for their elbows too."},
{"premise":"Money can buy happiness.","p1":"Argue that it has bought ice cream, and that is the same thing.","p2":"Argue that the saddest people have the nicest kitchens."},
{"premise":"Dogs should be allowed to vote.","p1":"Argue that they are honest and always turn up.","p2":"Argue that every election would be won by whoever holds the sausage."},
{"premise":"It is fine to eat grapes in the supermarket before paying.","p1":"Argue that it is quality control.","p2":"Argue that this is how empires fall."}
];
