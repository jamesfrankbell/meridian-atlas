let scene=null, thumbs=[],sel=0,mode='menu',current=0,run=null,muted=false,areas=[],hot='',modeT=0,tries=0,pointerType='mouse';
const saveKey='flip.1';
const starters=['cube','ufo','spider','ship','wave','ball','robot'];
const starterColor=[ice,formColors.ufo,formColors.spider,'#88caff',formColors.wave,formColors.ball,formColors.robot];
const instructions=[
 'Tap to jump  •  Hold to chain jumps',
 'Tap again in midair to hop',
 'Tap to swap floor and ceiling',
 'Hold to climb  •  Release to dive',
 'Hold to zig up  •  Release to zag down',
 'Tap on a surface to reverse gravity',
 'Hold longer to jump higher'
];
let opening=0;
const book=starters.map(()=>levels.map(()=>({best:0,stars:0})));
try{
  const data=JSON.parse(localStorage.getItem(saveKey));
  if(data){
    for(let j=0;j<7;j++)for(let i=0;i<3;i++){
      const v=data.book?.[j]?.[i];
      if(v)book[j][i]={best:clamp(v.best|0,0,100),stars:v.stars&7}
    }
    opening=clamp(data.opening|0,0,6);muted=!!data.muted
  }
}catch(e){}
let records=book[opening];
function save(){try{localStorage.setItem(saveKey,JSON.stringify({book,muted,opening}))}catch(e){}}
function selectForm(i){
  opening=(i+7)%7;records=book[opening];save();
  document.querySelector('aside').textContent='Play as '+starters[opening]+'. '+instructions[opening]
}
function area(id,x,y,w,h,act){
  areas.push({id,x:R(x),y:R(y),w,h,act})
}
function icon(name,x,y,act){
  let hl=hot===name;
  area(name,x-4,y-4,32,32,act);
  panel(c,x,y,24,23,hl?gold:'#797abc',hl?'#4e376c':'#242050',2);
  let col=hl?gold:white;
  if(name==='sound'){
    poly(c,[x+5,y+9,x+8,y+9,x+12,y+5.5,x+12,y+17.5,x+8,y+14,x+5,y+14],col);
    if(muted){
      line(c,[x+15,y+9,x+20,y+14],'#ff8288',1.6);line(c,[x+15,y+14,x+20,y+9],'#ff8288',1.6)
    }else for(let i of [4.6,7.7]){
      c.beginPath();c.arc(x+11,y+11.5,i,-.76,.76);c.strokeStyle=col;c.lineWidth=1.4;c.stroke()
    }
  }else if(name==='screen'){
    for(let a of [-1,1])for(let b of [-1,1]){
      const u=x+12+a*6,v=y+11+b*5;
      box(c,u-(a===1?4:1),v-(b===1?1:0),5,2,col);
      box(c,u-1,v-(b===1?4:0),2,5,col)
    }
  }else if(name==='pause'){box(c,x+7,y+6,4,11,col);box(c,x+14,y+6,4,11,col)}
}
function options(play=false){
  icon('sound',W-70,13,toggleSound);icon(play?'pause':'screen',W-38,13,play?pause:fullscreen)
}
function menuScene(){
  const ground=portrait?Math.max(212,H*.425):H*.516;
  return {s:landscape(W,ground/.544,0,true),ground}
}
function menuBackdrop(){
  const {s,ground}=scene,mid=W/2;
  scenery(c,s,0,clock);
  grad(c,0,ground-30,W,30,[ink+'00',ink+'d8']);
  box(c,0,ground,W,H,ink);
  box(c,0,ground,W,1,'#8765c7');
  grad(c,0,ground+1,W,100,['#231747','#0d0b2d',ink]);
  const stacked=portrait&&W<475,spare=Math.max(0,ground-239);
  const scale=portrait?Math.min(1.09,(W-163)/172,stacked?.82+spare*.009:1.09):1.27;
  const y=portrait?(stacked?Math.min(30,11+spare*.16):23):H*.053;
  emblem(mid,y,scale);
  if(mid-121*scale>72)for(let side of [-1,1]){
    for(let j=0;j<3;j++){
      let x=mid+scale*side*(93+10*j),v=y+20*scale;
      c.globalAlpha=.86-.22*j;
      poly(c,[x-4,v-8,x+2,v-8,x+8,v,x+2,v+8,x-4,v+8,x+2,v],side<0?ice:gold)
    }
  }
  c.globalAlpha=1;
  for(let [px,py,size] of [[-86,42,3],[-45,-4,2],[73,-3,3],[86,28,2],[49,57,2]]){
    const xx=mid+scale*px,yy=y+scale*py;
    spark(c,xx,yy,size+sin(clock*3+px),gold);spark(c,xx,yy,size-1,white)
  }
}
function modePicker(){
  const mid=W/2,double=portrait&&W<475, gap=portrait?8:9;
  const bw=double?Math.min(83,(W-50)/4):Math.min(78,(W-8*gap)/7),
    h=double?Math.min(68,Math.floor((scene.ground-103)/2)):portrait?55:61;
  const topRow=scene.ground-h-9-(double?h+9:0),ly=topRow-19;
  bevel(c,mid-56,ly-3,112,15,'#160d3ba9',4);
  label(c,'CHOOSE MODE',mid,ly,1.07,white,'center',1,2.1);
  for(let k of [-1,1])spark(c,mid+50*k,ly+4,2,ice);
  for(let i=0;i<starters.length;i++){
    const chosen=opening===i,over=hot==='form'+i,co=starterColor[i];
    const y=topRow+(double&&i>=4?h+9:0);
    const x=mid-bw/2+(double?(i>=4?i-5:i-1.5):i-3)*(bw+gap),u=x+bw/2;
    const top=y-(chosen?2:over?1:0),ah=h+(chosen?2:0);
    area('form'+i,x-2,y-5,bw+4,h+10,()=>selectForm(i));
    if(chosen)glow(c,u,y+h/2,bw*.81,co+'5f');
    bevel(c,x-1,top-1,bw+2,ah+4,ink,8,ink,1.3);
    bevel(c,x,top,bw,ah,linear(c,top,ah,chosen?['#172048','#282257',co+'80']:['#23184a','#141337']),7,chosen||over?co:'#aba4e2',chosen?2:1);
    for(let k of [-1,1]){
      const xx=u+(bw/2-5)*k;
      box(c,xx,top+14,1,ah-36,chosen?co+'80':'#7468c783');
    }
    const cy=top+(ah-14)*.5+sin(clock*3+i*1.389)*(chosen?1.55:.9);
    glow(c,u,cy,ah*.48,co+(chosen?'66':'32'));
    const size=Math.min((ah-20)/38,bw/51);
    formIcon(c,u,cy,(chosen?1.02:.9)*size,starters[i],i===0?.20+.08*sin(clock*1.7):i===3?-.16:0,false,clock);
    label(c,starters[i],u,top+ah-14,1.24,chosen?co:white,'center',1,1.35);
    if(chosen){
      disc(c,x+bw-5,top+4,6,co,ink,1.3);
      line(c,[x+bw-8,top+4,x+bw-6,top+6,x+bw-2,top+2],ink,1.8)
    }
  }
  label(c,instructions[opening],mid,scene.ground+9,1.13,starterColor[opening],'center',1,1.27)
}
function thumbnail(i,w,h){
  const bg=landscape(w,h*1.22,i,false,true);
  return surface(w,h,g=>{
    scenery(g,bg,0,1.47);
    const p=bg.p,base=h-3;
    if(i===0){
      slab(g,0,base-3,w*.24,14,p);
      for(let a=0;a<2;a++)slab(g,w*(.4+a*.32),h*(.72-.14*a),w*.21,5,p);
      for(let a=0;a<2;a++){
        let x=w*(.326+a*.334),y=h*(.50-a*.16);
        glow(g,x,y,10,'#ff61c9dc');disc(g,x,y,4.5,null,'#ffaff4',.95);disc(g,x,y,2.8,'#ff79eb',white,.55);line(g,[x-1.6,y+.4,x,y-1,x+1.6,y+.4],ink,.78)
      }
    }else if(i===1){
      for(let a=0;a<4;a++){
        let x=w*(.082+a*.26),y=h-(a%2?10:5);
        slab(g,x,y,w*.125,h-y+1,p);
        for(let k=0;k<2;k++){
          const xx=x+4+k*7;
          poly(g,[xx-3.5,y,xx,y-7,xx+3.5,y],ink,white,.8)
        }
      }
      formIcon(g,w*.48,h*.515,.47,starters[opening])
    }else{
      for(let a=0;a<7;a++){
        let xx=w*(.06+a*.15),y=h-1;
        poly(g,[xx-6,y,xx,y-9-a%2*4,xx+6,y],ink,'#ff92a3',1)
      }
      formIcon(g,w*.52,h*.54,.54,starters[opening])
    }
  })
}
function card(i,x,y,w,h,narrow=false){
  const chosen=sel===i, p=palettes[i],rec=records[i];
  y-=chosen?3:0;
  let a=narrow?R(w*.355):w-6,v=narrow?h-6:h-44;
  area('level'+i,x-3,y-3,w+6,h+10,()=>start(i));
  if(chosen){
    glow(c,x+w/2,y+h*.5,w*.77,'#ffc2602d');
    bevel(c,x-4,y-4,w+8,h+10,'#ff9838',5);
    bevel(c,x-3,y-3,w+6,h+6,'#ffeb71',5)
  }
  panel(c,x,y,w,h,chosen?gold:'#6663a2',chosen?'#31234c':'#201d46',3);
  let key=a+'-'+v+'-'+opening;
  if(thumbs[i]?.key!==key)thumbs[i]={key,img:thumbnail(i,a,v)};
  c.drawImage(thumbs[i].img,x+3,y+3,a,v);
  if(!narrow)box(c,x+3,y+3+v,w-6,2,ink);
  bevel(c,x+8,y+8,22,14,'#131032e6',2);
  label(c,'0'+(i+1),x+19,y+11,1.13,white,'center',1,1,0);
  const badge=['HARD','EXPERT','EXTREME'][i],bc=['#ffe685','#7ef7ff','#ff8c97'][i],bw=width(badge,.87)+10;
  const bx=x+a-2-bw;
  bevel(c,bx,y+8,bw,13,ink+'eb',2);
  label(c,badge,bx+bw/2,y+11.2,.87,bc,'center',.6);
  let startX=narrow?x+a+12:x+9,ty=narrow?y+R(h/2)-14:y+v+10;
  let col=chosen?gold:white;
  const name=levels[i].name;
  const ns=Math.min(1.84,(x+w-startX-23)/width('SUNSET RUN'));
  label(c,name,startX,ty,ns,col,'left',2,1,ns===2?1:0);
  const u=x+w-17,cy=ty+6;
  poly(c,[u,cy-5,u+8,cy,u,cy+5],col);
  for(let k=0;k<3;k++)drawStar(c,startX+5+k*15,ty+20,1,!!(rec.stars&(1<<k)));
  label(c,'BEST '+rec.best+'%',x+w-10,ty+17,1,'#c9c7ec','right',1)
}
function keycap(x,y,ch){
  let w=width(ch)+10;
  bevel(c,x,y+1,w,14,'#585489',2);bevel(c,x,y,w,13,'#b0add5',2);bevel(c,x+1,y+1,w-2,11,'#2d295a',1);
  label(c,ch,x+w/2,y+3);return x+w
}
function menu(){
  menuBackdrop();options();modePicker();
  if(window.parent!==window){
    const col=hot==='atlas'?gold:white;
    area('atlas',11,41,62,20,backToAtlas);
    label(c,'< ATLAS',42,46,1,col,'center',1,1.4)
  }
  let got=records.reduce((n,r)=>n+count(r.stars),0);
  panel(c,14,13,56,23,'#797abc','#242050',2);
  drawStar(c,26,24,1);label(c,got+' / 9',50,21,1,white,'center',1);
  const size=portrait?Math.min(345,W-30):Math.min(166,F((W-68)/3));
  const gap=portrait?11:16,mid=W/2;
  const first=R(scene.ground+(portrait?53:38));
  const tall=portrait?Math.min(90,F((H-first-60)/3)):Math.min(98,R(H*.25));
  if(portrait)label(c,'SELECT LEVEL',mid,first-20,1.07,'#cac4f1','center',1,2.1);
  for(let i=0;i<3;i++)card(i,R(mid-size*.5+(portrait?0:(i-1)*(size+gap))),first+(portrait?i*(tall+gap):0),size,tall,portrait);
  const fy=R((H+first+(portrait?3*tall+2*gap:tall))/2)-5;
  if(pointerType==='touch'||portrait){
    label(c,'TAP A LEVEL TO PLAY',mid,fy+2,1,'#d3cbf9','center',1,2)
  }else{
    let end=keycap(mid-142,fy,'Q');end=keycap(end+3,fy,'E');
    label(c,'MODE',end+6,fy+3,1,'#d3cbf9','left',1);
    end=keycap(mid-45,fy,'<');end=keycap(end+3,fy,'>');
    label(c,'LEVEL',end+6,fy+3,1,'#d3cbf9','left',1);
    end=keycap(mid+55,fy,'SPACE');
    label(c,'PLAY',end+7,fy+3,1,'#d3cbf9','left',1)
  }
}
function count(mask){return (mask&1)+(mask>>1&1)+(mask>>2&1)}
