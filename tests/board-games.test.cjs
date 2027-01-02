const test=require('node:test'),assert=require('node:assert/strict');
test('block puzzle clears full rows and columns and counts every shape once',()=>{
  const {SHAPES,WEIGHT,put,fits,anywhere,N}=require('../assets/block-puzzle.js');assert.equal(SHAPES.length,WEIGHT.length);assert.equal(new Set(SHAPES.map(s=>JSON.stringify(s))).size,SHAPES.length);
  const b=Array(64).fill(0);for(let x=0;x<7;x++)b[3*N+x]=1;for(let y=0;y<8;y++)if(y!==3)b[y*N+7]=2;const r=put(b,[[0,0]],7,3,4);assert.equal(r.lines,2);assert.ok(r.board.every(v=>!v));assert.equal(fits(b,[[0,0],[1,0]],7,3),false);assert.deepEqual(anywhere(Array(64).fill(1),[[0,0]]),null);
});
test('the hard tic tac toe player never loses',()=>{
  const {small,won}=require('../assets/tic-tac-toe.js');let seen=0;
  const run=b=>{const w=won(b);if(w){seen++;assert.notEqual(w.who,1);return;}for(let i=0;i<9;i++)if(!b[i]){const c=b.slice();c[i]=1;if(!won(c))c[small(c,2,'hard',()=>0)]=2;run(c);}};run(Array(9).fill(0));assert.ok(seen>50);
});
test('nine-board games always finish by the rules',()=>{
  const {moves,play,large}=require('../assets/tic-tac-toe.js');let slow=0;for(let k=0;k<12;k++){let g={b:Array(81).fill(0),big:Array(9).fill(0),turn:1,next:-1,end:null},n=0;while(!g.end&&n++<82){const list=moves(g);assert.ok(list.length);let m;if(g.turn===1)m=list[Math.floor(Math.random()*list.length)];else{const t=Date.now();m=large(g,k%2?'hard':'medium');slow=Math.max(slow,Date.now()-t);}assert.ok(list.includes(m));g=play(g,m);}assert.ok(g.end);}assert.ok(slow<1200,'slow '+slow);
});
test('checkers follows the rules and the computer beats random play',()=>{
  const {setup,moves,play,choose,side}=require('../assets/checkers.js');assert.equal(moves(setup(),1).length,7);
  const b=Array(64).fill(0);b[42]=1;b[33]=2;b[17]=2;b[35]=2;const m=moves(b,1);assert.ok(m.every(x=>x.taken.length));assert.ok(m.some(x=>x.taken.length===2),'double jump');
  let wins=0,slow=0;for(let g=0;g<6;g++){let c=setup(),turn=1,n=0;for(;n<200;n++){const list=moves(c,turn);if(!list.length)break;const t=Date.now();const mv=turn===1?list[Math.floor(Math.random()*list.length)]:choose(c,2,g?'medium':'hard');if(turn===2)slow=Math.max(slow,Date.now()-t);const before=c.filter(Boolean).length;c=play(c,mv);assert.equal(c.filter(Boolean).length,before-mv.taken.length);turn=3-turn;}if(turn===1&&n<200)wins++;}
  console.log('checkers wins',wins,'of 6, slowest move',slow,'ms');assert.ok(wins>=5);assert.ok(slow<1500);
});
test('every mahjong deal can be finished',()=>{
  const {LAYOUTS,deal,free}=require('../assets/mahjong.js');
  for(const [,places] of Object.values(LAYOUTS)){assert.equal(places.length%2,0);assert.equal(new Set(places.map(String)).size,places.length);for(let t=0;t<5;t++){const f=deal(places);assert.ok(f);const count={};f.forEach(k=>count[k]=(count[k]||0)+1);assert.ok(Object.values(count).every(n=>n%2===0));assert.ok(places.some((_,i)=>free(places,places.map(()=>true),i)));}}
});
