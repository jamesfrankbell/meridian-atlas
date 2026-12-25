'use strict';
const fs=require('fs'),assert=require('assert');
const src=['modes','engine','pilot','groundpilot'].map(f=>fs.readFileSync(require('node:path').join(__dirname, ['pilot','groundpilot'].includes(f) ? '.' : '../src', f+'.js'),'utf8')).join('\n');
function checks(){
  // Press edges and held states are the only inputs. Never move the player or alter a course.
  function play(index,form,policy,rate=0){
    const s=makeRun(index,form);
    let frame=0,jumps=0,pads=0,presses=0,switches=0;
    function count(e){
      if(e==='jump')jumps++;
      if(e==='boost')pads++;
      if(e==='switch')switches++;
    }
    while(!s.dead&&!s.won){
      if(!rate||s.b>=frame){
        if(rate)frame+=s.map.bpm/60/rate;
        const down=policy(s);
        if(down&&!s.hold){s.buffer=.245;presses++}
        s.hold=down;
      }
      advance(s,count);
    }
    assert.equal(s.form,form);
    assert.deepStrictEqual(s.map.sections,[{from:0,to:s.map.end,form}]);
    assert.equal(switches,0);
    assert.equal(s.map.stars.length,3);
    return {s,jumps,pads,presses};
  }
  const forms=['cube','robot','spider','ship','ufo','ball','wave'];
  for(const form of forms)for(let i=0;i<3;i++){
    const ground=form==='cube'||form==='robot';
    const bot=play(i,form,()=>false).s;
    assert(bot.dead);
    assert(play(i,form,()=>true).s.dead,'A continuous hold should not clear a course');
    for(const fps of [0,20,30,60]){
      const {s,jumps,pads,presses}=play(i,form,ground?q=>driveGround(q,fps!==0):driveMode,fps),m=s.map;
      const info=JSON.stringify({i,form,fps:fps||'per tick',time:s.b,y:s.y,jumps,pads,presses,orbs:s.used.size,mask:s.mask});
      assert(s.won&&s.mask===7,info);
      assert.equal(s.b,m.end,info);
      assert.equal(pads,m.pads.length,info);
      assert.equal(s.used.size,m.orbs.length,info);
      if(ground)assert.equal(jumps,m.marks.length,info);
      if(fps&&form==='cube')assert(presses<m.marks.length+m.orbs.length,info);
    }
    if(ground)for(const o of bot.map.orbs){
      const q=play(i,form,s=>driveGround(s)&&Math.abs(s.x-o.x)>30).s;
      assert(q.dead&&q.x<o.x+2*D,'Missing orb '+o.x+' should cause a fall');
    }
    if(form==='robot'){
      // Holding every jump too long hits the roof. Tapping all jumps falls short of a ravine.
      for(const duration of [.14,.55]){
        const q=play(i,form,s=>s.map.marks.some(a=>s.b>=a.x/D&&s.b<a.x/D+duration)||
          s.map.orbs.some(a=>s.b>=a.x/D&&s.b<a.x/D+.14)).s;
        assert(q.dead,'A robot run must use both long and short jumps');
      }
    }
    console.log('PASS',bot.map.name,form,'4 input rates • 3 stars');
  }
}
eval(src+';('+checks.toString()+')()');
