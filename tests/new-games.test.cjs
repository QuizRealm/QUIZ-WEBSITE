const test=require('node:test'),assert=require('node:assert/strict');
test('sudoku puzzles have one answer and close to the wanted clues',()=>{
  const {make,solve}=require('../assets/sudoku.js');
  for(const clues of [41,34,29,25]){const t=Date.now(),p=make(clues);assert.equal(solve(p.puzzle,2).count,1);assert.deepEqual(solve(p.puzzle,1).first,p.answer);assert.ok(p.left<=clues+5,`${clues} gave ${p.left}`);assert.ok(Date.now()-t<4000,'slow');}
});
test('word searches hold every word exactly once in every theme and size',()=>{
  const {THEMES,SIZES,DIRS,build,pick}=require('../assets/word-search.js');
  for(const [name,list] of Object.entries(THEMES)){const all=list.split(' ');assert.equal(new Set(all).size,all.length,name);
    for(const [,n,count] of Object.values(SIZES))for(const dirs of [DIRS,[DIRS[0],DIRS[1],DIRS[2],DIRS[6]]]){const words=pick(name,n,count);assert.ok(words.length>=Math.min(count,7),name+n+' '+words.length);const g=build(words,n,dirs);assert.ok(g,`${name} ${n}`);for(const p of g.placed)assert.equal(p.cells.map(i=>g.grid[i]).join(''),p.word);}}
});
test('the computer wins when it can and blocks when it must',()=>{
  const {choose,drop,wins,W,H}=require('../assets/four-in-a-row.js');
  const put=moves=>{const b=Array(W*H).fill(0);for(const [c,p] of moves)b[drop(b,c)]=p;return b;};
  for(const level of ['medium','hard']){assert.equal(choose(put([[0,2],[0,2],[0,2],[5,1],[5,1]]),2,level),0);assert.equal(choose(put([[6,1],[6,1],[6,1],[2,2]]),2,level),6);}
  const t=Date.now();choose(put([[3,1]]),2,'hard');console.log('hard move',Date.now()-t,'ms');assert.ok(Date.now()-t<1500,'slow '+(Date.now()-t));
  const b=put([[0,1],[1,1],[2,1],[3,1]]);assert.equal(wins(b,drop(put([[0,1]]),1)).length,4);
});
test('solitaire keeps all 52 cards whatever is played',()=>{
  const {deal,move,turn,options,won}=require('../assets/solitaire.js');let wins=0;
  for(let game=0;game<60;game++){
    const deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    let g=deal(deck,game%2?3:1),quiet=0;
    for(let n=0;n<600&&!won(g)&&quiet<60;n++){const o=options(g).find(x=>x[2]>5);const next=o?move(g,o[0],o[1]):turn(g);assert.ok(next||!o,'offered move failed');if(!next)break;quiet=o?0:quiet+1;g=next;
      const cards=[...g.stock,...g.waste,...g.piles.flatMap(p=>[...p.down,...p.up]),...g.home.flatMap((h,s)=>Array.from({length:h},(_,r)=>s*13+r))];assert.equal(new Set(cards).size,52);assert.equal(cards.length,52);assert.ok(g.piles.every(p=>p.up.length||!p.down.length));}
    if(won(g))wins++;
  }
  assert.ok(wins>0,'simple play never wins');
});
test('the first square in minesweeper is always clear',()=>{
  const {lay,around,LEVELS}=require('../assets/minesweeper.js');
  for(const [,w,h,m] of Object.values(LEVELS))for(let t=0;t<200;t++){const at=Math.floor(Math.random()*w*h),f=lay(w,h,m,at);assert.equal(f.mine.filter(Boolean).length,m);assert.equal(f.count[at],0);for(const k of around(at,w,h))assert.equal(f.mine[k],false);}
});
test('2048 joins each tile once per move',()=>{
  const {slide,stuck}=require('../assets/2048.js');let id=1;const b=v=>v.map(x=>x?{id:id++,v:x}:null),vals=r=>r.board.map(t=>t?.v||0);
  const row=(a,d)=>vals(slide(b([...a,...Array(12).fill(0)]),d)).slice(0,4);
  assert.deepEqual(row([2,2,2,2],'left'),[4,4,0,0]);assert.deepEqual(row([4,2,2,0],'left'),[4,4,0,0]);assert.deepEqual(row([2,2,4,0],'right'),[0,0,4,4]);assert.equal(slide(b([2,4,0,0,...Array(12).fill(0)]),'left').moved,false);
  assert.equal(stuck(b([2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2])),true);assert.equal(stuck(b([2,2,4,8,4,8,16,2,2,4,2,4,4,2,4,2])),false);
});
test('typing speed counts only the right letters',()=>{const {rate}=require('../assets/typing-test.js');assert.equal(rate('hello world','hello world',60).right,11);assert.equal(rate('a'.repeat(300),'a'.repeat(300),60).wpm,60);assert.equal(rate('aaaaa','bbbbb',60).wpm,0);});
