/* Shared by Name the Top 10 and Guess the Top Answers: reading a typed guess and drawing a board. */
(function(root){
  'use strict';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plain=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[’'`.]/g,'').replace(/[^a-z0-9\u0370-\u03ff]+/g,' ').trim().replace(/^(the|a|an) (?=.)/,'');
  // common other names for places, so nobody loses a life over an abbreviation
  const ALSO={us:'united states',usa:'united states',america:'united states','united states of america':'united states',uk:'united kingdom',drc:'dr congo','democratic republic of congo':'dr congo','democratic republic of the congo':'dr congo','congo kinshasa':'dr congo',uae:'united arab emirates',emirates:'united arab emirates',ksa:'saudi arabia',turkiye:'turkey',prc:'china','peoples republic of china':'china','russian federation':'russia','republic of korea':'south korea'};
  function distance(a,b,max){
    if(Math.abs(a.length-b.length)>max)return max+1;
    let before=[],row=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];
      for(let j=1;j<=b.length;j++){
        next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])next[j]=Math.min(next[j],before[j-2]+1);
      }
      before=row;row=next;
    }
    return row[b.length];
  }
  const digits=s=>s.replace(/\D/g,'');
  const typo=(a,b)=>a.length>4&&b.length>4&&a[0]===b[0]&&digits(a)===digits(b)&&distance(a,b,b.length>9?2:1)<=(b.length>9?2:1);
  function stem(t){
    if(t.length>5&&t.endsWith('ing'))t=t.slice(0,-3).replace(/([^aeiouls])\1$/,'$1');
    else if(/(s|x|z|ch|sh)es$/.test(t))t=t.slice(0,-2);
    else if(t.length>3&&t.endsWith('s')&&!t.endsWith('ss'))t=t.slice(0,-1);
    else if(t.length>4&&t.endsWith('ed'))t=t.slice(0,-2).replace(/([^aeiouls])\1$/,'$1');
    if(t.length>3)t=t.replace(/(ie|y)$/,'i').replace(/e$/,'');
    return t;
  }
  const stems=s=>plain(s).split(' ').map(stem).join(' ');
  /* names: one array of accepted spellings per row. Returns the best row, or -1.
     exact lists compare the whole guess; loose boards look for the answer's words inside it. */
  function find(guess,names,loose){
    let g=plain(guess);if(!g)return -1;
    if(!loose&&ALSO[g])g=ALSO[g];
    const gs=' '+stems(g)+' ';let best=-1,top=0;
    names.forEach((list,i)=>list.forEach(name=>{
      const n=plain(name);if(!n)return;let score=0;
      if(g===n)score=1000+n.length;
      else if(loose&&gs.includes(' '+stems(n)+' '))score=100+n.length;
      else if(typo(g,n))score=n.length;
      if(score>top){top=score;best=i;}
    }));
    return best;
  }
  const same=(a,b)=>plain(a)===plain(b);
  async function share(text,url,el){const said=await root.GameEngine?.share(text,url);if(el)el.textContent=said||'';}
  function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  const lives=(left,total)=>`<span class="lg-lives" role="img" aria-label="${left} of ${total} lives left">${Array.from({length:total},(_,i)=>`<i class="${i<left?'on':''}"></i>`).join('')}</span>`;
  const ListGames={esc,plain,find,same,share,shuffle,lives};
  if(typeof module!=='undefined'&&module.exports)module.exports=ListGames;else root.ListGames=ListGames;
})(typeof window==='undefined'?globalThis:window);
