const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),{find}=require('../assets/list-games.js');
const load=(file,key)=>{const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),{window:w});return JSON.parse(JSON.stringify(w[key]));};
const lists=load('top10-data.js','TOP10_LISTS'),boards=load('answers-data.js','ANSWER_BOARDS');
test('every top ten spelling finds its own row',()=>{
  const wrong=[];
  for(const l of lists){const names=[...l.rows,...l.near].map(([n,,a])=>[n,...a]);
    names.forEach((list,i)=>list.forEach(n=>{const got=find(n,names,false);if(got!==i&&!(names[got]||[]).some(x=>x.toLowerCase()===n.toLowerCase()))wrong.push(`${l.id}: ${n} -> ${names[got]?.[0]}`);}));}
  assert.deepEqual(wrong,[]);
});
test('every board answer finds its own row',()=>{
  const wrong=[];
  for(const b of boards){const names=b.answers.map(([n,,a])=>[n,...a]);names.forEach((list,i)=>list.forEach(n=>{const got=find(n,names,true);if(got!==i)wrong.push(`${b.q} ${n} -> ${names[got]?.[0]}`);}));}
  assert.deepEqual(wrong,[]);
});
test('look-alikes are not accepted and small slips are',()=>{
  const list=id=>lists.find(l=>l.id===id),at=(id,g)=>{const l=list(id);return [...l.rows,...l.near][find(g,[...l.rows,...l.near].map(([n,,a])=>[n,...a]),false)]?.[0];};
  assert.equal(at('pixar','Toy Story 4'),undefined);assert.equal(at('pixar','toy story'),'Toy Story');assert.equal(at('pixar','finding nemmo'),'Finding Nemo');
  assert.equal(at('area','usa'),'United States');assert.equal(at('area','Austria'),undefined);assert.equal(at('africaarea','nigeria'),'Nigeria');assert.equal(at('africaarea','niger'),'Niger');
  assert.equal(at('asiapop','Turkiye'),'Turkey');assert.equal(at('greek','eta'),'Eta');assert.equal(at('letters','q'),undefined);assert.equal(at('mcu','iron man'),'Iron Man');
  const ask=(q,g)=>{const b=boards.find(x=>x.q.includes(q));return b.answers[find(g,b.answers.map(([n,,a])=>[n,...a]),true)]?.[0];};
  assert.equal(ask('lose all','my car keys'),'Keys');assert.equal(ask('lose all','socks'),'Socks');assert.equal(ask('late for work','they overslept'),'Overslept');
  assert.equal(ask("can't sleep",'watching television'),'Watch TV');assert.equal(ask('kitchen','elephant'),undefined);
});
