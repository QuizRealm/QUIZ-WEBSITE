(() => {
  'use strict';
  function moves({cars},positions){
    const used=new Set();
    cars.forEach(([,step,length],i)=>{
      for(let j=0;j<length;j++)used.add(positions[i]+j*step);
    });
    const options=[];
    cars.forEach(([,step,length],i)=>{
      const start=positions[i];
      for(const sign of [-1,1]){
        for(let distance=1;distance<6;distance++){
          const to=start+sign*step*distance;
          const edge=to+(sign===1?(length-1)*step:0);
          if(edge<0||edge>=36||used.has(edge)||(step===1&&Math.floor(edge/6)!==Math.floor(start/6)))break;
          options.push([i,to]);
        }
      }
    });
    return options;
  }
  function solve(board,positions){
    const queue=[{positions,path:[]}];
    const seen=new Set([positions.join()]);
    for(const state of queue){
      if(state.positions[0]===16)return state.path;
      for(const [i,to] of moves(board,state.positions)){
        const next=state.positions.slice();
        next[i]=to;
        const key=next.join();
        if(seen.has(key))continue;
        seen.add(key);
        queue.push({positions:next,path:state.path.concat([[i,to]])});
      }
    }
    return null;
  }

  // Fixed integration steps keep the flight independent of the screen refresh rate.
  function trace({launch,planets},angle,power){
    let x=22,y=launch;
    const speed=1.5+power*.22,rad=angle*Math.PI/180;
    let vx=speed*Math.cos(rad),vy=-speed*Math.sin(rad);
    const points=[[x,y]];
    for(let i=0;i<320;i++){
      for(const [px,py,r] of planets){
        const dx=px-x,dy=py-y,d=Math.hypot(dx,dy);
        if(d<=r+3)return points;
        const field=r*2.7/(d*d*d);
        vx+=dx*field;
        vy+=dy*field;
      }
      x+=vx;
      y+=vy;
      if(x<0||x>360||y<0||y>320)break;
      points.push([x,y]);
    }
    return points;
  }
  function outcome(level,angle,power){
    const path=trace(level,angle,power);
    const collected=new Set();
    for(const [i,[x,y]] of path.entries()){
      level.beacons.forEach(([a,b],k)=>{
        if(Math.hypot(x-a,y-b)<=12)collected.add(k);
      });
      if(collected.size===level.beacons.length&&Math.hypot(x-level.gate[0],y-level.gate[1])<=15){
        return {win:true,path:path.slice(0,i+1),collected};
      }
    }
    return {win:false,path,collected};
  }
  window.FlightRules={moves,solve,trace,outcome};
})();
