const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
let W,H,portrait,clock=0,res=2;
const {sin,cos,round:R,floor:F,ceil:C,abs,sqrt,pow,PI}=Math;
const ink='#080925',navy='#171643',white='#f8ffff',gold='#ffe652',ice='#60fffe';
const palettes=[
 {top:'#0d0c36',sky:'#3d1e98',mist:'#ba47cb',low:'#fd6ba0',sun:'#ffe697',line:'#b880ff',accent:'#76fffb',hot:'#ff54c8',base:'#211458',panel:'#271b62'},
 {top:'#041331',sky:'#073e97',mist:'#0389d6',low:'#45eccb',sun:'#a3fffd',line:'#61dffc',accent:'#6efff1',hot:'#4ea6ff',base:'#082061',panel:'#0b3474'},
 {top:'#210b39',sky:'#721752',mist:'#d12f59',low:'#ff8348',sun:'#ffe572',line:'#ff8a83',accent:'#ffb44e',hot:'#ff407c',base:'#401243',panel:'#601949'}
];
function random(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function surface(w,h,paint,z=res){
  const a=document.createElement('canvas');a.width=R(w*z);a.height=R(h*z);
  const g=a.getContext('2d');g.scale(z,z);g.lineJoin='round';paint(g);return a
}
function box(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function linear(g,y,h,colors){
  const z=g.createLinearGradient(0,y,0,y+h);colors.forEach((col,i)=>z.addColorStop(i/(colors.length-1),col));return z
}
function grad(g,x,y,w,h,cols){box(g,x,y,w,h,linear(g,y,h,cols))}
function glow(g,x,y,r,col){
  const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(1,col.slice(0,7)+'00');box(g,x-r,y-r,r*2,r*2,z)
}
function poly(g,pts,fill,stroke,w=1,loop=true){
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  if(loop)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function line(g,pts,col,w=1){poly(g,pts,null,col,w,false)}
function disc(g,x,y,r,fill,edge,w=1){
  g.beginPath();g.arc(x,y,r,0,PI*2);
  if(fill){g.fillStyle=fill;g.fill()}
  if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
}
function bevel(g,x,y,w,h,col,k=2,edge=null,lw=1){
  poly(g,[x+k,y,x+w-k,y,x+w,y+k,x+w,y+h-k,x+w-k,y+h,x+k,y+h,x,y+h-k,x,y+k],col,edge,lw)
}
function spark(g,x,y,s,col){
  poly(g,[x,y-1.4*s,x+s*.22,y-s*.22,x+s,y,x+s*.22,y+s*.22,x,y+1.4*s,x-s*.22,y+s*.22,x-s,y,x-s*.22,y-s*.22],col)
}
function landscape(w,h,theme,menu=false,mini=false){
  const p=palettes[theme],rnd=random(411+theme),horizon=h*(menu?.635:.735),sx=w*(menu?.725:.722),sy=horizon*(menu?.69:.60);
  const r=horizon*(menu?.188:.212), z=mini?2:res;
  const sky=surface(w,h,g=>{
    grad(g,0,0,w,horizon,[p.top,p.sky,p.mist,p.low]);box(g,0,horizon-1,w,h-horizon+1,p.base);
    glow(g,sx,sy,horizon*.9,p.low+'ac');
    const u=R(h/8);
    for(let k=-1;k<w/u+2;k++){
      for(let j=-1;j<horizon/u+1;j++){
        let a=k*u,b=j*u;
        let alpha=rnd()>.5?'0c':'09';
        poly(g,[a,b,a+u,b,a,b+u],(rnd()>.5?white:ink)+alpha);
        if(rnd()<.22)poly(g,[a+u,b,a+u,b+u,a,b+u],white+'0c');
      }
    }
    for(let k=0;k<w*h/560;k++){
      let x=rnd()*w,y=rnd()*horizon;
      disc(g,x,y,.2+rnd()*.65,rnd()>.5?'#f5ffffae':'#fff3f573')
    }
    glow(g,sx,sy,r*2.8,p.sun+'55');glow(g,sx,sy,r*1.34,p.sun+'88');
    for(let i=1;i<4;i++)disc(g,sx,sy,r*(1.1+i*.19),null,p.sun+(i===1?'51':'25'),i===2?1.3:.55);
    g.save();disc(g,sx,sy,r);g.clip();
    const tone=linear(g,sy-r,2*r,[p.sun,theme===1?'#62fcff':'#ffb45a',p.low]);
    box(g,sx-r,sy-r,2*r,r*.92,tone);
    for(let i=0;i<10;i++)box(g,sx-r,sy+r*(i*.114-.06),r*2,r*(.098-.007*i),tone);
    g.restore();
    for(let i=0;i<14;i++){
      const x=rnd()*w,y=rnd()*.73*horizon;
      line(g,[x,y,x+w*rnd()*.09,y],white+'21',.6)
    }
  },z);
  const layers=[];
  for(let i=0;i<3;i++){
    let n=R(w/(h*[.25,.19,.15][i]))+3,v=w/n;
    layers.push(surface(w,h,g=>{
      const pts=[];
      for(let j=0;j<n;j++){
        let a=(.42+rnd()*.7)*[.4,.27,.16][i]*horizon;
        pts.push([j*v,horizon-a,(.5+rnd()*.44)*v,horizon-a*(.2+rnd()*.51)])
      }
      for(let j=0;j<n;j++){
        let [x,y,dx,dy]=pts[j],right=x+v,ry=pts[(j+1)%n][1],by=horizon+2;
        const col=[p.sky,p.base,ink][i],alpha=['77','aa','c4'][i];
        const a=x+dx;
        poly(g,[x,y,a,dy,right,ry,right,by,x,by],linear(g,y,by-y,[col+alpha,col]));
        poly(g,[x,y,a,dy,x+v*.35,by],p.line+(i===2?'1a':'33'));
        poly(g,[x,y,x+v*.35,by,x,by],ink+'20');
        line(g,[x,y,a,dy,right,ry],p.line+(i===2?'9b':'6f'),.7);
        line(g,[x,y,x+v*.35,by,a,dy],p.line+'57',.5);
        if(i===1)line(g,[a,dy,right,by,right,ry],p.line+'45',.45)
      }
      box(g,0,horizon,w,h-horizon,p.base)
    },z))
  }
  return {sky,layers,sx,sy,horizon,p,w,h,r,theme}
}
function scenery(g,s,d,t,pulse=0){
  const {w,h,sky,layers,sx,sy,horizon,p,r}=s;
  g.drawImage(sky,0,0,w,h);
  let rnd=random(401);
  for(let i=0;i<24;i++){
    let x=((rnd()*w-d*.03)%w+w)%w,y=rnd()*horizon*.9;
    g.globalAlpha=.47+.45*sin(i*74+t*2.5);spark(g,x,y,i%3===0?2.3:1.2,white)
  }g.globalAlpha=1;
  for(let i=0;i<4;i++){
    let a=(t*.117+i*.31)%1;
    if(a<.215){
      let x=(.12+i*.281-a*2.1)*w,y=(.13+a*1.2)*horizon;
      poly(g,[x,y,x+41,y-16,x+2,y+.5],white+'64');spark(g,x,y,1.5,white)
    }
  }
  if(pulse)disc(g,sx,sy,r*(1.04+.2*(1-pulse)),null,p.sun+'33',.65+pulse);
  for(let k=0;k<13;k++){
    let z=h*(.012+.045*rnd()),x=(((rnd()*1.25*w-d*.107)%(1.25*w)+w*1.25)%(1.25*w))-.125*w;
    let y=(.1+rnd()*.746)*horizon+z*.4*sin(t*.68+k);
    g.save();g.translate(x,y);g.rotate(PI*.25+.15*sin(t*.5+k*4.3));
    bevel(g,-z,-z,z*2,z*2,p.sky+'27',.09*z,white+'23',.8);
    if(k%2===0)box(g,-z*.54,-z*.54,z*1.08,z*1.08,p.line+'36');
    g.restore()
  }
  layers.forEach((img,i)=>{
    const x=-(((d*[.051,.12,.22][i])%w+w)%w);
    g.drawImage(img,x,0,w,h);if(x<0)g.drawImage(img,x+w-.1,0,w,h)
  });
}
