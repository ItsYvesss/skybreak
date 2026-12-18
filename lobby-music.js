// Golden Hour • keep one looping source throughout the locker room and club menus.
const lobbyMusic=(()=>{
 const key='skyLobbyMusic'
 let enabled=true,buffer,loading,source,gain,startedAt=0,offset=0,failed=false,ctx
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 const inClub=()=>!opening&&!club.hidden&&route!=='dialogue'&&!playing
 function paint(){
  const button=club.querySelector('.lobbyMusic')
  if(!button)return
  const active=!!source&&ctx.state==='running'
  const status=active?'playing':!enabled?'muted':failed?'retry':loading&&ctx?.state==='running'?'loading':'ready'
  const title={playing:'Mute lobby music',ready:'Play lobby music',muted:'Unmute lobby music',retry:'Retry lobby music',loading:'Mute lobby music'}[status]
  button.dataset.state=status
  button.title=title+' • Golden Hour'
  button.setAttribute('aria-label',title)
  button.querySelector('span').textContent={playing:'Golden Hour',ready:'Play music',muted:'Music off',retry:'Retry music',loading:'Loading…'}[status]
 }
 function fadeOut(){
  if(!source)return
  const now=ctx.currentTime,fade=document.hidden||ctx.state!=='running'?0:.16
  offset=(now-startedAt+offset)%buffer.duration
  const old=source,level=gain
  source=gain=null
  if(level.gain.cancelAndHoldAtTime)level.gain.cancelAndHoldAtTime(now)
  else{const value=level.gain.value;level.gain.cancelScheduledValues(now);level.gain.setValueAtTime(value,now)}
  level.gain.setTargetAtTime(0,now,.032)
  old.onended=()=>{old.disconnect();level.disconnect()}
  old.stop(now+fade)
 }
 function sync(){
  if(!enabled||document.hidden||!inClub()){fadeOut();paint();return}
  if(!ctx){
   openAudio()
   if(!audio){failed=true;paint();return}
   ctx=audio
   ctx.addEventListener('statechange',sync)
  }
  if(!buffer&&!loading&&!failed){
   loading=fetch('golden-hour.mp3').then(res=>{
    if(!res.ok)throw Error('Music unavailable')
    return res.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes)).then(data=>{buffer=data})
    .catch(()=>{failed=true}).finally(()=>{loading=null;sync()})
  }
  if(ctx.state==='running'&&buffer&&!source){
   source=ctx.createBufferSource()
   source.buffer=buffer;source.loop=true
   gain=ctx.createGain()
   startedAt=ctx.currentTime
   gain.gain.setValueAtTime(0,startedAt)
   gain.gain.linearRampToValueAtTime(.37,startedAt+.78)
   source.connect(gain);gain.connect(ctx.destination)
   source.start(startedAt,offset)
  }
  paint()
 }
 function toggle(){
  enabled=!enabled||failed||ctx?.state!=='running'
  failed=false
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(enabled)openAudio()
  sync()
 }
 // A tap during the intro can unlock audio for the lobby on touch devices.
 function unlock(e){
  if(!enabled||audio?.state==='running'||e.target?.closest?.('.lobbyMusic'))return
  if(opening||inClub())openAudio()
 }
 document.addEventListener('click',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',fadeOut)
 window.addEventListener('pageshow',sync)
 new MutationObserver(sync).observe(club,{attributes:true,attributeFilter:['class','hidden']})
 return {toggle}
})()
