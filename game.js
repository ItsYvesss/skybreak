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

let c=document.querySelector('canvas').getContext('2d');const mint='#54ffc0',ink='#081526',white='#fff',red='#ff5165',teams=['EMBER','FROST','ECLIPSE'],colors=[red,'#559eff','#bd72ff'],stories=['First night under the lights. Ember keeps serving at you. Get the first touch up and trust your setter to set it back.','Frost has read every approach on film. Run under the set and swing above the net to beat their defense.','Championship night. One last rival stands between Venoms and the trophy. Bring it home, number 10.']
let level=0,unlocked=0,auto=false,keys={},audio,playing=false,paused=false,score,phase,t,dur,start,end,height,ball=[0,1,0],trail=[],players,clock=0,power,combo,flash=0,msg='',timer=0,shake=0,server
try{unlocked=Math.min(2,+localStorage.skycup||0)}catch{}
level=unlocked
function skipIntro(){opening=false;music.pause();gate.hidden=skip.hidden=true;home()}
const squad=['YVZ','KAI','REI'],nums=[10,7,11],roles=['ACE','SETTER','DEFENDER']
let lineup=[0,1,2],tut=false,serveHit=false,slide=0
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
 <div style="width:50%;font:1.55cqw/1.45 Arial"><div style="padding:.8cqw 1cqw;margin:1.3cqw 0;border-left:.28cqw solid #54ffc0;background:#142b43"><b>YVZ　#10</b>　Hey, I’m YVZ! Welcome to Skybreak. I’ll show you how to play.</div><b>01　JUMP SERVE</b><br>F to toss. Jump with Space as the ball drops. Press J to spike just above your head.<br><br><b>02　DEFENSE</b><br>Press K to bump at waist height. X slides. Jump near the net to block.<br><br><b>03　ATTACK</b><br>Move with A/D or arrows. Jump under the set, then spike. Practice starts with auto-run on.<br><br>
 <button class=go onclick="begin(true)">START PRACTICE　▶</button></div>`
 portrait(menu.querySelector('canvas'),1)
 openAudio();say('hello')
}
function sound(f,len=.16){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.35,audio.currentTime+len);g.gain.value=.16;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);o.start();o.stop(audio.currentTime+len)}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const direction=()=>Number(!!keys.d)-Number(!!keys.a)
const lift=p=>p.jump?Math.sin(Math.PI*p.jump/.84):0
const incoming=()=>phase==='dig'||phase==='block'
const live=()=>playing&&!paused&&!['point','done','retry','land'].includes(phase)
const canTouch=()=>phase==='toss'||phase==='spike'||incoming()
let drill='',notice='',lastVoice='',slideDir=1,aiTarget=6.3
const tips={
 toss:'F  •  Toss the ball. Jump as it starts to fall.',
 jump:'SPACE  •  Jump up to meet the ball.',
 swing:'J  •  Swing when the ball reaches your hand.',
 dig:'K  •  Bump the ball with your forearms.',
 approach:'SPACE  •  Jump under the set.',
 spike:'J  •  Spike the ball in front of you.',
 block:'SPACE  •  Jump at the net to block.'
}
function coachCue(key){
 if(!tut||key===lastVoice)return
 lastVoice=key;notice=tips[key];say(key)
}
function begin(training=false){
 if(opening)return
 stopLine();openAudio()
 tut=training;auto=tut;keys={};assist.innerText=auto?'AUTO RUN':'MANUAL'
 score=[0,0];playing=true;paused=false;pause.innerText='Ⅱ';menu.hidden=true;hud.hidden=false;reset(0)
}
function toggleRun(){auto=!auto;assist.innerText=auto?'AUTO RUN':'MANUAL'}
function freeze(){
 if(!playing)return
 paused=!paused;pause.innerText=paused?'▶':'Ⅱ';keys={}
 if(tut){if(paused){stopLine(false);voiceButtons()}else if(coachLine){openAudio();say(coachLine)}}
}
function reset(s){
 server=s;players=[[s?-4:-9.8,0,1],[-2.9,0,-1.7],[-6.6,0,-3],[s?9.35:6.7,0,1],[3,0,-1.7],[1.3,0,2]]
 phase='serve';ball=s?[8.9,1.3,1]:[-9.25,1.3,1];trail=[];combo=power=t=slide=timer=flash=0;dur=1
 serveHit=false;cam=ball[0]*.135;aiTarget=6.3;drill='serve';lastVoice=notice=''
 coachCue('toss')
}
function fly(name,target,time,h){
 phase=name;start=ball.slice();end=target;dur=time;t=0;height=h;power=0
}
function note(a){msg=a;timer=.58;sound(235);shake=.065}
function point(s){
 score.lastWinner=s;score[s]++;phase='point';t=0;note(s?'RIVAL POINT':'VENOMS +1');timer=1.22;sound(s?150:770,.37)
}
function serve(float=false){
 if(!live()||phase!=='serve')return
 let p=players[0]
 if(p.jump||p.dig)return
 if(tut){if(float)return;stopLine();notice='Watch the toss.'}
 sound(420)
 if(server){fly('enemyServe',[8.35,3.55,1],1.05,2);return}
 if(float){p.swing=.33;fly('receive',[6.3,1,1],1.55,3.55);return}
 // The toss continues all the way to the floor if the player misses.
 fly('toss',[-8.35,.14,1],2.02,4.05)
}
function jump(){
 if(!live())return
 const p=players[0]
 if(p.jump||slide>0)return
 p.jump=.001;p.dig=0;p.swing=0
 p.launch=phase==='toss'
 sound(320,.09)
}
function spike(){
 if(!live())return
 const p=players[0]
 if(p.swing||slide>0)return
 p.dig=0;p.swing=.33;sound(155,.08)
}
function bump(dive=false){
 if(!live())return
 const p=players[0]
 if(p.jump||slide>0)return
 p.swing=0;p.dig=dive?.58:.48
 if(dive){
  slide=.47
  slideDir=direction()||Math.sign(ball[0]-p[0])||1
 }
 sound(135,.07)
}
function startFeed(kind){
 drill=kind;lastVoice=notice='';timer=slide=0;trail=[];stopLine()
 let p=players[0];p.jump=p.dig=p.swing=0
 if(kind==='serve'){reset(0);return}
 if(kind==='set'){
  ball=[-2.9,2,-1.7];p[0]=-2.4;setBall()
 }else{
  ball=[3,2,-1.7];p[0]=kind==='block'?-1.4:-4.8
  combo=kind==='block'?1:0;fly('attack',[1,3.5,2],1.1,2.1)
 }
}
function missed(){
 if(!tut){point(1);return}
 phase='retry';t=0;notice='';stopLine()
 note('TRY AGAIN');timer=.85
}
function setBall(){
 drill='set';notice=''
 fly('spike',[-.94,.14,1],lineup[1]===1?1.93:1.73,3.86)
}
function send(type,strength){
 const serving=phase==='toss',blocked=type==='BLOCK'
 serveHit=serving&&strength===3
 if(!serving)combo++
 if(tut){stopLine();notice=''}
 note(type);flash=strength===3?.18:.075
 if(tut&&blocked){phase='done';t=0;note('DRILLS CLEAR');return}
 // Lower contacts send a higher, slower return. Forward input hits deep.
 const deep=clamp(6.25+direction()*1.8,3.7,8.4)
 const speed=serving?1.06:blocked?.78:strength===1?1.18:.82
 const crossing=-ball[0]/(deep-ball[0])
 const clearance=(2.83-ball[1]*(1-crossing)-crossing)/(4*crossing*(1-crossing))
 const arc=Math.max(serving?1.32:strength===1?2.4:.46,clearance)
 aiTarget=deep;fly('receive',[deep,1,1],speed-(strength===3?.25:0),arc);power=strength
}
function touchBall(){
 if(!canTouch())return
 const p=players[0],dx=ball[0]-p[0],y=ball[1],air=lift(p)
 if(ball[0]>.12)return
 // Check the ball against the swinging hand or forearms on every physics step.
 if(p.swing>0&&p.jump&&p.swing<=.31&&p.swing>=.075){
  let reach=2.12+air*1.31
  if(dx>-.27&&dx<1.24&&y>2.18&&Math.abs(y-reach)<.57){
   const hard=air>.76&&y>3.05&&dx>.03&&dx<1.03
   send(phase==='toss'?'JUMP SERVE':hard?'POWER SPIKE':'SPIKE',hard?3:2)
   return
  }
 }
 if(!incoming()&&phase!=='spike')return
 if(incoming()&&p[0]>-1.38&&air>.42&&!p.swing&&dx>-.06&&dx<1.04&&y>2.35&&y<2.39+air*1.34){
  send('BLOCK',air>.8?3:2);return
 }
 if(!p.dig||air>0||y>(slide?1.12:1.54)||y<(slide?.16:.43)||dx<-.23||dx>(slide?1.62:1.16))return
 if(phase==='spike'){
  if(!tut&&ball[0]<-.75)send('FREE BALL',1)
  return
 }
 if(tut&&drill==='block')return
 if(tut){stopLine();notice=''}
 note(slide?'SAVE!':'BUMP');flash=.07
 fly('pass',[-2.9,2,-1.7],1.14,2.22)
}
function arrive(){
 switch(phase){
 case 'enemyServe':note('JUMP SERVE');fly('dig',[-6.25,.14,1],1.82,1.74);break
 case 'receive':{
  const beaten=serveHit&&Math.random()<(lineup[0]===0?.34:.16)||combo&&(combo>=4||power===3&&combo>level||Math.random()<.21*power-.075*level)
  if(!tut&&beaten){fly('land',[ball[0]+.38,.14,1],.17,0);return}
  serveHit=false;note('RECEIVE');fly('theirset',[3,2,-1.7],.9,2);break
 }
 case 'land':point(0);break
 case 'theirset':
  sound(360);fly('attack',[1,3.5,2],1.12,2.1)
  if(tut&&combo%2)drill='block'
  if(tut&&!combo)drill='dig'
  break
 case 'attack':
  if(combo%2){fly('block',[-3.25,.14,1],1.1-level*.06,.73);coachCue('block')}
  else {fly('dig',[tut?-5.8:-4.6-Math.random()*3.05,.14,1],1.55-level*.09,1.13);coachCue('dig')}
  break
 case 'toss':case 'dig':case 'block':case 'spike':missed();break
 case 'pass':note(squad[lineup[1]]+'  /  SET');setBall();break
 }
}
function finish(){
 let win=score[0]===5,last=level
 if(win){level=Math.min(level+1,2);unlocked=Math.max(level,unlocked);try{localStorage.skycup=unlocked}catch{}}
 home(win?last===2?'CUP <b>WON</b>':'VICTORY':'DEFEAT','VENOMS '+score.join(' – ')+' '+teams[last]+'. '+(win?last===2?'Champions of the Story Cup.':stories[level]:'Get under the ball and swing with it just above your head.'))
}
function step(dt){
 clock+=dt;timer-=dt;shake-=dt;flash-=dt
 if(tut&&phase==='attack'&&combo%2&&dur-t<.13)coachCue('block')
 if(tut&&canTouch()){
  if(phase==='toss'||phase==='spike'){
   if(phase==='spike'&&t/dur>.22&&lastVoice!=='spike')coachCue('approach')
   if(phase==='toss'&&t/dur>.44&&lastVoice!=='swing')coachCue('jump')
   if(players[0].jump&&t/dur>.54)coachCue(phase==='toss'?'swing':'spike')
   dt*=t/dur>.42?.4:.8
  }else dt*=phase==='block'?.44:.54
 }
 t+=dt
 if(phase==='retry'){if(t>.98)startFeed(drill);return}
 if(phase==='point'||phase==='done'){
  for(let p of players){p.jump=0;p.run=false;p.swing=0;p.dig=0}
  if(t>1.32){if(tut){home('DRILLS <b>✓</b>', 'That’s it! You’re ready for your first match. First to five wins.');say('finish')}
  else if(Math.max(...score)>=5)finish();else reset(score.lastWinner)}
  return
 }
 const dir=direction()
 let target=phase==='dig'?end[0]+.08:phase==='block'?-.8:phase==='spike'?-1.84:phase==='pass'?-3.6:combo%2?-1.2:-4.7
 let goals=[target,phase==='pass'?-2.9:-2.25,phase==='dig'?-7.7:-6.2,phase==='enemyServe'?(players[3].jump?8.8:9.35):phase==='serve'&&server?9.35:phase==='receive'?aiTarget+.64:6,phase==='theirset'?3:4,phase==='attack'?1.46:2.3]
 players.forEach((p,i)=>{
  let v=i?5.5:p.jump?5.25:8.3,dx=clamp(goals[i]-p[0],-v*dt,v*dt)
  if(!i){
   if(phase==='serve'&&!server)dx=0
   else if(slide>0)dx=slideDir*dt*slide*(lineup[2]===2?24:18)
   else if(dir)dx=dir*v*dt
   else if(phase==='toss')dx=p.launch&&p.jump?dt*1.3:0
   else if(!auto)dx=0
  }
  p[0]+=dx
  if(!i)p[0]=clamp(p[0],-9.8,-.55)
  p.run=Math.abs(dx)>.001&&!p.jump;p.stride=(p.stride||0)+dx*3.8
  if(p.jump){p.jump+=dt;if(p.jump>=.84){p.jump=0;p.launch=false}}
  if(p.dig)p.dig=Math.max(0,p.dig-dt)
  if(p.swing)p.swing=Math.max(0,p.swing-dt)
 })
 slide=Math.max(0,slide-dt)
 if(phase==='serve'){
  if(!server)ball=[players[0][0]+.56,1.28+lift(players[0])*1.3,1]
  return
 }
 let rival=phase==='attack'?players[5]:phase==='enemyServe'?players[3]:null
 if(rival){if(dur-t<.42&&!rival.jump)rival.jump=.001;if(dur-t<.09&&!rival.swing)rival.swing=.33}
 const u=Math.min(1,t/dur)
 if(!trail.length||Math.hypot(trail[0][0]-ball[0],trail[0][1]-ball[1])>.12){
  trail.unshift(ball.slice());trail.length=Math.min(trail.length,13)
 }
 ball=start.map((v,i)=>v+(end[i]-v)*u+(i===1?4*height*u*(1-u):0))
 const before=phase
 touchBall()
 if(phase===before&&u===1)arrive()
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
 let block=!i&&incoming()&&p[0]>-1.38&&air>0&&!p.swing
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
  else if(air||p.swing){
   if(s===1){let angle=-2.35+swing*2.45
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
arena();[2,1,4,3,0,5].forEach(i=>player(players[i],i))
let [x,y]=proj(...ball);dot(...proj(ball[0],0,ball[2]),15,'#12152666',5)
trail.forEach((v,i)=>{c.globalAlpha=(1-i/15)*.68;line(proj(...v),proj(...(trail[i-1]||ball)),18-i,power===3?mint:'#ffe475')});c.globalAlpha=1
c.translate(x,y);c.rotate(clock*6);dot(0,0,16,ink);dot(0,0,14,'#ffda39');for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-6,13,0);c.strokeStyle='#1354b6';c.lineWidth=5;c.stroke()}dot(-5,-6,4,'#ffffffcc');c.restore()
if(flash>0)rect(0,0,1440,810,'rgba(100,255,221,'+flash+')')
rect(410,20,620,68,ink);rect(603,20,78,68,mint);rect(759,20,78,68,colors[level]);label('VENOMS',506,65,31);label(teams[level],932,65,30);label(score[0],642,70,45,ink);label(score[1],798,70,45);label('VS',720,64,24);label(tut?'TRAINING':'FIRST TO 5',720,114,18)
 if(timer>0&&!(tut&&notice)){
  rect(550,132,340,50,ink);label(msg,720,167,29,mint)
 }
 rect(0,706,1440,104,'#061126f5')
 if(tut&&notice){
  rect(356,126,728,52,ink);label(notice,720,161,23,white)
 }
 const status=phase==='serve'?(server?'THEIR SERVE':'YOUR SERVE'):phase==='toss'?'JUMP SERVE':phase==='spike'?'YOUR ATTACK':phase==='pass'?'SETTER':phase==='attack'&&combo%2?'COVER NET':phase==='dig'?'DEFENSE':phase==='block'?'AT THE NET':phase==='retry'?'RETRY':phase==='done'?'COMPLETE':'IN PLAY'
 floatBtn.hidden=phase!=='serve'||!!server||tut
 if(floatBtn.hidden)label(status,559,769,20,white)
 const serveText=phase==='serve'?(server?'READY · F':'TOSS · F'):'SLIDE · X'
 if(special.textContent!==serveText)special.textContent=serveText
 if(paused){rect(0,0,1440,810,'#040918ce');label('PAUSED',720,390,72,mint);label('TAP PAUSE OR PRESS ESC TO RESUME',720,450,25)}
}
function specialAction(){
 if(phase==='serve')serve()
 else bump(true)
}
for(let [btn,key] of [[l,'a'],[r,'d']]){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys[key]=true}
 btn.onlostpointercapture=()=>keys[key]=false
}
for(const [btn,fn] of [[floatBtn,()=>serve(true)],[special,specialAction],[leap,jump],[strike,spike],[receiveBtn,bump]]){
 btn.onpointerdown=e=>{e.preventDefault();fn()}
 btn.onclick=e=>{if(e.detail===0)fn()}
}
function keyName(e){return e.code==='ArrowLeft'?'a':e.code==='ArrowRight'?'d':e.key.toLowerCase()}
onkeydown=e=>{
 if(e.repeat)return
 if(opening){if(e.code==='Escape')skipIntro();else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();launch()}return}
 if(coachLine&&e.code==='KeyR'){repeatVoice();return}
 if(!playing)return
 keys[keyName(e)]=true
 if(e.code==='Escape')return freeze()
 if(paused){if(e.code==='KeyM')home();return}
 switch(e.code){
 case 'KeyF':serve();break
 case 'Space':case 'ArrowUp':case 'KeyW':e.preventDefault();jump();break
 case 'KeyJ':spike();break
 case 'KeyK':case 'KeyS':bump();break
 case 'KeyX':if(phase==='serve')serve(true);else bump(true);break
 }
}
onkeyup=e=>keys[keyName(e)]=false
onblur=()=>{keys={};if(playing&&!paused)freeze()}
let prev=0
function loop(now){
 let dt=Math.min(.08,(now-prev)/1000);prev=now
 if(playing){
  while(dt>0&&!paused&&playing){const part=Math.min(dt,1/120);step(part);dt-=part}
  if(playing)draw()
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
