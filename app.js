const $=s=>document.querySelector(s), motionPreference=matchMedia('(prefers-reduced-motion:reduce)')
let reduced=motionPreference.matches
const projects=[
['Pace Lab','Footwear','The orange sole sets the angle for the wordmark. Drag across the drawing to change the stride of the lines.',2],
['Split Time','Sport','A sprint broken into frames. The loops follow the runner’s shoulders as they turn.',0],
['Phase Shift','Kinetic geometry','One closed curve repeats a hundred times. Move across the rings to change their twist.',0],
['Red Line','Automotive','The glow from a single tail light becomes a second image. Pull the fields of light apart.',1],
['Still House','Architecture','A concrete facade frames a branching tree. The line study translates its shadows into a shifting elevation.',2],
['Solar Bloom','Botanical','A petal catches sunlight along its rim. The loops trace the folds between the petals.',0],
['Dark Glass','Eyewear','A portrait built around the reflection in a lens. Drag the light to change the tint.',1],
['Cloud Forest','Landscape','Fog moves between overlapping ridges. Lift the contour lines to redraw the valley.',2],
['Low Frequency','Audio design','A speaker cone suggests a moving pattern. Drag the rings into a tight coil or an open spiral.',0],
['Afterglow','Light study','The horizon disappears into two pools of color. Move or drag to bring the two fields of light together.',1],
['Cold Front','Outerwear','A cobalt jacket against a flat sky. The folds of fabric become a rolling field of lines.',2],
['Form Study','Furniture','A continuous curve bends from the seat to the floor. Rotate the loops to find another profile.',0],
['Green Room','Fragrance','An exploration of light passing through a heavy glass bottle. Move the two reflections across each other.',1],
['Slow Dance','Performance','A red sleeve leaves a trail as a dancer turns. The drawing follows the same circular gesture.',0],
['Tidal','Generative drawing','A mountain ridge mirrored in water. Drag to lift the lines and bend the wave.',2]]
const pos=i=> '--pos:'+((i%4)*32.9+.65)+'% '+(Math.floor(i/4)*32.9+.65)+'%'
const num=i=>String(i+1).padStart(2,'0')
const slug=i=>projects[i][0].toLowerCase().replace(' ','-')
function heading(i,detail=false){
 const [name,cat]=projects[i]
 return '<div class="codes"><span>P.'+num(i)+'</span><span>'+(name.includes(' ')?name.split(' ').map(s=>s[0]).join(''):name.slice(0,2))+'</span></div><div class="grid meta">'+(detail?'<button class="back">Back to home</button>':'<span>Project '+num(i)+'</span>')+'<div><small>Name:</small>'+name+'</div><div><small>Study:</small>'+cat+'</div><div><small>Year:</small>2026</div></div>'
}
$('#footnav').append($('nav').cloneNode(true))
const hover=document.createElement('div');hover.className='art';hover.id='hover';hover.hidden=true;document.body.append(hover)
projects.forEach(([name],i)=>{
 const a=document.createElement('a')
 a.href='#work/'+slug(i);a.className='entry';a.innerHTML=heading(i)
 a.onpointerenter=e=>{
 if(e.pointerType==='touch')return
 hover.hidden=false
 hover.style.cssText=stripPosition(i)
 }
 a.onpointerleave=a.onclick=()=>hover.hidden=true
 $('#projects').append(a)
})
const names=['Shashi','Raindotdev','RDD']
let id=0
function fit(){
 document.querySelectorAll('.word').forEach(w=>{
 const parent=w.parentElement,H=parent.offsetHeight
 w.style.transform='scale('+((parent.clientWidth-parent.lastElementChild.getBoundingClientRect().width-H*.13)/(w.offsetWidth+6))+','+H/76+')'
 })
}
function splash(){
 if(reduced)return
 const dot=$('.star circle'),base=$('.star path')
 dot.getAnimations().concat(base.getAnimations()).forEach(a=>a.cancel())
 dot.animate([
  {transform:'translateY(0)'},
  {transform:'translateY(10%) scale(1.16,.76)',offset:.25},
  {transform:'translateY(-5%) scale(.91,1.1)',offset:.54},
  {transform:'translateY(2%)',offset:.78},
  {transform:'translateY(0)'}
 ],{duration:410,easing:'ease-in-out'})
 base.animate([{transform:'scale(1)'},{transform:'scale(1.065,.87)',offset:.32},{transform:'scale(.97,1.03)',offset:.61},{transform:'scale(1)'}],{duration:410,easing:'ease-in-out'})
}
$('.star').addEventListener('pointerenter',splash)
function switchName(){
 id=(id+1)%3
 $('#identity .word').textContent=names[id]
 $('.alias').firstChild.textContent=names[(id+1)%3]
 $('#identity').setAttribute('aria-label',names[id]+'. Switch signature to '+names[(id+1)%3])
 fit()
 if(!reduced){
 splash()
 $('.word').animate([{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],{duration:290,easing:"cubic-bezier(.2,.8,.2,1)"})
 }
}
$('#identity').onclick=$('.alias').onclick=switchName
const clock=()=>$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'})+' IST'
clock();setInterval(clock,1000)
$('.copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(b.previousElementSibling.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(b.previousElementSibling);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',1800)}
const about=$('#about'),detail=$('#project')
let stage,x=.5,y=.5,active,origin='#home',previous=location.hash,frameId
let visibleCanvas=false
const canvasObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.target===stage){
  visibleCanvas=entry.isIntersecting
  syncCanvas()
 }
})
function syncCanvas(){
 cancelAnimationFrame(frameId)
 if(!detail.open||!stage||!visibleCanvas||document.hidden)return
 const frame=t=>{
  render(stage,active,reduced?0:t*.00045)
  if(!reduced)frameId=requestAnimationFrame(frame)
 }
 frame(performance.now())
}
document.addEventListener('visibilitychange',syncCanvas)
addEventListener('resize',syncCanvas)
function route(){
 canvasObserver.disconnect()
 visibleCanvas=false
 detail.classList.remove('leaving')
 detail.getAnimations().forEach(a=>a.cancel())
 cancelAnimationFrame(frameId)
 const hash=location.hash
 const i=projects.findIndex((_,j)=>hash==='#work/'+slug(j))
 if(previous==='#projects'||previous==='#contact'||previous==='#home'||!previous)origin=previous||'#home'
 previous=hash
 if(about.open){
  if(reduced || i>=0)about.close()
  else{
   about.classList.add('leaving')
   about.getAnimations()[0]?.finished.then(()=>{if(about.classList.contains('leaving')){about.close();about.classList.remove('leaving')}}).catch(()=>{})
   setTimeout(()=>{if(about.classList.contains('leaving')){about.close();about.classList.remove('leaving')}},380)
  }
 }
 const changing=detail.open
 if(detail.open)detail.close()
 if(hash==='#about'){about.classList.remove('leaving');about.showModal();about.scrollTop=0;return}
 if(i<0)return
 const [name,cat,desc,kind]=projects[i]
 detail.innerHTML=heading(i,true)+'<a class="next" href="#work/'+slug((i+1)%15)+'">Next project</a><div class="gallery"><div><div class="poster"><div class="art" style="'+pos(i)+'"></div><span>'+name+'</span></div><canvas aria-label="Interactive motion study"></canvas></div><div class="description"><div class="brief"><small>Info:</small><p>'+desc+'</p></div><div><small>Format:</small>Concept study<br><small>By:</small>Raindotdev<img class="stamp" src="rain.svg?v=08" alt="*"></div></div></div>'
 detail.showModal();detail.scrollTop=0
 transitionProject(i,changing)
 $('.back').onclick=closePanel
 stage=$('canvas');x=y=.5;active=kind
 $('.poster').onpointermove=e=>{
 if(!reduced){const r=e.currentTarget.getBoundingClientRect();$('.poster .art').style.transform='scale(1.2) translate('+(0.5-(e.clientX-r.left)/r.width)*13+'%,'+(0.5-(e.clientY-r.top)/r.height)*13+'%)'}
 }
 stage.onpointermove=stage.onpointerdown=e=>{x=e.offsetX/stage.clientWidth;y=e.offsetY/stage.clientHeight;if(reduced)render(stage,kind,0)}
 canvasObserver.observe(stage)
}
function transitionProject(i,changing){
 if(reduced)return
 const row=document.querySelectorAll('.entry')[i]
 const rect=row.getBoundingClientRect()
 const offset=changing||rect.top>innerHeight||rect.bottom<0?0:rect.top
 const cubic='cubic-bezier(.19,1,.22,1)'
 const move=(el,from,to,duration,delay=0)=>el.animate([from,to],{duration,delay,easing:cubic,fill:'backwards'})
 if(!changing){
  detail.animate([{clipPath:'inset('+Math.max(0,offset)+'px 0 '+Math.max(0,innerHeight-rect.bottom)+'px)',background:'#fff',color:'#111'},{clipPath:'inset(0)',background:'#000',color:'#fff'}],{duration:520,easing:cubic})
  move($('#project .codes'),{translate:'0 '+offset+'px'},{translate:'0 0'},520)
 }else{
  for(const el of detail.querySelectorAll('.codes span'))move(el,{transform:'translateY(106%)'},{transform:'none'},430)
 }
 move($('#project .meta'),{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'},360,120)
 move($('.next'),{opacity:0},{opacity:1},300,180)
 move($('.poster'),{clipPath:'inset(100% 0 0)',translate:'0 28px'},{clipPath:'inset(0)',translate:'0 0'},550,165)
 move($('.description'),{clipPath:'inset(100% 0 0)',translate:'0 28px'},{clipPath:'inset(0)',translate:'0 0'},480,240)
}
function closePanel(){
 if(detail.classList.contains('leaving'))return
 if(detail.open&&!reduced){
  detail.getAnimations().forEach(a=>a.cancel())
  const index=projects.findIndex((_,j)=>location.hash==='#work/'+slug(j))
  const row=document.querySelectorAll('.entry')[index]
  const rect=row?.getBoundingClientRect()
  const y=rect&&rect.top>=0&&rect.top<innerHeight?rect.top:0
  detail.classList.add('leaving')
  const anim=detail.animate([{clipPath:'inset(0)',opacity:1},{clipPath:'inset('+y+'px 0 '+Math.max(0,innerHeight-y-(rect?.height||0))+'px)',opacity:0}],{duration:330,easing:'cubic-bezier(.33,1,.66,1)'})
  anim.finished.then(()=>{detail.classList.remove('leaving');if(detail.open&&row?.hash===location.hash){history.replaceState(null,'',origin);route()}}).catch(()=>{})
  return
 }
 history.replaceState(null,'',origin)
 route()
}
$('.close').onclick=closePanel
for(const d of [about,detail]){
 d.oncancel=e=>{e.preventDefault();closePanel()}
 d.onclick=e=>{if(e.clientX<d.getBoundingClientRect().left)closePanel()}
}
addEventListener('hashchange',route);route()
