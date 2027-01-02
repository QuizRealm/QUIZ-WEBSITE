const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const sandbox={window:{}};
for(const name of ['shift-levels','shift-rules']){
  require('node:vm').runInNewContext(fs.readFileSync('assets/'+name+'.js','utf8'),sandbox);
}
const {ArcadeLevels,ShiftRules}=sandbox.window;
const {solve,pulse,signal}=ShiftRules;
test('100 distinct floors with optimal move budgets and legal core positions',()=>{
  const keys=new Set();
  for(const board of ArcadeLevels['magnet-factory']){
    const {cores,goals,par,n,magnets,walls}=board;
    keys.add(JSON.stringify([cores,goals,magnets,walls]));
    const all=[...cores,...goals,...magnets,...walls];
    assert.equal(new Set(all).size,all.length);
    assert.ok(all.every(i=>i>=0&&i<n*n));
    const path=solve(board,cores);
    assert.equal(path.length,par);
    let state=cores;
    for(const id of path){
      state=pulse(board,state,id);
      assert.equal(new Set(state).size,cores.length);
      assert.ok(state.every(i=>!walls.includes(i)&&!magnets.includes(i)));
    }
    assert.equal(state.join(),goals.join());
  }
  assert.equal(keys.size,100);
});
test('pulses pass pads and move the nearest core on each arm only',()=>{
  const board={n:5,walls:[7],magnets:[12,13]};
  assert.equal(pulse(board,[2,10,14,22],0).join(),'2,11,14,17');
  assert.equal(pulse(board,[10,11,17],1).join(),'10,11,22');
});
test('100 traffic shifts have safe schedules at the promised target',()=>{
  const keys=new Set();
  for(const {waves,plan,par} of ArcadeLevels['traffic-conductor']){
    keys.add(JSON.stringify(waves));
    assert.equal(waves.length,plan.length);
    let q=[0,0,0,0];
    waves.forEach((wave,i)=>{
      assert.equal(new Set(wave).size,wave.length);
      q=signal(q,wave,plan[i]);
      assert.ok(q.every(v=>v>=0&&v<4));
    });
    assert.equal(q.reduce((a,b)=>a+b),par);
  }
  assert.equal(keys.size,100);
});
test('a fourth arrival can be served immediately on green',()=>{
  assert.equal(signal([3,3,1,0],[0,1,2],0).join(),'3,4,1,0');
});
