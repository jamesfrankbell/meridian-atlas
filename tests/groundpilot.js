// Test input only. No access to game state beyond current time, form and visible course data.
function driveGround(s,holdChains=true){
  const {map:m,b}=s;
  if(holdChains&&m.chains.some(c=>b>=c.from-.03&&b<c.to+.24))return true;
  if(m.orbs.some(o=>b>=o.x/D-.03&&b<o.x/D+.18))return true;
  return m.marks.some(q=>b>=q.x/D-.035&&b<q.x/D+(q.high?.54:s.form==='robot'?.24:.18));
}
