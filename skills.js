// Ace progression is local to this browser and follows the player-controlled slot.
const tiers=[1.30,1.40,1.50,1.60,1.70,2.00], cap=tiers.length-1
const gold='#ffcf47',saveId='skybreak.jump.1'
let bank=0,rank=0,temporary=false,inSkills=false,between=false,previewBoom=false
try{
 const saved=JSON.parse(localStorage.getItem(saveId))
 if(Number.isSafeInteger(saved?.sp)&&saved.sp>=0&&Number.isInteger(saved.rank)&&saved.rank>=0&&saved.rank<=cap){
  bank=saved.sp;rank=saved.rank
 }
}catch{}
function storeJump(){
 try{localStorage.setItem(saveId,JSON.stringify({sp:bank,rank}));temporary=false}
 catch{temporary=true}
}
function award(){
 bank++
 storeJump()
}
function raiseJump(){
 if(!inSkills||bank<1||rank>=cap)return
 bank--;rank++;storeJump()
 openAudio();sound(rank===cap?1020:580+rank*60,.24)
 previewBoom=false
 showSkills(true)
}
function showSkills(upgraded=false){
 if(!inSkills){
  if(opening||tut||playing&&(paused||phase!=='serve'||heldBy!==null||players[0].jump))return
  between=playing;inSkills=true;previewBoom=false
  playing=false;clearControls();hud.hidden=true;menu.hidden=false
 }
 const max=rank===cap,finalStep=rank===cap-1
 menu.className='manager skills'
 menu.innerHTML=`<small><b>VENOMS</b>　/　ACE　/　${squad[lineup[0]]}　#${nums[lineup[0]]}</small>
 <button class="top" onclick="leaveSkills()">‹　${between?'MATCH':'MENU'}</button>
 <h1>JUMP <b>SKILLS</b></h1>
 <div class="balance"><strong>✦　${bank} SP</strong>　 Earn 1 SP each time Venoms scores.</div>
 <div class="stat"><span>VERTICAL JUMP</span><strong>LV. ${rank} <em>/ ${cap}</em></strong></div>
 <div class="steps">${tiers.slice(1).map((_,n)=>'<div class="'+(n<rank?'lit':'')+'"></div>').join('')}</div>
 <div class="measure">${athleticJump(rank).toFixed(2)} m ${max?'<b>MAX</b>':'<span>→</span> <b>'+athleticJump(rank+1).toFixed(2)+' m</b>'}</div>
 <div class="unlock ${max?'lit':''}"><strong>ϟ　BOOM JUMP</strong><span>${max?'UNLOCKED':'LEVEL 5'}</span><div>${max?'Jump normally to launch. Click near the peak to unleash a Boom Spike.':'Unlock a 2 m base jump and a faster, explosive spike at the top of your jump.'}</div></div>
 <div class="spend"><button class="go" onclick="raiseJump()" ${!bank||max?'disabled':''}>${max?'✓　MAX LEVEL':finalStep?'UNLOCK BOOM　·　1 SP':'＋　JUMP　·　1 SP'}</button>
 <button onclick="${between?'leaveSkills()':'modes()'}">${between?'RESUME':'PLAY MATCH'}　▶</button></div>
 <div class="saveState" role="status">${temporary?'Storage unavailable. Progress lasts this session.':upgraded?max?'BOOM JUMP UNLOCKED':'Jump upgraded to level '+rank:!bank&&!max?'Score in a match to level up.':'Upgrades apply to your ace.'}</div>
 <div class="showcase"><canvas width="640" height="600" aria-label="Animated jump and spike preview"></canvas>
 <span>${previewBoom?'BOOM PREVIEW':max?'BOOM JUMP':'CURRENT JUMP'}</span>
 ${max?'':'<button onclick="previewBoom=!previewBoom;showSkills()">'+(previewBoom?'SHOW CURRENT':'PREVIEW BOOM　›')+'</button>'}</div>`
 const panel=menu.querySelector('canvas')
 if(!panel?.isConnected||typeof panel.getContext!=='function')return
 const ctx=panel.getContext('2d'),epoch=performance.now()
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function play(now){
  if(!panel.isConnected||!inSkills)return
  const previous=c
  c=ctx
  try{jumpDemo(reduced?.7:((now-epoch)/1000)%2.65,previewBoom?cap:rank)}
  finally{c=previous}
  if(!reduced)requestAnimationFrame(play)
 }
 play(epoch)
}
function leaveSkills(){
 if(!inSkills)return
 inSkills=false
 if(!between){home();return}
 if(server)t=0
 menu.hidden=true;hud.hidden=false;playing=true;prev=0
}
function showBank(){
 const el=document.getElementById('skillHUD')
 const hidden=tut||phase!=='serve'||paused||heldBy!==null||!!players[0].jump
 if(el.hidden!==hidden)el.hidden=hidden
 if(!hidden){
  const title=rank===cap?'ϟ BOOM　'+bank+' SP':'SKILLS　'+bank+' SP'
  if(el.textContent!==title)el.textContent=title
 }
}
// The preview shares the match rig, vertical scale and striking effects.
function jumpDemo(seconds,tier){
 const boom=tier===cap,t=seconds-.27
 const q=Math.max(0,Math.min(.84,t)),air=Math.sin(Math.PI*q/.84)
 const floorY=527,k=1.64,x=253,dt=t-.42
 const peak=floorY-k*(131+61*athleticJump(tier)),a=x+55
 const p=[0,0,0]
 p.jump=q<.84?q:0;p.swing=t>.34&&t<.67?.67-t:0
 p.follow=dt>=0&&dt<.34?.34-dt:0;p.boom=boom;p.vertical=athleticJump(tier)
 c.clearRect(0,0,640,600)
 const tint=boom?gold:mint
 c.save()
 const lineY=floorY-air*k*61*athleticJump(tier)
 for(let i=0;i<14;i++){
  const yy=floorY-i*15.25*k
  line([39,yy],[i%4===0?74:53,yy],2,'#b7e3ef80')
 }
 line([37,floorY],[600,floorY],2,'#aaccef6e')
 line([38,lineY],[175,lineY],2,tint)
 dot(37,lineY,4,tint)
 label((athleticJump(tier)*air).toFixed(2)+' m',104,lineY-12,20,tint)
 c.save();c.translate(x,floorY);c.scale(k,k)
 if(q>0&&q<.84)launchFx(0,0,q,boom)
 player(p,0,true)
 c.restore()
 const u=clamp(dt/.48,0,1)
 const before=dt>.82?dt-2.65:dt
 let bx=before<0?a+before*193:a+u*427
 let by=before<0?peak+before*197+before*before*355:peak+u*(534-peak)-98*u*(1-u)
 if(dt>=0&&dt<.46)burstFx(a,peak,dt,boom,false)
 if(before<.5){
  if(before>0)comet(bx,by,.63,Math.min(200,u*620),boom)
  drawOrb(bx,by,seconds*7,1.4)
 }
 c.restore()
}
// World-space impacts track the contact point through the camera pan.
let impact=null,slowHit=0,fireball=false
const reducedMotion=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function popImpact(boom,block){
 impact={at:ball.slice(),age:0,boom,block,title:msg}
 if(!block){
  players[0].follow=.34
  slowHit=reducedMotion?0:boom?.072:.034
 }
 sound(boom?126:194,boom?.36:.22)
}
function halo(x,y,r,h,width,color){
 c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2)
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function launchFx(x,y,age,boom){
 if(reducedMotion)return
 const u=Math.min(1,age/(boom?.54:.28))
 if(u>=1)return
 const tint=boom?gold:mint,w=(1-(1-u)**3)*(boom?117:66)
 c.save();c.translate(x,y);c.globalAlpha=(1-u)**1.2
 halo(0,0,w,w*.22,5,tint);halo(0,0,w*.76,w*.14,2,white)
 if(boom){
  for(let j=-5;j<=5;j++){
   const b=j*13,top=(48+((j+5)*79%110))*Math.sin(u*2.3)
   poly([[b,-1],[b*.7,-top*.36],[b*1.43,-top],[b*.7+5,-top*.36],[b+10,-1]],j%2?gold:mint)
   dot(b*1.52,-top*1.28,2.7,white)
  }
 }
 c.restore()
}
function burstFx(x,y,age,boom,block){
 const u=clamp(age/(boom?.46:.32),0,1)
 if(u>=1)return
 c.save();c.translate(x,y)
 const r=(1-(1-u)**3)*(boom?151:block?66:98)+9
 const tint=boom?gold:block?'#80dfff':mint
 c.globalAlpha=(1-u)**1.5
 halo(0,0,r,r*.92,boom?6:3,tint)
 if(!reducedMotion){
  c.rotate(-.3+u*.24)
  halo(0,0,r*1.3,r*.37,3,white)
  for(let j=0;j<(boom?30:16);j++){
   const a=j*2.4,dx=Math.cos(a),dy=Math.sin(a),length=(.55+(j*43%19)/20)*r
   const d=length*(.15+.82*u),w=(boom?7:4)*(1-u)
   poly([[dx*d-dy*w,dy*d+dx*w],[dx*length,dy*length],[dx*d+dy*w,dy*d-dx*w]],j%3?tint:white)
   dot(dx*length*1.24,dy*length*1.24,2.5,white)
  }
  if(boom){
   for(let j=0;j<6;j++){
    c.rotate(1.0472)
    const k=r*(1+j%3*.13)
    poly([[15,0],[k*.68,-12],[k*.54,3],[k*1.5,-14],[k*.39,12],[k*.54,-4]],j%2?white:mint)
   }
  }
 }
 c.restore()
}
function comet(x,y,angle,size,boom){
 if(size<2||reducedMotion)return
 c.save();c.translate(x,y);c.rotate(angle)
 for(let n=0;n<3;n++){
  const r=[26,16,8][n],w=size*(1-n*.14)
  poly([[0,-r],[-w*.53,-r*.32],[-w*.46,-r*.76],[-w,0],[-w*.28,r*.65],[-w*.34,r*.31],[0,r]],n===0?(boom?'#ff7f3288':'#55ffdf66'):n===1?(boom?gold:mint):white)
 }
 c.restore()
}
function drawOrb(x,y,angle,k=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k)
 dot(0,0,16,ink);dot(0,0,14,'#ffda39')
 for(let i=0;i<3;i++){
  c.rotate(2.094);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-6,13,0)
  c.strokeStyle='#1354b6';c.lineWidth=5;c.stroke()
 }
 dot(-5,-6,4,'#ffffffcc');c.restore()
}
function swingBlade(sweep,boom){
 if(reducedMotion||sweep<=0||sweep>=1)return
 c.save();c.translate(10,-34);c.rotate(-1.72+sweep*2.7)
 c.globalAlpha=Math.sin(sweep*Math.PI)
 for(let i=0;i<3;i++){
  const r=48+i*7
  c.beginPath();c.arc(0,0,r,-1.95+i*.23,0)
  c.quadraticCurveTo(r-22,-38,-r*.36,-r*.94)
  c.fillStyle=i===1?white:boom?gold:mint;c.fill()
 }
 c.restore()
}
// The cut-in stays above the players and leaves the centre of the net clear.
function boomBanner(){
 if(!impact?.boom||reducedMotion||tut)return
 const u=impact.age/.48
 const k=clamp(Math.min(u*9,(1-u)*5),0,1)
 c.save();c.globalAlpha=k
 c.translate(-55*(1-k),0)
 poly([[0,119],[443,102],[360,233],[0,251]],gold)
 poly([[0,124],[431,108],[355,226],[0,244]],ink)
 if(lineup[0]===0&&aceArt.naturalWidth){
  c.save();c.beginPath();c.moveTo(0,127);c.lineTo(422,110);c.lineTo(366,194);c.lineTo(0,211);c.clip()
  c.drawImage(aceArt,994+u*37,154,262,80,0,95,436,132)
  c.restore()
 }else{
  label(squad[lineup[0]]+'   /   '+nums[lineup[0]],194,171,42,mint)
 }
 poly([[10,183],[370,170],[325,228],[10,244]],ink)
 c.rotate(-.046)
 label(impact.title,167,231,37,gold)
 c.restore()
}
