const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['modes','engine','pilot','groundpilot'].map(k=>fs.readFileSync(require('node:path').join(__dirname, ['pilot','groundpilot'].includes(k) ? '.' : '../src', k+'.js'),'utf8')).join('\n')
function verify(assert) {
const rates=[0,20,24,25,30,40,45,50,55,60,72,75,90,120,144];
let passes=0,crossings=0,failures=0;
for(const form of ['cube','robot','ball','spider','wave','ship','ufo'])for(let i=0;i<3;i++){
 const bad=[];
 for(const rate of rates){
   const s=makeRun(i,form),m=s.map;
   assert.equal(s.mirror,false);assert.equal(s.inverted,false);assert.equal(s.nextPortal,0);
   assert.equal(m.portals.length,[6,8,12][i]);
   assert.deepEqual(new Set(m.portals.map(a=>a.kind)),new Set(['up','left','down','right']));
   assert(m.portals.every((p,j)=>!j||p.x>m.portals[j-1].x+1.5*D));
   let next=0,count=0,both=false,before;
   const ground=['cube','robot'].includes(form);
   function record(e,kind){
     if(e!=='portal')return;
     crossings++;
     const p=m.portals[count++];
     assert(Math.abs(p.x-s.x)<.01);assert.equal(p.kind,kind);
     assert.equal(s.inverted,p.gravity?kind==='up':before.up);
     assert.equal(s.mirror,p.gravity?before.left:kind==='left');
     if(p.gravity){
       assert.notEqual(s.inverted,before.up);
       if(form!=='spider')assert(Math.abs(before.y+s.y+(ground?28:20)-m.span)<.01);
     }else{assert.notEqual(s.mirror,before.left);assert.equal(s.y,before.y)}
     if(s.inverted&&s.mirror)both=true;
   }
   while(!s.dead&&!s.won){
     if(!rate||s.b>=next){
       if(rate)next+=m.bpm/60/rate;
       const held=ground?driveGround(s,rate!==0):driveMode(s);
       if(held&&!s.hold)s.buffer=.245;
       s.hold=held
     }
     before={y:s.y,up:s.inverted,left:s.mirror};
     advance(s,record);
   }
   if(!s.won||s.mask!==7){bad.push([rate,+s.b.toFixed(2),s.mask]);failures++;continue}
   assert.equal(s.inverted,false);assert.equal(s.mirror,false);
   assert.equal(count,m.portals.length);assert.equal(s.form,form);
   if(i)assert(both);passes++;
 }
 if(bad.length)console.log(form,i,JSON.stringify(bad))
}
console.log({passes,failures,crossings});
assert.equal(failures,0);
}
new Function('assert',src+';('+verify.toString()+')(assert)')(assert)
