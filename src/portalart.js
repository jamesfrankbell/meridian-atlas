function portalColor(kind){
  return {up:'#39faff',down:'#ffaf36',left:'#e783ff',right:'#abff56'}[kind]
}

// All directions are absolute screen directions, even inside a mirrored stretch.
function portalArt(x,centerY,span,kind,t,passed,mirrored,distance){
  if(x < -32 || x > W+32)return;
  const col=portalColor(kind),vertical=kind==='up'||kind==='down';
  const dir=kind==='up'||kind==='left'?-1:1;
  const dx=distance??((mirrored?W-x:x)-(typeof playerX==='number'?playerX:0));
  const alpha=passed?.36*Math.max(0,1-Math.abs(dx)/32):1;
  if(alpha<=0)return;
  const h=span*.5-4,w=vertical?16:18;
  c.save();c.translate(x,centerY);c.lineJoin='round';c.lineCap='round';
  c.globalAlpha*=alpha;
  const base=c.globalAlpha;
  // Rounded gravity rings and cut-corner mirror gates have different silhouettes.
  const path=new Path2D();
  if(vertical)path.ellipse(0,0,w,h,0,0,2*PI);
  else{
    path.moveTo(-5,-h);path.lineTo(5,-h);path.lineTo(w,24-h);
    path.lineTo(w,h-24);path.lineTo(5,h);path.lineTo(-5,h);
    path.lineTo(-w,h-24);path.lineTo(-w,24-h);path.closePath()
  }
  function rail(tint,size){
    c.strokeStyle=tint;c.lineWidth=size;c.stroke(path)
  }
  c.fillStyle=linear(c,-h,h*2,[col+'65',col+'0d',col+'0d',col+'65']);c.fill(path);
  rail(col+'35',11);rail(ink,5.6);rail(col,3.6);rail(white,1);
  // Keep the symbol still until it fades under the approaching player.
  if(!passed&&dx>11){
    c.globalAlpha=base*Math.min(1,(dx-11)/27);
    glow(c,0,0,27,col+'68');
    if(vertical){
      c.scale(1,dir);
      const arrow=[-5,-14,5,-14,5,-1,12,-1,0,14,-12,-1,-5,-1];
      poly(c,arrow,ink,ink,5);poly(c,arrow,col,white,1.3)
    }else{
      c.scale(dir,1);
      const chevron=[-8,-11,-1,-11,8,0,-1,11,-8,11,1,0];
      for(const d of [-6,6]){
        c.save();c.translate(d,0);
        poly(c,chevron,ink,ink,4);poly(c,chevron,col,white,1.2);c.restore()
      }
    }
  }
  c.restore()
}
