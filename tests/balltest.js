'use strict';
const fs=require('fs'),assert=require('assert');
const src=['modes','engine','pilot'].map(f=>fs.readFileSync(require('node:path').join(__dirname, ['pilot','groundpilot'].includes(f) ? '.' : '../src', f+'.js'),'utf8')).join('\n');
function checks(){
 for(let level=0;level<3;level++){
   const s=makeRun(level,'ball'),delta=1000*60/s.map.bpm;
   const asc=[],desc=[];
   let next=0;
   while(!s.dead&&!s.won){
     if(s.b>=next){
       next+=s.map.bpm/60/60;
       const down=driveMode(s);if(down&&!s.hold)s.buffer=.245;s.hold=down;
     }
     advance(s,e=>{if(e==='land')(s.flip?asc:desc).push(Math.round((s.b-s.jumpAt+STEP)/STEP))});
     if(!s.ground){
       if(s.flip)assert(s.v>0&&s.v<=240);
       else assert(Math.abs(s.v-(-95-520*(s.b-s.jumpAt+STEP)))<1e-8);
     }
   }
   assert(s.won&&s.mask===7);
   assert(asc.length>20&&desc.length>20);
   assert(asc.every(n=>n>125*1.3&&n<192));
   assert(desc.every(n=>n===125));
   console.log(s.map.name,{won:s.won,stars:s.mask,at:s.b,flips:asc.length+desc.length,rise:[...new Set(asc)],fall:[...new Set(desc)],upMs:Math.round(asc[0]*STEP*delta),downMs:Math.round(desc[0]*STEP*delta)});
 }
}
eval(src+';('+checks.toString()+')()');
