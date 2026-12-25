// Each form has an accent shared by its avatar, trail and HUD.
const formColors={cube:gold,ship:ice,ufo:'#73ffb5',spider:'#ff77e9',wave:'#b6ff54',ball:'#ff9955',robot:'#ffe560'};
function formIcon(g,x,y,scale,form,angle=0,flip=false,t=0,state=null){
  if(form==='cube'||form==='ship')return runnerIcon(g,x,y,scale,angle,form==='ship');
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,flip?-scale:scale);
  g.lineJoin='round';g.lineCap='round';
  const col=formColors[form];
  function rim(points,fill){
    poly(g,points,fill,ink,3.4);poly(g,points,null,white,1.35)
  }
  if(form==='wave'){
    // A folded arrowhead with a glowing crystal in the center of the fold.
    rim([-13,-11,15,0,-13,11,-6,0],linear(g,-10,21,['#fcffd2',col,'#36c987']));
    poly(g,[-6,0,15,0,-13,11],'#31c783');
    poly(g,[-9,-7,10,0,-9,7,-4,0],ink);
    poly(g,[-5,-3,6,0,-5,3,-2,0],col);
    poly(g,[-5,-3,6,0,-2,0],white);
    line(g,[-10,-9,9,-1.7],'#f4ffdc',.85)
  }else if(form==='ball'){
    // Four curved vanes give a clear indication of rotation at running speed.
    if(!state)g.rotate(t*1.7);
    disc(g,0,0,13.2,ink,ink,3.5);
    disc(g,0,0,13.2,ink,white,1.4);
    for(let i=0;i<4;i++){
      g.rotate(PI/2);
      g.beginPath();g.arc(0,0,11.5,-.29,1.1);
      g.lineTo(1.6,6.1);g.arc(0,0,6.3,1.30,.19,true);g.closePath();
      g.fillStyle=i%2?'#ff7148':col;g.fill();
      g.beginPath();g.arc(0,0,10.6,-.14,.6);
      g.strokeStyle=i%2?'#ffbc5c':'#fff8ae';g.lineWidth=1.55;g.stroke();
      poly(g,[10.8,-3.5,8.8,1.7,6.2,1.2],white+'c5')
    }
    disc(g,0,0,5.2,ink,'#ffe89d',.85);
    poly(g,[0,-3.7,3.5,0,0,3.7,-3.5,0],ice,white,.85)
  }else if(form==='robot'){
    // A compact biped with articulated legs, retracting feet and two exhaust nozzles.
    const grounded=!state||state.ground;
    const charge=!grounded&&state.v>0;
    const gait=t*23;
    const bob=grounded?Math.abs(sin(gait))*.9:0;
    for(let i=0;i<2;i++){
      const side=2*i-1;
      const pace=grounded?sin(gait)*side:side*.65;
      const legX=side*3.8+pace*4;
      const footY=grounded?11.9-Math.max(0,cos(gait)*side)*3.6:side>0?8:11;
      const leg=[side*2,3,legX-1,7+bob,legX+.7,footY-2];
      line(g,leg,ink,5);line(g,leg,i?gold:'#e88239',2.4);
      if(charge){
        const len=state.boost?15:state.jet?5+state.power*(5+10*(state.b-state.jumpAt)):4;
        const flame=footY+len+sin(47*t+side)*1.9;
        poly(g,[legX-3,footY,legX-2,flame,legX+3,footY],ice);
        poly(g,[legX-1.8,footY,legX-1,flame-3,legX+1.9,footY],white)
      }
      bevel(g,legX-3.2,footY-2.8,8.5,4.25,i?col:'#e78138',1,ink,1.8);
      box(g,legX-1.8,footY-.5,5.5,1.15,white)
    }
    g.translate(0,bob);
    bevel(g,-13,-4,7,10,'#ff8439',1.5,ink,2);
    bevel(g,-7,-3,14,9,col,2,ink,2);
    line(g,[-6,-10,-9,-14],ink,2.1);
    disc(g,-9,-14,1.8,ice,ink,1);
    rim([-10,-9,-6,-13,8,-13,12,-9,12,-.5,9,2.6,-7,2.6,-10,-.5],linear(g,-12,15,['#fff9b4',col,'#f69435']));
    bevel(g,-5,-9,16.2,9.5,ink,2);
    for(let u of [-2.6,5.6])bevel(g,u,-7,3,5.1,ice,1);
    line(g,[-6,-11.4,3,-11.4],white,1.2);
    disc(g,-8,-4.3,2.65,ink);disc(g,-8,-4.3,1.4,'#ff793d');
    bevel(g,-8,2.2,5.8,5.4,col,1.1,ink,1.35);
  }else if(form==='ufo'){
    // Glass dome with a tiny pilot and a bank of independently pulsing lights.
    const z=sin(t*17)*.75;
    for(const side of [-1,1]){
      const x=side*7;
      poly(g,[x-2,6,x,11+z,x+2,6],gold,ink,1.3)
    }
    poly(g,[-4,6,0,11-z*2,4,6],ice,ink,1.4);
    poly(g,[-2,6,0,9-z,2,6],white);
    rim([-9,2,-8,-6,-4,-10,4,-10,8,-6,9,2],linear(g,-10,11,['#c4fffe',col,'#069b9e']));
    bevel(g,-5.7,-6.6,12.4,8.8,ink,2.4);
    for(let x of [-2.8,2.8])bevel(g,x,-5,2.1,4.1,white,.8);
    rim([-14,2,-9,-.8,9,-.8,14,2,10,6,-10,6],linear(g,0,6,[col,'#09a1ba','#274788']));
    line(g,[-11,2,11,2],ink,2.9);
    for(let i=-2;i<=2;i++)disc(g,i*4.7,2,1.25,cos(i-t*11)>.16?gold:ice)
  }else{
    // Opposing leg pairs move in alternating tripods.
    for(let pass=0;pass<3;pass++){
      for(let side of [-1,1])for(let j=2;j>=0;j--){
        const stride=sin(t*23+j*PI+side*1.5);
        const hip=side*(3+1.2*j),knee=side*(5+j*3.6),foot=knee+stride*1.9;
        const bend=3-j*2.7+stride,height=10.7-j*.7-Math.max(0,cos(t*23+j*PI+side*1.5))*2;
        line(g,[hip,1,knee,bend,foot,height], [ink,white,'#ff49cd'][pass],[4.9,2.95,1.5][pass])
      }
    }
    const body=[-9,-1,-7,-7,-3,-10,4,-10,9,-6,10,1,5,6,-5,6];
    rim(body,linear(g,-10,16,['#ffe8fc',col,'#9f19de']));
    bevel(g,-6.5,-6.7,14.3,10.1,ink,2.8);
    for(let x of [-3,3.1]){
      disc(g,x+1,-1.6,2.36,white);
      disc(g,x+1.8,-1.4,1.3,'#41226e')
    }
    for(let s of [-1,1])poly(g,[s*2,4,s*5,4,s*3,7.5],white,ink,.65);
  }
  g.restore()
}
