function face(s,bold=false){
  return (bold?'900 ':'800 ')+(s*9.5)+'px "Avenir Next", "Arial Black", Arial, sans-serif'
}
function width(str,s=1,track=1){
  c.font=face(s);return c.measureText(String(str).toUpperCase()).width+(track-1)*String(str).length
}
function label(g,str,x,y,s=1,color=white,align='center',shadow=0,track=1,bold=0){
  str=String(str).toUpperCase();g.save();g.font=face(s,bold);
  g.textBaseline='middle';g.textAlign=align;
  if('letterSpacing'in g)g.letterSpacing=(track-1)+'px';
  if(shadow){g.fillStyle=ink;g.fillText(str,x,y+3.9*s+shadow)}
  g.fillStyle=color;g.fillText(str,x,y+3.9*s);g.restore()
}
function panel(g,x,y,w,h,edge,body,raised=3){
  bevel(g,x-1,y-1,w+2,h+2+raised,ink,5,ink,1.5);
  bevel(g,x,y+raised,w,h,'#302664',4);
  bevel(g,x,y,w,h,body,4,edge,1.4)
}
function emblem(x,y,scale){
  const glyphs={
   F:'M0 46V0H42V12H14V19H36V30H14V46Z',
   L:'M0 0H14V34H40V46H0Z',
   I:'M0 0H15V46H0Z',
   P:'M0 46V0H34L43 9V26L34 35H13V46ZM13 11V24H27L30 21V14L27 11Z'
  };
  const letters=Array.from('FLIP',(ch,i)=>({path:new Path2D(glyphs[ch]),x:[0,47,92,112][i],alt:i>1}));
  c.save();c.translate(x-77.5*scale,y);c.scale(scale,scale);c.transform(1,0,-.16,1,4,0);c.lineJoin='round';
  const paint=(dy,stroke,lw,fill)=>{
    for(const [i,a] of letters.entries()){
      c.save();c.translate(a.x,dy);
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(a.path)}
      if(fill){
        c.fillStyle=fill instanceof Function?fill(a.alt):fill;c.fill(a.path,'evenodd')
      }
      c.restore()
    }
  };
  for(let k=7;k>=0;k--)paint(k,ink,9,ink);
  for(let k=5;k>=1;k--)paint(k,null,0,v=>v?'#bc3566':'#3464df');
  paint(0,null,0,v=>linear(c,0,46,v?['#fff78e','#ffe94a','#ffac31']:['#ffffff','#edffff','#7aeaff']));
  for(const a of letters){
    c.save();c.translate(a.x,0);c.clip(a.path,'evenodd');
    poly(c,[0,0,43,0,43,19,0,25],white+'42');
    line(c,[-2,1,47,1],white+'aa',2);c.restore()
  }
  c.restore()
}
function drawStar(g,x,y,s=1,full=true,shine=false){
  const pts=[];let r=6.8*s;
  for(let j=0;j<10;j++){
    const a=PI*(j*.2-.5),z=r*(j%2?.52:1);pts.push(x+cos(a)*z,y+sin(a)*z)
  }
  if(shine)glow(g,x,y,r*2.5,'#ffeb58ba');
  poly(g,pts,full?linear(g,y-r,2*r,['#fffaa6','#ffe533','#ff862c']):'#3d3d71',full?'#943961':'#72729e',s*.85);
  if(full){
    poly(g,pts,null,'#fff7ab',s*.52);
    poly(g,[x,y-r*.89,x,y+1,x-r*.78,y-r*.24,x-r*.29,y-r*.28],white+'96')
  }
  if(shine)spark(g,x+r*.73,y-r*.72,1.6*s,white)
}
function runnerIcon(g,x,y,k,angle=0,glider=false){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
  const neon=linear(g,-14,28,['#a1ffff','#19f3f6','#109ef6']);
  if(glider){
    poly(g,[-15,-9,17,0,-15,9,-10,0],neon,ink,3);
    poly(g,[-15,-9,17,0,-15,9,-10,0],null,white,1.25);
    poly(g,[-8,-4,7,0,-8,4,-4,0],ink);
    poly(g,[-11,-6,-3,0,-11,6,-8,0],gold,ink,1);
  }else{
    bevel(g,-14,-14,28,28,neon,2.1,ink,3.6);
    bevel(g,-13.9,-13.9,27.8,27.8,null,2,white,1.5);
    bevel(g,-10.7,-10.7,21.4,21.4,'#10133f',1.1);
    poly(g,[1,-9,8,-9,2,-2,8,-2,-4,10,-1,2,-8,2],gold);
    poly(g,[1,-9,8,-9,2,-2,-3,-2],'#fff990');
    line(g,[-8,-6,-8,-8,-5,-8],ice,1.1);line(g,[8,5,8,8,5,8],ice,1.1)
  }
  g.restore()
}
function needle(x,y,dir=1,n=24,w=12){
  const p=[x-w,y,x,y-n*dir,x+w,y];
  poly(c,p,linear(c,y,-n*dir,['#141133','#2f1551']),ink,3.2);
  poly(c,p,null,'#fff1ff',1.55);
  line(c,[x-w*.61,y-dir*2,x,y-(n-7)*dir,x+w*.61,y-dir*2],'#ff488e',1.7);
  line(c,[x-w*.44,y-dir*2.4,x,y-(n-11)*dir],'#ff94d4',.6)
}
function slab(g,x,y,w,h,p,open=false){
  let tile=30;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  grad(g,x,y,w,h,[p.panel,p.base,ink]);
  for(let k=0;k<w;k+=tile){
    for(let j=0;j<h;j+=tile){
      let a=k+x,b=j+y,lo=j<30?'66':'30';
      box(g,a+1,b+1,tile-2,tile-2,ink+'5c');
      bevel(g,a+3,b+3,tile-6,tile-6,p.line+'13',3,p.line+lo,.6);
      poly(g,[a+15,b+6,a+24,b+15,a+15,b+24,a+6,b+15],p.line+'1a',p.line+lo,.45);
      poly(g,[a+15,b+11,a+19,b+15,a+15,b+19,a+11,b+15],p.line+'55')
    }
  }
  grad(g,x,y,w,Math.min(28,h),[p.accent+'41',p.line+'00']);
  box(g,x,y+1,w,2,p.accent);box(g,x,y,w,1.3,white);
  if(!open){
    box(g,x,y,1.5,h,white);box(g,x+w-1.5,y,1.5,h,white);
    box(g,x+2,y+2,1,h,p.accent);box(g,x+w-3,y+2,1,h,p.accent)
  }
  g.restore()
}
