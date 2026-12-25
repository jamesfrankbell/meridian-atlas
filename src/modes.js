// Alternating gravity lanes, saucer slaloms, thrust runs and diagonal wave routes.
// Each row of a phrase represents eight or sixteen beats of a given course.
function addMode(m,section){
  const {form}=section, i=m.theme;
  const starAt=(x,h)=>m.stars.push({x,h});
  if(form==='spider'||form==='ball'){
    const rolling=form==='ball';
    // Every pair specifies a beat and a signed number of spikes. Negative hangs overhead.
    const riffs=[
      [[1,4],[2.25,-3],[3.5,4],[4.75,-3],[6,-3],[7.25,3]],
      [[.5,3],[1.5,-3],[2.75,-4],[4,3],[5,-3],[6,3],[7,-3]],
      [[.5,4],[1.75,-3],[2.75,2],[3.75,-3],[5,-3],[6.25,4],[7.5,-3]],
      [[.5,3],[1.5,-3],[2.5,3],[3.5,-2],[4.5,-3],[5.5,3],[6.5,-3],[7.5,3]],
      [[.5,3],[1.5,-3],[2.5,3],[3.75,-4],[5,4],[6,-2],[7,-3]],
      [[.5,3],[1.5,-2],[2.5,-3],[3.5,3],[4.5,-3],[5.5,3],[6.5,-3],[7.5,2]],
      [[.5,2],[1.5,-3],[2.5,3],[3.5,-3],[4.5,3],[5.5,-3],[6.5,-2],[7.5,3]],
      [[.5,3],[1.5,-3],[2.5,3],[3.75,-4],[5,-3],[6,2],[7,-3]],
      [[.375,2],[1.25,-2],[2,2],[3,-2],[4,-2],[4.75,2],[5.75,-2],[6.5,2],[7.5,-2]],
      [[.5,2],[1.25,-2],[2,2],[2.75,-2],[3.75,-3],[4.75,3],[5.75,-2],[6.5,2],[7.25,-2]],
      [[.5,3],[1.5,-3],[2.5,2],[3.25,-2],[4,2],[4.75,-2],[5.75,-2],[6.5,2],[7.25,-2]],
      [[.5,2],[1.25,-2],[2,2],[2.75,-2],[3.5,2],[4.25,-2],[5.25,-2],[6,2],[6.75,-2],[7.5,2]]
    ];
    // Spider can take quick changes that Ball needs an extra quarter beat to roll through.
    const riffsByLevel=rolling?[
      [0,1,4,8,1,3,2,8,1,6],
      [0,8,5,4,8,3,5,8,4,3,8,1],
      [2,8,7,5,8,1,8,3,5,8,6,3,8,5,7]
    ]:[
      [0,1,4,9,2,3,1,5,9,6],
      [0,2,5,4,6,9,5,10,9,4,11,7],
      [2,3,9,5,10,7,1,11,9,4,6,11,9,10,11]
    ];
    const score=riffsByLevel[i];
    score.forEach((riff,k)=>{
      const row=riffs[riff];
      for(let j=0;j<row.length;j++){
        const [beat,n]=row[j],count=Math.abs(n);
        const b=k*8+beat;
        if(b>=m.end-.65||b<1.6)continue;
        const down=n<0;
        for(let q=0;q<count;q++){
          const x=b*D+(q-(count-1)/2)*24;
          m.spikes.push({x,h:down?191:0,down});
        }
        if(j===2&&[2,Math.floor(score.length/2),score.length-2].includes(k)){
          starAt((b+(rolling?.30:0))*D,down?13:178);
        }
      }
    });
    return;
  }
  const ufo=form==='ufo',wave=form==='wave';
  // Phrases change contour, cadence and aperture. Thrust sections need braking room.
  const lines=[
    [80,106,126,86,60,105,127,78],
    [111,73,119,131,86,59,93,122,82],
    [71,124,77,115,91,61,107,127,84],
    [119,70,113,62,94,128,82,56,96,130],
    [81,119,63,99,126,81,121,66,113,71],
    [113,67,94,131,91,58,100,134,90,65],
    [67,111,129,79,115,68,105,134,91,61],
    [109,62,96,130,83,116,65,103,135,88]
  ];
  const diagonals=[
    [67,127,75,122,81,65,125,76,114,68],
    [111,66,122,78,129,63,116,80,111,128,65],
    [74,122,65,127,69,123,97,60,130,81,117,67],
    [121,64,137,83,65,116,80,133,76,120,67,110],
    [71,126,63,129,72,125,64,119,77,128,65,123,72]
  ];
  const books=[[0,1,4,2,5],[1,3,2,5,4,6],[2,4,5,6,3,7,6,2]];
  const waveBooks=[[0,1,2,1,3],[1,2,3,0,2,4],[2,3,4,3,1,4,2,4]];
  const book=(wave?waveBooks:books)[i];
  const targetGates=[];
  book.forEach((index,k)=>{
    const heights=(wave?diagonals:lines)[index];
    const n=Math.min(heights.length,ufo?9:wave?13:10);
    for(let j=0;j<n;j++){
      const b=k*16+.75+Math.round(j*16/n*4)/4;
      if(b<2||b>m.end-1.1)continue;
      const center=(ufo!==!!(k%2))?heights[j]:191-heights[j];
      // Pinch every third slalom, then leave space to line up at each phrase and star.
      const width=(wave?[70,66,63]:ufo?[72,68,66]:[65,60,56])[i];
      const aperture=width+((j===0||j===3)?4:j%3===2?-2:0);
      const g={x:b*D,bottom:center-aperture/2,top:center+aperture/2};
      m.gates.push(g);
      if(j===3)targetGates.push(g);
    }
  });
  for(const k of [1,Math.floor(book.length/2),book.length-1]){
    const g=targetGates[k];starAt(g.x,(g.bottom+g.top)/2+(ufo?3:0));
  }
}
function stepMode(s,emit){
  const pressed=s.buffer>0;
  s.buffer=0;
  if(s.form==='spider'||s.form==='ball'){
    const rolling=s.form==='ball';
    if(pressed&&s.ground){
      s.flip=!s.flip;s.flipX=s.x;s.jumpAt=s.flipAt=s.b;
      if(rolling){s.ground=false;s.v=s.flip?95:-95}
      else s.y=s.flip?171:0;
      emit('flip')
    }
    if(rolling&&!s.ground){
      // Preserve the initial kick and fall. Ease into a capped ascent before the ceiling.
      s.v=s.flip?Math.min(240,s.v+280*STEP):s.v-520*STEP;
      s.y+=s.v*STEP;
      if(s.y>=171||s.y<=0){
        s.y=s.flip?171:0;s.v=0;s.ground=true;s.landAt=s.b;emit('land')
      }
    }
    const list=s.map.spikes;
    let idx=s.nextSpike||0;
    while(idx<list.length&&list[idx].x<s.x-21)idx++;
    s.nextSpike=idx;
    for(let j=idx;j<list.length&&list[j].x<s.x+20;j++){
      const a=list[j],dist=a.down?171-s.y:s.y;
      const dx=Math.max(0,Math.abs(a.x-s.x)-(rolling?7:9));
      if(dx<11&&dist<20-dx*2){s.dead=true;break}
    }
    return;
  }
  const wave=s.form==='wave';
  if(wave)s.v=s.hold?120:-120;
  else if(s.form==='ufo'){
    if(pressed){s.jumpAt=s.b;s.v=116;emit('jump')}
    // Keep the ascent lively and soften only the way down.
    s.v=Math.max(-118,s.v-STEP*(s.v>0?226:135));
  }else s.v=clamp(s.v+STEP*(s.hold?133:-119),-82,82);
  s.y=clamp(s.y+s.v*STEP,0,171);
  if(s.y===0||s.y===171)s.v=0;
  s.ground=s.y===0;
  const gates=s.map.gates,half=wave?19:23,clearance=wave?5:7;
  let idx=s.nextGate||0;
  while(idx<gates.length&&gates[idx].x<s.x-half)idx++;
  s.nextGate=idx;
  const g=gates[idx];
  if(g&&Math.abs(g.x-s.x)<half&&(s.y+10-clearance<g.bottom||s.y+10+clearance>g.top))s.dead=true;
}
