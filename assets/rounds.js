/* The shared registry and round builder for one screen, a room or a solo player. */
(function(root){
  'use strict';
  const tiers=['easy','medium','hard'];
  const themes={
    superhero:{label:'Superhero',duel:'marvel',from:['marvel','dc','batman','superman']},
    movies:{label:'Movie',duel:'movies',from:['movies','lotr','starwars','hp','avatar2025','fastandfurious','marvel']},
    tv:{label:'TV',duel:'friends',from:['friends','tbbt','theoffice','breakingbad','got','himym','parksandrec','strangerthings','peakyblinders','succession']},
    bollywood:{label:'Bollywood',duel:'bollywood',from:['bollywood']},
    geography:{label:'Geography',duel:'geography',from:['geography','worldCapitals']},
    history:{label:'History',duel:'history',from:['history','vikings']},
    science:{label:'Science',duel:'science',from:['science','biology','chemistry','physics','space']},
    sport:{label:'Sports',duel:'sport',from:['sport','worldcup','formula1']},
    tech:{label:'Tech',duel:'computers',from:['computers','internet','programming']}
  };
  const normalize=s=>String(s).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  function shuffle(list,random) {
    const a=list.slice();
    for(let i=a.length-1;i>0;i--) {
      const r=random();
      if(!(r>=0 && r<1))throw new RangeError('Random number out of range');
      const j=Math.floor(r*(i+1));
      [a[j],a[i]]=[a[i],a[j]];
    }
    return a;
  }
  function round(bank,{difficulty='easy',count=10,random=Math.random}={}) {
    if(!tiers.includes(difficulty)||!Number.isInteger(count)||count<1)throw new Error('Invalid round settings');
    const pool=Array.isArray(bank)?bank:bank?.[difficulty];
    if(!Array.isArray(pool))return [];
    const unique=new Map();
    for(const q of pool) {
      if(!q||typeof q.question!=='string'||!normalize(q.question)||!Array.isArray(q.options)||
        !q.options.every(x=>typeof x==='string'&&normalize(x))||q.options.length!==4||
        new Set(q.options.map(normalize)).size!==4||!Number.isInteger(q.correctIndex)||
        q.correctIndex<0||q.correctIndex>=q.options.length)continue;
      const key=normalize(q.question);
      if(!unique.has(key))unique.set(key,q);
    }
    if(unique.size<count)return [];
    return shuffle([...unique.values()],random).slice(0,count).map(q=>{
      const order=shuffle(q.options.map((_,i)=>i),random);
      return {...q,options:order.map(i=>q.options[i]),correctIndex:order.indexOf(q.correctIndex)};
    });
  }
  function registry(config,banks) {
    const ids=new Map([['mixed','mixed'],['general','mixed'],['general_easy','mixed']]);
    Object.entries(config).forEach(([id,t])=>{
      for(const key of [id,...(t.aliases||[])]) ids.set(normalize(key),id);
    });
    function resolve(value){return ids.get(normalize(value||'mixed'))||null;}
    function get(key,difficulty='easy',random=Math.random){
      const id=resolve(key);
      if(!id||!tiers.includes(difficulty))return [];
      const bank=id==='mixed'?Object.keys(config).filter(k=>config[k].mixed).flatMap(k=>banks[k][difficulty]):banks[id];
      return round(bank,{difficulty,random,count:config[id]?.lengths?.[difficulty]||10});
    }
    // A daily quiz for a subject: four easy, four medium and two hard questions. Each level is
    // shuffled once, in an order that never changes, and dealt out day by day. So a question comes back
    // only after the whole level has been used.
    function themed(key,day){
      const theme=themes[key];if(!theme)return [];
      const out=[],taken=new Set();
      for(const [level,count] of [['easy',4],['medium',4],['hard',2]]){
        const all=new Map();
        for(const q of theme.from.flatMap(id=>banks[id]?.[level]||[]))if(!taken.has(normalize(q.question))){taken.add(normalize(q.question));all.set(normalize(q.question),q);}
        const days=Math.max(1,Math.floor(all.size/count));
        let s=2166136261;for(const c of key+level)s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;
        const deck=shuffle([...all.values()],()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;});
        const at=(day%days)*count;
        out.push(...deck.slice(at,at+count));
      }
      return out;
    }
    const order=['General knowledge','Geography','History','Science','Wordplay','Technology','Sports','Movies','TV'];
    const rank=t=>{const i=order.indexOf(t.section);return i<0?order.length:i;};
    function fill(select,requested){
      select.replaceChildren(new Option('Mixed knowledge','mixed'));
      const bySection=new Map();
      for(const t of Object.values(config).sort((a,b)=>rank(a)-rank(b)||a.label.localeCompare(b.label))) {
        if(!bySection.has(t.section)){
          const group=document.createElement('optgroup');group.label=t.section;
          select.append(group);bySection.set(t.section,group);
        }
        bySection.get(t.section).append(new Option(t.label,t.id));
      }
      select.value=resolve(requested)||'mixed';
    }
    return {get,resolve,fill,themed,themes};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={round,registry};
  else root.RealmRounds={round,...registry(CATEGORY_CONFIG,QUESTION_BANKS)};
})(globalThis);
