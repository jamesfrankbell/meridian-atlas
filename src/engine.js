// Coordinates in pixels, time in beats. Fixed substeps keep jumps identical across frame rates.
const D=120, STEP=1/192, G=352, J=205, BOOST=322, CEIL=172;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function course(name,bpm,end,theme,startMode='cube'){
  const spikes=[],blocks=[],holes=[],pads=[],stars=[],gates=[],marks=[],orbs=[],chains=[];
  const sections=[{from:0,to:end,form:startMode}];
  const m={name,bpm,end,theme,sections,spikes,blocks,holes,pads,stars,gates,marks,orbs,chains};
  const at=(b,h)=>({x:b*D,h}), mark=(b,h=0)=>marks.push(at(b,h));
  const ledge=(a,b,h,float=true)=>blocks.push({l:a*D,r:b*D,h,float});
  const gap=(a,b)=>holes.push({l:a*D,r:b*D});
  const star=(b,h)=>stars.push(at(b,h));
  const pad=(b,h=0)=>pads.push(at(b,h));
  function spike(b,n=1,h=0){
    if(n<3&&(theme===2||b>4&&(!Number.isInteger(b)||theme===1||b%4===0)))n++;
    mark(b,h);
    for(let j=0;j<n;j++)spikes.push({x:(b+7/12)*D+(j-(n-1)/2)*24,h});
  }
  function chain(b,a,c,d){
    chains.push({from:b,to:b+7/3});
    spike(b,a);spike(b+7/6,c);spike(b+7/3,d);
  }
  function pit(b,w=.76){w+=.075;mark(b);gap(b+7/12-w/2,b+7/12+w/2)}
  function spring(b){pad(b);gap(b+.24,b+1.61)}
  // Orb bridges are too long for an ordinary jump. Every orb needs a new press.
  function relay(b,double=false){
    mark(b);gap(b+.2,b+(double?2.67:1.81));
    orbs.push(at(b+2/3,72));
    if(double)orbs.push(at(b+1.5,121));
  }
  function dock(b){
    mark(b);gap(b+.22,b+3.18);
    ledge(b+.54,b+1.82,28);pad(b+1.55,28);
  }
  function runways(b){
    mark(b);gap(b+.24,b+4.67);
    ledge(b+.55,b+1.73,34);mark(b+1.5,34);
    ledge(b+2.23,b+3.36,24);pad(b+3,24);
  }
  function ramp(b){
    mark(b);gap(b+.21,b+4.12);
    ledge(b+.53,b+1.72,28);mark(b+1.5,28);
    ledge(b+2.04,b+3.22,56);mark(b+3,56);
  }
  function slingshot(b){
    pad(b);gap(b+.25,b+4.13);
    ledge(b+1.28,b+2.68,28);pad(b+2.45,28);
  }
  function ridge(b){
    mark(b);ledge(b+.55,b+3.08,28,false);spike(b+1.5,2,28);
  }
  if(startMode==='cube'){
    if(theme===0){
      spike(3);spike(5,2);spring(7);pit(10);spike(12,2);spike(14);pit(16);
      dock(18);star(20.46,189);chain(22.5,1,1,2);relay(26.5);
      runways(29.5);spike(35,2);spring(37);
      chain(39.5,1,2,2);ramp(43.5);spike(48.5,2);relay(50.25);
      ridge(53);spike(56.5,2);relay(58);star(59.25,132);
      slingshot(61);chain(66,1,2,1);ramp(70);relay(75);star(76.25,132);spike(78,3);
    }else if(theme===1){
      chain(3,1,2,1);runways(7);spike(12.5,2);spike(14,2);pit(16,.88);
      relay(18);runways(21);star(24.92,185);chain(26.5,2,1,2);
      slingshot(30.5);relay(35.5,true);
      chain(39,2,2,2);ridge(43);relay(46.75);spike(49.5,3);pit(51,.87);
      runways(52.75);chain(58,2,1,3);relay(62,true);spike(65.5,2);
      dock(67);spike(71,3);pit(72.5);ramp(74);star(77.58,130);
      relay(79,true);dock(83);chain(87,2,2,1);relay(91);star(92.25,132);spike(94,3);
    }else{
      chain(2.5,2,1,2);spring(6.375);relay(8.5);dock(11.5);spike(15.5,3);
      runways(17.75);relay(23,true);star(25.08,181);
      chain(27,2,2,3);dock(30.75);relay(35,true);
      chain(38.5,3,2,3);pit(42.5,.9);ridge(44);spike(47.75,3);
      relay(49.25,true);ramp(52.75);chain(57.5,2,3,2);
      relay(61.5);pit(64,.86);runways(65.5);spike(70.75,3);
      dock(72.25);relay(76.25,true);ridge(79.75);chain(83.5,2,2,3);
      spike(87.5,3);relay(90,true);slingshot(93.75);star(97.12,189);
      ridge(98.75);chain(102.5,3,1,2);ramp(106.5);
      relay(111.5,true);star(113.58,181);dock(115.25);
    }
  }else if(startMode==='robot'){
    // Short arches punish holding the jets. Tall mesas and long ravines need thrust.
    const launch=(b,high)=>marks.push({...at(b,0),high});
    function arch(b){
      launch(b,false);spikes.push(at(b+.27,0));
      if(theme>0||b>24)spikes.push(at(b+.435,0));
      for(let k=0;k<4;k++)spikes.push({...at(b+.22+k*.2,134-6*theme),down:true});
    }
    function gulf(b){
      launch(b,true);gap(b+.19,b+1.12+.025*theme);
      for(let k=0;k<4;k++)spikes.push(at(b+.36+k*.2,0));
    }
    function mesa(b){
      launch(b,true);gap(b+.17,b+1.98);ledge(b+.74,b+2.05,94);
    }
    function ring(b){
      launch(b,true);gap(b+.17,b+2.01);
      orbs.push(at(b+.79,126));
    }
    function ferry(b){
      launch(b,true);gap(b+.19,b+3.62);
      ledge(b+.99,b+2.38,28);pad(b+2,28);
    }
    if(theme===0){
      arch(3);gulf(5);arch(7.5);mesa(9.5);gulf(13);arch(15.5);
      ferry(17.5);star(20.41,189);arch(22.5);gulf(24.5);ring(27);
      arch(30);arch(32);mesa(34);spring(37.5);
      gulf(40);ring(42.5);star(43.96,186);arch(45.5);gulf(47.5);
      slingshot(50);arch(55);mesa(57);gulf(60.5);arch(63);
      ring(65);ferry(68);arch(72.5);gulf(74.5);star(75.3,127);arch(77);
    }else if(theme===1){
      gulf(2.5);arch(4.5);arch(6.25);ring(8);mesa(11);star(11.8,127);
      arch(14.5);ferry(16.25);gulf(20.75);arch(23);mesa(24.75);
      ring(28);arch(31);gulf(32.75);arch(35);ring(36.75);
      slingshot(39.75);star(43.12,189);arch(44.75);gulf(46.5);
      gulf(48.75);arch(51);mesa(52.75);ring(56);arch(59);
      ferry(60.75);arch(65.25);gulf(67);arch(69.25);ring(71);
      mesa(74);arch(77.25);arch(79);ferry(80.75);gulf(85.25);
      ring(87.5);star(88.96,186);gulf(90.5);arch(92.75);arch(94.5);
    }else{
      arch(2.5);gulf(4.25);ring(6.25);arch(9);mesa(10.75);
      gulf(14);arch(16);arch(17.75);ferry(19.5);ring(23.75);star(25.21,186);
      gulf(26.5);arch(28.5);ring(30.25);mesa(33);arch(36.25);
      gulf(38);arch(40);arch(41.75);ferry(43.5);gulf(47.75);
      ring(49.75);arch(52.5);gulf(54.25);mesa(56.25);star(57.05,127);
      ring(59.5);arch(62.25);gulf(64);ferry(66);arch(70.25);
      mesa(72);gulf(75.25);arch(77.25);ring(79);arch(81.75);
      gulf(83.5);arch(85.5);gulf(87.25);ring(89.25);arch(92);
      slingshot(93.75);star(97.12,189);arch(98.5);mesa(100.25);
      ring(103.5);arch(106.25);ferry(108);gulf(112.25);arch(114.25);ring(116);
    }
  }else addMode(m,sections[0]);
  for(const a of [marks,spikes,gates,pads,orbs])a.sort((u,v)=>u.x-v.x);
  blocks.sort((u,v)=>u.l-v.l);holes.sort((u,v)=>u.l-v.l);
  placePortals(m,startMode);
  spaceExits(m,startMode);
  return m;
}
// Crossing a vertical portal changes which side of the route is the floor.
// Coordinates are measured from the active surface, so the portal preserves
// the player's actual screen height while reversing gravity and the controls.
function placePortals(m,form) {
  const ground=form==='cube'||form==='robot', i=m.theme;
  m.span=ground?203:191;
  const kinds=[
    ['up','down','left','right','up','down'],
    ['up','left','down','right','left','up','right','down'],
    ['up','left','down','right','up','left','right','down','left','up','down','right']
  ][i];
  const groundTimes=form==='cube'?[
    [9,21.625,28.75,39,52.46,60.21],
    [12,26.06,35,48.99,61.64,78.49,86.62,93.24],
    [10.72,16.91,26.22,30.59,34.38,43.78,52.43,63.68,75.85,88.86,98.2,111]
  ][i]:[
    [8.5,21.55,31,41.55,56.125,67.32],
    [10.4,20.34,32,44.3,55.63,66.25,78.4,89.83],
    [10,18.83,29.5,37.125,41,49.16,58.93,71.25,78.25,86.5,99.5,112]
  ][i];
  const beats=[
    [10,22,32,44,56,69],
    [10,21,32,44,56,67,78,90],
    [9,18,27,36,45,54,64,73,83,93,103,113]
  ][i];
  // Flight portals sit between slalom gates with space to correct the arc.
  const flightTimes={"ship":[
      [9.25,22.625,31.875,43.125,54.5,68.375],
      [10.5,20.75,33.375,44.375,56,66.625,78.375,89.125],
      [8.25,17.5,26.75,35.125,44.625,54.375,64,73.375,83.125,92.375,101.875,113.625]],
    "ufo":[
      [9.375,22.625,31.875,44.375,54.625,68.875],
      [10.5,21.125,31.375,44.375,56.75,67.125,78.125,88.375],
      [8.75,17.625,26.375,35.375,46,53.125,63.875,72.375,83.375,91.875,102.625,113.625]],
    "wave":[
      [9.5,21.5,32,44.125,55.125,70.625],
      [10.125,21.375,30.625,44.125,56,66.625,78.75,89.875],
      [10.625,18.75,26.625,35.875,44.375,54.75,64.125,72.625,82.625,92.25,102.625,113.375]]}[form]?.[i];
  if(flightTimes||ground){
    m.portals=kinds.map((kind,k)=>({
      x:Math.round((flightTimes||groundTimes)[k]/STEP)*STEP*D,kind,gravity:kind==='up'||kind==='down'
    }));
    return
  }
  // Gravity transfers for rolling and crawling need a clear lane between ceiling spikes.
  const gaps=[];
  for(let j=1;j<m.spikes.length;j++){
    const p=m.spikes[j-1],q=m.spikes[j],room=(q.x-p.x)/D;
    if(room>=.53)gaps.push({x:(p.x+q.x)/2,gravity:p.down&&q.down,room})
  }
  m.portals=kinds.map((kind,k)=>{
    const gravity=kind==='up'||kind==='down';
    const cost=z=>Math.abs(z.x/D-beats[k])-.75*z.room;
    const {x}=gaps.filter(z=>!gravity||z.gravity).sort((a,b)=>cost(a)-cost(b))[0];
    return {x:Math.round(x/D/STEP)*STEP*D,kind,gravity}
  });
}
// Extend only clear track on the exit side. Keep every obstacle group,
// including its stars and launch points, together on the same beat grid.
function spaceExits(m,form){
  if(m.gates.length){
    for(const p of m.portals){
      const exit=m.gates.find(q=>q.x>p.x);
      if(!exit)continue;
      const relief=p.gravity?6:4;
      exit.bottom=Math.max(8,exit.bottom-relief);
      exit.top=Math.min(183,exit.top+relief)
    }
    return
  }
  const walk=form==='cube'||form==='robot';
  const room=walk?(form==='cube'?[
    [.625,.75,.625,.75,1,.75],
    [1,.75,1,.625,.75,1,.75,.75],
    [.5,.25,.5,.75,.75,.625,.625,1,.5,.25,.75,.5]
  ]:[
    [.5,.625,.5,.5,.625,.875],
    [.875,.625,.75,.625,.5,.75,.5,.875],
    [.625,.5,.625,.5,.625,.375,.625,.625,.375,.625,.625,.625]
  ])[m.theme]:null;
  for(const [i,p] of m.portals.entries()){
    const b=p.x/D,extra=walk?room[i]:(p.gravity?.375:.625),dx=extra*D;
    for(const list of [m.marks,m.portals,m.spikes,m.orbs,m.pads,m.stars]){
      for(const q of list)if(q.x>p.x)q.x+=dx
    }
    for(const list of [m.holes,m.blocks])for(const a of list){
      if(a.l>p.x){a.l+=dx;a.r+=dx}
    }
    for(const chain of m.chains)if(chain.from>b){chain.from+=extra;chain.to+=extra}
    m.end+=extra;
  }
  m.sections[0].to=m.end
}
function crossPortal(s,portal,emit){
  const {kind,gravity}=portal;
  s.portalAt=s.b;s.lastPortal=kind;s.nextPortal++;
  if(!gravity){
    s.mirror=kind==='left'
  }else{
    s.inverted=kind==='up';
    const ground=s.form==='cube'||s.form==='robot';
    s.y=s.map.span-(ground?28:20)-s.y;
    s.v=-s.v;
    if(ground){
      // The portal gives an impulse toward the newly active surface.
      s.v=-280;s.air=1;s.jet=false;s.boost=false;s.ground=false;
      s.robotJump=false;s.transit=true;s.buffer=0;
    }else if(s.form==='spider'||s.form==='ball'){
      s.flip=false;s.flipX=s.x;s.flipAt=s.jumpAt=s.b;
      if(s.form==='spider'||s.y<=0){s.y=0;s.v=0;s.ground=true}
      else{s.v=-95;s.ground=false}
    }
  }
  emit('portal',kind)
}
const definitions=[['Sunset Run',120,80,0],['Frost Peak',132,96,1],['Ember Rift',150,120,2]];
const levels=definitions.map(d=>course(...d));
function enterForm(s,section){
  s.section=section;s.form=section.form;s.fly=s.form==='ship';s.flip=false;
  s.jet=false;s.ground=['cube','robot','ball','spider'].includes(s.form);s.air=s.ground?0:1;
  s.y=s.ground?0:70;s.v=0;s.buffer=0;s.boost=false;
  s.lastSwitch=s.b;s.jumpAt=-1;s.landAt=-1;
}
function makeRun(index,form='cube'){
  const map=form==='cube'?levels[index]:course(...definitions[index],form);
  const s={map,tick:0,b:0,x:0,hold:false,power:1,mask:0,dead:false,won:false,used:new Set()};
  s.inverted=false;s.mirror=false;s.transit=false;s.nextPortal=0;s.portalAt=-9;
  enterForm(s,map.sections[0]);
  return s;
}
function stepGround(s,emit){
  const robot=s.form==='robot';
  const {map:m,x,y:wasY,ground:wasGround}=s;
  const launch=m.pads.some(p=>Math.ceil(p.x/D/STEP-1e-7)===s.tick&&Math.abs(wasY-p.h)<12);
  const orb=s.buffer>0&&!wasGround?m.orbs.findIndex((o,i)=>!s.used.has(i)&&Math.hypot(x-o.x,wasY+14-o.h)<=31):-1;
  const ready=s.air<.09&&!s.boost&&!m.pads.some(p=>p.x>x&&p.x-x<48);
  if(launch||orb>=0||(ready&&(s.buffer>0||(!robot&&s.hold)))){
    s.jet=robot&&!launch&&orb<0;
    s.robotJump=s.jet;
    s.ground=false;s.v=launch?BOOST:s.jet?82+48*s.power:J;s.boost=launch;s.jumpAt=s.b;
    s.air=1;s.buffer=0;
    if(orb>=0)s.used.add(orb);
    emit(launch?'boost':orb>=0?'orb':'jump',orb);
  }
  // Start at speed and taper the jets early. Releasing trims the remaining
  // climb once, so feather taps stay small and lift never builds near the apex.
  const age=s.b-s.jumpAt;
  if(s.jet&&(!s.hold||age>=.5-1e-8||s.v<=0||s.transit))s.jet=false;
  if(s.robotJump&&!s.jet&&age<.5)s.v=Math.min(s.v,47+144*(age/.5)**2);
  let gravity=G;
  if(robot&&!s.transit){
    if(s.robotJump)gravity=900;
    else if(s.v<=0)gravity=s.boost?440:700;
  }
  // Counter the nonlinear relationship between launch speed and height:
  // a half-strength stylus hold should get close to a half-height jump.
  const accel=(s.jet?(age<.20?1310:820)*s.power**.4:0)-gravity;
  s.buffer=Math.max(0,s.buffer-STEP);
  s.y+=s.v*STEP+accel*STEP*STEP/2;s.v+=accel*STEP;
  let floor=m.holes.some(h=>x>h.l+10&&x<h.r-10)?-100:0;
  for(const block of m.blocks){
    if(x<=block.l-10||x>=block.r+9)continue;
    if(block.float&&s.y+25<block.h-16)continue;
    if(wasY<block.h-3)s.dead=true;
    floor=Math.max(floor,block.h);
  }
  if(s.y<-28)s.dead=true;
  s.ground=s.y<=floor&&s.v<=0&&wasY>=floor-3;
  if(s.ground){
    s.v=0;s.y=floor;s.air=0;s.boost=false;s.robotJump=false;
    if(!wasGround){s.landAt=s.b;emit('land')}
  }else s.air+=STEP;
  for(const q of m.spikes){
    const dx=Math.max(0,Math.abs(q.x-x)-9);
    if(dx>=11)continue;
    if(q.down?(s.y+25>q.h-22+dx*2&&s.y+3<q.h):(s.y+3<q.h+22-dx*2&&s.y+25>q.h))s.dead=true;
  }
}
function advance(s,emit){
  if(s.dead||s.won)return;
  const m=s.map;s.b=++s.tick*STEP;s.x=s.b*D;
  const groundForm=s.form==='cube'||s.form==='robot';
  const portal=m.portals[s.nextPortal];
  if(portal&&s.x+1e-7>=portal.x)crossPortal(s,portal,emit);
  if(groundForm)stepGround(s,emit);else stepMode(s,emit);
  if(s.ground)s.transit=false;
  m.stars.forEach((a,i)=>{
    if(!(s.mask&(1<<i))&&Math.hypot(s.x-a.x,s.y+(groundForm?14:10)-a.h)<24){
      s.mask|=1<<i;emit('star',i);
    }
  });
  if(s.dead)emit('crash');
  else if(s.b>=m.end){s.won=true;emit('win')}
}
