(function(){
  const root=document.getElementById('quiz-setup');if(!root)return;
  const params=new URLSearchParams(location.search),key=window.RealmRounds.resolve(params.get('category')||params.get('id'))||'unknown';
  const label=key==='mixed'?'Mixed knowledge':typeof CATEGORY_CONFIG!=='undefined'&&CATEGORY_CONFIG[key]?.label||key.replace(/[-_]/g,' ');
  const heading=document.getElementById('setup-title');heading.textContent=label;
  if(key==='unknown'){
    root.innerHTML='<a class="r-button" href="/categories.html">Find another topic</a>';return;
  }
  for(const [tier,count] of Object.entries(CATEGORY_CONFIG[key]?.lengths||{})){
    const opt=Array.from(root.querySelector('select').options).find(o=>o.value===tier);
    if(opt)opt.textContent+=' ('+count+' questions)';
  }
  const current=CATEGORY_CONFIG[key];
  const actions=document.createElement('div');
  actions.className='r-actions';
  const add=(url,title)=>{
    const a=document.createElement('a');a.href=url;a.textContent=title;
    a.className='r-button secondary';actions.append(a);
  };
  add('/duel.html?category='+key,'Duel on one screen');
  add('/group-hub.html?category='+key+'#host-room-form','Host a room');
  add('/rapid.html?category='+key,'Rapid Fire');
  for(const path of current?.links||[])add('/'+path,'Explore '+path.replace(/\.html$/,'').replace(/-/g,' '));
  root.append(actions);
  if(current){
    const aside=document.createElement('section');aside.className='r-note r-section';
    const title=document.createElement('h2');title.textContent='Try a related topic';aside.append(title);
    for(const entry of Object.values(CATEGORY_CONFIG).filter(t=>t.id!==key&&t.group===current.group).slice(0,4)){
      const a=document.createElement('a');a.href='/quiz.html?category='+entry.id;
      a.textContent=entry.title+' →';a.className='r-text-link';a.style.cssText='display:flex;align-items:center;min-height:44px';aside.append(a);
    }
    if(aside.children.length>1)root.after(aside);
  }
  root.querySelector('form').onsubmit=e=>{e.preventDefault();location.href='/quiz.html?category='+encodeURIComponent(key)+'&difficulty='+root.querySelector('select').value;};
})();
