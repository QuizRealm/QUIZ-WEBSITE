const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {round,registry}=require('../assets/rounds.js');
const {validate,levels}=require('../tools/topics.cjs');
const source=fs.readFileSync('data.js','utf8');
const {config,banks}=vm.runInNewContext(source+'\n;({config:CATEGORY_CONFIG,banks:QUESTION_BANKS})');
const lib=registry(config,banks);
test('all topic and difficulty combinations retain correct answers and unique prompts',()=>{
  for(const [id,t] of Object.entries(config)){
    for(const alias of t.aliases||[])assert.equal(lib.resolve(alias),id);
    for(const tier of levels){
      const before=JSON.stringify(banks[id][tier]);
      const deck=lib.get(id,tier,()=>0.23);
      assert.equal(deck.length,t.lengths?.[tier]||10,id+' '+tier);
      assert.equal(new Set(deck.map(q=>q.question.trim().toLowerCase())).size,deck.length);
      for(const q of deck){
        const original=banks[id][tier].find(o=>o.question===q.question);
        assert.equal(q.options[q.correctIndex],original.options[original.correctIndex]);
      }
      assert.equal(JSON.stringify(banks[id][tier]),before);
    }
  }
  assert.equal(lib.resolve('science!'),null);
  assert.equal(lib.get('unknown').length,0);
});
test('a topic can be added as one record and invalid input fails validation',()=>{
  const t=JSON.parse(fs.readFileSync('site/topics/science.json','utf8'));
  t.id='fixture';t.aliases=['example'];validate(t);
  const api=registry({fixture:t},{fixture:t.questions});
  assert.equal(api.get('example').length,10);
  assert.throws(()=>validate({...t,image:'absent.png'}));
  const q=t.questions.easy[0];
  assert.equal(round([q,{...q,question:' '+q.question.toUpperCase()}],{count:2}).length,0);
  q.options[1]=q.options[0];assert.throws(()=>validate(t));
});
test('identical prompts across all topics agree on the answer',()=>{
 const answers=new Map();
 for(const tiered of Object.values(banks))for(const deck of Object.values(tiered)){
  for(const q of deck){
   const answer=q.options[q.correctIndex];
   if(answers.has(q.question))assert.equal(answer,answers.get(q.question),q.question);
   answers.set(q.question,answer);
  }
 }
});
