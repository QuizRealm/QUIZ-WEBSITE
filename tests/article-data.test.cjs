/* Article pages say what they are, who made them and when, and the data agrees with the line a reader sees. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),dates=JSON.parse(read('site/article-dates.json'));
const data=h=>[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
test('every article page has complete article data that matches its visible dates',()=>{
  const names=Object.keys(dates),today=new Date(Date.now()+864e5).toISOString().slice(0,10);assert.ok(names.length>150);
  for(const f of names){
    const h=read(f),all=data(h),a=all.filter(x=>x['@type']==='Article');assert.equal(a.length,1,f);assert.equal(all.length,1,f+' has other data too');const d=a[0];
    assert.ok(d.headline&&d.headline.length<=110,f);assert.ok(d.description.length>40,f);assert.equal(d.url,'https://thequizrealm.com/'+f);assert.ok(h.includes(`<link rel="canonical" href="${d.url}"`),f);
    assert.match(d.datePublished,/^20\d\d-\d\d-\d\d$/);assert.ok(d.datePublished<=d.dateModified&&d.dateModified<=today,f);assert.equal(d.author.name,'TheQuizRealm');assert.ok(d.publisher.logo.url);
    const image=d.image.replace('https://thequizrealm.com/','').split('?')[0];assert.ok(fs.existsSync(path.join(root,image)),f+' '+image);
    const line=h.match(/<p class="qr-dates">.*?<\/p>/g)||[];assert.equal(line.length,1,f);assert.ok(line[0].includes(`datetime="${d.datePublished}"`),f);if(d.dateModified!==d.datePublished)assert.ok(line[0].includes(`datetime="${d.dateModified}"`),f);
  }
});
test('the home page names the organisation and the questions page lists its questions',()=>{
  const g=data(read('index.html')).flatMap(x=>x['@graph']||[x]);assert.ok(g.some(x=>x['@type']==='Organization'&&x.logo&&x.contactPoint));assert.ok(g.some(x=>x['@type']==='WebSite'));
  const faq=data(read('FAQ.html')).find(x=>x['@type']==='FAQPage');assert.ok(faq.mainEntity.length>3);for(const q of faq.mainEntity)assert.ok(q.name.endsWith('?')&&q.acceptedAnswer.text.length>10,q.name);
});
test('games are not called articles',()=>{for(const f of ['sudoku.html','which-came-first.html','duel.html','2048.html','index.html'])assert.ok(!/"@type": "Article"/.test(read(f)),f);});
