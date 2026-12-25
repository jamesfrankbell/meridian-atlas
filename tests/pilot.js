// Test-only player. Returns a held input, never changes any state.
function driveMode(s){
  if(s.form==='ball'||s.form==='spider'){
    if(s.hold||!s.ground)return false;
    const a=s.map.spikes[s.nextSpike||0];
    return !!a&&a.x-s.x<(s.form==='ball'?71:53)&&a.down===s.flip;
  }
  const g=s.map.gates[s.nextGate||0];
  if(!g)return false;
  const target=(g.bottom+g.top)*.5-10;
  if(s.form==='wave')return s.y<target+(s.hold?10:-10);
  if(s.form==='ufo')return !s.hold&&s.v<48&&s.y<target-11;
  return s.y+s.v*.26<target;
}
