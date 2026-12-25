const $=id=>document.getElementById(id);
const svg=$('atlas'),NS='http://www.w3.org/2000/svg';
const byCode=new Map(places.map(p=>[p.code,p]));
const colors={'North America':'#e5bc7e','South America':'#87bc96','Europe':'#b7a1d1','Africa':'#e79980','Asia':'#9dbb79','Oceania':'#83b4cc','Antarctica':'#c6d3e3','Indian Ocean':'#93c4ca'};
const bins=['#e8efd6','#bed8ac','#7fbba8','#3d9189','#215e6e','#c5d3df'];
const format=n=>n.toLocaleString('en-US');
const labels=['Canada','United States','Mexico','Brazil','Peru','Argentina','Russia','China','India','Mongolia','Algeria','Egypt','Sudan','Australia','South Africa','Greenland','Antarctica','Kazakhstan','Indonesia','Iran','Saudi Arabia'];
const short=new Set(['USA','BRA','CAN','RUS','CHN','AUS','IND','ATA']);
const oceans=[[102,248,'Pacific Ocean'],[892,241,'Pacific Ocean'],[391,245,'Atlantic Ocean'],[690,330,'Indian Ocean'],[480,39,'Arctic Ocean'],[480,430,'Southern Ocean']];
let scale=1,cx=500,cy=256,chosen,down=null,tip=$('tip'),page=0;
let sequence=[],activity=null;
function attempt(p){
  sequence.push(p.code);sequence=sequence.slice(-4);
  if(sequence.join('-')!=='USA-ATA-USA-UZB'||activity)return;
  sequence=[];
  tip.hidden=true;
  activity=document.createElement('iframe');
  activity.id='activity';activity.title='Flip';activity.allowFullscreen=true;
  activity.onload=()=>{if(activity){activity.focus();activity.contentWindow.focus()}};
  activity.srcdoc=/*GAME*/;
  $('reference').hidden=true;
  document.body.appendChild(activity);
  activity.focus()
}
function returnToAtlas(){
  if(!activity)return;
  const frame=activity;activity=null;
  frame.contentWindow?.silenceGame?.();
  frame.hidden=true;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen?.();
  frame.remove();$('reference').hidden=false;document.querySelector('.wordmark').focus({preventScroll:true});
  resetMap();window.scrollTo({top:0,behavior:'instant'})
}
// The atlas can still have keyboard focus during the first frame of an unlock.
window.addEventListener('keydown',e=>{
  if(activity&&(e.key==='Escape'||e.code==='Escape')){
    e.preventDefault();e.stopImmediatePropagation();returnToAtlas()
  }
},true);
function shape(group,tag,attrs,txt){
  const node=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(txt)node.textContent=txt;
  $(group).appendChild(node);return node
}
grid.forEach((d,i)=>shape('graticule','path',{d,fill:'none',stroke:i===6||i===15?'#90b6c8':'#bad5df','stroke-width':.75,'stroke-dasharray':i===15?'6 4':'none'}));
function population(p){
  return p.code==='ATA'||p.pop<=0?'—':format(p.pop)+' ('+p.year+')'
}
function bin(p){return p.code==='ATA'||p.pop<=0?5:p.pop<1e6?0:p.pop<1e7?1:p.pop<5e7?2:p.pop<1e8?3:4}
function labelCoords(p){
  return Math.abs(p.lat).toFixed(1)+'°'+(p.lat<0?'S':'N')+'  '+Math.abs(p.lon).toFixed(1)+'°'+(p.lon<0?'W':'E')
}
function show(p,clicked=true,locate=false){
  if(chosen)chosen.el.classList.remove('selected');
  chosen=p;p.el.classList.add('selected');
  $('name').textContent=p.name;
  $('details').replaceChildren();
  for(const [title,value] of [['Continent',p.area],['Subregion',p.region],['Selected city',p.city||'—'],['Population',population(p)],['Coordinates',labelCoords(p)]]){
    let row=document.createElement('div'),k=document.createElement('dt'),v=document.createElement('dd');
    k.textContent=title;v.textContent=value;row.append(k,v);$('details').append(row)
  }
  const bounds=p.el.getBBox();
  $('mini').replaceChildren();
  $('mini').setAttribute('viewBox',[bounds.x-1,bounds.y-1,bounds.width+2,bounds.height+2].join(' '));
  shape('mini','path',{d:p.d,fill:colors[p.area],stroke:'#355558','stroke-width':Math.max(.1,bounds.width*.004),'fill-rule':'evenodd'});
  if(locate)zoomPlace(p);
  if(clicked)attempt(p)
}
function caption(p){
  $('location').textContent=p?p.name+' · '+labelCoords(p):'Drag to pan after zooming'
}
function drawText(){
  $('titles').replaceChildren();
  if(!$('labels').checked)return;
  const used=[];
  const visible=(x,y)=>Math.abs(x-cx)<520/scale&&Math.abs(y-cy)<276/scale;
  const font=scale>2?13:12;
  const entries=places.slice().sort((a,b)=>Number(short.has(b.code))-Number(short.has(a.code))||b.pop-a.pop);
  function placeText(x,y,txt,size,cls=''){
    if(!visible(x,y))return;
    const w=txt.length*size*.51,h=size*1.4;
    if(used.some(([a,b,u,v])=>Math.abs(a-x)<(w+u)/2+3/scale&&Math.abs(b-y)<(h+v)/2))return;
    used.push([x,y,w,h]);const node=shape('titles','text',{x,y,'font-size':size,class:cls},txt);
    node.style.strokeWidth=(2.25/scale)+'px';
  }
  for(const p of entries){
    if(scale<1.35&&!labels.includes(p.name))continue;
    if(scale<2&&!labels.includes(p.name)&&p.pop<4e7)continue;
    const [x,y]=p.pos;
    placeText(x,y,p.name,(short.has(p.code)?font+1:font-.6)/scale)
  }
  if(scale<1.75)for(const [x,y,txt]of oceans)placeText(x,y,txt,14,'ocean')
}
function paint(){
  const layer=$('layer').selectedIndex;
  for(let p of places)p.el.setAttribute('fill',layer===0?colors[p.area]:layer===1?bins[bin(p)]:'#fffdf6');
  const key=layer===0?Object.entries(colors).slice(0,7):layer===1?['Under 1M','1–10M','10–50M','50–100M','100M or more','No estimate'].map((n,i)=>[n,bins[i]]):[['Outline map • Turn off labels for practice','#fffdf6']];
  $('legend').replaceChildren();
  for(let [name,color]of key){
    const cell=document.createElement('span'),dot=document.createElement('i');dot.style.background=color;cell.append(dot,name);$('legend').append(cell)
  }
}
function clamp(x,a,b){return Math.max(a,Math.min(x,b))}
function view(){
  const w=1000/scale,h=512/scale;cx=clamp(cx,w/2,1000-w/2);cy=clamp(cy,h/2,512-h/2);
  svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));drawText()
}
function resetMap(){scale=1;cx=500;cy=256;view()}
function zoomPlace(p){
  const bounds=p.el.getBBox();scale=Math.min(9,Math.max(1.5,Math.min(580/bounds.width,320/bounds.height)));
  [cx,cy]=p.pos;view();$('map').scrollIntoView({block:'start'})
}
function changeScale(factor){
  scale=clamp(scale*factor,1,11);view()
}
for(let p of places){
  p.el=shape('land','path',{id:'place-'+p.code,class:'country','aria-label':p.name,d:p.d});
  p.el.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='touch'&&!down){tip.textContent=p.name;tip.hidden=false;caption(p)}
  });
  p.el.addEventListener('pointerleave',()=>{tip.hidden=true;caption(null)});
  p.el.addEventListener('click',e=>{
    if(moved){moved=false;return}
    tip.hidden=true;show(p);caption(p)
  })
}
let moved=false;
svg.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  moved=false;down={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId};tip.hidden=true
});
svg.addEventListener('pointermove',e=>{
  const r=svg.getBoundingClientRect();
  if(down&&e.pointerId===down.id){
    let dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(scale>1&&Math.hypot(dx,dy)>6){
      moved=true;svg.setPointerCapture(e.pointerId);svg.classList.add('drag');tip.hidden=true;
      cx=down.cx-dx/r.width*1000/scale;cy=down.cy-dy/r.height*512/scale;view()
    }
  }else if(!tip.hidden){
    tip.style.left=clamp(e.clientX-r.left+12,3,r.width-tip.offsetWidth-5)+'px';
    tip.style.top=Math.max(3,e.clientY-r.top-36)+'px'
  }
});
for(let ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>{down=null;svg.classList.remove('drag')});
$('plus').onclick=()=>changeScale(1.6);$('minus').onclick=()=>changeScale(.625);$('fit').onclick=resetMap;
$('layer').onchange=paint;$('labels').onchange=drawText;$('grid').onchange=()=>$('graticule').style.display=$('grid').checked?'':'none';
$('locate').onclick=()=>zoomPlace(chosen);
$('another').onclick=()=>show(places[(places.indexOf(chosen)+41)%places.length],false);
function match(p,q){
  const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return clean(p.name+' '+p.code+' '+p.city+(p.code==='USA'?' america us usa united states of america':'')).includes(clean(q.trim()))
}
const search=$('search'),results=$('matches');
function suggest(){
  results.replaceChildren();
  const q=search.value.trim();results.hidden=!q;if(!q)return;
  const list=places.filter(p=>match(p,q)).sort((a,b)=>Number(!b.name.toLowerCase().indexOf(q.toLowerCase()))-Number(!a.name.toLowerCase().indexOf(q.toLowerCase()))).slice(0,7);
  for(const p of list){
    const item=document.createElement('button');item.textContent=p.name;
    item.onclick=()=>{results.hidden=true;search.value='';show(p,true,false);$('map').scrollIntoView({block:'start'})};
    results.appendChild(item)
  }
  if(!list.length){const cell=document.createElement('span');cell.textContent='No matching places';results.append(cell)}
}
search.oninput=suggest;search.onfocus=suggest;
search.onkeydown=e=>{
  if(e.key==='Enter')results.querySelector('button')?.click();
  if(e.key==='Escape')results.hidden=true;
  if(e.key==='ArrowDown')results.querySelector('button')?.focus()
};
document.addEventListener('click',e=>{if(!e.target.closest('.find'))results.hidden=true});
for(const region of [...new Set(places.map(p=>p.area))].sort())$('region').add(new Option(region,region));
function table(){
  const all=places.filter(p=>(!$('region').value||p.area===$('region').value)&&match(p,$('filter').value));
  const start=page*10,rows=all.slice(start,start+10);
  $('rows').replaceChildren();
  for(const p of rows){
    let row=$('rows').insertRow(),link=document.createElement('button');link.textContent=p.name;
    link.onclick=()=>{show(p);$('map').scrollIntoView({block:'start'})};row.insertCell().appendChild(link);
    for(const v of [p.area,p.region,p.city||'—',population(p)])row.insertCell().textContent=v;
  }
  $('range').textContent=all.length?(start+1)+'–'+(start+rows.length)+' of '+all.length+' places':'No matches';
  $('prevPage').disabled=!page;$('nextPage').disabled=start+rows.length>=all.length
}
$('filter').oninput=$('region').onchange=()=>{page=0;table()};
$('prevPage').onclick=()=>{page--;table()};$('nextPage').onclick=()=>{page++;table()};
const exercises=[
  ['Which line marks 0° latitude?',['Prime meridian','Equator','Tropic of Cancer'],1,'The Equator separates the Northern and Southern Hemispheres.'],
  ['Which continent contains Brazil?',['Africa','North America','South America'],2,'Brazil occupies a large part of eastern South America.'],
  ['What do meridians measure?',['Longitude','Population','Elevation'],0,'Longitude is measured in degrees east or west.'],
  ['Where would you find the city of Nairobi?',['Tanzania','Kenya','Ghana'],1,'Nairobi is in Kenya, in eastern Africa.'],
  ['Which ocean lies between Africa and South America?',['Indian','Pacific','Atlantic'],2,'The Atlantic extends between the two continents.'],
  ['A region has 80,000 people and covers 2,000 km². What is its density?',['40 people per km²','400 people per km²','4 people per km²'],0,'Divide 80,000 by 2,000 to get 40.'],
  ['Which point is closest to the North Pole?',['30° N','75° N','45° S'],1,'The North Pole is at 90° N.'],
  ['Which country shares a border with Portugal?',['France','Italy','Spain'],2,'Portugal and Spain share the Iberian Peninsula.']
];
let qno=0,score=0;
function quiz(){
  const [text,answers,correct,note]=exercises[qno];
  $('step').textContent=(qno+1)+' of '+exercises.length;
  $('question').textContent=text;$('answers').replaceChildren();$('feedback').textContent='';
  let locked=false;
  answers.forEach((v,i)=>{
    const a=document.createElement('button'),letter=document.createElement('b');
    letter.textContent='ABC'[i];a.append(letter,v);$('answers').appendChild(a);
    a.onclick=()=>{
      if(locked)return;
      locked=true;if(i===correct)score++;
      a.className=i===correct?'right':'wrong';$('answers').children[correct].className='right';
      $('feedback').textContent=(i===correct?'Correct. ':'Answer '+ 'ABC'[correct]+'. ')+note;
      if(qno===exercises.length-1)$('feedback').textContent+=' Score '+score+' of '+exercises.length+'.'
    }
  });
  $('next').firstChild.textContent=qno===exercises.length-1?'Restart quiz ':'Next question '
}
$('next').onclick=()=>{qno=(qno+1)%exercises.length;if(!qno)score=0;quiz()};
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>{document.querySelector('nav .active')?.classList.remove('active');a.classList.add('active')});
paint();view();show(byCode.get('NPL'),false);quiz();table();
