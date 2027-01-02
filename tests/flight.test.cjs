const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const sandbox={window:{}};const merged={};
for(const name of ['rush-levels','orbit-levels','flight-rules']){
  require('node:vm').runInNewContext(fs.readFileSync('assets/'+name+'.js','utf8'),sandbox);Object.assign(merged,sandbox.window.ArcadeLevels);
}
const ArcadeLevels=merged;const {FlightRules}=sandbox.window;
const {moves,solve,outcome}=FlightRules;

test('100 distinct parking lots have clear legal slides and verified shortest solutions',()=>{
  const keys=new Set();
  for(const board of ArcadeLevels['rush-hour-escape']){
    let state=board.cars.map(c=>c[0]);
    const occupied=()=>{
      const cells=new Set();
      board.cars.forEach(([,step,length],i)=>{
        for(let j=0;j<length;j++){
          const cell=state[i]+j*step;
          assert.ok(cell>=0&&cell<36&&!cells.has(cell));
          if(step===1)assert.equal(Math.floor(cell/6),Math.floor(state[i]/6));
          cells.add(cell);
        }
      });
      return cells;
    };
    occupied();
    keys.add(JSON.stringify(board.cars.slice().sort()));
    const path=solve(board,state);
    assert.equal(path.length,board.par);
    for(const [i,to] of path){
      assert.ok(moves(board,state).some(([car,p])=>car===i&&p===to));
      const delta=Math.sign(to-state[i])*board.cars[i][1];
      while(state[i]!==to){
        state[i]+=delta;
        occupied();
      }
    }
    assert.equal(state[0],16);
  }
  assert.equal(keys.size,100);
});
test('100 different gravity missions are solvable on the slider scale with no default wins',()=>{
  const keys=new Set();
  for(const level of ArcadeLevels['deep-orbit']){
    const {angle,power,launch,planets,beacons,gate}=level;
    keys.add(JSON.stringify([launch,planets,beacons,gate]));
    assert.ok(Number.isInteger(angle)&&Math.abs(angle)<=45&&Number.isInteger(power)&&power>=1&&power<=10);
    assert.equal(outcome(level,0,5).win,false);
    const flight=outcome(level,angle,power);
    assert.ok(flight.win);
    const [x,y]=flight.path.at(-1);
    assert.ok(Math.hypot(x-gate[0],y-gate[1])<=15);
    for(const [a,b] of beacons)assert.ok(flight.path.some(([u,v])=>Math.hypot(u-a,v-b)<=12));
    for(const [a,b,r] of planets)assert.ok(flight.path.every(([u,v])=>Math.hypot(u-a,v-b)>r+3));
  }
  assert.equal(keys.size,100);
});
