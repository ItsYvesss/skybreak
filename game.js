// Original ten-second cinematic intro score, generated locally without external assets.
function introScore(){
 const rate=22050,n=rate*10,buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
 const tag=(p,t)=>{for(let i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i))};
 tag(0,'RIFF');v.setUint32(4,36+n*2,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,n*2,true);
 const chords=[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]],mel=[69,72,76,72,69,72,77,76,67,72,76,79,74,71,74,79,81,76,84,81],hz=m=>440*2**((m-69)/12),sin=Math.sin,tau=2*Math.PI;
 let seed=17;
 for(let i=0;i<n;i++){const t=i/rate,b=Math.floor(t/.5),q=t% .5,ch=chords[Math.min(3,Math.floor(t/2.5))],f=hz(mel[b]),p=sin(tau*f*q)+.24*sin(tau*f*2*q)+.09*sin(tau*f*3*q);
 let x=.22*p*Math.min(1,q/.012)*Math.exp(-q*5);
 for(const m of ch)x+=.045*sin(tau*hz(m)*t)*Math.min(1,t/2)*(.5+t/10);
 if(t>2.5){const k=t%.5;x+=.28*sin(tau*(52*k+5*(1-Math.exp(-k*35))))*Math.exp(-k*16);seed=(Math.imul(seed,1664525)+1013904223)>>>0;const h=t%.25;x+=.055*(seed/2147483648-1)*Math.exp(-h*48)*Math.min(1,t/6)}
 if(t>7.5)x+=.13*sin(tau*hz(ch[0]-12)*t)*Math.min(1,(t-7.5)*2);
 x*=Math.min(1,t/.04,(10-t)/.65);v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,x))*32767),true)}
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}
const sheet=new Image(),music=new Audio(typeof Blob==='function'&&typeof URL.createObjectURL==='function'?introScore():'flight.mp3')
sheet.src='roster.webp'
const poses=[[10,105,366,492],[437,0,405,539],[844,153,399,442],[50,608,300,646],[415,600,410,625],[830,766,400,488]]
let opening=true,started=false,runId=0
const movie=document.getElementById('movie')
const courtCanvas=document.getElementById('court')
let c=courtCanvas.getContext('2d',{alpha:false})
function resolution(w){
 if(courtCanvas.width===w)return
 courtCanvas.width=w;courtCanvas.height=w*9/16
 c.setTransform(w/1440,0,0,w/1440,0,0)
}
// One hardware-decodable stream keeps all 600 frames in sync with the beat.
// If the codec or connection can't keep up, switch once to the live renderer.
const soundBtn=document.getElementById('introSound')
let soundOn=false,liveFilmStart=0
function introAudio(enabled){
 soundOn=enabled
 movie.muted=true;music.muted=!enabled
 soundBtn.setAttribute('aria-pressed',String(enabled))
 soundBtn.querySelector('span').textContent=enabled?'Sound on':'Sound off'
}
function toggleIntroSound(){
 if(!opening)return
 introAudio(!soundOn)
 if(soundOn){
  const current=music,id=runId
  music.currentTime=movie.hidden?Math.min(10,(performance.now()-liveFilmStart)/1000):movie.currentTime
  current.play().catch(()=>{if(id===runId)introAudio(false)})
 }
}
function launch(){
 if(started)return
 started=true;skip.hidden=false;gate.hidden=true;menu.hidden=true
 const id=++runId
 soundBtn.hidden=false
 introAudio(true)
 let fallback=false,timer
 function stopWatch(){clearTimeout(timer)}
 function renderLive(){
  if(id!==runId||fallback)return
  fallback=true;stopWatch()
  const offset=movie.currentTime||0
  movie.pause();movie.hidden=true
  resolution(960)
  const zero=liveFilmStart=performance.now()-offset*1000
  music.currentTime=offset
  if(soundOn)music.play().catch(()=>{if(id===runId)introAudio(false)})
  function frame(now){
   if(id!==runId)return
   const seconds=Math.max(offset,(now-zero)/1000)
   if(seconds>=10){skipIntro(true);return}
   if(!music.paused&&music.readyState>=2&&Math.abs(music.currentTime-seconds)>.2)music.currentTime=seconds
   film(seconds)
   requestAnimationFrame(frame)
  }
  frame(performance.now())
 }
 function watch(){
  stopWatch()
  timer=setTimeout(renderLive,550)
 }
 movie.onended=()=>{if(id===runId&&!fallback)skipIntro(true)}
 movie.onerror=renderLive
 movie.onwaiting=()=>{music.pause();watch()}
 movie.onplaying=()=>{stopWatch();if(soundOn){music.currentTime=movie.currentTime||0;music.play().catch(()=>{if(id===runId)introAudio(false)})}}
 if(movie.error||!movie.canPlayType('video/mp4')){renderLive();return}
 movie.hidden=false;movie.currentTime=0
 watch()
 movie.play().catch(error=>{
  if(id!==runId||fallback)return
  if(error.name!=='NotAllowedError'){renderLive();return}
  // Mobile browsers can require a gesture for audio. Keep the film rolling.
  introAudio(false)
  movie.play().catch(renderLive)
 })
}
const mint='#54ffc0',ink='#081526',white='#fff',red='#ff5165',teams=['EMBER','FROST','ECLIPSE'],colors=[red,'#559eff','#bd72ff'],stories=['First night under the lights. Ember keeps serving at you. Get the first touch up and trust your setter to set it back.','Frost has read every approach on film. Run under the set and swing above the net to beat their defense.','Championship night. One last rival stands between Venoms and the trophy. Bring it home, number 10.']
let level=0,unlocked=0,auto=false,keys={},audio,playing=false,paused=false,score,phase,t,dur,start,end,height,ball=[0,1,0],trail=[],players,clock=0,power,combo,flash=0,msg='',timer=0,shake=0,server
try{unlocked=Math.min(2,+localStorage.skycup||0)}catch{}
level=unlocked
function skipIntro(reveal=false){
 // Keep the last frame under the wipe until the portrait has covered it.
 if(reveal&&!movie.hidden&&movie.readyState>=2)c.drawImage(movie,0,0,1440,810)
 ++runId;opening=false;movie.pause();movie.hidden=true
 movie.onended=movie.onwaiting=movie.onerror=movie.onplaying=null
 music.pause();soundBtn.hidden=gate.hidden=skip.hidden=true;home()
 if(reveal&&menu.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 for(const layer of [club])layer.animate([
  {clipPath:'polygon(-21% 0,-1% 0,-21% 100%,-21% 100%)',transform:'scale(1.055)'},
  {clipPath:'polygon(-21% 0,124% 0,103% 100%,-21% 100%)',transform:'scale(1)'}
 ],{duration:530,easing:'cubic-bezier(.22,.66,.24,1)'})
}
const squad=['YVZ','KAI','REI','','','REN','SORA','JAX','LUKA','NIKO'],nums=[10,7,11,0,0,12,4,15,6,3],roles=['ACE','SETTER','DEFENDER']
let lineup=[0,1,2],tut=false,serveHit=false,slide=0
try{let a=JSON.parse(localStorage.skyTeam);if(Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(i=>[0,1,2,5,6,7,8,9].includes(i)))lineup=a}catch{}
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

function portrait(el,n){
 function paint(){if(!el.isConnected)return;let [a,b,w,h]=poses[n],ctx=el.getContext('2d')
 let scale=Math.min(500/w,680/h);ctx.drawImage(sheet,a,b,w,h,250-w*scale/2,20,w*scale,h*scale)}
 if(sheet.naturalWidth)paint();else sheet.addEventListener('load',paint,{once:true})
}

function guide(){
 menu.className='manager guide'
 menu.innerHTML=`<small>VENOMS　/　TRAINING COURT</small><h1>FIRST <b>FLIGHT</b></h1>
 <button class=top onclick="home()">‹　MENU</button><canvas width=500 height=560 style="left:54%;top:6%;width:45%;height:92%;object-fit:contain"></canvas>
 <div style="width:50%;font:1.55cqw/1.45 Arial"><div style="padding:.8cqw 1cqw;margin:1.3cqw 0;border-left:.28cqw solid #54ffc0;background:#142b43"><b>YVZ　#10</b>　Hey, I’m YVZ! Welcome to Skybreak. I’ll show you how to play.</div><b>01　JUMP SERVE</b><br>Hold Toss for height, then release. Jump and tap Spike in the air.<br><br><b>02　DEFENSE</b><br>Tap Bump on the ground. Use Block (Q) at the net or Slide (X) to dive.<br><br><b>03　ATTACK</b><br>Glide the stick or use A/D. Practice starts with auto-run. Rivals serve automatically.<br><br>
 <button class=go onclick="begin(true)">START PRACTICE　▶</button></div>`
 portrait(menu.querySelector('canvas'),1)
 openAudio();say('hello')
}
function sound(f,len=.16){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.35,audio.currentTime+len);g.gain.value=.16;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);o.start();o.stop(audio.currentTime+len)}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const serveDelay=2
const direction=()=>axis||(Number(!!keys.d)-Number(!!keys.a))
const lift=p=>p.jump?Math.sin(Math.PI*p.jump/.84):0
const incoming=()=>phase==='dig'||phase==='block'
const live=()=>playing&&!paused&&!['point','done','retry','land','net'].includes(phase)
const canTouch=()=>phase==='toss'||phase==='spike'||incoming()
let drill='',notice='',lastVoice='',slideDir=1,aiTarget=6.3
const tips={
 toss:'Hold click or F to aim. Release to toss.',
 jump:'SPACE  •  Jump up to meet the ball.',
 swing:'CLICK  •  Swing when the ball reaches your hand.',
 dig:'CLICK  •  Bump the ball with your forearms.',
 approach:'SPACE  •  Jump under the set.',
 spike:'CLICK  •  Spike the ball in front of you.',
 block:'Q  •  Block at the net.'
}
function coachCue(key){
 if(!tut||key===lastVoice)return
 lastVoice=key
 notice=(touchInput.matches||verticalScreen.matches)?{
  toss:'Hold Toss to aim, then release.',jump:'Tap Jump to meet the ball.',swing:'Tap Spike when the ball reaches your hand.',
  dig:'Tap Bump as the ball drops.',approach:'Tap Jump under the set.',spike:'Tap Spike just above your head.',block:'Tap Block at the net.'
 }[key]:tips[key]
 say(key)
}
function begin(training=false){
 if(opening)return
 inSkills=between=false
 stopLine();openAudio()
 club.hidden=true;tut=training;auto=tut||profile.assist;clearControls();assist.innerText=auto?'AUTO RUN':'MANUAL'
 prev=0;slowFrames=0;resolution(preferredWidth());score=[0,0];playing=true;paused=false;pause.innerText='Ⅱ';menu.hidden=true;hud.hidden=false;reset(0)
}
function toggleRun(){auto=!auto;assist.innerText=auto?'AUTO RUN':'MANUAL'}
function freeze(){
 if(!playing)return
 clearControls();paused=!paused;pause.innerText=paused?'▶':'Ⅱ';prev=0;paintedPause=false
 if(tut){if(paused){stopLine(false);voiceButtons()}else if(coachLine){openAudio();say(coachLine)}}
}
function reset(s){
 impact=null;fireball=false;slowHit=0
 cancelHold();aim=null;server=s;players=[[s?-4:-9.8,0,1],[-2.9,0,-1.7],[-6.6,0,-3],[s?9.35:6.7,0,1],[3,0,-1.7],[1.3,0,2]]
 phase='serve';ball=s?[8.9,1.3,1]:[-9.25,1.3,1];trail=[];combo=power=t=slide=timer=flash=0;dur=1
 serveHit=false;cam=ball[0]*.135;aiTarget=6.3;drill='serve';lastVoice=notice=''
 coachCue('toss')
}
function fly(name,target,time,h){
 fireball=false;phase=name;start=ball.slice();end=target;dur=time;t=0;height=h;power=0
}
function note(a){msg=a;timer=.58;sound(235);shake=.065}
function point(s){
 if(phase==='point')return
 if(!s&&!tut){award();profile.coins+=10;profile.points++;saveClub()}
 score.lastWinner=s;score[s]++;phase='point';t=0;note(s?'RIVAL POINT':tut?'VENOMS +1':'VENOMS +1   /   +1 SP');timer=1.22;sound(s?150:770,.37)
}
// A pointer, touch or F may own the toss. Cancel instead of serving on blur.
let heldBy=null,heldAt=0,aim=null
const getCharge=()=>heldBy===null?0:clamp((performance.now()-heldAt)/1050,0,1)
function cancelHold(){heldBy=null;heldAt=0}
function startHold(id){
 if(!live()||phase!=='serve'||heldBy!==null)return
 if(server)return
 if(players[0].jump||players[0].dig)return
 heldBy=id;heldAt=performance.now()
}
function releaseHold(id){
 if(id!==heldBy||heldBy===null)return
 const power=getCharge();cancelHold()
 if(live()&&phase==='serve')serve(false,power)
}
// Use the same ballistic curve for the reticle and for the ball.
function tossArc(q){
 const gravity=8.25,top=3.65+q*2.8,velocity=Math.sqrt(2*gravity*(top-ball[1]))
 const time=(velocity+Math.sqrt(2*gravity*(top-.14)))/gravity
 const peakTime=velocity/gravity,dx=.86+q*.24
 const peak=[ball[0]+dx*peakTime/time,top,ball[2]]
 return {time,peak,peakTime,velocity,gravity,dx,q,origin:ball.slice(),target:[ball[0]+dx,.14,ball[2]]}
}
function drawTarget(){
 if((phase!=='serve'&&phase!=='toss')||server||!live())return
 const preview=phase==='serve'
 if(preview&&(players[0].jump||players[0].dig))return
 const arc=preview?tossArc(getCharge()):aim
 if(!arc||(!preview&&t>arc.peakTime+.18))return
 const [x,y]=proj(...arc.peak),charge=arc.q
 const color=charge>.8?'#ffa540':'#ffde60'
 c.save()
 if(!preview)c.globalAlpha=clamp((arc.peakTime+.18-t)/.27,0,.86)
 for(let j=1;j<22;j++){
  const sec=arc.peakTime*j/21
  if(!preview&&sec<t)continue
  const [a,b]=proj(arc.origin[0]+arc.dx*sec/arc.time,arc.origin[1]+arc.velocity*sec-arc.gravity*sec*sec/2,arc.origin[2])
  if(b<y+31)continue
  dot(a,b,4.4,'#031228bd');dot(a,b,2.9,j%2?white:color)
 }
 c.translate(x,y);if(verticalScreen.matches)c.scale(1.65,1.65);dot(0,0,24,'#04142ba9')
 c.beginPath();c.arc(0,0,22,0,2*Math.PI);c.strokeStyle=white;c.lineWidth=2.4;c.stroke()
 c.beginPath();c.arc(0,0,27,-Math.PI/2,2*Math.PI*charge-Math.PI/2);c.strokeStyle=color;c.lineWidth=4.5;c.stroke()
 dot(0,0,4,color)
 for(let i=0;i<4;i++){line([0,-14],[0,-33],3,white);c.rotate(Math.PI/2)}
 const type=charge>.75?'HIGH':charge>.25?'MID':'LOW'
 rect(42,-19,173,38,'#07152cf2')
 label(type+'  /  '+arc.peak[1].toFixed(1)+' m',128,7,21,color)
 if(preview&&!verticalScreen.matches){rect(42,21,173,27,'#07152ce8');label(heldBy===null?'HOLD TO TOSS':'RELEASE TO TOSS',128,40,15,white)}
 c.restore()
}
function blockJump(){
 if(!live()||heldBy!==null||slide>0)return
 const p=players[0]
 if(!p.jump)jump()
 if(p.jump){p.blocking=true;p.swing=p.follow=0}
}
function clickBall(){
 if(!live())return
 const p=players[0]
 if(p.jump){p.blocking=false;spike()}
 else bump()
}

function serve(float=false,charge=.4){
 cancelHold()
 if(!live()||phase!=='serve')return
 if(server){sound(420);fly('enemyServe',[8.35,3.55,1],1.05,2);return}
 let p=players[0]
 if(p.jump||p.dig)return
 if(tut){if(float)return;stopLine();notice='Watch the toss.'}
 sound(420)
 if(float){p.swing=.33;fly('receive',[6.3,1,1],1.55,3.55);return}
 // The toss continues all the way to the floor if the player misses.
 aim=tossArc(charge)
 fly('toss',aim.target,aim.time,aim.gravity*aim.time*aim.time/8)
}
function basicServe(){
 if(!live()||server||tut||phase!=='serve'||heldBy!==null||players[0].jump)return
 players[0].swing=.33;aiTarget=4.4;note('BASIC SERVE')
 fly('receive',[aiTarget,1,1],1.84,3.8)
}
function jump(){
 if(!live())return
 const p=players[0]
 if(p.jump||slide>0||heldBy!==null)return
 p.blocking=false;p.jump=.001;p.dig=0;p.swing=0
 p.launch=phase==='toss'
 p.vertical=athleticJump(rank);p.boom=rank===cap
 if(p.boom)sound(105,.23)
 sound(320,.09)
}
function spike(){
 if(!live())return
 const p=players[0]
 if(p.swing||slide>0)return
 p.follow=0;p.dig=0;p.swing=.33;sound(155,.08)
}
function bump(dive=false){
 if(!live())return
 const p=players[0]
 if(p.jump||slide>0)return
 p.swing=0;p.dig=(dive?.58:.48)+teamRating(1)*.003
 if(dive){
  slide=.47
  slideDir=Math.sign(direction())||Math.sign(ball[0]-p[0])||1
 }
 sound(135,.07)
}
function startFeed(kind){
 drill=kind;lastVoice=notice='';timer=slide=0;trail=[];stopLine()
 let p=players[0];p.blocking=false;p.jump=p.dig=p.swing=p.follow=0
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
 fly('spike',[-.94,.14,1],bonus(1)?1.93:1.73,3.86)
}
function send(type,strength){
 const serving=phase==='toss',blocked=type==='BLOCK',p=players[0]
 const smash=!blocked&&strength>1
 const boom=smash&&strength===3&&p.boom
 serveHit=serving&&strength===3
 if(!serving)combo++
 if(tut){stopLine();notice=''}
 note(boom?(serving?'BOOM SERVE':'BOOM SPIKE'):type)
 if(boom&&!reducedMotion)timer=.475
 flash=reducedMotion?0:strength===3?.13:.055
 if(smash||blocked)popImpact(boom,blocked)
 if(tut&&blocked){phase='done';t=0;note('DRILLS CLEAR');return}
 trail=[]
 if(blocked){
  // Redirect straight off the hands. At the tape the old clearance formula
  // divided by a near-zero crossing time, turning a deflection into a lob.
  aiTarget=strength===3?3.35:4.65
  fly('receive',[aiTarget,1,1],strength===3?.45:.67,strength===3?.12:.55)
  power=strength
  return
 }
 const deep=clamp(6.25+direction()*1.8,3.7,8.4)
 const speed=serving?1.06:strength===1?1.18:.82
 const crossing=clamp(-ball[0]/(deep-ball[0]),0,1)
 const base=serving?1.32:strength===1?2.4:boom?.19:.46
 const need=2.7-ball[1]*(1-crossing)-crossing
 // No clearance correction once the ball is over the net. A low contact
 // too close to clear the tape is a net fault, never a vertical launch.
 const arc=need>0&&crossing>0?Math.max(base,need/(4*crossing*(1-crossing))):base
 if(arc>2.55||(crossing===0&&ball[1]<2.64)){
  fly('net',[Math.min(-.12,ball[0]),.14,1],.48,.08)
  note('INTO THE NET');return
 }
 aiTarget=deep;fly('receive',[deep,1,1],(speed-(strength===3?.25:0)-(boom?.10:0))/(1+teamRating(0)*.006),arc)
 power=strength;fireball=boom
}
function touchBall(){
 if(!canTouch())return
 const p=players[0],dx=ball[0]-p[0],y=ball[1],air=lift(p)
 if(ball[0]>.12)return
 // Check the ball against the swinging hand or forearms on every physics step.
 if(p.swing>0&&p.jump&&p.swing<=.31&&p.swing>=.075){
  const reach=2.12+air*(p.vertical||1.3)
  if(dx>-.27&&dx<1.24&&y>2.18&&y<reach+.57&&y>1.55+air*1.30){
   const hard=air>.76&&y>3.05&&dx>(p.boom?-.14:.03)&&dx<1.03
   send(phase==='toss'?'JUMP SERVE':hard?'POWER SPIKE':'SPIKE',hard?3:2)
   return
  }
 }
 if(!incoming()&&phase!=='spike')return
 if(incoming()&&p.blocking&&p[0]>-1.38&&air>.42&&!p.swing&&dx>-.06&&dx<1.04+teamRating(1)*.004&&y>2.65&&y<2.39+air*((p.vertical||1.3)+.04)){
  send('BLOCK',air>.8?3:2);return
 }
 if(!p.dig||air>0||y>(slide?1.12:1.54)||y<(slide?.16:.43)||dx<-.23||dx>(slide?1.62:1.16)+teamRating(1)*.006)return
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
  const beaten=serveHit&&Math.random()<(bonus(0)?.34:.16)+teamRating(0)*.002||combo&&(combo>=4||power===3&&combo>level||Math.random()<.21*power-.075*level+teamRating(0)*.002)
  if(!tut&&beaten){fly('land',[ball[0]+.38,.14,1],.17,0);return}
  serveHit=false;note('RECEIVE');fly('theirset',[3,2,-1.7],.9,2);break
 }
 case 'land':point(0);break
 case 'net':missed();break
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

function settle(dt){
 players.forEach((p,i)=>{
  advanceGait(p,i,0,dt)
  if(p.jump){p.jump+=dt;if(p.jump>=.84){p.jump=0;p.blocking=p.launch=false}}
  if(p.dig)p.dig=Math.max(0,p.dig-dt)
  if(p.swing)p.swing=Math.max(0,p.swing-dt)
  if(p.follow)p.follow=Math.max(0,p.follow-dt)
 })
 slide=Math.max(0,slide-dt)
}
function advanceGait(p,i,travel,dt){
 const grounded=!p.jump&&(i!==0||slide<=0)
 const dx=grounded?travel*(i<3?1:-1):0
 const moving=Math.abs(dx)>1e-7
 const mix=(value,target,rate)=>target+(value-target)*Math.exp(-rate*dt)
 p.run=moving
 p.blend=mix(p.blend||0,moving?1:0,moving?24:19)
 p.drive=mix(p.drive||0,clamp(dx/(dt*8.3),-1,1),17)
 if(p.blend<.002&&!moving){p.drive=p.blend=p.stride=0;return}
 // One complete left/right cycle every 3.2 metres.
 p.stride=((p.stride||0)+dx/3.2+1)%1
}
function footPose(p,side,air,dive,run){
 const u=((p.stride||0)+(side<0?.5:0)+.11)%1
 let x=21.472-195.2*u,h=0,angle=0
 if(u>.22){
  // Ease the recovery through toe-off, knee lift and heel strike.
  const v=(u-.22)/.78,w=Math.sin(Math.PI*v)
  x=-21.472+42.944*v-31.07*Math.sin(2*Math.PI*v)/(1+3*w*w)
  h=w*w*(17+6*Math.cos(Math.PI*v))
  angle=w*(.28+.48*Math.cos(Math.PI*v))
 }
 const restX=side*19
 return [restX+(x+side*3-restX)*run-air*(side===1?10:41)-dive*28,
  -6-h*run-air*(side===1?13:29),angle*run+air*(side===1?.22:.65)]
}
function step(dt){
 clock+=dt;timer-=dt;shake-=dt;flash-=dt
 if(impact){impact.age+=dt;if(impact.age>.48)impact=null}
 if(slowHit>0){slowHit=Math.max(0,slowHit-dt);dt*=.2}
 if(tut&&phase==='attack'&&combo%2&&dur-t<.13)coachCue('block')
 if(tut&&canTouch()){
  if(phase==='toss'||phase==='spike'){
   if(phase==='spike'&&t/dur>.22&&lastVoice!=='spike')coachCue('approach')
   if(phase==='toss'&&aim&&t>aim.peakTime+Math.sqrt(2*Math.max(0,aim.peak[1]-3.4)/aim.gravity)-.55&&lastVoice!=='swing')coachCue('jump')
   if(players[0].jump>.12)coachCue(phase==='toss'?'swing':'spike')
   dt*=t/dur>.27?.4:.8
  }else dt*=phase==='block'?.44:.54
 }
 t+=dt
 if(phase==='retry'){settle(dt);if(t>.98)startFeed(drill);return}
 if(phase==='point'||phase==='done'){
  settle(dt)
  if(t>1.32){if(tut){home();say('finish');document.getElementById('coach').hidden=true}
  else if(Math.max(...score)>=5)finish();else reset(score.lastWinner)}
  return
 }
 const dir=direction()
 let target=phase==='dig'?end[0]+.08:phase==='block'?-.8:phase==='spike'?-1.84:phase==='pass'?-3.6:combo%2?-1.2:-4.7
 let goals=[target,phase==='pass'?-2.9:-2.25,phase==='dig'?-7.7:-6.2,phase==='enemyServe'?(players[3].jump?8.8:9.35):phase==='serve'&&server?9.35:phase==='receive'?aiTarget+.64:6,phase==='theirset'?3:4,phase==='attack'?1.46:2.3]
 players.forEach((p,i)=>{
  let v=i?5.5:(p.jump?5.25:8.3)*(1+teamRating(2)*.006),dx=clamp(goals[i]-p[0],-v*dt,v*dt)
  if(!i){
   if(phase==='serve'&&!server)dx=0
   else if(slide>0)dx=slideDir*dt*slide*(bonus(2)?24:18)
   else if(dir)dx=dir*v*dt
   else if(phase==='toss')dx=p.launch&&p.jump?dt*1.06:0
   else if(!auto)dx=0
  }
  const beforeX=p[0]
  p[0]+=dx
  if(!i)p[0]=clamp(p[0],-9.8,-.55)
  advanceGait(p,i,p[0]-beforeX,dt)
  if(p.jump){p.jump+=dt;if(p.jump>=.84){p.jump=0;p.launch=false;p.blocking=false}}
  if(p.dig)p.dig=Math.max(0,p.dig-dt)
  if(p.swing)p.swing=Math.max(0,p.swing-dt)
  if(p.follow)p.follow=Math.max(0,p.follow-dt)
 })
 slide=Math.max(0,slide-dt)
 if(phase==='serve'){
  // The match clock freezes during pause and while the skills screen is open.
  if(server&&t+1e-8>=serveDelay){serve();return}
  if(!server)ball=[players[0][0]+.56,1.28+lift(players[0])*(players[0].vertical||1.3),1]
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
function label(str,x,y,size,col=white){c.fillStyle=col;c.font='italic 900 '+size+'px Arial';c.textAlign='center';c.fillText(str,x,y)}
function line(a,b,w,col){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function poly(points,col){c.beginPath();for(let a of points)c.lineTo(...a);c.closePath();c.fillStyle=col;c.fill()}
function dot(x,y,r,col,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
let cam=0
function proj(x,y,z){let k=61*24/(24-z+.18*y);return [720+(x-cam+z*.105)*k,590+(z*.32-y)*k]}
function floor(x,z,w,d,col){poly([[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([a,b])=>proj(a,0,b)),col)}
let crowd
const hall=new Image()
hall.src='gym.webp'
function arena(){
 if(!crowd&&hall.naturalWidth){
  crowd=document.createElement('canvas');crowd.width=1620;crowd.height=412
  const ctx=crowd.getContext('2d',{alpha:false})
  ctx.drawImage(hall,0,-100,1620,512)
  const shade=ctx.createLinearGradient(0,0,0,412)
  shade.addColorStop(0,'#08081ac9');shade.addColorStop(.64,'#0b142965');shade.addColorStop(1,'#0a1a3226')
  ctx.fillStyle=shade;ctx.fillRect(0,0,1620,412)
 }
 if(crowd){
  c.drawImage(crowd,-90-cam*22,0)
  const sx=1001-cam*22
  rect(sx-68,247,136,42,'#11111a')
  label('V E N',sx-40,263,11,'#ccd4ca');label(opponent.slice(0,3).split('').join(' '),sx+40,263,11,'#ccd4ca')
  label(score[0],sx-40,285,23,'#fd766c');label(score[1],sx+40,285,23,'#fd766c')
  label('–',sx,282,17,'#f7df91')
 }
 else rect(-10,-10,1460,430,'#233954')
 // Courtside advertising, free zone and inset regulation lines
 rect(-10,411,1460,50,'#ddd8cb')
 for(let i=-1;i<10;i++){
  const x=i*174-cam*32
  rect(x,414,173,35,i%2?'#467caf':'#ecf4ed')
  if(i%3===0)label(i%2?'VENOMS':'SKYBREAK',x+86,438,18,i%2?'#d6f1ff':'#456587')
 }
 rect(-10,452,1460,7,'#9ea2a9')
 const zone=c.createLinearGradient(0,458,0,810)
 zone.addColorStop(0,'#2879b9');zone.addColorStop(.66,'#529dd7');zone.addColorStop(1,'#367fbe')
 rect(-10,458,1460,368,zone)
 rect(-10,458,1460,4,'#c9e9ff88')
 const green=c.createLinearGradient(0,510,0,702)
 green.addColorStop(0,'#76be9c');green.addColorStop(.5,'#a1d4a9');green.addColorStop(1,'#7cbd97')
 floor(-9,-4.5,18,9,green)
 floor(-3,-4.5,6,9,'#29848630')
 for(let i=-8;i<=8;i++)floor(i,-4.5,.028,9,'#f3fff310')
 for(let x of [-9,-3,0,3,9])floor(x-.043,-4.5,.086,9,white)
 for(let z of [-4.5,4.5])floor(-9,z-.115,18,.23,white)
 for(let z of [-4.5,4.5]){
  let [x,y]=proj(0,0,z)
  dot(x+12,y,36,'#24397150',5);dot(x,y,15,'#113a6b',5)
  line([x,y],proj(0,2.8,z),8,'#1d2742')
  line([x-1,y],proj(0,2.78,z),3,'#d4d8db')
  line([x,y],proj(0,1.94,z),20,'#174978')
  line([x-2,y-1],proj(0,1.93,z),13,'#167cc5')
  line([x-6,y-2],proj(0,1.92,z),3,'#55bbec')
  for(let j=0;j<6;j++)line(proj(0,2.47+j*.13,z),proj(0,2.6+j*.13,z),3,j%2?white:red)
 }
 for(let z=-4.5;z<=4.51;z+=.24)line(proj(0,1.45,z),proj(0,2.5,z),1.25,'#071325b5')
 for(let y=1.45;y<2.5;y+=.11)line(proj(0,y,-4.5),proj(0,y,4.5),1.3,ink)
 line(proj(0,1.45,-4.5),proj(0,1.45,4.5),2,white)
 line(proj(0,2.5,-4.5),proj(0,2.5,4.5),6,white)
}
function board(){
 const rim='#ffdb57'
 rect(410,25,620,61,'#0d1021c9')
 rect(410,84,282,3,mint);rect(748,84,282,3,colors[level])
 label('VENOMS',513,65,29);label(opponent,925,65,29)
 label(score[0],637,70,43,white);label(score[1],803,70,43)
 poly([[662,54],[695,17],[745,17],[778,54],[745,95],[695,95]],rim)
 label(tut?'•':'5',720,44,22,ink);label('VS',720,76,29,ink)
 label(tut?'TRAINING':matchType==='cup'?rounds[stage].toUpperCase():'FIRST TO 5',720,119,18)
}

// Joint positions in local court pixels. Each leg solves hip-to-ankle distance.
function player(p,i,preview=false){
 const id=i<3?lineup[i]:i,dir=i<3?1:-1
 let [X,Y]=proj(...p),k=24/(24-p[2]),team=i<3?kits[profile.kit][3]:colors[level]
 const appearance=i<3&&id>=5?id+1:id
 let skin=['#bd7552','#f6bc93','#eb9e72','#ffd0a2','#a56852','#e7a076','#eb9e72','#efb895','#874928','#f1c295','#d78e58'][appearance]
 let hair=['#eef7ff','#263555','#fa5347','#ffe080','#49366a','#172338','#eb5028','#172955','#322831','#ffdf89','#7242a8'][appearance]
 let jersey=i<3?kits[profile.kit][2]:team,trim=i<3?team:white
 if(preview){X=Y=0;k=1}
 const air=lift(p),rise=air*61*(p.vertical||1.30)
 let dig=(!preview&&i===3&&phase==='receive'?clamp(1-(dur-t)*2,0,1):p.dig?Math.min(1,p.dig*7):0)
 let dive=!i&&slide>0?Math.min(1,slide*6):0
 let set=!preview&&(i===1&&phase==='pass'||i===4&&phase==='theirset')?clamp(1-(dur-t)*2.5,0,1):0
 let block=!i&&p.blocking&&air>0&&!p.swing
 const run=(p.blend||0)*(1-air)*(1-dive)*(1-.52*dig)
 const angle=(p.stride||0)*2*Math.PI
 const stride=-Math.sin(angle)*run
 const crouch=dig*14+dive*15+run*(.6+2.8*Math.cos(2*angle))+(1-run)*Math.sin(clock*3.4+i)*1.4
 let swing=p.follow?.475+.525*(1-(p.follow/.34)**3):p.swing?clamp((.33-p.swing)/.22,0,1):0
 let lean=.19+dig*.41+dive*.52+(p.drive||0)*.2-air*(block?.17:.48)+air*swing*.88-set*.25
 if(!i&&!preview&&p.jump&&!block)launchFx(X,Y,p.jump,p.boom)
 dot(X,Y,34*k,'#211d4652',7*k)
 c.save();c.translate(X,Y-rise*k);c.scale(k*dir,k);c.lineCap='round';c.lineJoin='round'
 function seg(a,b,w,col){line(a,b,w+2.7,ink);line(a,b,w,col)}
 let hip=-55+crouch-air*2
 for(let side of [-1,1]){
  const [fx,fy,roll]=footPose(p,side,air,dive,run)
  let a=[side*6,hip],b=[fx,fy]
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,30.5*30.5-d*d/4))
  let knee=[(a[0]+b[0])/2+dy*bend/d,(a[1]+b[1])/2-dx*bend/d]
  seg(knee,b,9,skin);seg([b[0]*.6+knee[0]*.4,b[1]*.6+knee[1]*.4],b,9,white)
  seg(a,knee,12,skin);seg(a,[a[0]*.35+knee[0]*.65,a[1]*.35+knee[1]*.65],16,ink)
  dot(...knee,7,'#1b2539');line([knee[0],knee[1]-3],[knee[0]+5,knee[1]-4],2,team)
  c.save();c.translate(fx,fy);c.rotate(roll)
  seg([0,0],[11,2],8,white);line([-3,4],[14,5],3,team);c.restore()
 }
 c.translate(0,hip);c.rotate(lean)
 function arm(s){
  // Swing opposite the leading foot, keeping the elbow bent.
  let a=[13*s,-33],el=[s*19,-14],hand=[s*12+16,3]
  const upper=1.73+.84*s*stride,lower=upper-1.32
  const ex=a[0]+21*Math.cos(upper),ey=a[1]+21*Math.sin(upper)
  el=[el[0]*(1-run)+ex*run,el[1]*(1-run)+ey*run]
  hand=[hand[0]*(1-run)+(ex+19*Math.cos(lower))*run,hand[1]*(1-run)+(ey+19*Math.sin(lower))*run]
  if(dig){el=[18,-29];hand=[40,-33+s*2]}
  else if(block){el=[s*12+4,-55];hand=[s*8+15,-77]}
  else if(set){el=[s*23,-54];hand=[s*14+9,-75]}
  else if(air||p.swing||p.follow){
   if(s===1){
    // Cock the elbow behind the ear, lead with the shoulder and whip the wrist.
    const release=p.follow?clamp((.34-p.follow)/.22,0,1):0
    const strike=p.follow?.475+.525*(1-(1-release)**3):swing
    const up=-2.94+strike*3.76,fore=-1.94+strike*strike*2.65
    a=[12-24*(1-clamp(strike/.43,0,1)),-34]
    el=[a[0]+22*Math.cos(up),a[1]+22*Math.sin(up)]
    hand=[el[0]+25*Math.cos(fore),el[1]+25*Math.sin(fore)]
    if(!i)swingBlade(p.follow?.24+release*.76:strike,p.boom)
   }else{
    const guide=-.94+2.52*swing
    el=[-7+21*Math.cos(guide),-34+21*Math.sin(guide)]
    hand=[el[0]+22*Math.cos(guide-.17),el[1]+22*Math.sin(guide-.17)]
   }
  }else if(!i&&!preview&&phase==='toss'){el=[16,-44];hand=[29,-57]}
  else if(!i&&!preview&&phase==='serve'&&!server){el=[13,-20];hand=[32,-22]}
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
 c.translate(4,-54);c.rotate(-lean*.72+(preview?-.24:clamp((ball[1]-2)*-.09,-.42,.2)))
 dot(0,0,14,ink,15);dot(1,0,12,skin,13)
 poly([[-13,6],[-19,-6],[-14,-5],[-19,-14],[-6,-12],[-6,-20],[5,-15],[18,-19],[14,-10],[20,-8],[12,-5],[6,-9],[0,0],[-2,-5],[-8,6]],hair)
 poly([[-15,-6],[-7,-4],[1,-10],[-5,0],[-12,6]],'#11274555')
 dot(-6,2,3.5,skin);line([4,-3],[12,-1],2.5,ink);dot(9,1.5,2.7,white);dot(10,1,1.6,ink)
 c.restore()
 if(!i&&!preview){let y=Y-(rise+148)*k;let lx=X-(air>0?34:0);rect(lx-32,y-20,64,23,ink);label(squad[id],lx,y-3,16,mint);poly([[lx-7,y+5],[lx+7,y+5],[lx,y+13]],mint)}
}
function draw(dt=1/60){
showBank()
cam+=(ball[0]*.104-cam)*(-Math.expm1(-4.04*dt));c.save();if(shake>0&&!reducedMotion)c.translate(Math.random()*7,Math.random()*6)
arena();[2,1,4,3,0,5].forEach(i=>player(players[i],i))
drawTarget()
if(impact){
 const [cx,cy]=proj(...impact.at)
 burstFx(cx,cy,impact.age,impact.boom,impact.block)
}
let [x,y]=proj(...ball);dot(...proj(ball[0],0,ball[2]),15,'#12152666',5)
trail.forEach((v,i)=>{c.globalAlpha=(1-i/15)*.68;line(proj(...v),proj(...(trail[i-1]||ball)),18-i,power===3?mint:'#ffe475')});c.globalAlpha=1
if(fireball&&trail.length){
 const [ax,ay]=proj(...trail[Math.min(5,trail.length-1)])
 comet(x,y,Math.atan2(y-ay,x-ax),Math.min(220,Math.hypot(y-ay,x-ax)*2),true)
}
drawOrb(x,y,clock*(fireball?17:6));c.restore()
if(flash>0)rect(0,0,1440,810,'rgba(100,255,221,'+flash+')')
if(!verticalScreen.matches)board()
 boomBanner()
 if(!verticalScreen.matches&&timer>0&&!(tut&&notice)&&!(!tut&&impact?.boom&&!reducedMotion&&msg===impact.title)){
  rect(514,132,412,50,ink);label(msg,720,167,29,msg.startsWith('BOOM')||msg.endsWith(' SP')?gold:mint)
 }
 const floorFade=c.createLinearGradient(0,652,0,810)
 floorFade.addColorStop(0,'#02132900');floorFade.addColorStop(1,'#021329ad')
 rect(0,652,1440,158,floorFade)
 if(!verticalScreen.matches&&tut&&notice){
  rect(356,126,728,52,ink);label(notice,720,161,23,white)
 }
 const status=phase==='serve'?(server?'THEIR SERVE':'YOUR SERVE'):phase==='toss'?'JUMP SERVE':phase==='spike'?'YOUR ATTACK':phase==='pass'?'SETTER':phase==='attack'&&combo%2?'COVER NET':phase==='dig'?'DEFENSE':phase==='block'?'AT THE NET':phase==='retry'?'RETRY':phase==='done'?'COMPLETE':'IN PLAY'
 const serving=phase==='serve',p=players[0]
 const receiving=serving&&server
 const caption=receiving?'THEIR SERVE  •  '+Math.ceil(serveDelay-t):heldBy!==null?'RELEASE TO TOSS':status
 if(verticalScreen.matches)phoneScore(caption)
 else{
  rect(557,733,270,48,'#041329d0');label(caption,692,765,22,white)
  if(receiving)rect(557,778,270*(1-t/serveDelay),3,gold)
 }
 const basic=serving&&!server&&!tut
 if(shield.classList?.contains('basic')!==basic&&shield.classList){
  shield.classList.toggle('basic',basic)
  shield.querySelector('span').innerHTML=basic?'BASIC<kbd> · B</kbd>':'BLOCK<kbd> · Q</kbd>'
 }
 const hideSlide=!!(serving&&!server&&tut)
 if(special.hidden!==hideSlide)special.hidden=hideSlide
 const slideText=(serving&&!server?'FLOAT':'SLIDE')+(touchInput.matches||verticalScreen.matches?'':' · X')
 if(slideName.textContent!==slideText)slideName.textContent=slideText
 const hitText=p.jump?(p.boom&&!p.blocking?'BOOM':'SPIKE'):serving&&!server?(heldBy===null?'TOSS':'RELEASE'):'BUMP'
 if(hitLabel.textContent!==hitText)hitLabel.textContent=hitText
 if(paused){rect(0,0,1440,810,'#040918ce');label('PAUSED',720,390,72,mint);label('TAP PAUSE OR PRESS ESC TO RESUME',720,450,25)}
}
function mainPress(id){
 if(phase==='serve'&&!server&&!players[0].jump)startHold(id)
 else clickBall()
}
// One pointer owns the stick. Other fingers remain free to jump and hit.
const stick=document.getElementById('stick')
const verticalScreen=globalThis.matchMedia?.('(max-aspect-ratio: 4/5)')||{matches:false}
const touchInput=globalThis.matchMedia?.('(any-pointer: coarse)')||{matches:false}
let stickOwner=null,axis=0,midX=0,radius=1
function centerStick(e){
 if(e&&stickOwner!==e.pointerId)return
 stickOwner=null;axis=0
 stick.classList.remove('dragging','west','east')
 stick.style.removeProperty('--offset')
 stick.setAttribute('aria-valuenow','0')
}
function glide(e){
 if(stickOwner!==e.pointerId)return
 const u=clamp((e.clientX-midX)/radius,-1,1)
 const speed=clamp((Math.abs(u)-.10)/.78,0,1)
 axis=Math.sign(u)*speed
 stick.style.setProperty('--offset',u*radius+'px')
 stick.classList.toggle('west',axis<0)
 stick.classList.toggle('east',axis>0)
 stick.setAttribute('aria-valuenow',String(Math.round(axis*100)))
}
stick.onpointerdown=e=>{
 if(!playing||paused||e.button!==0||stickOwner!==null)return
 e.preventDefault()
 const area=stick.getBoundingClientRect()
 midX=area.left+area.width/2
 radius=Math.max(1,(area.width-stick.querySelector('.puck').offsetWidth)/2-3)
 stickOwner=e.pointerId
 stick.setPointerCapture(stickOwner)
 stick.classList.add('dragging')
 glide(e)
}
stick.onpointermove=glide
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=centerStick
stick.oncontextmenu=e=>e.preventDefault()
function clearControls(){
 centerStick();cancelHold();keys={}
}
globalThis.addEventListener?.('resize',()=>{
 centerStick()
 paintedPause=false
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!paused)freeze()})
const pocketNames=['pocketLeft','pocketRight','pocketTeam','pocketMode','pocketInfo','pocketHint']
const pocket=pocketNames.map(id=>document.getElementById(id))
function phoneScore(caption){
 const hint=paused?'Tap ▶ to resume':tut&&notice?notice:timer>0?msg:
  phase==='serve'&&!server?(heldBy===null?'Hold Toss for height • Release to toss':'Release, jump, then tap Spike'):
  phase==='serve'?'Glide into position':phase==='dig'?'Get under the ball and tap Bump':
  phase==='toss'||phase==='spike'?'Jump and tap Spike near the ball':phase==='block'?'Tap Block at the net':''
 const values=[score[0],score[1],opponent,tut?'TRAINING':'FIRST TO 5',paused?'PAUSED':caption,hint]
 for(let i=0;i<values.length;i++){
  const text=String(values[i])
  if(pocket[i].textContent!==text)pocket[i].textContent=text
 }
}
for(const [btn,fn] of [[special,()=>phase==='serve'&&!server?serve(true):bump(true)],[leap,jump],[shield,()=>phase==='serve'&&!server&&!tut?basicServe():blockJump]]){
 btn.onpointerdown=e=>{if(e.button===0){e.preventDefault();fn()}}
 btn.onclick=e=>{if(e.detail===0)fn()}
}
for(const target of [document.getElementById('court'),strike]){
 target.onpointerdown=e=>{
  if(e.button!==0||!live())return
  e.preventDefault()
  target.setPointerCapture(e.pointerId)
  mainPress(e.pointerId)
 }
 target.onpointerup=e=>releaseHold(e.pointerId)
 target.onpointercancel=target.onlostpointercapture=e=>{if(heldBy===e.pointerId)cancelHold()}
 target.onclick=e=>{if(e.detail===0){mainPress('activate');releaseHold('activate')}}
}
function keyName(e){return e.code==='ArrowLeft'?'a':e.code==='ArrowRight'?'d':e.key.toLowerCase()}
onkeydown=e=>{
 if(!club.hidden)return clubKeys(e)
 if(e.repeat)return
 if(opening){if(e.code==='Escape')skipIntro();else if((e.code==='Space'||e.code==='Enter')&&e.target!==skip&&e.target!==soundBtn){e.preventDefault();toggleIntroSound()}return}
 if(coachLine&&e.code==='KeyR'){repeatVoice();return}
 if(inSkills&&e.code==='Escape'){leaveSkills();return}
 if(!playing)return
 keys[keyName(e)]=true
 if(e.code==='Escape')return freeze()
 if(paused){if(e.code==='KeyM')home();return}
 switch(e.code){
 case 'KeyF':startHold('keyboard');break
 case 'Space':case 'ArrowUp':case 'KeyW':e.preventDefault();jump();break
 case 'KeyB':basicServe();break
 case 'KeyQ':blockJump();break
 case 'KeyX':if(phase==='serve'&&!server)serve(true);else bump(true);break
 }
}
onkeyup=e=>{keys[keyName(e)]=false;if(e.code==="KeyF")releaseHold("keyboard")}
onblur=()=>{clearControls();if(playing&&!paused)freeze()}
let prev=0,slowFrames=0,paintedPause=false
function preferredWidth(){
 const visible=courtCanvas.clientWidth*(globalThis.devicePixelRatio||1)
 return visible<=960?960:visible<=1200?1200:1440
}
function loop(now){
 const dt=prev?Math.min(.08,(now-prev)/1000):0
 prev=now
 if(playing&&(!paused||!paintedPause)){
  // Reduce the pixel workload on slower devices without changing court units.
  if(!paused&&dt>0){
   slowFrames=Math.max(0,slowFrames+(dt>.022?1:-.5))
   if(slowFrames>=15&&courtCanvas.width>960){
    resolution(courtCanvas.width-240);slowFrames=0
   }
  }
  let left=dt
  while(left>1e-8&&!paused&&playing){const part=Math.min(left,1/120);step(part);left-=part}
  if(playing)draw(dt)
  paintedPause=paused
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
