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
{"trait":"Says \"I'm five minutes away\" while still in the shower."},
{"trait":"Claps when the plane lands."},
{"trait":"Reads the last page of a book first."},
{"trait":"Gives the dog a better birthday present than their best friend."},
{"trait":"Knows the waiter's name after two minutes."},
{"trait":"Takes a photo of every meal before anybody may eat."},
{"trait":"Is on good terms with all their exes."},
{"trait":"Has never once been late."},
{"trait":"Cries at adverts with animals in them."},
{"trait":"Talks to plants, and waits for an answer."},
{"trait":"Splits the bill to the last cent."},
{"trait":"Sleeps with the window open in January."},
{"trait":"Calls their mother every single day."},
{"trait":"Sings in the car, loudly and with the wrong words."},
{"trait":"Keeps every receipt since 2015."},
{"trait":"Says \"no offence\" before every opinion."},
{"trait":"Has a favourite spoon."},
{"trait":"Answers a long message with a thumbs up."},
{"trait":"Sends you a song that made them think of you."},
{"trait":"Brings their own snacks to the cinema."},
{"trait":"Wants matching outfits for the holiday."},
{"trait":"Plans the weekend with a spreadsheet."},
{"trait":"Has no plan for the weekend, ever."},
{"trait":"Corrects your spelling in text messages."},
{"trait":"Remembers the name of your first pet."},
{"trait":"Lets you win at board games and then says so."},
{"trait":"Never lets you win, not even at cards with a five-year-old."},
{"trait":"Uses your towel because theirs was too far away."},
{"trait":"Googles the film's ending during the film."},
{"trait":"Says sorry first, even if it was your fault."},
{"trait":"Goes silent for a day when they are upset."},
{"trait":"Wants to talk it through at two in the morning."},
{"trait":"Is nice to you but rude to shop assistants."},
{"trait":"Tells your secrets to their best friend, \"but only to them\"."},
{"trait":"Asks how your big meeting went before you mention it."},
{"trait":"Keeps a list of the presents you once said you liked."},
{"trait":"Checks your phone while you are in the kitchen."},
{"trait":"Shows you their own phone without being asked."},
{"trait":"Has a five-year plan, and you are in it after two dates."},
{"trait":"Still uses the password that their ex made."},
{"trait":"Laughs at their own jokes before the end."},
{"trait":"Orders for both of you without asking."},
{"trait":"Always takes the smaller piece of cake."},
{"trait":"Takes the smaller piece and mentions it for a week."},
{"trait":"Puts the empty milk carton back in the fridge."},
{"trait":"Warms up the cold side of the bed for you."},
{"trait":"Follows 200 models on Instagram and not you."},
{"trait":"Introduces you as \"a friend\" after six months."},
{"trait":"Has told the whole family about you after one date."},
{"trait":"Says \"we\" about things that only you have to do."},
{"trait":"Learns three sentences in your grandmother's language."},
{"trait":"Won't watch anything with subtitles."},
{"trait":"Eats pizza with a knife and fork."},
{"trait":"Says \"I told you so\", but brings you an umbrella."},
{"trait":"Spends Sunday morning cleaning with loud music."},
{"trait":"Has one pillow. Just one."},
{"trait":"Keeps talking during the film, but the comments are good."},
{"trait":"Never uses headphones on the train."},
{"trait":"Tells the truth when you ask about the haircut."},
{"trait":"Notices the haircut at all."}
];
