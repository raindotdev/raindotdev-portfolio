let introActive=true
function stripPosition(i){return '--pos:'+((i%4)*31.25+3.125)+'% '+(Math.floor(i/4)*32.9+.65)+'%'}
const clamp=t=>Math.min(1,Math.max(0,t))
const ease='cubic-bezier(.22,.83,.25,1)'
const finishIntro=()=>{
 introActive=false
 document.querySelector('#intro')?.remove()
 for(const el of document.querySelectorAll('[data-arrival]')){
  el.getAnimations().forEach(a=>a.cancel())
  el.removeAttribute('data-arrival')
 }
}
function arrival(el,frames,duration,delay=0,easing=ease){
 el.dataset.arrival=''
 return el.animate(frames,{duration,delay,easing,fill:'backwards'})
}
async function opening(){
 if(reduced||scrollY||location.hash&&location.hash!=='#home'){finishIntro();return}
 const film=$('#film'),intro=$('#intro')
 const rect=$('.photo').getBoundingClientRect(),w=rect.width
 const stride=Math.max(w*1.05,Math.min(w*1.44,(innerWidth-w)*.245))
 const end=rect.top+rect.height/2-innerHeight/2
 film.style.setProperty('--size',w+'px')
 const index=[0,3,1,4,5,6,10,7,2,9,11,8,14,12,13]
 const words=['Draw','Frame','Explore','Sketch','Design','Create','UI Design','','Motion Design','Code','Animate','Build','Play','Prototype','Launch']
 const logo='<span class="mini">rdd<img src="rain.svg" alt=""></span>'
 film.innerHTML=index.map((v,i)=>i===7?'<div class="center">'+logo+'</div>':'<div class="card"><span class="verb"><b>'+words[i].replace(' ','<br>')+'<img src="rain.svg" alt=""></b></span><div class="art" style="'+stripPosition(v)+'"></div></div>').join('')
 
 const center=$('#film .center')
 const cards=[...film.children]
 cards.forEach((el,i)=>{
  const n=i-7,mag=Math.abs(n),offset=n*stride
  if(!n)return
  el.style.transform='translateX('+offset+'px)'
  el.animate([{transform:'translateX(0) scaleX(0)'},{transform:'translateX('+offset+'px) scaleX(1)'}],{duration:610,delay:70+mag*22,fill:'backwards',easing:ease})
  const reveal=1000+(7-mag)*64+(n>0?38:0)
  el.firstChild.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-18%)'}],{delay:reveal-75,duration:200,fill:'forwards',easing:ease})
  el.lastChild.animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],{delay:reveal,duration:410,fill:'backwards',easing:ease})
 })
 center.animate([{clipPath:'inset(50% 0)'},{clipPath:'inset(-55% 0 -5%)'}],{duration:750,easing:ease})
 const word=$('#identity .word')
 word.innerHTML=[...word.textContent].map(l=>'<span>'+l+'</span>').join('')
 fit()
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 await Promise.all([wait(1790),Promise.race([wait(1100),document.fonts.ready])])
 if(!intro.isConnected)return
 const curve='cubic-bezier(.4,0,.17,1)'
 cards.forEach((el,i)=>{
  const n=i-7,m=Math.abs(n),offset=n*stride
  if(!n)return
  const slide=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')'
  el.animate([
   {transform:slide(offset,0,0,1)},
   {transform:slide(offset*1.05,end*.1,-n*1.4,1),offset:.24},
   {transform:slide(offset*.64,end*(1-m*.135),n*3,.97),offset:.64},
   {transform:slide(0,end,0,.86)}
  ],{duration:820,delay:m*15,easing:curve,fill:'forwards'})
 })
 center.animate([{transform:'translateY(0)'},{transform:'translateY('+end+'px)'}],{duration:775,easing:curve,fill:'forwards'})
 await wait(935)
 if(!intro.isConnected)return
 intro.remove()
 Array.from(word.children).forEach((el,i)=>arrival(el,[
  {clipPath:'inset(0 0 100%)',transform:'translateY(66%)'},
  {clipPath:'inset(0)',transform:'none'}],670,i*27))
 arrival($('.star'),[{transform:'translateY(130%) scale(0)'},{transform:'none'}],580,145)
 for(const [i,el] of [...document.querySelectorAll('.head>*,.bio>span,.bio>div')].entries())
  arrival(el,[{clipPath:'inset(0 0 100%)',translate:'0 36%'},{clipPath:'inset(-50% 0)',translate:'0 0'}],490,125+i*26)
}
let measured,scrollFrame,current=scrollY,lastTick=0,velocity=0
const panel=$('.info'),photo=$('.photo'),bio=$('.bio'),mini=$('.bio .mini')
const bioLines=bio.querySelectorAll(':scope>span,:scope>div')
const picture=photo.firstElementChild
function measure(){
 fit()
 const h=$('.sticky').offsetHeight,w=document.documentElement.clientWidth
 const base=h<=470&&w>h?h*.08:w*(w<=760?.2:.0665)
 const bottom=parseFloat(getComputedStyle(bio).bottom)+$('.bio>div').offsetHeight
 if(reduced)$("#zoom").style.setProperty("--info-space",panel.offsetHeight+"px")
 measured={w,h,base,origin:h-bottom-base*1.2}
 current=scrollY
 velocity=0
 paint(current)
}
function paint(y){
 const {w,h,base,origin}=measured
 const u=reduced?0:Math.max(0,y/h)
 const z=clamp(u/1.25)**1.115,depth=clamp((u-1.25)/2.05)
 const width=base+(w-base)*z
 const height=Math.min(h,base*1.2+(h-base*1.2)*z+Math.sin(z*Math.PI)*h*.25)
 const top=origin*(1-z)**1.38
 // Transform a fixed clip and counter-scale its content to preserve the photo ratio.
 const sx=width/w,sy=height/h
 const cover=Math.max(width/1672,height/941)*(1+depth*.94)
 const left=(width-1672*cover)*.48
 const up=(height-941*cover)*.5-depth*height*.19
 photo.style.transform='translate3d('+((w-width)/2)+'px,'+top+'px,0) scale('+sx+','+sy+')'
 picture.style.transform='translate3d('+left/sx+'px,'+up/sy+'px,0) scale('+cover/sx+','+cover/sy+')'
 for(const el of bioLines){
  el.style.opacity=1-clamp(u*7)
  el.style.translate='0 '+(-Math.min(u,.15)*h*.48)+'px'
 }
 mini.style.translate='0 '+(-Math.min(u,1)*h*.97)+'px'
 mini.style.opacity=1-clamp((u-.42)*4)
 mini.style.pointerEvents=u>.55?'none':'auto'
 const k=reduced?1:clamp((u-1.48)*3.3)
 const inactive=k<.5
 if(panel.inert!==inactive)panel.inert=inactive
 panel.style.opacity=k
 panel.style.transform='translateY('+(1-k)*32+'px)'
 photo.style.setProperty('--shade',reduced?0:k*.46)
}
// Critically damped spring with continuous velocity when scrolling reverses.
function tick(now){
 const dt=lastTick?Math.min(.05,(now-lastTick)/1000):1/60
 lastTick=now
 const target=Math.max(0,scrollY),gap=current-target
 const rate=36, decay=Math.exp(-rate*dt),v=velocity+rate*gap
 velocity=(velocity-rate*v*dt)*decay
 current=target+(gap+v*dt)*decay
 if(Math.abs(target-current)<.15&&Math.abs(velocity)<8 || Math.abs(gap)>measured.h*1.5){
  current=target
  velocity=lastTick=0
 }
 paint(current)
 scrollFrame=lastTick?requestAnimationFrame(tick):0
}
function follow(){
 if(scrollY>1&&introActive)finishIntro()
 if(reduced||scrollFrame)return
 if(scrollY>measured.h*3.4&&current>measured.h*3.4){current=scrollY;return}
 scrollFrame=requestAnimationFrame(tick)
}
measure()
addEventListener('resize',()=>{finishIntro();measure()})
addEventListener('scroll',follow,{passive:true})
document.fonts.ready.then(measure)
addEventListener('load',measure)
for(const event of ['pointerdown','keydown','hashchange'])addEventListener(event,finishIntro,{capture:true})
motionPreference.addEventListener('change',()=>{
 reduced=motionPreference.matches
 finishIntro()
 cancelAnimationFrame(scrollFrame)
 scrollFrame=lastTick=0
 measure()
 if(detail.open)syncCanvas()
})
opening().catch(finishIntro)
