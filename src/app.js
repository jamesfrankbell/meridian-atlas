// All six original recordings are embedded for local playback.
const clips=/*TRACKS*/;
let audio=null,master=null,music=null,buffers=[],decode=[],origin=0,sourceClock=false;
let lastFrame=0,newBest=false,choice=0,pointer=null,held=new Set(),pointerPower=1;
let closedGame=false,wasFullscreen=false,manualExit=false;
function now(){return performance.now()/1000}
function initAudio(){
  if(!clips.length)return;
  if(!audio)try{
    audio=new (window.AudioContext||window.webkitAudioContext)();
    master=audio.createGain();master.gain.value=muted?0:.81;
    master.connect(audio.destination);
  }catch(e){audio=null;return}
  if(audio.state!=='running')audio.resume().catch(()=>{});
}
function prepare(i){
  if(!audio||decode[i])return;
  const raw=atob(clips[i]),bytes=new Uint8Array(raw.length);
  for(let j=0;j<bytes.length;j++)bytes[j]=raw.charCodeAt(j);
  decode[i]=audio.decodeAudioData(bytes.buffer).then(buf=>{buffers[i]=buf}).catch(()=>{})
}
function playClip(i,vol,offset=0){
  if(!buffers[i]||!audio||!master)return null;
  const src=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=buffers[i];src.connect(gain);gain.connect(master);
  gain.gain.value=vol;src.start(0,offset);
  src.onended=()=>{src.disconnect();gain.disconnect()};
  return {src,gain}
}
function stopMusic(fade=.04){
  if(!music)return;
  let {src,gain}=music,t=audio.currentTime;
  gain.gain.setValueAtTime(gain.gain.value,t);
  gain.gain.linearRampToValueAtTime(0,t+fade);
  src.stop(t+fade+.01);music=null
}
function syncMusic(){
  if(music||mode!=='play'||!buffers[current]||audio.state!=='running')return;
  const elapsed=now()-origin;
  music=playClip(current,[.89,.82,.49][current],elapsed);
  if(music){sourceClock=true;origin=audio.currentTime-elapsed}
}
function toggleSound(){
  initAudio();muted=!muted;
  if(master)master.gain.setTargetAtTime(muted?0:.81,audio.currentTime,.016);
  save()
}
function silenceGame(){
  if(closedGame)return;
  closedGame=true;
  if(master){
    master.gain.cancelScheduledValues(0);
    master.gain.value=0;
    master.disconnect()
  }
  if(music){music.src.stop();music=null}
  if(audio&&audio.state!=='closed')audio.close().catch(()=>{});
  if(mode==='play'||mode==='pause')remember()
}
function fullscreen(){
  const d=document.documentElement;
  if(document.fullscreenElement||document.webkitFullscreenElement){
    manualExit=true;
    if(document.exitFullscreen)document.exitFullscreen().catch(()=>{manualExit=false});
    else document.webkitExitFullscreen()
  }
  else if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});
  else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen()
}
function screenChanged(){
  const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
  // Some browsers handle Escape themselves and only send a fullscreen exit event.
  if(wasFullscreen&&!full&&!manualExit&&!closedGame)backToAtlas();
  wasFullscreen=full;manualExit=false
}
document.addEventListener('fullscreenchange',screenChanged);
document.addEventListener('webkitfullscreenchange',screenChanged);
function resize(){
  const a=innerWidth/innerHeight;
  portrait=a<1.23;
  W=portrait?Math.max(340,R(475*a)):Math.max(508,R(360*a));
  H=R(W/a);
  res=clamp(Math.round(devicePixelRatio*innerWidth/W*2)/2,1.5,3);
  canvas.width=R(W*res);canvas.height=R(H*res);c.scale(canvas.width/W,canvas.height/H);c.lineJoin='round';
  scene=mode==='menu'?menuScene():landscape(W,H,current);
  if(mode!=='menu')setupWorld();
  areas=[]
}
function state(next,msg){
  mode=next;modeT=0;areas=[];hot='';choice=0;held.clear();pointer=null;
  if(run){run.hold=false;run.buffer=0}
  document.querySelector('aside').textContent=msg||'Flip';
}
function remember(){
  const r=records[current];
  newBest=percent(run)>r.best;
  r.best=Math.max(r.best,percent(run));r.stars|=run.mask;save()
}
function backToAtlas(){
  if(closedGame||parent===window)return;
  silenceGame();
  parent.returnToAtlas()
}
function levelSelect(){
  if(mode==='play'||mode==='pause')remember();
  stopMusic();sel=current;tries=0;
  state('menu','Choose a level');resize()
}
function start(i){
  if(mode==='play'||mode==='pause')remember();
  stopMusic();
  if(current!==i||mode==='menu')tries=0;
  const reload=mode==='menu'||current!==i;
  tries++;current=sel=i;run=makeRun(i,starters[opening]);fx=[];trail=[];
  state('play',run.map.name+'. '+run.form+'. Attempt '+tries);
  if(reload)resize();
  initAudio();prepare(current);prepare(3);prepare(4);prepare(5);
  sourceClock=false;origin=now();syncMusic()
}
function pause(){
  if(mode!=='play')return;
  stopMusic();state('pause','Paused')
}
function resume(){
  if(mode!=='pause')return;
  initAudio();state('play',run.map.name);
  sourceClock=false;origin=now()-run.b*60/run.map.bpm;syncMusic()
}
function eventInRun(type,i){
  const x=run.x,y=floorY-run.y,p=scene.p;
  if(type==='jump'||type==='land'){
    burst(x,y,[white,p.accent,p.line],7,.49);
    if(type==='jump')playClip(3,.23)
  }
  if(type==='orb'){
    const orb=run.map.orbs[i];
    burst(orb.x,floorY-orb.h,[white,'#ff6cd6','#ffaafd'],23,1.28);
    playClip(4,.2);playClip(3,.2)
  }
  if(type==='portal'){
    if(i==='up'||i==='down'){
      if(run.form==='spider')trail=[];
      for(const dot of trail){dot.y=2*floorY-run.map.span-dot.y;dot.slope=-dot.slope}
    }else trail=[];
    fx=[];
    playClip(4,.16);
  }
  if(type==='flip'){
    burst(x,y-10,[white,formColors[run.form],gold],14,.84);
    playClip(3,.28)
  }
  if(type==='switch')trail=[];
  if(type==='boost'||type==='switch'){
    burst(x,y-10,[white,ice,gold],19,1.13); playClip(3,.38)
  }
  if(type==='star'){
    let a=run.map.stars[i];burst(a.x,floorY-a.h,[gold,white,'#ff974d'],24,1.18);
    playClip(4,.28)
  }
  if(type==='crash'){
    burst(x,y-12,[p.accent,white,'#ff7356','#a4eaff'],46,1.32);
    stopMusic(.09);playClip(5,.37);remember();state('lost','Try again. '+percent(run)+' percent.')
  }
  if(type==='win'){
    stopMusic(1.18);playClip(4,.42);remember();
    state('won','Level complete. '+count(run.mask)+' stars.');
    for(let i=0;i<6;i++)burst(x-playerX+W*Math.random(),H*.27,[gold,white,p.accent,ice,'#ff5572'],34,2.2,87)
  }
}
function choices(){
  if(mode==='pause')return [['Resume',resume],['Restart',()=>start(current)],['Levels',levelSelect]];
  if(mode==='won')return current<2?[['Next level',()=>start(current+1)],['Replay',()=>start(current)],['Levels',levelSelect]]:[['Levels',levelSelect],['Replay',()=>start(current)]];
  return [['Retry',()=>start(current)],['Levels',levelSelect]]
}
function overlay(){
  const won=mode==='won',paused=mode==='pause',r=records[current],mid=R(W/2);
  if(mode==='lost'&&modeT<.28)return;
  c.globalAlpha=paused?1:clamp((modeT-(won?.02:.28))*7,0,1);
  box(c,0,0,W,H,'#09092895');
  let col=won?gold:paused?ice:'#ff9478',w=249,h=193,x=mid-125,y=R(H*.5-h*.5);
  panel(c,x,y,w,h,col,'#17143d',5);
  bevel(c,x+5,y+5,w-10,57,'#2e285e',3);
  label(c,run.map.name+'   /   '+starters[opening],mid,y+15,1,'#dfdafa','center',1,1.65);
  let title=paused?'PAUSED':won?'LEVEL CLEAR!':newBest?'NEW BEST!':'TRY AGAIN';
  label(c,title,mid,y+31,1.88,col,'center',3,2,1);
  for(let i=0;i<3;i++){
    const on=!!(run.mask&(1<<i));drawStar(c,mid+(i-1)*37,y+65,2,on,on)
  }
  label(c,(won?'STARS  '+count(run.mask)+'/3':percent(run)+'%    BEST '+r.best+'%')+'     TRY '+tries,mid,y+89,1,'#e4e2ff','center',1,1);
  const items=choices();
  items.forEach(([txt,fn],i)=>{
    const wide=!i||items.length===2, u=wide?mid-89:mid-89+(i-1)*93,v=y+(i===0?108:148),bw=wide?178:85,bh=i===0?29:24;
    const active=choice===i;
    area('action'+i,u-2,v-2,bw+4,bh+7,fn);
    panel(c,u,v,bw,bh,active?'#fff7b6':'#7975b1',active?'#ffce4c':'#403a75',3);
    const size=i===0?1.8:1.22;
    label(c,txt,u+bw*.5,v+R((bh-size*7)/2),size,active?ink:white,'center',active?0:1,1,size===2?1:0)
  });
  c.globalAlpha=1;
  optionsOnOverlay();
  if(!won){
    let help=instructions[starters.indexOf(run.form)];
    if(run.inverted)help={ship:'Hold to dive  •  Release to rise',ufo:'Tap to hop down',wave:'Hold to go down  •  Release to go up'}[run.form]||help;
    if(run.form==='robot'){help='Short press under arches  •  Hold to clear gaps'}
    if(run.form==='cube'){
      if(run.map.orbs.some((orb,j)=>!run.used.has(j)&&orb.x>run.x-260&&orb.x<run.x+60))help='Release, then tap inside the orb';
      else if(run.map.pads.some(p=>Math.abs(p.x-run.x)<185))help='Land on the pad and let it launch you';
      else if(run.map.chains.some(q=>run.b>=q.from-.55&&run.b<=q.to+1.4))help='Hold from the first arrow through all three jumps';
      else help='Jump as you cross the arrow'
    }
    const tone=formColors[run.form];
    const size=Math.min(1.02,(W-42)/width(help)),tw=width(help,size)+19;
    bevel(c,mid-tw*.5,y+h+15,tw,19,ink+'ef',4,tone+'83',.85);
    label(c,help,mid,y+h+21,size,tone)
  }
  if(won){
    for(let j=0;j<30;j++){
      const u=(j*73.324)%W,v=((j*57+clock*(22+(j%3)*7))%H);
      if(abs(u-mid)>141||abs(v-y-h/2)>h*.63)spark(c,u,v,j%3,j%2?gold:ice)
    }
  }
}
function optionsOnOverlay(){icon('sound',W-70,13,toggleSound);icon('screen',W-38,13,fullscreen)}
function update(){
  if(mode!=='play')return;
  if(sourceClock&&audio.state!=='running'){
    sourceClock=false;origin=now()-run.b*60/run.map.bpm;stopMusic(0)
  }
  syncMusic();
  let elapsed=(sourceClock?audio.currentTime:now())-origin;
  const ticksPerSecond=run.map.bpm/60/STEP;
  let goal=F(elapsed*ticksPerSecond);
  if(goal-run.tick>ticksPerSecond*.36){pause();return}
  // A short rendering stall must not move the player past a launch point.
  // Realign the backing track once, keeping the original fixed physics step.
  if(goal-run.tick>ticksPerSecond*.095){
    goal=run.tick+F(ticksPerSecond*.035);
    stopMusic(.012);
    sourceClock=false;origin=now()-goal/ticksPerSecond;syncMusic()
  }
  while(mode==='play'&&run.tick<goal)advance(run,eventInRun)
}
function frame(ms){
  if(closedGame)return;
  let dt=lastFrame?clamp((ms-lastFrame)/1000,0,.07):0;
  lastFrame=ms;clock+=dt;modeT+=dt;areas=[];
  update();
  if(mode==='menu')menu();
  else{
    world(dt);
    if(mode!=='play'){areas=[];overlay()}
  }
  requestAnimationFrame(frame)
}
function pressStrength(e){
  // A non-pressure pointer normally reports 0.5 throughout a press.
  // Treat that as full thrust so a plain mouse or touchscreen can clear every gap.
  return e.pressure>0?clamp(e.pressure*2,0,1):1
}
function readInput(){
  run.hold=held.size>0;
  if(run.hold)run.power=held.size===1&&held.has('pointer')?pointerPower:1;
  else if(run.form==='robot')run.jet=false
}
function primary(id){
  if(mode==='menu'){start(sel);return}
  if(mode==='play'){
    update();
    if(mode==='play'){
      held.add(id);readInput();run.buffer=.245
    }
  }else if(mode!=='lost'||modeT>=.16)choices()[choice][1]()
}
function release(id){
  if(!held.has(id))return;
  if(mode==='play')update();
  held.delete(id);if(run)readInput()
}
function hit(e){
  let rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*W,y=(e.clientY-rect.top)/rect.height*H;
  return areas.find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
}
canvas.addEventListener('pointermove',e=>{
  if(e.pointerId===pointer&&mode==='play'&&run.form==='robot'&&e.pressure>0){
    update();
    if(mode==='play'){pointerPower=pressStrength(e);readInput()}
  }
  if(e.pointerType==='touch')return;
  let a=hit(e);hot=a?.id||'';
  canvas.style.cursor=a?'pointer':'default';
  if(hot.startsWith('level'))sel=Number(hot.slice(-1));
  if(hot.startsWith('action'))choice=Number(hot.slice(-1))
});
canvas.addEventListener('pointerleave',()=>{hot=''});
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();pointerType=e.pointerType;
  let a=hit(e);
  if(a){a.act();return}
  if(mode==='play'){
    pointer=e.pointerId;pointerPower=pressStrength(e);canvas.setPointerCapture(e.pointerId);
    primary('pointer')
  }else if(mode==='lost'&&modeT>=.18)start(current)
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
  if(e.pointerId===pointer){release('pointer');pointer=null}
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'||e.code==='Escape'){
    e.preventDefault();e.stopImmediatePropagation();backToAtlas()
  }
},true);
const actionKeys=['Space','ArrowUp','KeyW','Enter'];
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(!actionKeys.includes(k)&&!['KeyQ','KeyE','KeyR','KeyP','KeyM','KeyF','ArrowDown','ArrowLeft','ArrowRight','Digit1','Digit2','Digit3'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  pointerType='mouse';hot='';
  if(k==='KeyM'){toggleSound();return}
  if(k==='KeyF'){fullscreen();return}
  if(k==='KeyP'){
    if(mode==='play')pause();else if(mode==='pause')resume();else if(mode!=='menu')levelSelect();return
  }
  if(k==='KeyR'&&mode!=='menu'){start(current);return}
  if(mode==='menu'){
    if(['KeyQ','KeyE','ArrowUp','ArrowDown'].includes(k)){
      selectForm(opening+(['KeyQ','ArrowUp'].includes(k)?-1:1));return
    }
    if(k.startsWith('Digit')){start(Number(k.slice(-1))-1);return}
    if(k.startsWith('Arrow')){
      sel=(sel+(['ArrowUp','ArrowLeft'].includes(k)?2:1))%3;return
    }
  }
  if(mode!=='menu'&&mode!=='play'&&k.startsWith('Arrow')){
    const n=choices().length;
    choice=(choice+(['ArrowLeft','ArrowUp'].includes(k)?n-1:1))%n;return
  }
  if(actionKeys.includes(k))primary(k)
});
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',()=>{if(!closedGame&&(mode==='play'||mode==='pause'))remember()});
window.addEventListener('resize',resize);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
if(matchMedia('(pointer:coarse)').matches)pointerType='touch';
resize();requestAnimationFrame(frame)
