'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=['modes','engine'].map(k=>fs.readFileSync(require('node:path').join(__dirname, ['pilot','groundpilot'].includes(k) ? '.' : '../src', k+'.js'),'utf8')).join('\n');
function verify(){
  function leap(i,ms,force=1){
    const s=makeRun(i,'robot');
    let top=0;
    s.buffer=.245;
    s.power=force;
    do {
      s.hold=s.b*60000/s.map.bpm<ms;
      advance(s,()=>{});
      assert(!s.dead&&s.b<2,'Expected a safe jump in the lead-in');
      top=Math.max(s.y,top);
    }while(!s.ground);
    return top;
  }
  for(let i=0;i<3;i++){
    const ms=[0,10,20,40,70,100,145,180,255];
    const peaks=ms.map(v=>leap(i,v));
    assert(peaks[0]>1&&peaks[0]<4);
    assert(peaks[1]>3&&peaks[1]<6);
    assert(peaks[2]<9);
    assert(peaks.at(-1)>110&&peaks.at(-1)<116);
    assert(peaks.every((v,k)=>!k||v>peaks[k-1]));
    assert.equal(leap(i,400),peaks.at(-1),'Long holds must stop gaining height');
    const pressures=[.12,.36,.62,1].map(x=>leap(i,270,x));
    assert(pressures.every((v,k)=>!k||v>pressures[k-1]+3));
    console.log('PASS',levels[i].name,ms.map((v,k)=>v+'ms='+peaks[k].toFixed(1)).join(' '),'pressure',pressures.map(v=>v.toFixed(1)));
  }
}
eval(src+';('+verify.toString()+')()');
