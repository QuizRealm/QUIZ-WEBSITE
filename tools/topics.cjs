/* One record per topic. Build the public library and old synchronous JS interface together. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const write = require('./write-file.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const levels = ['easy','medium','hard'];
const clean = s => String(s).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const groups = { general:'General knowledge', tv:'TV', movies:'Movies', tech:'Technology',
  science:'Science', sports:'Sports', words:'Wordplay', history:'History', geography:'Geography' };
const validKey = key => typeof key==='string' && /^[a-z][a-z0-9_-]{1,63}$/i.test(key) &&
  !Object.hasOwn(Object.prototype,key) && !['mixed','general_easy'].includes(key.toLowerCase());

function validate(topic, used = new Set()) {
  const fail = msg => {throw Error((topic.id||'Topic')+': '+msg)};
  for(const key of [topic.id,...(topic.aliases||[])]) {
    if(!validKey(key)||used.has(clean(key))) fail('invalid or duplicate ID '+key);
    used.add(clean(key));
  }
  for(const field of ['title','description','image','group']) {
    if(typeof topic[field]!=='string'||!topic[field].trim()) fail('missing '+field);
  }
  if(!Object.hasOwn(groups,topic.group)) fail('unsupported group '+topic.group);
  if(!/^assets\/[\w .-]+\.(png|webp|jpg|svg)$/i.test(topic.image)||
      !fs.readdirSync(path.join(root,'assets')).includes(path.basename(topic.image))) fail('missing artwork');
  for(const link of topic.links||[]) {
    if(!/^[\w.-]+\.html$/.test(link)||!fs.readdirSync(root).includes(link)) fail('unknown page '+link);
  }
  const all = new Set();
  for(const level of levels) {
    const questions = topic.questions?.[level];
    if(!Array.isArray(questions)||!questions.length) fail('missing bank for '+level);
    for(const q of questions) {
      if(typeof q?.question!=='string'||!q.question.trim()||!Array.isArray(q.options)||q.options.length!==4||
        !q.options.every(s=>typeof s==='string'&&s.trim())||new Set(q.options.map(clean)).size!==4||
        !Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3)
        fail('invalid question in '+level+': '+JSON.stringify(q?.question));
      all.add(clean(q.question));
    }
    const count=topic.lengths?.[level]||10;
    if(count!==10&&!(topic.id==='riddles'&&level==='hard'&&count===5))fail('invalid round length');
    if(new Set(questions.map(q=>clean(q.question))).size<count)fail('too few distinct questions in '+level);
  }
  if(all.size<10) fail('at least ten distinct questions required');
  return topic;
}
function buildTopics() {
  const used = new Set();
  const topics = fs.readdirSync(path.join(root,'site/topics')).filter(f=>f.endsWith('.json')).sort().map(f=>{
    const t=JSON.parse(read('site/topics/'+f));
    if(f!==t.id+'.json')throw Error('Topic file must match ID: '+f);
    return validate(t,used);
  }).filter(t=>t.published===true);
  const games=JSON.parse(read('site/games.json'));
  const config={}, banks={}, aliases={}, cards=[];
  for(const {questions,...t} of topics) {
    banks[t.id]=questions;
    config[t.id]={...t,label:t.title,img:t.image,desc:t.description,section:groups[t.group]};
    for(const alias of t.aliases||[])aliases[alias]=t.id;
    cards.push({...t,title:t.title+' Quiz',kind:'trivia',url:'quiz.html?category='+t.id,
      tags:[t.id,groups[t.group],t.tags].filter(Boolean).join(' '),time:'5 min',section:groups[t.group]});
  }
  const position=games.findIndex(g=>g.kind==='social');
  games.splice(position<0?games.length:position,0,...cards);
  write(path.join(root,'site/catalog.json'),JSON.stringify(games,null,2)+'\n');
  const js=[
    '/* Generated from site/topics. Edit its JSON records and run the build. */',
    'const QUESTION_BANKS = '+JSON.stringify(banks)+';',
    'const CATEGORY_CONFIG = '+JSON.stringify(config)+';',
    'const CATEGORY_ALIASES = '+JSON.stringify(aliases)+';',
    'for (const [alias,id] of Object.entries(CATEGORY_ALIASES)) {',
    '  Object.defineProperty(QUESTION_BANKS,alias,{value:QUESTION_BANKS[id]});',
    '  Object.defineProperty(CATEGORY_CONFIG,alias,{value:CATEGORY_CONFIG[id]});',
    '}',
    read('site/drawing-options.js').trim(), ''
  ].join('\n');
  write(path.join(root,'data.js'),js);
  console.log('Built '+topics.length+' trivia topics and '+games.length+' library entries.');
}
if(require.main===module)buildTopics();
module.exports={buildTopics,validate,groups,levels};
