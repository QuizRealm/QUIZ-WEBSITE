const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const sandbox={window:{}};
require('node:vm').runInNewContext(fs.readFileSync('assets/route-levels.js','utf8'),sandbox);
const games=sandbox.window.ArcadeLevels;
test('100 distinct arrow fields can be fully cleared',()=>{
  const keys=new Set();
  for(const {size,paths} of games['arrow-exodus']){
    keys.add(JSON.stringify(paths.slice().sort()));
    const cells=new Set(paths.flat());
    assert.equal(cells.size,paths.flat().length);
    const x=i=>i%size,y=i=>Math.floor(i/size);
    for(const path of paths.slice().reverse()){
      for(const [k,i] of path.entries()){
        assert.ok(i>=0&&i<size*size);
        if(k)assert.equal(Math.abs(x(i)-x(path[k-1]))+Math.abs(y(i)-y(path[k-1])),1);
      }
      const a=path.at(-1),b=path.at(-2);
      let xx=x(a),yy=y(a);
      for(;;){
        xx+=x(a)-x(b);
        yy+=y(a)-y(b);
        if(xx<0||xx>=size||yy<0||yy>=size)break;
        assert.ok(!cells.has(yy*size+xx));
      }
      path.forEach(i=>cells.delete(i));
    }
    assert.equal(cells.size,0);
  }
  assert.equal(keys.size,100);
});
test('100 distinct rail contracts meet every time limit on the allocated budget',()=>{
  const keys=new Set();
  for(const {width,height,links,plan,routes} of games['tiny-metro']){
    keys.add(JSON.stringify(routes.slice().sort()));
    assert.equal(new Set(plan).size,plan.length);
    const n=width*height;
    const dist=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));
    for(const i of plan){
      const [a,b]=links[i];
      assert.equal(Math.abs(a%width-b%width)+Math.abs(Math.floor(a/width)-Math.floor(b/width)),1);
      dist[a][b]=dist[b][a]=1;
    }
    for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      dist[i][j]=Math.min(dist[i][j],dist[i][k]+dist[k][j]);
    for(const [a,b,t] of routes)assert.ok(dist[a][b]<=t);
  }
  assert.equal(keys.size,100);
});
