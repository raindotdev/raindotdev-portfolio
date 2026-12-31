const {sin,cos,PI}=Math
function render(el,i,t){
 const w=el.clientWidth,h=el.clientHeight,s=Math.min(w,h),d=Math.min(devicePixelRatio,2)
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const c=el.getContext('2d')
 c.setTransform(d,0,0,d,0,0);c.globalCompositeOperation='source-over'
 c.fillStyle=['#b1ff47','#080315','#1427d7'][i];c.fillRect(0,0,w,h)
 const a=el===stage?x:.5,b=el===stage?y:.5
 if(i===0){
 c.translate(w/2,h/2);c.lineWidth=s*.006
 for(let k=0;k<100;k++){
 const p=k/100
 c.beginPath();c.ellipse(s*.26*cos(p*6.28+t),s*.19*sin(p*6.28+t),s*.33,s*(.05+b*.21),p*PI*(1+2*a)+t,0,PI*2);c.stroke()
 }
 }else if(i===1){
 c.globalCompositeOperation='lighter'
 for(let k=0;k<30;k++){
 const q=k/30,xx=w*(.5+(a-.5)*cos(q*PI)+.29*cos(q*5+t)),yy=h*(b+.26*sin(q*8+t))
 const g=c.createRadialGradient(xx,yy,0,xx,yy,.55*s)
 g.addColorStop(0,k<15?'#ff38003a':'#674aff40');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(xx-s,yy-s,s*2,s*2)
 }
 }else{
 c.lineWidth=1.3;c.strokeStyle='#fff'
 for(let k=0;k<78;k++){
 c.beginPath()
 for(let j=0;j<=240;j++){
 const q=j/240,p=k/78
 c.lineTo(q*w,h*(.22+p*.56+.12*sin(q*9+p*5+t)+(.12+b*.29)*Math.exp(-18*(q-a)**2)*cos(p*6+t)))
 }
 c.stroke()
 }
 }
}
