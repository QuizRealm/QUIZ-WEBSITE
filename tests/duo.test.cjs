const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{}};
vm.runInNewContext(fs.readFileSync('assets/duo-levels.js','utf8'),context);
const levels=JSON.parse(JSON.stringify(context.window.ArcadeLevels));
function permutations(values){
  if(!values.length)return [[]];
  return values.flatMap(i=>permutations(values.filter(v=>v!==i)).map(rest=>[i,...rest]));
}
test('100 case files each imply one unique arrival order',()=>{
  const files=levels['the-witness-board'];
  assert.equal(files.length,100);
  const known=new Set();
  for(const {answer,clues} of files){
    const orders=permutations(answer.map((_,i)=>i));
    const valid=orders.filter(order=>clues.every(([kind,a,b])=>{
      const x=order[a],y=order[b],distance=Math.abs(x-y);
      return {at:x===b,out:x!==b,before:x<y,next:y-x===1,apart:distance>1,beside:distance===1}[kind];
    }));
    assert.deepEqual(valid,[answer]);
    known.add(JSON.stringify(clues.sort()));
  }
  assert.equal(known.size,100);
});
test('100 glass layouts have legal solutions with automatic full pours',()=>{
  const known=new Set();
  for(const {tubes,steps} of levels.glassworks){
    known.add(JSON.stringify(tubes.slice().sort()));
    assert.equal(tubes.filter(t=>!t.length).length,2);
    for(const [a,b] of steps){
      const from=tubes[a],to=tubes[b],v=from.at(-1);
      assert.ok(a!==b&&from.length&&to.length<4&&(!to.length||to.at(-1)===v));
      while(from.at(-1)===v&&to.length<4)to.push(from.pop());
    }
    assert.ok(tubes.every(t=>!t.length||(t.length===4&&new Set(t).size===1)));
    assert.equal(new Set(tubes.flat()).size,tubes.length-2);
  }
  assert.equal(known.size,100);
});
