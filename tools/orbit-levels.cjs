/* Run node tools/orbit-levels.cjs to regenerate the flight campaign. */
const fs=require('node:fs');
const vm=require('node:vm');
const env={window:{}};
vm.runInNewContext(fs.readFileSync('assets/flight-rules.js','utf8'),env);
const {trace,outcome}=env.window.FlightRules;
let seed=84531;
const pick=n=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*n);
};
const levels=[];
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
while(levels.length<100){
  const district=Math.floor(levels.length/20);
  const launch=70+pick(180);
  const planets=[];
  for(let i=0;i<1+district;i++){
    const p=[88+pick(189),43+pick(231),16+pick(18)];
    if(planets.every(q=>distance(p,q)>p[2]+q[2]+26))planets.push(p);
  }
  if(planets.length!==district+1)continue;
  const angle=pick(85)-42,power=3+pick(8);
  const path=trace({launch,planets},angle,power);
  const end=path.findIndex(([x,y])=>x>=316&&y>25&&y<295);
  if(end<0||end>220)continue;
  const samples=path.slice(0,end+1);
  const bend=Math.max(...samples.map(([x,y])=>Math.abs(y-launch+(x-22)*Math.tan(angle*Math.PI/180))));
  if(bend<12+district*12)continue;
  const count=1+Math.floor(district/2);
  const marks=Array.from({length:count},(_,i)=>samples[Math.round(end*(i+1)/(count+1))]);
  const gate=path[end];
  if([...marks,gate].some((p,i)=>p[0]<60||p[1]<22||p[1]>298||planets.some(q=>distance(p,q)<q[2]+19)||marks.slice(0,i).some(q=>distance(p,q)<44)))continue;
  const round=p=>p.map(Math.round);
  const level={launch,planets,beacons:marks.map(round),gate:round(gate),angle,power};
  if(outcome(level,angle,power).win&&!outcome(level,0,5).win)levels.push(level);
}
fs.writeFileSync('assets/orbit-levels.js','window.ArcadeLevels = '+JSON.stringify({'deep-orbit':levels})+';\n');
