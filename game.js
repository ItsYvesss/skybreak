const sheet=new Image(),music=new Audio('intro.mp3')
sheet.src='roster.webp'
const poses=[[10,105,366,492],[437,0,405,539],[844,153,399,442],[50,608,300,646],[415,600,410,625],[830,766,400,488]]
function figure(n,x,y,h,dir=1){
if(!sheet.naturalWidth)return;let [a,b,w,f]=poses[n],width=h*w/f
c.save();c.translate(x,y);c.scale(dir,1);c.drawImage(sheet,a,b,w,f,-width/2,-h,width,h);c.restore()
}
let opening=true,started=false
function launch(){
if(started)return
started=true;skip.hidden=false;gate.hidden=true;menu.hidden=true
music.play().catch(()=>{})
let zero=performance.now()
function frame(now){
let t=Math.max(0,(now-zero)/1000)
if(!opening)return;if(t>=10){skipIntro();return}
let scene=t<1.6?0:t<4?1:t<6.4?2:t<8.8?3:4
let u=(t-[0,1.6,4,6.4,8.8][scene])/[1.6,2.4,2.4,2.4,1.2][scene],accent=scene===2?'#ff4056':mint
rect(0,0,1440,810,'#030812')
c.save()
let entry=Math.pow(1-u,16)
if(scene>0&&scene<4){
let flip=scene===2?-1:1
c.translate(720,405);c.scale(flip,1)
for(let j=0;j<5;j++){let x=-360+j*275-140*u+entry*900;poly([[x,-405],[x+235,-405],[x-110,405],[x-345,405]],j===2?accent:j%2?'#152035':'#0c1523')}
c.scale(flip,1)
let name=['','VENOMS','EMBER','YVZ'][scene]
c.save();c.translate(-flip*300,0);c.rotate(-.095)
for(let i=-2;i<=2;i++)label(name,0,i*170+55,153,i===0?white:'#ffffff22')
c.restore()
c.shadowBlur=45;c.shadowColor='#000c'
figure([0,3,4,1][scene],flip*(300+entry*950-105*u),scene===1?835:580,scene===1?1190:965,scene===2?1:-1)
c.shadowBlur=0
label(['','07   /   KAI     •     SETTER','11   /   RIVAL     •     ACE','10   /   YVZ     •     ACE'][scene],-flip*300,155,28,accent)
}else{
c.translate(720,405);let k=1+entry*.7+u*.14;c.scale(k,k)
c.shadowBlur=50;c.shadowColor='#39ffb477'
label(scene?'SKYBREAK':'YVZ',0,55,scene?185:265,white)
rect(-190,88,380*u,7,accent);label(scene?'S T O R Y    C U P':'V O L L E Y B A L L    S T U D I O S',0,142,20,accent)
}
c.restore()
for(let i=0;i<70;i++){let x=(i*319+t*(120+i*6))%1650-160,y=(i*177-t*55+900)%820;line([x,y],[x+10+i%6*6,y-5-i%6*3],1+i%3,i%3?'#ffffff70':accent)}
rect(0,0,1440,810,'rgba(255,255,255,'+entry*.7+')')
rect(0,0,1440,54,ink);rect(0,740,1440,70,ink);label('YVZ   /   ORIGINAL SERIES',183,36,20);label('LOADING    '+Math.floor(t*10)+'%',1290,785,22,accent);rect(55,772,1090,6,'#253447');rect(55,772,109*t,6,accent)
requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}

let c=document.querySelector('canvas').getContext('2d');const mint='#54ffc0',ink='#081526',white='#fff',red='#ff5165',teams=['EMBER','FROST','ECLIPSE'],colors=[red,'#559eff','#bd72ff'],stories=['First night under the lights. Ember keeps serving at you. Get the first touch up and trust your setter to set it back.','Frost has read every approach on film. Wait for the green window and hit past their defense.','Championship night. One last rival stands between Venoms and the trophy. Bring it home, number 10.']
let level=0,unlocked=0,auto=true,keys={},audio,playing=false,paused=false,score,phase,t,dur,start,end,height,ball=[0,1,0],trail=[],players,clock=0,power,combo,flash=0,msg='',timer=0,shake=0,server,windowSize,perfect
try{unlocked=Math.min(2,+localStorage.skycup||0)}catch{}
level=unlocked
function skipIntro(){opening=false;music.pause();gate.hidden=skip.hidden=true;home()}
const squad=['YVZ','KAI','REI'],nums=[10,7,11],roles=['ACE','SETTER','DEFENDER']
let lineup=[0,1,2],tut=false,practice=0,waiting=false,outcome='',locked=false,serveHit=false,move=0,slide=0,hint='',slow=false
try{let a=JSON.parse(localStorage.skyTeam);if(a?.slice().sort().join()==='0,1,2')lineup=a}catch{}
// YVZ tutorial • ElevenLabs Liam (TX3LPaxmHKxFdv7VOQHJ)
// yvz-coach.mp3 • take tGAg4xeKNpTvDzGoytfn. Each range ends in a pause.
const lines={
 hello:[0,4.42], toss:[4.65,7.85], jump:[8,8.96], swing:[9.13,10.07],
 dig:[10.23,13.67], approach:[13.83,15.72], spike:[15.86,16.81],
 block:[16.96,19.02], finish:[19.12,21.86]
}
let coachBuffer,coachSource,coachLine='',coachToken=0,coachMuted=false
try{coachMuted=localStorage.skyCoach==='off'}catch{}
function openAudio(){
 try{audio??=new AudioContext();if(audio.state!=='running')audio.resume().catch(()=>{})}catch{audio=null}
}
function voiceButtons(){
 const panel=document.getElementById('coach')
 panel.hidden=!coachLine
 let toggle=panel.querySelector('.voice')
 toggle.textContent=coachMuted?'VOICE OFF':'VOICE ON'
 toggle.setAttribute('aria-pressed',String(!coachMuted))
 panel.querySelector('.again').disabled=paused
}
function stopLine(clear=true){
 ++coachToken
 if(coachSource){coachSource.stop();coachSource=null}
 if(clear){coachLine='';voiceButtons()}
}
async function say(key){
 stopLine(false)
 coachLine=key
 voiceButtons()
 if(!key||coachMuted||paused||!audio)return
 const token=coachToken
 document.querySelector("#coach .again").textContent="↻ REPLAY"
 try{
  coachBuffer??=fetch('yvz-coach.mp3').then(response=>{
   if(!response.ok)throw Error('Voice download failed')
   return response.arrayBuffer()
  }).then(bytes=>audio.decodeAudioData(bytes))
  const buffer=await coachBuffer
  if(token!==coachToken)return
  const [from,to]=lines[key]
  const source=audio.createBufferSource()
  source.buffer=buffer
  source.connect(audio.destination)
  source.onended=()=>{if(coachSource===source)coachSource=null}
  coachSource=source
  source.start(0,from,to-from)
 }catch{
  coachBuffer=null
  if(token===coachToken)document.querySelector('#coach .again').textContent='↻ RETRY'
 }
}
function toggleVoice(){
 coachMuted=!coachMuted
 try{localStorage.skyCoach=coachMuted?'off':'on'}catch{}
 openAudio();say(coachLine)
}
function repeatVoice(){
 if(!coachLine||paused)return
 if(coachMuted)return toggleVoice()
 openAudio();say(coachLine)
}
function practiceLine(){
 if(phase==='toss')return nextAction()==='JUMP'?'jump':'swing'
 if(phase==='spike')return nextAction()==='JUMP'?'approach':'spike'
 return phase
}

function home(title='SKY<b>BREAK</b>',copy=stories[level]){
 stopLine();playing=false;paused=false;tut=false;hud.hidden=true;menu.hidden=false;menu.className=''
 menu.innerHTML=`<small><b>YVZ</b>　/　VOLLEYBALL　3 × 3</small><button class=top onclick="stopLine();opening=true;started=false;music.currentTime=0;launch()">↻　REPLAY INTRO</button>
 <h1>${title}</h1><small><b>STORY CUP</b>　/　0${level+1}　 VS　 ${teams[level]}</small><p>${copy}</p>
 <button class=go onclick="begin()">PLAY MATCH　▶</button><button onclick="guide()">TUTORIAL</button>
 <div class=mode>${teams.map((n,i)=>'<button '+(i>unlocked?'disabled':i===level?'class=active':'')+' onclick="level='+i+';home()">0'+(i+1)+'　'+n+'</button>').join('')}</div>
 <div class=mode><button onclick="manager()">TEAM MANAGER　›</button>　<small>ACE　<b>${squad[lineup[0]]}</b></small></div>`
}
function portrait(el,n){
 function paint(){if(!el.isConnected)return;let [a,b,w,h]=poses[n],ctx=el.getContext('2d')
 let scale=Math.min(500/w,680/h);ctx.drawImage(sheet,a,b,w,h,250-w*scale/2,20,w*scale,h*scale)}
 if(sheet.naturalWidth)paint();else sheet.addEventListener('load',paint,{once:true})
}
function manager(sel=-1){
 stopLine()
 menu.className='manager'
 menu.innerHTML=`<small>VENOMS　/　STARTING THREE</small><h1>TEAM <b>MANAGER</b></h1>
 <button class=top onclick="home()">‹　MENU</button>
 <div class=cards>${lineup.map((id,i)=>`<button class="${sel===i?'selected':''}" onclick="swap(${sel},${i})">
 <canvas width=500 height=560></canvas><em>${roles[i]}</em><span><strong>${squad[id]}　<b>#${nums[id]}</b></strong><br>${['Power serve • More aces','High set • More air time','Slide • Longer reach'][id]}<br><b>${i===id?'BONUS ACTIVE':'BEST AT '+roles[id]}</b></span></button>`).join('')}</div>
 <p>${sel<0?'Pick two players to swap roles. You control the ace.':'Choose a teammate to swap with '+squad[lineup[sel]]+'.'}<br>Changes save automatically on this device.</p><button class=go onclick="begin()">PLAY MATCH　▶</button>`
 menu.querySelectorAll('canvas').forEach((el,i)=>portrait(el,[0,3,4][lineup[i]]))
}
function swap(a,b){if(a<0)return manager(b);[lineup[a],lineup[b]]=[lineup[b],lineup[a]];try{localStorage.skyTeam=JSON.stringify(lineup)}catch{}manager()}
function guide(){
 menu.className='manager'
 menu.innerHTML=`<small>VENOMS　/　TRAINING COURT</small><h1>FIRST <b>FLIGHT</b></h1>
 <button class=top onclick="home()">‹　MENU</button><canvas width=500 height=560 style="left:54%;top:6%;width:45%;height:92%;object-fit:contain"></canvas>
 <div style="width:50%;font:1.55cqw/1.45 Arial"><div style="padding:.8cqw 1cqw;margin:1.3cqw 0;border-left:.28cqw solid #54ffc0;background:#142b43"><b>YVZ　#10</b>　Hey, I’m YVZ! Welcome to Skybreak. I’ll show you how to play.</div><b>01　JUMP SERVE</b><br>Tap to toss, tap to jump, then swing at the peak. Use Float for a safe serve.<br><br><b>02　DEFENSE</b><br>Dig low balls or slide with X. Block at the net.<br><br><b>03　ATTACK</b><br>Follow the set. Jump first, then hit. Use A/D or arrows to override auto run.<br><br>
 <button class=go onclick="begin(true)">START PRACTICE　▶</button></div>`
 portrait(menu.querySelector('canvas'),1)
 openAudio();say('hello')
}
function sound(f,len=.16){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.35,audio.currentTime+len);g.gain.value=.16;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);o.start();o.stop(audio.currentTime+len)}
function begin(training=false){
 if(opening)return
 stopLine();openAudio()
 tut=training;practice=0;auto=true;assist.innerText='AUTO';assist.disabled=tut
 score=[0,0];playing=true;paused=false;pause.innerText='Ⅱ';menu.hidden=true;hud.hidden=false;reset(0)
}
function toggleRun(){auto=!auto;assist.innerText=auto?'AUTO':'MANUAL'}
function freeze(){if(!playing)return;paused=!paused;pause.innerText=paused?'▶':'Ⅱ';keys={};if(tut){if(paused){stopLine(false);voiceButtons()}else if(coachLine){openAudio();say(coachLine)}}}
function reset(s){
 server=s;players=[ [s?-4:-9.65,0,1],[-2.9,0,-1.7],[-6.6,0,-3],[s?9.35:6.7,0,1],[3,0,-1.7],[1.3,0,2] ]
 phase='serve';ball=s?[8.9,1.3,1]:[-9.15,1.3,1];trail=[];combo=power=t=slide=timer=0;dur=1
 locked=serveHit=waiting=false;cam=ball[0]*.135
 if(tut)say('toss')
}
function fly(name,target,time,h){
 phase=name;start=ball.slice();end=target;dur=time;t=0;height=h;locked=false;waiting=false;power=0
}
function note(a){msg=a;timer=.55;sound(235);shake=.065}
function point(s){score.lastWinner=s;score[s]++;phase='point';t=0;note(s?'RIVAL POINT':'VENOMS +1');timer=1.22;sound(s?150:770,.37)}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const contact=()=>['toss','spike','dig','block'].includes(phase)
function nextAction(){
 if(phase==='serve')return server?'READY':'TOSS'
 if(!contact()||locked)return ''
 if(phase==='dig')return 'DIG'
 if(phase==='block')return 'BLOCK'
 return players[0].tookOff?'SWING':'JUMP'
}
function cue(){
 const a=nextAction()
 if(a==='JUMP')return [1-.39/dur,.16/dur]
 if(a==='SWING')return [.932,.072]
 if(a==='BLOCK')return [1-.33/dur,.18/dur]
 return [.87,.14]
}
function other(){
 if(!playing||paused||tut)return
 if(phase==='serve'&&!server){players[0].swing=.26;fly('receive',[6.3,1,1],1.55,3.55);sound(360)}
 else if(phase==='dig'&&!locked){slide=.48;hit(true)}
}
function hit(diving=false){
 if(!playing)return
 if(paused)return freeze()
 if(tut&&!waiting&&phase!=='serve')return
 if(tut)stopLine()
 if(phase==='serve'){
  sound(420)
  if(server)fly('enemyServe',[8.35,3.55,1],1.05,2)
  else fly('toss',[-8.25,3.6,1],1.55,2.65)
  return
 }
 let p=players[0],a=nextAction()
 if(!a)return
 let [center,width]=cue(),err=Math.abs(t/dur-center)
 waiting=false
 if(a==='JUMP'||a==='BLOCK'){
  p.jump=.001;p.tookOff=true;p.takeoff=err<=width
  sound(280)
  if(a==='JUMP')return
 }
 if(a==='DIG')p.dig=.48
 if(a==='SWING'){p.swing=.33;if(!p.takeoff)err=1}
 power=err<.044?3:err<=width+(diving?.075:0)?2:1
 locked=true;sound(power===3?820:330)
}
function arrive(){
 let p=players[0]
 switch(phase){
 case 'enemyServe':note('JUMP SERVE');fly('dig',[-5.7,1,1],1.55,1.7);break
 case 'receive':
  if(tut&&practice===3){practice++;note('FINAL DRILL');fly('theirset',[3,2,-1.7],.9,2);break}
  if(!tut&&(serveHit&&Math.random()<(lineup[0]===0?.34:.16)||combo&&(combo>=4||power===3&&combo>level||Math.random()<.22*power-.075*level))){point(0);break}
  serveHit=false;note('RECEIVE');fly('theirset',[3,2,-1.7],.9,2);break
 case 'theirset':sound(360);fly('attack',[1,3.5,2],1.1,2.1);break
 case 'attack':
  note('INCOMING')
  if(combo%2)fly('block',[-.24,3.25,1],.82-level*.07,.48)
  else fly('dig',[-4.2-Math.random()*2.8,1,1],1.26-level*.105,1.42)
  break
 case 'toss':case 'block':case 'dig':case 'spike':{
  const type=phase,grade=power
  p.tookOff=false
  if(!locked||power<2||Math.abs(p[0]+(type==='dig'?.74:.48)-ball[0])>1.12){
   note(!locked?'MISSED':power<2?'OFF TIME':'OUT OF REACH')
   fly('miss',[ball[0]-.3,.14,1],.42,0);break
  }
  note(grade===3?'PERFECT!':type==='toss'?'JUMP SERVE':type.toUpperCase())
  flash=grade===3?.21:.08
  if(type==='dig'){practice=2;fly('pass',[-2.9,2,-1.7],1,2.3)}
  else if(tut&&type==='block'){phase='done';t=0;note('DRILLS CLEAR')}
  else {
   if(type==='toss'){serveHit=grade===3;practice=1}
   else {combo++;practice=3}
   fly('receive',[6.3,1,1],type==='toss'?(grade===3?.78:1.03):grade===3?.43:.68,type==='toss'?1.32:.66);power=grade
  }
  break
 }
 case 'pass':note(squad[lineup[1]]+'  /  SET');fly('spike',[-1.1,3.6,1],lineup[1]===1?1.54:1.3,2.1);break
 case 'miss':if(tut)reset(0);else point(1)
 }
}
function finish(){
 let win=score[0]===5,last=level
 if(win){level=Math.min(level+1,2);unlocked=Math.max(level,unlocked);try{localStorage.skycup=unlocked}catch{}}
 home(win?last===2?'CUP <b>WON</b>':'VICTORY':'DEFEAT','VENOMS '+score.join(' – ')+' '+teams[last]+'. '+(win?last===2?'Champions of the Story Cup.':stories[level]:'Watch the timing bar. Tap in green, then swing in gold.'))
}
function step(dt){
 clock+=dt;timer-=dt;shake-=dt;flash-=dt
 if(waiting)return
 if(tut&&contact()&&!locked){dt*=.78;let at=cue()[0]*dur;if(t+dt>=at){dt=Math.max(0,at-t);waiting=true;say(practiceLine())}}
 t+=dt
 if(phase==='point'||phase==='done'){
  for(let p of players){p.jump=0;p.run=false;p.swing=0;p.dig=0}
  if(t>1.32){if(tut){home('DRILLS <b>✓</b>', 'That’s it! You’re ready for your first match. First to five wins.');say('finish')}
  else if(Math.max(...score)>=5)finish();else reset(score.lastWinner)}
  return
 }
 let dir=tut?0:Number(!!keys.d)-Number(!!keys.a)
 let target=contact()?end[0]-(phase==='dig'?.74:.48):phase==='serve'&&!server?-9.65:phase==='pass'?-3.6:combo%2?-2.1:-4.1
 let goals=[target,phase==='pass'?-2.9:-2.25,phase==='dig'?-7.7:-6.2,phase==='enemyServe'?(players[3].jump?8.8:9.35):phase==='serve'&&server?9.35:phase==='receive'?6.99:6,phase==='theirset'?3:4,phase==='attack'?1.46:2.3]
 players.forEach((p,i)=>{
  let v=i?4.6:8.3,dx=clamp(goals[i]-p[0],-v*dt,v*dt)
  if(!i){
   if(phase==='toss')dx=p.tookOff?clamp(goals[i]-p[0],-dt*2.65,dt*2.65):Math.min(dt*.28,-9.4-p[0])
   else if(phase==='serve'&&!server)dx=0
   else if(slide>0)dx=clamp(goals[0]-p[0],-dt*(lineup[2]===2?18:13),dt*(lineup[2]===2?18:13))
   else if(dir||!auto)dx=dir*v*dt
  }
  p[0]+=dx
  if(!i)p[0]=clamp(p[0],phase==='serve'&&!server||phase==='toss'?-9.7:-8.9,-.55)
  p.run=Math.abs(dx)>.001;p.stride=(p.stride||0)+dx*3.8
  if(p.jump){p.jump+=dt;if(p.jump>.84)p.jump=0}
  if(p.dig)p.dig=Math.max(0,p.dig-dt)
  if(p.swing)p.swing=Math.max(0,p.swing-dt)
 })
 slide=Math.max(0,slide-dt)
 if(phase==='serve')return
 let rival=phase==='attack'?players[5]:phase==='enemyServe'?players[3]:null
 if(rival){if(dur-t<.42&&!rival.jump)rival.jump=.001;if(dur-t<.09&&!rival.swing)rival.swing=.33}
 let u=Math.min(1,t/dur);trail.unshift(ball.slice());trail.length=Math.min(trail.length,13)
 ball=start.map((v,i)=>v+(end[i]-v)*u+(i===1?4*height*u*(1-u):0))
 if(u===1)arrive()
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(str,x,y,size,col=white){c.fillStyle=col;c.font='italic 1000 '+size+'px Arial';c.textAlign='center';c.fillText(str,x,y)}
function line(a,b,w,col){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function poly(points,col){c.beginPath();for(let a of points)c.lineTo(...a);c.closePath();c.fillStyle=col;c.fill()}
function dot(x,y,r,col,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
let cam=0
function proj(x,y,z){let k=61*24/(24-z+.18*y);return [720+(x-cam+z*.105)*k,590+(z*.32-y)*k]}
function floor(x,z,w,d,col){poly([[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([a,b])=>proj(a,0,b)),col)}
let stands
function arena(){
if(!stands){
let ctx=c;stands=document.createElement('canvas');stands.width=1550;stands.height=380;c=stands.getContext('2d')
let g=c.createLinearGradient(0,0,0,490);g.addColorStop(0,'#04091b');g.addColorStop(1,'#375a86');rect(0,0,1440,810,g)
for(let j=0;j<12;j++){let y=107+j*23;rect(0,y,1550,18,'#101e37');for(let i=-2;i<84;i++){let x=i*19+(j%2)*8,n=Math.sin(Math.sin(i*17.1+j*23.8)*1773);if(i%18<2)continue;dot(x,y+10,8,n>.65?'#416299':n<-.62?'#793959':'#233856',10);dot(x,y,5,n>.4?'#c28f80':'#101a34');if(n>.96)line([x,y],[x+4,y-14],3,mint)}}
for(let i=0;i<11;i++){let x=i*160;c.shadowBlur=30;c.shadowColor='#97dfff';rect(x,58,105,9,white);c.shadowBlur=0;poly([[x,65],[x+104,65],[x+255,460],[x-110,460]],'#b0e3ff0b')}
c=ctx
}
c.drawImage(stands,-55-20*cam,0)
rect(0,375,1440,99,'#112143');for(let i=-1;i<7;i++){let x=i*260-30*cam;rect(x,382,254,57,i%2?mint:'#0a1528');label(i%2?'YVZ   ///':'SKYBREAK',x+125,421,32,i%2?ink:white)}
floor(-20,-9,40,18,'#1186aa');for(let i=0;i<36;i++)floor(-9+i*.5,-4.5,.51,9,i%2?'#ec9561':'#f4a169')
floor(-3,-4.5,6,9,'#ffdf9d50')
for(let x of [-9,-3,0,3,9])floor(x,-4.5,.062,9,white)
for(let z of [-4.5,4.5])floor(-9,z,18,.09,white)
for(let z=-4.5;z<=4.51;z+=.3)line(proj(0,1.45,z),proj(0,2.5,z),1,'#06143199')
for(let y=1.45;y<2.5;y+=.15)line(proj(0,y,-4.5),proj(0,y,4.5),1,ink)
line(proj(0,2.5,-4.5),proj(0,2.5,4.5),6,white)
for(let z of [-4.5,4.5]){line(proj(0,0,z),proj(0,2.7,z),13,'#153972');line(proj(0,2.6,z),proj(0,3.2,z),3,red)}
}
// Joint positions in local court pixels. Each leg solves hip-to-ankle distance.
function player(p,i){
 const id=i<3?lineup[i]:i,dir=i<3?1:-1
 let [X,Y]=proj(...p),k=24/(24-p[2]),team=i<3?mint:colors[level]
 let skin=['#bd7552','#f6bc93','#eb9e72','#ffd0a2','#a56852','#e7a076'][id]
 let hair=['#eef7ff','#263555','#fa5347','#ffe080','#49366a','#172338'][id]
 let jersey=i<3?'#122336':team,trim=i<3?team:white
 let air=p.jump?Math.sin(Math.PI*p.jump/.84):0
 let dig=(i===3&&phase==='receive'?clamp(1-(dur-t)*2,0,1):p.dig?Math.min(1,p.dig*7):0)
 let dive=!i&&slide>0?Math.min(1,slide*6):0
 let set=i===1&&phase==='pass'||i===4&&phase==='theirset'?clamp(1-(dur-t)*2.5,0,1):0
 let block=!i&&phase==='block'&&air>0
 let stride=p.run?Math.sin(p.stride):0
 let crouch=dig*14+dive*15+(p.run?Math.abs(stride)*4:Math.sin(clock*4+i)*1.6)
 let swing=p.swing?clamp((.33-p.swing)/.19,0,1):0
 let lean=.19+dig*.41+dive*.52+(p.run?.2:0)-air*.42+air*swing*.62-set*.25
 dot(X,Y,34*k,'#211d4652',7*k)
 c.save();c.translate(X,Y-air*79*k);c.scale(k*dir,k);c.lineCap='round';c.lineJoin='round'
 function seg(a,b,w,col){line(a,b,w+2.7,ink);line(a,b,w,col)}
 let hip=-55+crouch-air*2
 for(let side of [-1,1]){
  let a=[side*6,hip],b=[side*(20+stride*23)-air*(side===1?10:42)-dive*28,-6-air*(side===1?13:29)-Math.max(0,-side*Math.cos(p.stride||0))*(p.run?21:0)]
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,29*29-d*d/4))
  let knee=[(a[0]+b[0])/2+dy*bend/d,(a[1]+b[1])/2-dx*bend/d]
  seg(knee,b,9,skin);seg([b[0]*.6+knee[0]*.4,b[1]*.6+knee[1]*.4],b,9,white)
  seg(a,knee,12,skin);seg(a,[a[0]*.35+knee[0]*.65,a[1]*.35+knee[1]*.65],16,ink)
  dot(...knee,7,'#1b2539');line([knee[0],knee[1]-3],[knee[0]+5,knee[1]-4],2,team)
  seg(b,[b[0]+11,b[1]+2],8,white);line([b[0]-3,b[1]+4],[b[0]+14,b[1]+5],3,team)
 }
 c.translate(0,hip);c.rotate(lean)
 function arm(s){
  let a=[13*s,-33],el=[s*19+stride*s*14,-14],hand=[s*12+16+stride*s*27,3]
  if(dig){el=[18,-29];hand=[40,-33+s*2]}
  else if(set||block){el=[s*23,-54];hand=[s*14+9,-75]}
  else if(air){
   if(s===1){let angle=-2.6+swing*2.65
    el=[10+22*Math.cos(angle),-35+22*Math.sin(angle)]
    hand=[el[0]+24*Math.cos(angle-.2),el[1]+24*Math.sin(angle-.2)]}
   else {el=[6,-45+swing*28];hand=[24,-58+swing*50]}
  }else if(!i&&phase==='toss'){el=[16,-44];hand=[29,-57]}
  else if(!i&&phase==='serve'&&!server){el=[13,-20];hand=[32,-22]}
  seg(el,hand,7,skin);seg(a,el,9,skin);seg(a,[(a[0]+el[0])/2,(a[1]+el[1])/2],13,jersey)
  dot(...hand,4.8,skin)
 }
 arm(-1)
 poly([[-16,2],[-23,-36],[-7,-45],[11,-44],[21,-34],[16,2]],ink)
 poly([[-13,-3],[-20,-35],[-6,-42],[10,-41],[19,-34],[14,-3]],jersey)
 poly([[-18,-33],[-7,-17],[-13,-20],[-5,-4],[-13,-4]],trim)
 poly([[-7,-42],[4,-32],[12,-41]],trim)
 line([-14,-4],[14,-4],3,trim)
 c.save();c.scale(dir,1);label(i<3?nums[id]:[8,2,9][i-3],dir*2,-12,17,white);c.restore()
 arm(1)
 c.translate(4,-54);c.rotate(-lean*.72+clamp((ball[1]-2)*-.09,-.42,.2))
 dot(0,0,14,ink,15);dot(1,0,12,skin,13)
 poly([[-13,6],[-19,-6],[-14,-5],[-19,-14],[-6,-12],[-6,-20],[5,-15],[18,-19],[14,-10],[20,-8],[12,-5],[6,-9],[0,0],[-2,-5],[-8,6]],hair)
 poly([[-15,-6],[-7,-4],[1,-10],[-5,0],[-12,6]],'#11274555')
 dot(-6,2,3.5,skin);line([4,-3],[12,-1],2.5,ink);dot(9,1.5,2.7,white);dot(10,1,1.6,ink)
 c.restore()
 if(!i){let y=Y-(air*79+148)*k;let lx=X-(air>0?34:0);rect(lx-32,y-20,64,23,ink);label(squad[id],lx,y-3,16,mint);poly([[lx-7,y+5],[lx+7,y+5],[lx,y+13]],mint)}
}
function draw(){
cam+=(ball[0]*.104-cam)*.065;c.save();if(shake>0)c.translate(Math.random()*7,Math.random()*6)
arena();if(contact()){let [a,b]=proj(end[0]-(phase==='dig'?.74:.48),0,1);dot(a,b,45,'#ffffffaf',9);dot(a,b,35,'#04b993',6)}[2,1,4,3,0,5].forEach(i=>player(players[i],i))
let [x,y]=proj(...ball);dot(...proj(ball[0],0,ball[2]),15,'#12152666',5)
trail.forEach((v,i)=>{c.globalAlpha=(1-i/15)*.68;line(proj(...v),proj(...(trail[i-1]||ball)),18-i,power===3?mint:'#ffe475')});c.globalAlpha=1
c.translate(x,y);c.rotate(clock*6);dot(0,0,16,ink);dot(0,0,14,'#ffda39');for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-6,13,0);c.strokeStyle='#1354b6';c.lineWidth=5;c.stroke()}dot(-5,-6,4,'#ffffffcc');c.restore()
if(flash>0)rect(0,0,1440,810,'rgba(100,255,221,'+flash+')')
rect(410,20,620,68,ink);rect(603,20,78,68,mint);rect(759,20,78,68,colors[level]);label('VENOMS',506,65,31);label(teams[level],932,65,30);label(score[0],642,70,45,ink);label(score[1],798,70,45);label('VS',720,64,24);label(tut?'TRAINING':'FIRST TO 5',720,114,18)
if(timer>0&&!waiting){rect(555,139,330,53,ink);label(msg,720,177,34,mint)}
 let action=nextAction(),u=t/dur
 rect(0,706,1440,104,'#061126f5')
 let word=action|| (locked?power===1?'OFF TIME':'LOCKED':'WATCH')
 let tip=action? action==='TOSS'?'START A JUMP SERVE':action==='READY'?'RIVAL SERVES':'TAP IN GREEN  /  '+action:phase==='pass'?'FOLLOW THE SET':phase==='point'?'POINT':phase==='done'?'COMPLETE':'TRACK THE BALL'
 if(contact()&&action){
  let [center,w]=cue(),left=Math.max(0,center-w),right=Math.min(1,center+w)
  rect(477,764,486,17,'#314566');rect(477+left*486,764,486*(right-left),17,mint)
  rect(477+(center-.042)*486,764,41,17,'#ffda61');rect(472+486*u,754,9,37,white)
 }
 label(tip,720,contact()&&action?742:766,22)
 if(tut&&(waiting||phase==='serve')){
  let task={TOSS:'Let’s start with a jump serve. Tap to toss the ball up.',JUMP:phase==='toss'?'Now jump!':'Here comes the set. Jump!',SWING:phase==='toss'?'Swing!':'Spike it!',DIG:'Nice serve! Get low and dig it to your setter.',BLOCK:'Hands up! Block at the net.'}[action]
  rect(268,139,904,84,ink);label('YVZ    /    '+action+'   /   TAP OR PRESS SPACE',720,171,24,mint);label(task,720,204,23)
 }
 let extra=phase==='serve'&&!server?'FLOAT':phase==='dig'?'SLIDE':''
 alt.style.visibility=extra&&!tut?'visible':'hidden'
 if(alt.textContent!==extra)alt.textContent=extra
 if(paused){rect(0,0,1440,810,'#040918ce');label('PAUSED',720,390,72,mint);label('ESC TO RESUME   /   M FOR MENU',720,450,25);word='RESUME'}
 if(act.textContent!==word)act.textContent=word
}
for(let [btn,key] of [[l,'a'],[r,'d']]){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys[key]=true}
 btn.onlostpointercapture=()=>keys[key]=false
}
function keyName(e){return e.code==='ArrowLeft'?'a':e.code==='ArrowRight'?'d':e.key.toLowerCase()}
onkeydown=e=>{
 if(e.repeat)return
 if(opening){if(e.code==='Escape')skipIntro();else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();launch()}return}
 if(coachLine&&e.code==='KeyR'){repeatVoice();return}
 if(!playing)return
 keys[keyName(e)]=true
 if(e.code==='Space'){e.preventDefault();hit()}
 if(e.code==='KeyX')other()
 if(e.code==='Escape')freeze()
 if(paused&&e.code==='KeyM')home()
}
onkeyup=e=>keys[keyName(e)]=false
onblur=()=>{keys={};if(playing&&!paused)freeze()}
let prev=0
function loop(now){
 let dt=Math.min(.065,(now-prev)/1000);prev=now
 if(playing){if(!paused)step(dt);if(playing)draw()}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
