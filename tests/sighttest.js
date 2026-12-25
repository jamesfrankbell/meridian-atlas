const fs=require('node:fs'),assert=require('node:assert/strict')
const source=['modes','engine','world'].map(k=>fs.readFileSync(require('node:path').join(__dirname, ['pilot','groundpilot'].includes(k) ? '.' : '../src', k+'.js'),'utf8')).join('\n')
function verify(assert){
 const widths=[340,390,508,640,844,980,1300],forms=['cube','robot','wave','ball','spider','ship','ufo'];
 let turns=0,minSec=Infinity,delay=Infinity,delta=0,shortest=1e4;
 for(const f of forms)for(let i=0;i<3;i++){
   const s=makeRun(i,f),m=s.map;
   shortest=Math.min(shortest,[43,47,51][i]-60*m.end/m.bpm);
   for(const [k,p] of m.portals.entries()){
    if(m.marks.length){
      assert(!m.holes.some(q=>q.l<p.x&&q.r>p.x));
      assert(!m.blocks.some(q=>q.l<p.x&&q.r>p.x));
      const toAction=([...m.marks,...m.pads,...m.orbs].filter(o=>o.x>p.x).sort((a,b)=>a.x-b.x)[0].x-p.x)/D;
      if(p.gravity){
        const afterLanding=(toAction-.485)*60/m.bpm;
        assert(afterLanding>.29);minSec=Math.min(minSec,afterLanding)
      }else{
        assert(toAction*60/m.bpm>.32);delay=Math.min(delay,toAction*60/m.bpm)
      }
    }
    if(p.gravity)continue;
    for(const w of widths){
      let last,oldSky;
      for(let j=-500;j<=500;j++){
        s.x=p.x+j*D*STEP;
        const [local,sky]=framing(s,w);
        const x=(j<0)===(p.kind==='left')?local:w-local;
        if(j===0)assert(Math.abs(x-w/2)<.01);
        if(last!==undefined){
          assert(Math.abs(last-x)<.63);assert(Math.abs(oldSky-sky)<.63);
          delta=Math.max(delta,Math.abs(last-x))
        }
        last=x;oldSky=sky
      }
      turns++;
    }
   }
 }
 assert(shortest>.15);
 console.log({turns,minTimeAfterLanding:minSec,minTimeAfterTurn:delay,maximumCameraStep:delta,shortestAudioTail:shortest})
}
new Function('assert','abs',source+';('+verify.toString()+')(assert)')(assert,Math.abs)
