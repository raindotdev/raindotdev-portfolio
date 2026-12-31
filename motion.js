function stripPosition(i){return '--pos:'+((i%4)*31.25+3.125)+'% '+(Math.floor(i/4)*32.9+.65)+'%'}
const clamp=t=>Math.min(1,Math.max(0,t))
const ease='cubic-bezier(.19,1,.22,1)'
const finishIntro=()=>{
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
  el.animate([{transform:'translateX(0) scaleX(0)'},{transform:'translateX('+offset+'px) scaleX(1)'}],{duration:890,delay:190+mag*32,fill:'backwards',easing:ease})
  const reveal=1290+(7-mag)*83+(n>0?38:0)
  el.firstChild.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-18%)'}],{delay:reveal-75,duration:200,fill:'forwards',easing:ease})
  el.lastChild.animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],{delay:reveal,duration:410,fill:'backwards',easing:ease})
 })
 center.animate([{clipPath:'inset(50% 0)'},{clipPath:'inset(-55% 0 -5%)'}],{duration:750,easing:ease})
 const word=$('#identity .word')
 word.innerHTML=[...word.textContent].map(l=>'<span>'+l+'</span>').join('')
 fit()
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 await Promise.all([wait(2220),Promise.race([wait(1100),document.fonts.ready])])
 if(!intro.isConnected)return
 const curve='cubic-bezier(.65,0,.16,1)'
 cards.forEach((el,i)=>{
  const n=i-7,m=Math.abs(n),offset=n*stride
  if(!n)return
  const slide=(x,y,r,s)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')'
  el.animate([
   {transform:slide(offset,0,0,1)},
   {transform:slide(offset*1.05,end*.1,-n*1.4,1),offset:.24},
   {transform:slide(offset*.64,end*(1-m*.135),n*3,.97),offset:.64},
   {transform:slide(0,end,0,.86)}
  ],{duration:1110,delay:m*28,easing:curve,fill:'forwards'})
 })
 center.animate([{transform:'translateY(0)'},{transform:'translateY('+end+'px)'}],{duration:930,easing:curve,fill:'forwards'})
 await wait(1210)
 if(!intro.isConnected)return
 intro.remove()
 Array.from(word.children).forEach((el,i)=>arrival(el,[
  {clipPath:'inset(0 0 100%)',transform:'translateY(82%) skewY(9deg)'},
  {clipPath:'inset(0)',transform:'none'}],1100,i*43))
 arrival($('.star'),[{transform:'translateY(130%) scale(0)'},{transform:'none'}],870,230)
 for(const [i,el] of [...document.querySelectorAll('.head>*,.bio>span,.bio>div')].entries())
  arrival(el,[{clipPath:'inset(0 0 100%)',translate:'0 90%'},{clipPath:'inset(-50% 0)',translate:'0 0'}],810,250+i*46)
}
let measured,scrollFrame,current=scrollY,lastTick=0
const panel=$('.info'),photo=$('.photo'),bio=$('.bio'),mini=$('.bio .mini')
function measure(){
 fit()
 const h=$('.sticky').offsetHeight,w=document.documentElement.clientWidth
 const base=h<=470&&w>h?h*.08:w*(w<=760?.2:.0665)
 const bottom=parseFloat(getComputedStyle(bio).bottom)+$('.bio>div').offsetHeight
 measured={w,h,base,origin:h-bottom-base*1.2}
 current=scrollY
 paint(current)
}
function paint(y){
 const {w,h,base,origin}=measured
 const u=Math.max(0,y/h),z=clamp(u/1.25)**1.115,depth=clamp((u-1.25)/2.05)
 const width=base+(w-base)*z
 const height=Math.min(h,base*1.2+(h-base*1.2)*z+Math.sin(z*Math.PI)*h*.25)
 const top=origin*(1-z)**1.38
 const delta=Math.max(-.12,Math.min(.12,(scrollY-y)/h))
 $('#projects').style.setProperty("--bend",(-delta*11)+"deg")
 photo.style.cssText='width:'+width+'px;height:'+height+'px;transform:translate3d('+((w-width)/2)+'px,'+top+'px,0);border-radius:'+Math.abs(delta*30)+'%'
 photo.firstElementChild.style.transform='scale('+(1+depth*.94+Math.abs(delta)*.4)+') translateY('+(-depth*14)+'%)'
 for(const el of bio.querySelectorAll(':scope>span,:scope>div')){
  el.style.opacity=1-clamp(u*7)
  el.style.translate='0 '+(-y*.48)+'px'
 }
 mini.style.translate='0 '+(-Math.min(y,h)*.97)+'px'
 mini.style.opacity=1-clamp((u-.42)*4)
 mini.style.pointerEvents=u>.55?'none':'auto'
 const k=clamp((u-1.48)*3.3)
 panel.style.opacity=k
 panel.style.pointerEvents=k>.5?'auto':'none'
 panel.style.transform='translateY('+(1-k)*48+'px)'
 photo.style.filter='brightness('+(1-k*.46)+')'
 $('#top').style.translate='0 '+(scrollY-y)+'px'
}
function tick(now){
 const dt=Math.max(1,Math.min(45,now-lastTick||16));lastTick=now
 current+=(scrollY-current)*(reduced?1:1-Math.exp(-dt/94))
 if(Math.abs(scrollY-current)<.25)current=scrollY
 paint(current)
 scrollFrame=current===scrollY?0:requestAnimationFrame(tick)
}
function follow(){
 if(scrollY>1&&$('#intro'))finishIntro()
 if(!scrollFrame)scrollFrame=requestAnimationFrame(tick)
}
measure()
addEventListener('resize',()=>{finishIntro();measure()})
addEventListener('scroll',follow,{passive:true})
document.fonts.ready.then(measure)
addEventListener('load',measure)
addEventListener('pointerdown',()=>{if($('#intro'))finishIntro()},{capture:true})
addEventListener('keydown',()=>{if($('#intro'))finishIntro()})
addEventListener('hashchange',finishIntro)
opening().catch(finishIntro)
