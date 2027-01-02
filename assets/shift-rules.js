(() => {
  'use strict';
  function pulse({n,magnets,walls},cores,code){
    const origin=magnets[Math.floor(code/2)];
    const moves=new Map();
    const inside=(a,b)=>b>=0 && b<n*n && (Math.abs(b-a)===n || Math.floor(a/n)===Math.floor(b/n));
    for(const step of [1,-1,n,-n]){
      let at=origin;
      while(inside(at,at+step)){
        at+=step;
        if(walls.includes(at))break;
        if(!cores.includes(at))continue;
        const to=at+(code%2?step:-step);
        if(inside(at,to)&&!walls.includes(to)&&!magnets.includes(to)&&!cores.includes(to))moves.set(at,to);
        break;
      }
    }
    return cores.map(cell=>moves.get(cell)??cell).sort((a,b)=>a-b);
  }
  function solve(board,cores){
    const queue=[{cells:cores,path:[]}];
    const seen=new Set([cores.join()]);
    for(const {cells,path} of queue){
      if(cells.every(i=>board.goals.includes(i)))return path;
      for(let code=0;code<board.magnets.length*2;code++){
        const next=pulse(board,cells,code);
        const key=next.join();
        if(seen.has(key))continue;
        seen.add(key);
        queue.push({cells:next,path:path.concat(code)});
      }
    }
    return null;
  }
  function signal(queues,wave,axis){
    return queues.map((count,i)=>Math.max(0,count+Number(wave.includes(i))-Number(i%2===axis)));
  }
  window.ShiftRules={pulse,solve,signal};
})();
