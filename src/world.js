let floorY=0,playerX=0,floorTile=null,fx=[],trail=[];
function setupWorld(){
  floorY=R(H*(portrait?.68:.75)); playerX=R(Math.min(W*.227,158));
  const h=H-floorY+2;
  floorTile=surface(480,h,g=>{
    slab(g,0,0,480,h,scene.p,true);
    grad(g,0,8,480,h,[ink+'00',ink+'a9',ink])
  });
  trail=[];
}
function strip(x,end,cam){
  let a=Math.max(0,x),b=Math.min(W,end);
  if(b<=a)return;
  const g=floorY,h=H-g+2;
  let l=a;
  while(l<b-.001){
    const off=((l+cam)%480+480)%480;
    const w=Math.min(480-off,b-l);
    c.drawImage(floorTile,off*res,0,w*res,floorTile.height,l,g,w+.15,h);
    l+=w
  }
  if(x>0)box(c,x-1,g,1,H-g,white);
  if(end<W)box(c,end-1,g,1,H-g,white)
}
function chevron(x,y,col,scale=1){
  line(c,[x-3*scale,y+2.5*scale,x,y,x+3*scale,y+2.5*scale],col,1.43*scale)
}
// Keep instructions upright even when the terrain is on the ceiling or runs left.
function fieldLabel(text,x,y,col,shadow=0){
  const matrix=c.getTransform();
  c.save();c.translate(x,y+4);c.scale(matrix.a<0?-1:1,matrix.d<0?-1:1);
  label(c,text,0,-4,1,col,'center',shadow);c.restore()
}
function sign(x,y,str,col=white){
  const w=width(str)+14;
  bevel(c,x-w/2-1,y-1,w+2,17,ink,3);bevel(c,x-w/2,y,w,15,'#27204c',2);
  fieldLabel(str,x,y+4,col,1)
}
function jumpOrb(s,a,i,cam,t,beat){
  const x=a.x-cam,y=floorY-a.h,used=s.used.has(i);
  if(x<-52||x>W+52)return;
  const dist=Math.hypot(a.x-s.x,a.h-s.y-14),hot=dist<30;
  const col='#ff80ec',r=hot?28:19+beat*4;
  if(used){
    const d=clamp((s.x-a.x+30)/112,0,1);
    c.globalAlpha=1-d;disc(c,x,y,20+28*d,null,col,2-d);c.globalAlpha=1;return
  }
  glow(c,x,y,48+beat*8,'#ff5fd7bd');
  disc(c,x,y,r,null,hot?white:col,1.6);
  for(let j=0;j<4;j++){
    let a=t*3.5+j*PI/2;
    spark(c,x+cos(a)*r,y+sin(a)*r,3,white)
  }
  disc(c,x,y,13,ink,white,1.5);
  disc(c,x,y,10.6,linear(c,y-10,21,['#ffe5fb',col,'#ec2b85']));
  chevron(x,y-3,ink,1.95);chevron(x,y+1,ink,1.95);
  sign(x,y-43,'TAP',col);
}
function floatingSlab(x,y,w,p,beat){
  const col='#88ffde';
  bevel(c,x,y,w,16,linear(c,y,16,[p.panel,ink]),3,ink,2.6);
  bevel(c,x,y,w,16,null,3,col,1.1);
  box(c,x+2,y,w-4,2.3,white);box(c,x+2,y+2,w-4,1.3,col);
  for(let u=8;u<w-5;u+=12){
    poly(c,[x+u-3,y+11,x+u,y+6,x+u+3,y+6,x+u,y+11],col+'56')
  }
  for(let u of [x+6,x+w-6]){
    glow(c,u,y+16,10+beat*3,col+'99');
    disc(c,u,y+9,2,col,ink,1);disc(c,u,y+9,.9,white)
  }
}
function finish(x,t){
  glow(c,x,floorY-45,81,'#ffe14277');
  box(c,x-3,floorY-103,6,103,ink);box(c,x-1,floorY-101,2,101,white);
  for(let j=0;j<9;j++){
    let y=floorY-99+R(sin(j*.68+t*5)*1.8);
    for(let k=0;k<5;k++)box(c,x+2+5*j,y+5*k,5,5,(j+k)%2?white:ink)
  }
  drawStar(c,x,floorY-108,1,true,true);
  for(let j=0;j<14;j++){let y=floorY-(t*65+j*7)%98;spark(c,x+sin(j*27)*9,y,1,gold)}
}
function stage(s,cam,t){
  let g=floorY,m=s.map,p=scene.p,beat=pow(1-s.b%1,3);
  const overhead=2*g-m.span-H;
  if(overhead>0)box(c,0,H-.5,W,overhead+1,ink);

  grad(c,0,g-90,W,130,['#150f3200','#190e3446','#2710387e']);
  let start=-5;
  for(let hole of m.holes){
    let l=R(hole.l)-cam,r=R(hole.r)-cam;
    if(l>W)break;
    if(r>0){
      strip(start,l,cam);
      if(s.form==='robot'&&m.spikes.some(q=>!q.down&&q.x>hole.l&&q.x<hole.r)){
        const inset=12,span=r-l-inset*2;
        grad(c,l+inset,g+3,span,38,['#ff397961','#ff397900']);
        bevel(c,l+inset,g-1,span,9,ink,2,'#ff4a87',1);
        for(let u=l+inset+5;u<r-inset-7;u+=9){
          poly(c,[u,g+6,u+3,g+1,u+6,g+1,u+3,g+6],'#ff5185')
        }
      }
      grad(c,l,g+21,r-l,H-g-20,['#3d143700','#ff334eb2','#ff7748']);
      for(let j=0;j<12;j++){
        let y=g+14+((j*33-t*36)%83+83)%83;
        box(c,l+6+((j*23)%(r-l-12)),y,2,2,'#ffbf65')
      }
    }
    start=r
  }
  strip(start,W+2,cam);
  if(s.form!=='cube'&&s.form!=='robot'){
    const right=Math.min(W,m.end*D-cam),top=g-191,col=formColors[s.form];
    grad(c,0,0,right,top,[ink+'21',p.base+'f3']);
    grad(c,0,top,right,191,[col+'2a',ink+'22',col+'25']);
    box(c,0,top-3,right,3,col);
    box(c,0,top-1.3,right,1.3,white);
    for(let u=Math.ceil(cam/30)*30-cam;u<right-4;u+=30){
      box(c,u,top-8,4,2,col)
    }
  }
  for(let b of m.blocks){
    let x=R(b.l)-cam,w=R(b.r-b.l),y=g-b.h;
    if(x+w<-5||x>W+5)continue;
    if(b.float){floatingSlab(x,y,w,p,beat);continue}
    box(c,x-1.4,y-1.4,w+2.8,b.h+1,ink);
    slab(c,x,y,w,b.h,p);
  }
  for(const mark of m.marks){
    const x=mark.x-cam;
    if(x<-150||x>W+26)continue;
    const y=g-mark.h,near=abs(x-playerX)<26;
    const yy=y+(m.blocks.some(b=>b.float&&b.h===mark.h&&b.l<mark.x&&b.r>mark.x)?3:8);
    if(s.form==='robot'){
      const col=mark.high?gold:ice;
      const mw=mark.high?38:32;
      bevel(c,x-mw/2,yy,mw,15,ink,3,col,near?1.7:.8);
      fieldLabel(mark.high?'HOLD':'TAP',x,yy+4,col);
      if(!mark.high){
        // Group the four ceiling teeth into a single suspended arch.
        const dx=x+.22*D-12,dy=g-(134-6*m.theme);
        floatingSlab(dx-1,dy-16,98,p,beat);
        for(const a of [dx+11,dx+85]){
          line(c,[a,dy-16,a,dy-21],ink,4);
          line(c,[a,dy-16,a,dy-21],ice,1.6)
        }
      }
    }else{
      bevel(c,x-10,yy,20,14,ink,3,near?gold:p.line,.8);chevron(x,yy+4,near?gold:white,2)
    }
    if(near)glow(c,x,y,25,'#fff68483')
  }
  for(let a of m.spikes){
    let x=R(a.x)-cam,y=g-a.h;
    if(x<-16||x>W+16)continue;
    let d=a.down?-1:1;glow(c,x,y-d*7,23,'#ff325055');needle(x,y,d)
  }
  for(let a of m.pads){
    const x=a.x-cam,base=g-a.h;if(x<-40||x>W+40)continue;
    const y=base-7-R(beat*2);
    glow(c,x,base-10,43,'#ffdb50cf');
    bevel(c,x-18,base-9,36,11,ink,2);
    for(let j=-2;j<=2;j++)box(c,x+j*6-1,base-8,3,8,'#ee8138');
    bevel(c,x-19,y-2,38,8,ink,2);bevel(c,x-17,y,34,4,gold,1);
    box(c,x-14,y,28,1.3,white);
    for(let j=0;j<2;j++){
      let yy=y-13-j*9-R(beat*3);
      chevron(x,yy-2,ink,2);chevron(x,yy,ink,2);chevron(x,yy-1,gold,2)
    }
    for(let j=0;j<6;j++){
      const f=(t*1.6+j*.23)%1;
      c.globalAlpha=1-f;spark(c,x+(j%2?1:-1)*(12+j*1.3),base-8-31*f,2.3,gold)
    }
    c.globalAlpha=1;sign(x,base+12,'AUTO',gold)
  }
  m.orbs.forEach((a,i)=>jumpOrb(s,a,i,cam,t,beat));
  for(let gate of m.gates){
    const x=R(gate.x)-cam;if(x<-28||x>W+28)continue;
    for(let d of [-1,1]){
      const point=d===1?g-gate.bottom:g-gate.top;
      const limit=d===1?g:g-191;
      const depth=abs(limit-point);
      if(depth<4)continue;
      const n=Math.min(19,depth-2);
      const y=point+d*n,v=d===1?y:limit,len=depth-n;
      if(len>3)slab(c,x-17,v,34,len,p);
      for(let k=-1;k<=1;k++)needle(x+11*k,y+d,d,k?n*.71+1:n+1,6);
      bevel(c,x-19,y-2,38,5,ink,1.5);box(c,x-17,y-.5,34,2.5,'#fe4460');
      box(c,x-16,y-.5,32,.8,'#ffbb92')
    }
    let y=g-(gate.bottom+gate.top)/2;
    line(c,[x-3,y-5,x+2,y,x-3,y+5],'#cfffffbc',1.65)
  }
  m.stars.forEach((a,i)=>{
    let x=R(a.x)-cam, y=R(g-a.h+sin(i+t*6)*2);
    if(x<-20||x>W+20||(s.mask&(1<<i)))return;
    drawStar(c,x,y,2,true,true);
    spark(c,x-12,y+7,R(1.3+sin(t*7)),white)
  });
  if(m.end*D-cam<=W+24)finish(m.end*D-cam,t);
}
function burst(x,y,colors,n,force=1,gravity=160){
  for(let i=0;i<n;i++){
    const a=Math.random()*PI*2,u=(20+Math.random()*74)*force;
    fx.push({x,y,dx:cos(a)*u,dy:sin(a)*u-35,age:0,life:.29+Math.random()*.43,
      col:colors[i%colors.length],size:1+Math.random()*3,gravity})
  }
}
function particles(cam,dt){
  for(let q of fx){
    q.age+=dt; q.x+=q.dx*dt;q.y+=q.dy*dt;q.dy+=q.gravity*dt;
    let a=1-q.age/q.life;
    if(a<=0)continue;
    c.globalAlpha=clamp(a*2,0,1);let size=C(q.size*a);
    box(c,q.x-cam,q.y,size,size,q.col)
  }
  fx=fx.filter(q=>q.age<q.life);c.globalAlpha=1
}
function zap(s,cam,t){
  const age=s.b-s.flipAt;
  if(!(age>=0&&age<.52))return;
  const fade=1-age/.52,x=s.flipX-cam,col=formColors.spider;
  c.save();c.globalAlpha=fade;
  const path=[x,floorY];
  for(let i=1;i<13;i++)path.push(x+sin(i*31+t*50)*8*fade,floorY-i*191/13);
  path.push(x,floorY-191);
  line(c,path,col+'55',16*fade);line(c,path,col,5*fade);line(c,path,white,2*fade);
  for(let h of [0,191]){
    glow(c,x,floorY-h,33,col);spark(c,x,floorY-h,12*fade,white)
  }
  c.restore()
}
function waveTrail(cam){
  if(trail.length<2)return;
  const knots=[];
  for(let i=0;i<trail.length;i++){
    const b=trail[i],a=trail[i-1];
    if(a&&a.slope!==b.slope){
      // Intersect the two diagonals, preserving a sharp corner at sub-frame input times.
      const dx=(b.y-a.y-b.slope*(b.x-a.x))/(a.slope-b.slope);
      if(dx>0&&dx<b.x-a.x)knots.push(a.x+dx-cam,a.y+a.slope*dx)
    }
    knots.push(b.x-cam,b.y)
  }
  c.save();c.lineJoin='miter';c.miterLimit=2;
  const len=Math.min(158,playerX);
  for(let [w,col] of [[12,'#55ee7944'],[7,'#16355dcc'],[5.4,'#8cff4a'],[2.4,'#ffffed']]){
    const grad=c.createLinearGradient(playerX-len,0,playerX,0);
    grad.addColorStop(0,col.slice(0,7)+'00');grad.addColorStop(.6,col);grad.addColorStop(1,col);
    line(c,knots,grad,w)
  }
  c.restore()
}
function runner(s,cam,t){
  const robot=s.form==='robot',wave=s.form==='wave',ball=s.form==='ball';
  const x=playerX,y=floorY-s.y-(s.form==='cube'||robot?14:10);
  if(s.dead)return;
  const col=formColors[s.form],spider=s.form==='spider',ufo=s.form==='ufo';
  if(mode==='play'&&(!trail.length||s.x>trail[trail.length-1].x+1)){
    const prev=trail[trail.length-1];
    const spin=ball&&prev?prev.spin+(s.x-prev.x)/10*(s.flip?-1:1):0;
    trail.push({x:s.x,y,f:s.fly||s.boost||s.jet,form:s.form,flip:s.flip,slope:-s.v/D,spin})
  }
  trail=trail.filter(z=>s.x-z.x<(wave?170:z.f?112:79));
  if(wave)waveTrail(cam);
  else for(let i=1;i<trail.length;i++){
    let a=trail[i-1],b=trail[i],u=i/trail.length;
    if(spider&&a.flip!==b.flip)continue;
    const hues=ball?['#ff6d56','#ffaf53','#fff4a5','#ffa435']:
      robot?['#43c2ff','#c2fcff','#ffd258','#fd734d']:
      b.form==='spider'?['#934dff','#ff54bf','#ffeafe','#ff84ef']:
      b.form==='ufo'?['#44ffff','#97ffcc','#fdffc8','#21e5cf']:['#4bb4ff','#64fffd','#fff557','#ff5ca3'];
    c.globalAlpha=u*.88;
    for(let j=0;j<4;j++){
      const dy=(j-1.5)*(1.3+u*2);
      line(c,[a.x-cam,a.y+dy,b.x-cam+.7,b.y+dy],hues[j],1.6+u*1.52)
    }
    if(i%3===0)box(c,b.x-cam,b.y+(i%2?1:-1)*(9+sin(i*7)*3),2,2,white)
  }
  c.globalAlpha=1;
  if(spider)zap(s,cam,t);
  if(s.ground&&(!wave&&!s.fly&&!ufo)){
    const contact=ball?7:14;
    box(c,x-contact,floorY-s.y-(s.flip?20:0),2*contact,2,white)
  }
  if(ball&&s.flipAt!==undefined){
    const dt=s.b-s.flipAt;
    if(dt<.55){
      const v=1-dt/.55;
      c.save();c.globalAlpha=v;
      const fy=floorY-(s.flip?10:181);
      disc(c,s.flipX-cam,fy,8+dt*32,null,col,2.7*v);
      c.restore()
    }
  }
  glow(c,x,y,36,s.boost?'#ffd34399':s.form==='cube'?'#2dffff7c':col+'ac');
  if(ufo&&s.b-s.jumpAt<.32){
    const age=(s.b-s.jumpAt)/.32;
    c.save();c.translate(x,y+8+age*7);c.scale(1,.3);c.globalAlpha=1-age;
    disc(c,0,0,11+11*age,null,col,3);c.restore()
  }
  // Spin by half a turn on a regular jump. Longer pad launches make a full turn.
  let angle=0;
  if(wave)angle=-Math.atan2(s.v,D);
  else if(ball)angle=trail[trail.length-1]?.spin||0;
  else if(robot)angle=s.ground?0:clamp(-s.v/1650,-.14,.1);
  else if(s.fly)angle=-Math.atan2(s.v,D)*.85;
  else if(ufo)angle=clamp(-s.v/645,-.22,.19);
  else if(!s.ground){
    const jump=s.jumpAt>s.landAt&&s.jumpAt>=0&&s.jumpAt>(s.lastSwitch??-1);
    const elapsed=s.b-(jump?s.jumpAt:Math.max(s.landAt,0));
    const turn=s.boost?2*PI:PI;
    const flight=2*(s.boost?BOOST:J)/G;
    angle=jump?turn*elapsed/flight:0;
    if(s.v<0){
      let surface=s.map.blocks.find(a=>a.l-10<s.x&&a.r+9>s.x)?.h||0,remaining=s.y-surface;
      if(remaining<22){
        const nearest=R(angle/(PI/2))*(PI/2);
        angle=nearest+(angle-nearest)*clamp(remaining/22,0,1)
      }
    }
  }
  formIcon(c,x,y,wave?.71:ball?.735:1,s.form,angle,spider&&s.flip,t,s)
}
function percent(s){return F(s.b/s.map.end*100)}
function hud(s){
  const m=s.map,barWidth=R(Math.min(W*.33,199)),x=R((W-barWidth)/2),p=scene.p;
  if(mode==='play')options(true);
  if(!portrait){
    label(c,'0'+(current+1)+'  '+m.name,15,15,1,white,'left',1,2);
    for(let i=0;i<3;i++)drawStar(c,21+i*17,33,1,!!(s.mask&(1<<i)))
  }else for(let i=0;i<3;i++)drawStar(c,17+i*16,24,1,!!(s.mask&(1<<i)));
  bevel(c,x-2,17,barWidth+4,11,ink,3);
  bevel(c,x,19,barWidth,7,'#474373',2);
  // Distance markers correspond to the three collectible stars.
  const accent=formColors[s.form];
  if(!portrait)label(c,s.form,69,29,1,accent,'left',1,1.6);
  const done=R(barWidth*s.b/m.end);
  if(done>1){
    box(c,x+1,20,done-1,5,p.accent);box(c,x+1,20,done-1,2,'#fffac7');
    box(c,x+done-1,19,2,7,white)
  }
  for(let i=0;i<m.stars.length;i++){
    const u=x+barWidth*m.stars[i].x/(m.end*D);
    poly(c,[u,18,u+3,22.5,u,27,u-3,22.5],s.mask&(1<<i)?gold:white,ink,.7)
  }
  label(c,percent(s)+'%',W/2,31,1,white,'center',1);
  if(mode!=='play')return;
  let hint='',color=white;
  if(s.b<2.3){
    const str=portrait?m.name:'ATTEMPT '+tries;
    label(c,str,W/2,Math.min(floorY-220,Math.max(48,R(H*.143))),1.55,white,'center',2,1,1)
  }
  if(s.b<8)hint=pointerType==='touch'?'TAP AT THE ARROW TO JUMP':'CLICK OR PRESS SPACE AT THE ARROW';
  else if(current===0&&s.b<15)hint='JUMP AT THE WHITE ARROWS';
  if(s.form==='robot'){
    hint='SHORT PRESS TO HOP   •   HOLD TO GO HIGH';color=gold
  }
  if(m.chains.some(a=>s.b>a.from-1.55&&s.b<a.to+.26)){
    hint='HOLD FROM THE FIRST ARROW';color=ice
  }
  if(m.pads.some(a=>a.x-s.x<1.6*D&&a.x>s.x-23)){
    hint='PADS LAUNCH YOU AUTOMATICALLY';color=gold
  }
  if(m.orbs.some((a,i)=>a.x-s.x<2.1*D&&a.x>s.x-20&&!s.used.has(i))){
    hint=s.form==='robot'?'HOLD, RELEASE, THEN TAP THE ORB':'JUMP THEN TAP EACH PINK ORB';color='#ff9fe9'
  }
  const tips={spider:'TAP TO SWITCH SURFACES',ufo:'TAP TO HOP IN MIDAIR',
    ship:'HOLD TO RISE, RELEASE TO FALL',wave:'HOLD TO GO UP, RELEASE TO GO DOWN',ball:'TAP ON A SURFACE TO FLIP GRAVITY'};
  if(tips[s.form]){
    hint=s.form+'   •   '+tips[s.form];color=accent
  }
  if(s.inverted&&tips[s.form]){
    hint={ship:'HOLD TO DIVE   •   RELEASE TO RISE',ufo:'TAP TO HOP DOWN',wave:'HOLD TO GO DOWN   •   RELEASE TO GO UP'}[s.form]||hint
  }
  if(s.inverted&&hint.includes('WHITE ARROWS'))hint='JUMP DOWN AT THE ARROWS';
  const next=m.portals[s.nextPortal],prev=m.portals[s.nextPortal-1];
  const lead=1.28*m.bpm/60,remaining=next?(next.x-s.x)/D:Infinity;
  const y=floorY+R((H-floorY)*.59);
  if(prev&&s.b-s.portalAt<.58)gateCue(s,prev,y,0);
  else if(remaining<=lead)gateCue(s,next,y,remaining/lead);
  else if(hint)sign(W/2,y-7,hint,color)
}
function gateCue(s,p,y,remaining){
  const col=portalColor(p.kind),isUp=p.kind==='up';
  const where={up:'Gravity up',down:'Gravity down',left:'Moving left',right:'Moving right'}[p.kind];
  const how=p.gravity?({
    cube:isUp?'Jump down':'Jump up',robot:isUp?'Jump down':'Jump up',
    ship:isUp?'Hold to dive':'Hold to rise',wave:isUp?'Hold to dive':'Hold to rise',
    ufo:isUp?'Tap to dive':'Tap to rise',spider:'Auto flip',ball:'Auto flip'
  })[s.form]:'Same controls';
  const text=(remaining>0?'Next   /   ':'')+where+'   •   '+how;
  const size=Math.min(1.04,(W-54)/width(text));
  const w=Math.max(166,width(text,size)+28),x=W/2-w/2;
  bevel(c,x,y-12,w,25,'#0d0d2eeb',5,col,1.2);
  label(c,text,W/2,y-5,size,white,'center',1);
  if(remaining>0){
    box(c,x+6,y+8,w-12,2,col+'44');
    box(c,x+6,y+8,(w-12)*(1-remaining),2,col)
  }else box(c,x+6,y+8,w-12,2,col)
}
function reflectWorld(){
  if(run.mirror){c.translate(W,0);c.scale(-1,1)}
}
function reflectGravity(){
  c.translate(0,2*floorY-run.map.span);c.scale(1,-1)
}
// Reach the middle on the exact frame a mirror opens. The runner stays
// continuous in screen space, while the background reverses without a cut.
function framing(s,w){
  const base=Math.min(w*.227,158),travel=w/2-base;
  const span=Math.max(D*1.65,travel*1.9);
  let nearest=span,sky=s.x;
  for(const p of s.map.portals){
    if(p.gravity)continue;
    const dist=s.x-p.x;
    nearest=Math.min(nearest,abs(dist));
    if(dist>0)sky+=(p.kind==='left'?-2:2)*dist
  }
  const a=nearest/span;
  return [w/2-travel*a*a*(3-2*a),sky]
}
function exitGuide(s,p,x,dx){
  if(dx>W||dx<-.9*D)return;
  const m=s.map,col=portalColor(p.kind),dir=s.mirror?-1:1;
  c.save();
  c.globalAlpha=clamp((dx+.9*D)/(.56*D),0,1);
  if(m.gates.length){
    // Point to the centre of the first opening beyond the portal.
    const gate=m.gates.find(g=>g.x>p.x);
    if(gate){
      const offset=gate.x-p.x,xx=x+dir*offset;
      const up=p.gravity?p.kind==='up':s.inverted;
      const h=(gate.top+gate.bottom)/2;
      const yy=floorY-(up?m.span-h:h);
      if(xx>0&&xx<W){
        disc(c,xx,yy,10,'#100d2ccd',col,1.5);
        line(c,[xx-2*dir,yy-4,xx+3*dir,yy,xx-2*dir,yy+4],white,1.8)
      }
    }
  }else if(p.gravity){
    const up=p.kind==='up',dest=floorY-(up?m.span:0);
    const walk=s.form==='cube'||s.form==='robot';
    // This path uses the same impulse as the physics update, ending at
    // the first contact point on the new surface.
    if(walk){
      for(let j=1;j<=10;j++){
        const b=j*.045,dy=14+280*b+G*b*b*.5;
        const xx=x+dir*D*b,yy=up?floorY-dy:floorY-m.span+dy;
        if(j<5)continue;
        disc(c,xx,yy,2.1,col,ink,.8)
      }
    }
    const at=x+dir*(walk?58:s.form==='ball'?78:21);
    line(c,[at-19,dest,at+19,dest],ink,6);
    line(c,[at-18,dest,at+18,dest],col,4);
    line(c,[at-12,dest,at+12,dest],white,1.2)
  }
  c.restore()
}
function track(cam,t,sky){
  const s=run,span=s.map.span;
  scenery(c,scene,sky,t,pow(1-s.b%1,3));
  c.save();reflectWorld();
  let l=0,up=false;
  function paintSlice(r){
    if(r<=l)return;
    c.save();c.beginPath();c.rect(l,0,r-l+.25,H);c.clip();
    if(up)reflectGravity();
    stage(s,cam,t);
    c.restore();l=r
  }
  for(const gate of s.map.portals){
    if(!gate.gravity)continue;
    const x=gate.x-cam;
    if(x>=W)break;
    if(x>0)paintSlice(x);
    up=gate.kind==='up'
  }
  paintSlice(W);
  c.restore();
  for(const gate of s.map.portals){
    const sx=gate.x-cam,dx=gate.x-s.x;
    if(sx<-48||sx>W+48)continue;
    const x=s.mirror?W-sx:sx;
    exitGuide(s,gate,x,dx);
    portalArt(x,floorY-span/2,span,gate.kind,t,dx<=0,s.mirror,dx)
  }
}
function world(dt){
  const [anchor,sky]=framing(run,W);
  playerX=anchor;
  const cam=run.x-anchor,t=run.b*60/run.map.bpm;
  track(cam,t,sky);
  c.save();reflectWorld();if(run.inverted)reflectGravity();
  runner(run,cam,t);particles(cam,mode==='pause'?0:dt);
  c.restore();
  hud(run)
}
