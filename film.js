// SKYBREAK • First flight. Analytic motion keeps the cuts and contacts on the same frame at any refresh rate.
const skyLogo=new Image(),stadiumArt=new Image(),aceArt=new Image()
stadiumArt.src='arena.webp'
aceArt.src='cover.webp'
skyLogo.onload=()=>{
 const icon=document.createElement('canvas')
 icon.width=icon.height=96
 icon.getContext('2d').drawImage(skyLogo,0,skyLogo.naturalHeight*.3,skyLogo.naturalHeight*.64,skyLogo.naturalHeight*.64,0,0,96,96)
 const link=document.createElement('link')
 link.rel='icon';link.href=icon.toDataURL()
 document.head.appendChild(link)
}
skyLogo.src='logo.webp'
const film=(()=>{
 const PI=Math.PI,TAU=PI*2,cos=Math.cos,sin=Math.sin,lerp=(a,b,k)=>a+(b-a)*k
 const sat=x=>Math.min(1,Math.max(0,x)),unit=(x,a,b)=>sat((x-a)/(b-a)),ease=k=>k*k*(3-2*k),smooth=(x,a,b)=>ease(unit(x,a,b))
 const mix=(a,b,k)=>a.map((v,j)=>lerp(v,b[j],k)),hash=n=>Math.abs(sin(n*362.88)*4579)%1
 const night='#040b19',aqua='#5affc3',sun='#ffcd36',ice='#ebffff'
 let t,eye,turn,tilt,distance
 const at=(a,b)=>smooth(t,a,b)
 function shade(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,20,39,0)');rect(x-r,y-r,2*r,2*r,g)
 }
 function ring(x,y,r,h,w,col){
  c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function path(d,col,edge,w=1){
  const p=new Path2D(d);c.fillStyle=col;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 }
 function word(s,x,y,size,col,align='center'){
  c.fillStyle=col;c.textAlign=align;c.font='italic 900 '+size+'px Arial, "Liberation Sans", sans-serif';c.fillText(s,x,y)
 }
 function streak(x,y,dx,dy,width,col){poly([[x-dy*width,y+dx*width],[x+dx,y+dy],[x+dy*width,y-dx*width]],col)}
 function flare(x,y,r,col){
  c.save();c.globalCompositeOperation='lighter';shade(x,y,r,col);dot(x,y,r*.9,ice,1.4);dot(x,y,1.3,ice,r*.14);c.restore()
 }
 function shock(x,y,u,floor=false){
  if(u<=0||u>=1)return
  const k=1-(1-u)**3
  c.save();c.globalAlpha=1-u
  c.translate(x,y)
  for(let j=0;j<60;j++){
   const a=j*2.39996,d=(30+hash(j)*560)*k,dx=cos(a),dy=floor?-Math.abs(sin(a))*.72:sin(a)
   streak(d*dx,d*dy,dx*170*(1-u),dy*170*(1-u),.003+hash(j+8)*.023,j%3?ice:sun)
  }
  for(let j=0;j<3;j++){
   let r=35+k*(305+j*175)
   ring(0,0,r,r*(floor?.19:.94),j===0?5:2,j===2?aqua:ice)
  }
  flare(0,0,350*(1-u),'#55ffccb0');c.restore()
 }
 function speed(x,y,amount){
  if(amount<.005)return
  c.save();c.globalAlpha=amount*.63
  for(let i=0;i<135;i++){
   let a=i*2.4,d=250+hash(i+55)*520+((hash(i)+t*2.8)%1)*130
   let dx=cos(a),dy=sin(a)*.77
   streak(x+d*dx,y+d*dy,dx*610,dy*610,.001+hash(i)*.007,i%4?'#c4f6ff88':aqua)
  }c.restore()
 }
 // World space is in metres, with the net at x=0.
 function project(x,y,z){
  const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2]
  const depth=dz*cos(turn)+dx*sin(turn),s=1280/Math.max(.13,distance-depth*cos(tilt)-dy*sin(tilt))
  return [720+(dx*cos(turn)-dz*sin(turn))*s,405+(depth*sin(tilt)-dy*cos(tilt))*s,s]
 }
 function floorPatch(x,z,w,h,col){
  const corners=[[x,z],[x+w,z],[x+w,z+h],[x,z+h]].map(([x,z])=>project(x,0,z))
  poly(corners,col)
 }
 function strip(a,b,w,col){
  const A=project(...a),B=project(...b)
  if(Math.abs(a[2]-b[2])>1&&Math.max(A[2],B[2])>1.4*Math.min(A[2],B[2])){
   let middle=mix(a,b,.5);strip(a,middle,w,col);strip(middle,b,w,col);return
  }
  line(A.slice(0,2),B.slice(0,2),Math.min(w*(A[2]+B[2])/2,w*710),col)
 }
 function stadium(){
  rect(-250,-180,1940,1190,night)
  let base=project(eye[0],0,-10)[1],H=Math.max(820,base+160),W=H*2.4
  if(stadiumArt.naturalWidth)c.drawImage(stadiumArt,720-W/2-eye[0]*11+turn*335,base-H,W,H)
  const mist=c.createLinearGradient(0,0,0,870)
  mist.addColorStop(0,'#00081838');mist.addColorStop(.55,'#07152a33');mist.addColorStop(1,'#081123c0')
  rect(-200,-150,1840,1110,mist)
  const edge=project(eye[0],0,-9.5)[1]
  rect(-300,edge-37,2100,38,'#071426')
  for(let i=-1;i<=8;i++){
   let x=i*260-eye[0]*27+turn*220
   rect(x,edge-35,252,32,i%2?'#0f3844':'#40efb9')
   word(i%2?'VENOMS   /   10':'YVZ    SKYBREAK',x+128,edge-11,21,i%2?ice:night)
  }
  rect(-300,edge,2100,1300,'#097593')
  if(tilt>.01){
   const near=Math.min(5,eye[2]+distance*.62)
   floorPatch(-9,-4.5,18,4.5+near,'#cf7950')
   for(let i=0;i<72;i++)floorPatch(-9+i*.25,-4.5,.256,4.5+near,['#ffb679','#f5a368','#ffb26b','#f7ab6e'][i%4])
   floorPatch(-3,-4.5,6,4.5+near,'#fff6d42e')
   for(let x of [-9,-3,0,3,9])floorPatch(x-.03,-4.5,.06,4.5+near,ice)
   for(let z of [-4.5,4.45])if(z<near)floorPatch(-9,z,18,.06,ice)
   for(let i=0;i<20;i++)floorPatch(-9+i*.96,-4.5,.35,4.5+near,'#ffeebb1f')
  }
 }
 function mesh(){
  let far=-4.7,near=Math.min(4.7,eye[2]+distance*.69)
  if(near<far)return
  for(let z=far;z<near;z+=.15)strip([0,1.43,z],[0,2.43,z],.009,'#061024c7')
  for(let y=1.43;y<2.43;y+=.14)strip([0,y,far],[0,y,near],.009,'#051221bb')
  for(let y of [1.43,2.43])strip([0,y,far],[0,y,near],y>2?.069:.026,ice)
  for(let z of [far,4.7])if(z<=near&&(z<0||distance>9)){
   strip([0,0,z],[0,2.59,z],.18,'#0c2041')
   strip([0,0,z],[0,2.55,z],.085,'#2d77a4')
   for(let j=0;j<8;j++)strip([0,2.45+j*.1,z],[0,2.55+j*.1,z],.024,j%2?ice:'#ff4350')
  }
 }
 function volleyball(x,y,r,rotation){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  dot(0,0,101,'#031526');dot(0,0,99,'#ffca22')
  c.save();c.rotate(rotation)
  for(let i=0;i<3;i++){
   c.rotate(TAU/3)
   path('M0 0 Q-48 -25 -21 -96 A99 99 0 0 1 21 -96 Q-15 -52 0 0','#174bc7','#08183c',1.4)
   path('M0 0 Q-3 -52 31 -93 A99 99 0 0 1 64 -75 Q12 -44 0 0','#275fde','#0b1d4d',1.1)
   path('M0 0 Q32 -50 78 -60 Q30 -46 0 0','#542c06')
  }
  c.restore()
  let g=c.createRadialGradient(-34,-46,2,-22,-29,127)
  g.addColorStop(0,'#fffcd585');g.addColorStop(.46,'#fff2c000');g.addColorStop(.8,'#270e4855');g.addColorStop(.94,'#03133890');g.addColorStop(1,'#79ffeaac')
  dot(0,0,100,g);ring(0,0,99,99,1.6,'#bdfbffbb')
  c.rotate(-.56);dot(0,-75,28,'#ffffff98',6);c.restore()
 }
 // Local rig in centimetres. Limb pairs rotate from hip and shoulder joints.
 function link(a,len,angle){return [a[0]+len*cos(angle),a[1]+len*sin(angle)]}
 function limb(a,b,w,v,col,dark){
  let u=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2,dx=cos(u),dy=sin(u)
  const q=(p,r)=>[p[0]+dx*r,p[1]+dy*r]
  line(a,b,Math.min(w,v)*2+3,night)
  poly([q(a,w+1.3),q(b,v+1.3),q(b,-v-1.3),q(a,-w-1.3)],night)
  dot(...a,w,col);dot(...b,v,col);poly([q(a,w),q(b,v),q(b,-v),q(a,-w)],col)
  poly([q(a,w),q(b,v),q(b,v*.12),q(a,w*.6)],dark)
  line(q(a,-w*.89),q(b,-v*.88),.9,'#fff4ddbb')
 }
 function face(hero,hair,skin){
  c.save()
  path('M-14 -10 Q-9 -22 8 -17 Q16 -14 15 -4 L19 2 L16 3 L14 11 L9 15 L-7 10 L-14 1Z',skin,night,1.5)
  path('M-10 -6 L15 -10 L3 -3 L-1 8 L10 14 L-9 10Z','#471e3c55')
  path('M4 -3 L14 -5 Q14 2 8 1 Z',ice,night,.67);dot(11,-2,2.2,hero?aqua:'#bf6230');dot(11,-2,1.2,night)
  line([3,-6],[14,-5],1.8,night);line([12,7],[16,6],1.2,night)
  path('M-14 7 L-24 1 L-18 0 L-27 -8 L-17 -6 L-26 -18 L-12 -13 L-16 -24 L-6 -19 L1 -29 L2 -21 L16 -27 L11 -20 L24 -21 L16 -15 L22 -13 L12 -7 L13 -13 L3 -4 L4 -11 L-6 1 L-6 -6Z',hair,night,1.25)
  path('M-14 5 L-22 -5 L-12 -1 L-19 -13 L-8 -7 L-3 -15 L-4 -9 L9 -17 L-6 0 L-6 -6Z','#14224d66')
  path('M-21 -15 L-10 -11 L-14 -21 L-4 -17 L-6 -20 L11 -23 L-2 -17 L-9 -13Z','#ffffff88')
  dot(-6,2,3.7,skin,4.8);line([-7,1],[-5,3],1,'#743822');c.restore()
 }
 function athlete(x,y,z,id,pose){
  const [X,Y,s]=project(x,y,z),[fx,fy]=project(x,0,z)
  if(X<-s*2||X>1440+s*2||s>1500)return
  const enemy=id>2,hero=id===0,trim=enemy?'#ffdaaf':aqua,shirt=enemy?'#d62b46':'#142237',skin=['#d8925e','#f2b482','#ffbb92','#da8957','#f9b780','#e9aa7a'][id]
  const hair=['#eff5ff','#293458','#ff603b','#ff6363','#ffce64','#324867'][id]
  let {run=0,step=0,air=0,load=0,hit=0,setting=0,block=0,lean=0}=pose
  dot(fx,fy,s*.56,'#44254952',s*.078)
  c.save();c.translate(X,Y);c.scale((enemy?-1:1)*s/100,s/100);c.lineCap='round';c.lineJoin='round'
  const hip= -90+load*24+run*5*Math.abs(sin(step))
  for(let j of [-1,1]){
   let stride=run*j*sin(step)
   let a=[j*8,hip],ankle=[j*24+stride*48-9*load-air*(j===-1?47:22),-8-Math.max(0,j*cos(step))*run*34-air*(j===-1?46:20)]
   let dx=ankle[0]-a[0],dy=ankle[1]-a[1],d=Math.hypot(dx,dy),bend=Math.sqrt(Math.max(0,45*45-d*d*.25))
   let knee=[a[0]+dx*.5+bend*dy/d,a[1]+dy*.5-bend*dx/d]
   limb(knee,ankle,8,4.8,skin,'#9a503d')
   limb(mix(knee,ankle,.44),ankle,6.4,5.4,ice,'#9eb3c2')
   limb(a,knee,12,8,skin,'#994333')
   limb(a,mix(a,knee,.63),14,12,shirt,night)
   line(mix(a,knee,.24),mix(a,knee,.6),2.8,trim)
   limb(mix(a,knee,.86),mix(knee,ankle,.15),9.4,9,night,'#23324b')
   c.save();c.translate(...ankle);c.rotate(air*(j<0?.85:.32))
   path('M-8 -7 L5 -6 L11 -2 L24 1 L28 6 L24 9 L-8 8Z',ice,night,1.8)
   path('M-7 -4 L-1 -6 L6 1 L21 3 L9 5 L2 3 L-5 5Z',shirt)
   line([-7,8],[25,8],2.4,trim);c.restore()
  }
  c.translate(0,hip);c.rotate(lean)
  function arm(j){
   let a=[j*18,-56],u=1.29+j*.72+run*j*sin(step)*.81,v=u-1.13
   u=lerp(u,2.89,load);v=lerp(v,2.48,load)
   const up=Math.max(setting,block)
   if(up){u=lerp(u,j===1?-.83:-2.22,up);v=lerp(v,j===1?-1.92:-1.02,up)}
   if(air&&!block){
    if(j===1&&u>1.8)u-=TAU
    if(j===1){
     // Open the hitting shoulder on the wind-up and drive it through contact.
     a[0]-=air*35*(1-smooth(hit,0,.4))
     u=lerp(u,-2.92+hit*3.57,air);v=lerp(v,-1.56+hit*1.88,air)
    }
    else{a[0]+=air*34*(1-smooth(hit,.08,.44));u=lerp(u,-.55+hit*2.36,air);v=lerp(v,-.86+hit*2.58,air)}
   }
   let el=link(a,31,u),w=link(el,29,v)
   limb(a,el,8.2,5.6,skin,'#934231');limb(el,w,6.6,3.8,skin,'#944433')
   limb(a,mix(a,el,.43),10,9,shirt,night)
   let cuff=mix(a,el,.42)
   line(link(cuff,8,u+PI/2),link(cuff,8,u-PI/2),3.4,trim)
   c.save();c.translate(...w);c.rotate(v);dot(3,0,6,skin,4.9)
   for(let n=-2;n<=2;n++)line([4,n*1.4],[n===-2?8:14-Math.abs(n),n*(air||up?3:2)],1.65,skin)
   c.restore()
  }
  arm(-1)
  limb([0,-58],[2,-72],9,7,skin,'#8f3e30')
  path('M-22 -60 L-9 -67 L3 -59 L10 -67 L22 -59 L25 -37 L19 -13 L23 1 L-20 3 L-18 -14 L-26 -38 Z',shirt,night,2)
  path('M-20 -57 L-9 -27 L-16 -31 L-3 -6 L-16 -14 L-13 0 L-21 2 L-19 -19 L-26 -43Z',trim)
  path('M6 -57 L21 -48 L17 -21 L3 -14 L16 -15 L7 -5 L21 -2 L19 -20 L25 -36 L21 -56Z','#050d225e')
  path('M-12 -66 L3 -59 L10 -67 L15 -64 L4 -53Z',trim)
  line([-17,0],[21,-2],3,trim)
  c.save();if(enemy)c.scale(-1,1)
  word([10,7,11,9,8,2][id],3,-19,26,ice);c.restore()
  arm(1)
  c.translate(5,-79);c.rotate(-lean*.64-.29+hit*.44);face(hero,hair,skin)
  c.restore()
 }
 const contact=[-.79,3.58,.76],ground=[5.57,.17,1.27]
 function position(time){
  if(time<2.4){
   const f=unit(time,0,2.4)
   return [-6.5+3.81*f,lerp(3.15,2.2,f)+8.9*f*(1-f),lerp(1.8,-1.55,f)]
  }
  if(time<=5.68){
   // Stretch the last tenth of the set as the hitter reaches apex.
   let f=.79*(1-(1-unit(time,2.4,4.18))**1.34)+.15*smooth(time,4.12,5.5)+.06*unit(time,5.5,5.68)
   let v=mix([-2.69,2.2,-1.55],contact,f)
   v[1]+=6.44*f*(1-f);return v
  }
  if(time<=6.5){
   let f=unit(time,5.74,6.5)**1.34
   let v=mix(contact,ground,f);v[1]+=.49*f*(1-f);return v
  }
  const f=unit(time,6.5,7.31)
  return [5.57+1.36*f,.17+3.98*f-1.85*f*f,1.27+2.68*f]
 }
 function setup(){
  const shots=[
   [0,[-2,2,0],21,-.37,.34,-.04],
   [.73,[-2,2,0],21,-.37,.34,-.04],
   [1.58,[-3.4,2,0],12.6,-.26,.19,-.045],
   [2.4,[-2.7,1.67,-1.46],4.68,-.19,.087,-.055],
   [2.76,[-3.5,1.94,-.75],6.34,-.12,.05,-.055],
   [3.26,[-4.05,1.07,.76],4.4,.08,.08,.045],
   [3.65,[-2.71,.81,.76],3.66,.11,.046,.055],
   [4.18,[-1.83,2.64,.76],5.84,-.14,.015,.085],
   [4.6,[-1.42,2.69,.76],6,-.17,.015,.075],
   [4.89,[-1.21,2.83,.76],5.78,-.16,.015,.042],
   [5.48,[-1.15,2.98,.76],4.32,-.095,.012,.048],
   [5.68,[-1.18,3.14,.76],3.47,-.065,.015,.012],
   [5.86,[.26,3,.81],5.18,.055,.05,.093],
   [6.28,[3.73,1.61,1.15],3.44,-.23,.08,.12],
   [6.5,[5.54,.43,1.25],2.35,-.12,.14,.015],
   [6.7,[5.85,.84,1.84],3,-.32,.11,-.04],
   [7.3,[6.92,2.29,3.95],.17,-.24,.06,-.16],
   [7.31,[0,.58,0],5,-.1,.64,-.12],
   [8.2,[0,1.44,0],15.1,-.16,.25,-.02],
   [10,[0,1.92,0],19.75,.014,.16,0]
  ]
  let i=1;while(i<shots.length-1&&shots[i][0]<t)i++
  const a=shots[i-1],b=shots[i],u=unit(t,a[0],b[0]),k=(i===16||i===15)?u:ease(u)
  eye=mix(a[1],b[1],k);distance=lerp(a[2],b[2],k);turn=lerp(a[3],b[3],k);tilt=lerp(a[4],b[4],k)
  return lerp(a[5],b[5],k)
 }
 function cast(){
  const landing=at(6,6.7),air=1-(1-at(3.68,4.35))**2-landing**2
  let back=at(7.31,8.2)
  let x=-6.7+4.32*at(2.01,3.89)+.84*at(3.67,4.38)+.37*landing-3.2*back
  let run=at(1.95,2.44)*(1-at(3.39,3.66)),load=at(3.32,3.64)*(1-at(3.64,3.85))
  const hit=.42*at(5.36,5.68)+.58*at(5.72,5.99)
  const block=at(3.79,4.48)*(1-at(5.81,6.45))
  athlete(-7,0,-3.25,2,{lean:.34,load:.32})
  athlete(6.92,0,-2.9,4,{lean:.35,load:.5})
  athlete(-2.72,0,-1.55,1,{setting:at(1.91,2.33)*(1-at(2.52,2.96)),load:at(1.66,2.16)*(1-at(2.18,2.4)),lean:-.07})
  athlete(.68,1.05*block,-.9,5,{air:block,block,lean:.09})
  if(eye[0]+sin(turn)*distance>=0)mesh()
  athlete(.71,1.04*block,1.4,3,{air:block,block,lean:.08})
  if(eye[0]+sin(turn)*distance<0)mesh()
  athlete(x,1.51*air,.76,0,{air,hit,run,step:4.48*(x+6.7),load,lean:.1+run*.33+load*.46-.42*air+hit*.91})
 }
 function playBall(){
  const [x,y,z]=position(t),p=project(x,y,z),r=.177*p[2]
  const shadow=project(x,0,z)
  dot(shadow[0],shadow[1],shadow[2]*.21,'#08122566',shadow[2]*.048)
  if(t>5.68&&t<6.86){
   const tail=[]
   for(let j=0;j<18;j++)tail.push(project(...position(Math.max(5.68,t-j*.014))))
   for(let j=17;j>0;j--){
    const from=tail[j],to=tail[j-1]
    let size=.16*to[2]*(18-j)/18
    c.save();c.lineCap='round'
    for(const [factor,col] of [[2.9,'#43ffdf18'],[1.72,'#3effcbb5'],[.67,'#e1fffafb']])line(from.slice(0,2),to.slice(0,2),Math.max(1,size*factor),col)
    c.restore()
   }
  }
  if(t>4.86&&t<5.85){
   let power=at(4.86,5.66)*(1-at(5.69,5.85))
   c.save();c.translate(p[0],p[1]);c.globalAlpha=power
   for(let i=0;i<5;i++){
    let theta=i*TAU/5+t*2.4
    const origin=link([0,0],r*.9,theta)
    let pt=origin
    for(let n=1;n<=9;n++){
     const rand=hash(i*120+n+Math.floor(t*22)*489)
     const next=link([0,0],r*(1+.28*n),theta+.11*n+.25*(rand-.5))
     line(pt,next,7,'#71ffcd33');line(pt,next,(10-n)*.3,n<4?ice:aqua)
     pt=next
    }
   }
   c.restore()
  }
  if(t>5.38&&t<7.26)shade(p[0],p[1],Math.min(540,r*2.6),'#5effd5cb')
  const reveal=at(.74,1.56)
  volleyball(lerp(720,p[0],reveal),lerp(405,p[1],reveal),r+1060*(1-reveal)**2,t*3.9+Math.max(0,t-5.68)*13)
  if(t>2.4&&t<2.63){
   const d=unit(t,2.4,2.63);c.save();c.globalAlpha=1-d;ring(p[0],p[1]+r,50+d*190,18+40*d,4,ice);c.restore()
  }
  let a=project(...contact),b=project(...ground)
  shock(a[0],a[1],unit(t,5.68,6.04))
  shock(b[0],b[1]+r*.78,unit(t,6.5,7.03),true)
  speed(p[0],p[1],at(5.33,5.69)*(1-at(6.43,6.68)))
 }
 function cutIn(){
  const open=at(4.02,4.19)*(1-at(4.68,4.9))
  if(!open||!aceArt.naturalWidth)return
  c.save()
  rect(0,0,1440,810,'rgba(2,8,24,'+open*.75+')')
  c.translate(720,405);c.rotate(-.093)
  let h=open*207
  rect(-800,-h-7,1600,h*2+14,aqua)
  c.beginPath();c.rect(-800,-h,1600,h*2);c.clip()
  const k=3.52+at(4.02,4.88)*1.12
  c.drawImage(aceArt,-k*1124-78+at(4.02,4.88)*163,-k*208,1672*k,941*k)
  flare(-140+at(4.07,4.8)*340,-7,133,'#38ffd687')
  c.restore();speed(720,412,open*.67)
 }
 function signature(){
  const u=at(0,.23),out=at(.59,.93)
  c.save();c.globalAlpha=1-out
  rect(0,0,1440,810,night);shade(720,414,530,'#0d625c88')
  c.translate(720,405);let sz=.78+u*.22+out*1.4;c.scale(sz,sz);c.globalAlpha=u*(1-out)
  c.transform(1,0,-.075,1,0,0)
  word('YVZ',0,63,231,ice)
  poly([[-255,73],[230,-21],[108,21],[-100,76]],aqua)
  word('V O L L E Y B A L L     S T U D I O S',0,132,19,aqua)
  c.restore()
 }
 function title(){
  let u=at(7.56,8.14),k=1-u
  if(u<=0)return
  c.save();c.globalAlpha=u
  rect(0,0,1440,810,'#02081793');shade(720,388,642,'#1239678c')
  c.translate(720,400);c.rotate(-.05*(1-at(8.16,9.44)));c.transform(1,0,-.076,1,0,0)
  const s=1.08-.12*at(8.16,9.69);c.scale(s,s)
  c.shadowColor='#010619';c.shadowBlur=14
  if(skyLogo.naturalWidth){
   let w=1110+660*k
   c.drawImage(skyLogo,-w/2,-w/6-31,w,w/3)
  }else word('SKYBREAK',0,61,178,ice)
  word('Y V Z      /      V O L L E Y B A L L',102,-156-k*122,23,ice)
  c.shadowBlur=0
  const width=at(8.08,8.97)*506
  rect(-width,189,width*2,3,aqua)
  if(width>0)flare(width,190,92,'#c0ffdf81')
  c.restore()
 }
 function drawAt(seconds){
  t=Math.max(0,Math.min(10,seconds))
  c.save()
  let rot=setup()
  if(t>6.5&&t<7.31){
   const f=unit(t,6.5,7.31)
   eye=mix(eye,position(t),smooth(f,.04,.65))
   distance=2.35+.46*sin(f*PI)-2.22*(f**2.42)
  }
  rect(0,0,1440,810,night)
  if(t>.7){
   let impact=(1-at(5.68,5.96))*at(5.65,5.68)+(1-at(6.5,6.81))*at(6.47,6.5)
   c.save();c.translate(720+impact*11*sin(t*92),405+impact*9*cos(t*129));c.rotate(rot);c.translate(-720,-405)
   stadium()
   if(t<7.27||t>7.31)cast()
   if(t<7.31)playBall()
   c.restore()
   cutIn()
   for(let j=0;j<80;j++){
    let x=(hash(j+27)*1550+t*(12+hash(j)*50))%1520-40,y=830-(hash(j+100)*880+t*(22+hash(j)*26))%880
    streak(x,y,6+hash(j)*7,-3,.12,j%4?'#99fff58c':'#ffd56bba')
   }
   if(t<1.55){
    const q=at(.74,1.55)

    speed(640,400,1-q)
   }
  }
  if(t<.94)signature()
  if(t>7.28)title()
  const burst=(when,length)=>at(when-.034,when)*(1-at(when,when+length))
  const wash=Math.max(.45*burst(.75,.19),.27*burst(2.4,.15),.45*burst(5.69,.14),.56*burst(6.51,.16),burst(7.3,.39),.21*burst(8.14,.24))
  if(wash)rect(0,0,1440,810,'rgba(211,255,249,'+wash+')')
  const vignette=c.createRadialGradient(720,398,304,720,398,845)
  vignette.addColorStop(0,'#00071600');vignette.addColorStop(1,'#000615a1');rect(0,0,1440,810,vignette)
  rect(0,0,1440,46,night);rect(0,756,1440,54,night)
  word('YVZ    /    10',52,30,17,aqua,'left')
  word('S K Y B R E A K',1388,30,17,ice,'right')
  word('LOADING   '+String(Math.floor(t*10)).padStart(2,'0')+'%',1388,789,18,ice,'right')
  rect(48,780,1163,4,'#203347');rect(48,780,1163*t/10,4,aqua)
  c.restore()
 }
 return drawAt
})()
