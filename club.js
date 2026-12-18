// Skybreak • club profile. All currency is earned offline on this device.
const club=document.getElementById('club')
const chapters=['First whistle','Read the block','Bring it home']
const rounds=['Quarterfinal','Semifinal','Final']
const foes=['EMBER','FROST','ECLIPSE','ORBIT','TITANS','WAVES','STORM']
const kits=[['Venom',0,'#122336','#54ffc0'],['Solar',60,'#a12e24','#ffd26a'],['Glacier',90,'#13387b','#93f4ff'],['Royal',120,'#452283','#fbb1ff']]
const recruits=[['REN',12,'Redline','More chances to ace a serve',90],['SORA',4,'Sky set','Longer hang time on sets',120],['JAX',15,'Iron wall','More slide reach',130],['LUKA',6,'Tempo','Longer sets',145],['NIKO',3,'Nightfall','Power serves',170]]
const talks=["First start, kid. Ember's gonna serve right at you. Nervous?","A little. But I want that first ball, Coach.","Frost watched the tape. They know you love the sharp angle.","Good. They'll leave the line wide open.","Last year, Eclipse sent us home. Remember what you told me?","I said I'd bring us back. Today we're taking the banner.","Quarterfinals. Their setter keeps looking over your shoulder.","He's checking the corner. I'll tell Rei to stay deep.","One win from the final. Why are you smiling?","Hear that, Coach? They're chanting our name.","All those mornings you beat me to the gym. This is why.","One more whistle, Coach. Let's bring that cup home."]
const followUps=[
 "Then call it loud. Let the whole gym hear you.",
 "Mine! Yeah... I think I'm ready.",
 "And if they close the line too?",
 "I'll go high off their hands. We practiced that all week.",
 "I still have the photo from that bus ride. Nobody said a word.",
 "Better charge your camera. This ride's gonna be loud.",
 "Good read. Now who takes the short ball?",
 "I do. Kai gets the second touch.",
 "They're loud. Can you still hear your setter?",
 "Kai? I could hear that guy from the parking lot.",
 "You know, I used to get here early just to see if you'd show up.",
 "And I kept showing up because you were there."
]
const profile={coins:100,points:0,wins:0,cups:0,day:'',claimed:[],owned:[0],kit:0,roster:[],cup:null,cleared:[],preset:null,assist:false}
try{Object.assign(profile,JSON.parse(localStorage.skyClub||'{}'))}catch{}
let route='',matchType='story',opponent=teams[level],stage=0,selection=-1,callID=0,callTimer,utter,tabPage=0,sessionOnly=false
function saveClub(){
 if(profile.squads)profile.squads[profile.activeSlot]=lineup.slice()
 try{localStorage.skyClub=JSON.stringify(profile);localStorage.skyTeam=JSON.stringify(lineup);localStorage.skycup=unlocked}catch{sessionOnly=true}
}
function today(){return new Date().toDateString()}
function stopTalk(){
 callID++;clearTimeout(callTimer)
 if(utter){utter.onend=utter.onerror=null;globalThis.speechSynthesis?.cancel();utter=null}
}
const icons={
 tune:'M9 18V6l12-3v12M9 10l12-3M9 18a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0M21 15a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0',
 quiet:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5M22 10l-5 5',
 menu:'M3 5h18M3 12h18M3 19h18',back:'M15 3L6 12l9 9',next:'M9 3l9 9-9 9',home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 shirt:'M8 3l-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 6-8 0Z',
 shop:'M1 3h3l3 12h12l3-9H5M10 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0M19 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
 book:'M5 3h15v18H5q-3-2 0-5h15M4 4v13M9 7h7M9 11h4',
 mission:'M8 5H4v17h16V5h-4M8 2h8v5H8zM8 14l3 3 5-6',
 team:'M3 3h18v18H3zM12 3v18M6 7h3M15 7h3M9 11v3M15 11v3',
 cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10',
 bolt:'M14 2L3 14h8l-1 8 11-13h-8z',gift:'M2 8h20v5H2zM4 13v8h16v-8M12 8v13M12 8C0 7 6-4 12 8c12-1 6-12 0 0',
 play:'M6 3v18l15-9z',check:'M4 13l5 5L20 6',lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
 news:'M3 9h5l12-6v16L8 14H3zM7 15l2 6h3l-2-6M8 9v5',
 ball:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM12 12Q8 7 13 2M12 12Q9 17 3 16M12 12q6 0 8 6M7 4q-3 6 1 11M8 21q6-1 9-8M22 10q-4-4-11-4',
 eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 star:'M12 2l3 7h7l-5 5 1 7-6-4-6 4 1-7-5-5h7z',
 swap:'M3 7h17l-4-4M21 17H4l4 4',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'
}
function ico(id){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>'}
function coin(n){return '<span class="money"><span class="coin">'+ico('ball')+'</span>'+n+'</span>'}
function btn(text,fn,cls='',off=false,label=''){return '<button class="'+cls+'" '+(off?'disabled':'onclick="'+fn+'"')+(label?' aria-label="'+label+'"':'')+'>'+text+'</button>'}
function art(i,cls=''){return '<div class="art '+cls+'" style="--pos:'+i*100/3+'%"></div>'}
function show(page,html){
 stopTalk();stopLine();inSkills=between=false;playing=tut=paused=false;clearControls()
 hud.hidden=menu.hidden=true;club.hidden=false;route=page;club.className=page
 club.innerHTML=html;club.scrollTop=0
}
function meter(){
 return '<div class="meters">'+btn(ico('bolt')+bank+' SP','openSkills()','meter sp')+btn(coin(profile.coins),'shop()','meter gold',false,profile.coins+' coins')+btn(ico('cup')+profile.cups,'cupPage()','meter cup',false,profile.cups+' trophies')+'</div>'
}
function header(title,back='home()'){
 return '<header>'+btn(ico('back'),back,'bare',false,'Back')+'<strong>'+title+'</strong>'+meter()+btn(ico('home'),'home()','bare',false,'Home')+btn(ico('menu'),'settings()','bare',false,'Options')+'</header>'
}
function page(name,title,body,back){show('screen '+name,header(title,back)+'<div class="content">'+body+'</div>')}
function openSkills(){stopTalk();club.hidden=true;showSkills()}
function train(){level=0;opponent=teams[0];stopTalk();club.hidden=true;menu.hidden=false;guide()}
function replayIntro(){club.hidden=true;opening=true;started=false;music.currentTime=0;launch()}
function side(label,icon,fn,dot=false){return btn(ico(icon)+'<span>'+label+'</span>',fn,'action '+icon+(dot?' ping':''))}
function home(){
 level=unlocked;opponent=teams[level];selection=-1
 const promo=btn(art(1)+'<div><small>'+ico('cup')+' SKYBREAK CUP</small><strong>Tournament</strong><span>'+(profile.cup?(profile.cup.winner?'New bracket':rounds[profile.cup.round])+'  ›':'Unlock for '+coin(100))+'</span></div>','cupPage()','promo')
 show('lobby',`<div class="scene"></div><div class="glint"></div>
 <div class="identity">${btn(art(0,'avatar')+'<div>YVZ <small>'+ico('star')+' Venoms</small></div>','inspectAthlete(0,true)','profile')}</div>
 <div class="topbar">${meter()}${btn(ico('menu'),'settings()','bare',false,'Options')}</div>
 ${btn(ico('eye'),"club.classList.toggle('photo')",'photoBtn',false,'Show or hide menu')}
 ${btn(ico('tune')+ico('quiet')+'<span>Play music</span>','lobbyMusic.toggle()','lobbyMusic',false,'Play lobby music')}
 <div class="leftbar">${side('News','news','news()')}${side('Check-in','gift','daily()',profile.day!==today())}${side('Skills','bolt','openSkills()',bank>0&&rank<cap)}</div>
 <div class="rightbar">${side('Shop','shop','shop()')}${side('Missions','mission','missions()',missionsReady())}${side('Manage Players','team','manage()')}${side('Recruit','shirt','manage(true)')}</div>
 <div class="feature">${promo}</div>
 <div class="playbox">${btn('<div><small>Story  1 – '+(level+1)+'</small><strong>'+chapters[level]+'</strong></div>'+ico('next'),'storyPage()','chapter')}${btn(ico('ball')+'Match','modes()','yellow launchMatch')}</div>
 <div class="tinyLogo">${btn('<img src="logo.webp" alt="Play SKYBREAK intro">','replayIntro()')}</div>
 ${sessionOnly?'<div class="warning">Session only • Saving unavailable</div>':''}`)
 if(typeof mountLocker==='function')mountLocker(club.querySelector('.scene'))
}
function modes(){
 const data=[['Story','book','Chapter 1 – '+(unlocked+1),'storyPage()',0],['Tournament','cup',profile.cup&&!profile.cup.winner?rounds[profile.cup.round]:'Skybreak Cup','cupPage()',1],['Quick Match','ball','Choose a rival','quickPage()',2],['Training','bolt','Learn the controls','train()',3]]
 page('modes','Match','<div class="posters">'+data.map(([name,ic,sub,fn,i])=>btn(art(i)+'<strong>'+ico(ic)+name+'</strong><span>'+sub+' '+ico('next')+'</span>',fn,'poster')).join('')+'</div>')
}
function storyPage(quick=false){
 page('episodes',quick?'Quick Match':'Story  /  Road to Nationals','<div class="episodesList">'+chapters.map((title,i)=>{
 const locked=!quick&&i>unlocked
 const log=['YVZ gets his first start. Ember has one target on serve. Him.','Frost has studied every spike. Kai calls for a change of plan.','A year after elimination, the Venoms face Eclipse for the title.']
 return btn((i===2?'<div class="eclipse"></div>':art(i+1))+'<div><small>'+(quick?['Easy','Normal','Hard'][i]:'CHAPTER 1 – '+(i+1))+'　•　'+foes[i]+'</small><strong>'+(quick?foes[i]:title)+'</strong><span>'+(quick?['Practice serve receive.','Face a quicker attack.','Play at championship speed.'][i]:log[i])+'</span><em>'+(locked?ico('lock')+' Win against '+foes[i-1]:!quick&&profile.cleared.includes(i)?'✓ Cleared　•　Replay':'Prepare for Match　›')+'</em></div>',"prepare('"+(quick?'quick':'story')+"',"+i+")",'episode',locked)
 }).join('')+'</div>','modes()')
}
function quickPage(){storyPage(true)}
function settings(){
 const controls=[['Training','train()'],['Jump skills','openSkills()'],['Play intro','replayIntro()'],['Voices　'+(coachMuted?'Off':'On'),'switchVoice();settings()'],['Auto-run　'+(profile.assist?'On':'Off'),'profile.assist=!profile.assist;saveClub();settings()'],['Return home','home()']]
 page('settings','Options','<div class="box"><img class="wordmark" src="logo.webp" alt="Skybreak"><div class="grid">'+controls.map(a=>btn(...a)).join('')+'</div><p>Glide to move. Hold Toss, release, then jump and hit. Tap Bump to receive or Block near the net.</p></div>')
}
function news(){page('newsPage','Club News','<div class="box"><h2>Skybreak Cup</h2><p>Eight teams. Three wins. One trophy.</p><p>Unlock the bracket permanently with 100 coins. Your first 100 are in your account. Earn 10 per point, 50 for a win and 150 extra for a cup title.</p>'+btn('View Tournament　›','cupPage()','yellow')+btn('Play the intro','replayIntro()')+'</div>')}
function daily(claim=false){
 if(claim&&profile.day!==today()){profile.day=today();profile.coins+=40;saveClub()}
 const done=profile.day===today()
 page('daily','Daily check-in','<div class="box">'+ico('gift')+'<h2>'+(done?'Checked in':'Welcome back, YVZ')+'</h2><p>'+(done?'Today’s 40 coins have been collected. Come back tomorrow.':'Collect 40 coins once a day.')+'</p>'+btn(done?'Collected': 'Collect '+coin(40),'daily(true)','yellow',done)+'</div>')
}
const goals=[['Score 5 points','points',5,40],['Win a match','wins',1,50],['Lift the trophy','cups',1,100]]
function eligible(i){return profile[goals[i][1]]>=goals[i][2]&&!profile.claimed.includes(i)}
function missionsReady(){return goals.some((_,i)=>eligible(i))}
function missions(id){
 if(Number.isInteger(id)&&eligible(id)){profile.claimed.push(id);profile.coins+=goals[id][3];saveClub()}
 page('missions','Missions','<div class="box">'+goals.map(([name,key,goal,n],i)=>'<div class="row"><div>'+name+'<small>'+Math.min(profile[key],goal)+' / '+goal+'</small></div>'+btn(profile.claimed.includes(i)?'Collected':'Claim '+coin(n),'missions('+i+')','yellow',!eligible(i))+'</div>').join('')+'</div>')
}
function buy(id,owned,cost){
 if(owned.includes(id))return true
 if(profile.coins<cost)return false
 profile.coins-=cost;owned.push(id);return true
}
function shop(id){
 if(kits[id]&&buy(id,profile.owned,kits[id][1])){profile.kit=id;saveClub()}
 page('shopPage','Shop  /  Team kits','<div class="box">'+kits.map(([name,cost,base,trim],i)=>'<div class="row"><div class="kit" style="color:'+trim+';--base:'+base+'">'+ico('shirt')+name+'</div>'+btn(profile.kit===i?'Equipped':profile.owned.includes(i)?'Equip':'Buy '+coin(cost),'shop('+i+')','yellow',profile.kit===i||!profile.owned.includes(i)&&profile.coins<cost)+'</div>').join('')+'<small>Applies to all three players on court.</small></div>')
}
function recruit(i){
 if(recruits[i]&&buy(i,profile.roster,recruits[i][4]))saveClub()
 manage(true)
}

// A pass is permanent. Each round resolves the other matches once.
function newBracket(){return {round:0,draw:[['VENOMS','ORBIT','WAVES','TITANS','FROST','STORM','EMBER','ECLIPSE']],winner:''}}
function getBracket(){return profile.cup||newBracket()}
function cupPage(action){
 if(action==='buy'&&!profile.cup&&profile.coins>=100){
  profile.coins-=100;profile.cup=newBracket();saveClub()
 }
 if(action==='reset'&&profile.cup?.winner){profile.cup=newBracket();saveClub()}
 if(action==='play'&&profile.cup&&!profile.cup.winner)return prepare('cup',profile.cup.round)
 const b=getBracket(),passed=!!profile.cup,ended=!!b.winner
 let tree=''
 for(let i=0;i<3;i++){
  tree+='<div class="round"><small>'+rounds[i]+'</small>'
  for(let j=0;j<8>>i;j+=2){
   tree+='<div class="pair">'
   for(let k=j;k<=j+1;k++){
    const team=b.draw[i]?.[k],winner=b.draw[i+1]?.[j>>1]
    tree+='<div class="'+(winner===team&&team?'won':team==='VENOMS'?'us':'')+'">'+(team||'—')+(winner===team&&team?ico('check'):'')+'</div>'
   }
   tree+='</div>'
  }
  tree+='</div>'
 }
 const label=!passed?'Unlock '+coin(100):ended?'New bracket': 'Prepare for Match　›'
 const detail=!passed?'One-time unlock. Play as many cups as you want.':ended?b.winner+' won the cup. Your next run is free.':rounds[b.round]+'　•　Venoms vs '+b.draw[b.round][1]
 page('tourney','Tournament','<div class="tree">'+tree+'</div><div class="prize">'+ico('cup')+'<h2>Skybreak Cup</h2><small>Champions earn</small><strong>'+coin(150)+' + 1 trophy</strong><p>'+detail+'</p>'+btn(label,"cupPage('"+(!passed?'buy':ended?'reset':'play')+"')",'yellow',!passed&&profile.coins<100)+(!passed&&profile.coins<100?btn('Earn coins in Story','storyPage()'):'')+'</div>','modes()')
}
function advanceCup(win){
 const cup=profile.cup
 if(!cup||cup.winner)return
 do{
  let row=cup.draw[cup.round],winners=[]
  for(let j=0;j<row.length;j+=2)winners.push(row[j]==='VENOMS'?row[win?0:1]:row[j+(Math.random()<.5?0:1)])
  cup.draw.push(winners)
  if(winners.length===1)cup.winner=winners[0]
  else cup.round++
 }while(!win&&!cup.winner)
 if(cup.winner==='VENOMS'){profile.cups++;profile.coins+=150}
}
function prepare(type,i){
 if(type==='story'&&i>unlocked)return
 matchType=type;stage=level=i;selection=-1
 opponent=type==='cup'?getBracket().draw[i][1]:teams[i]
 lineups(true)
}
function prior(){if(matchType==='story')storyPage();else if(matchType==='cup')cupPage();else quickPage()}
function accessiblePlayers(){return [0,1,2,...profile.roster.map(i=>5+i)]}
let prep=false
function lineups(before,tab=0,info=''){
 prep=before;tabPage=tab
 const label=before?'Match':'Manage Players'
 const tabs=['Lineup','Substitution','Synergy'].map((text,i)=>btn(text,'selection=-1;lineups(prep,'+i+')',tab===i?'chosen':'')).join('')
 const slot=(id,i,rival=false)=>{
  const name=rival?['Ace','Setter','Blocker'][i]:squad[id]
  const img=rival?'<canvas width="300" height="400" data-rival="'+(i+3)+'"></canvas>':playerArt(id)
  const sub=rival?['#8','#2','#9'][i]:i<3?roles[i]:'Bench'
  return btn(img+'<span>'+name+'</span><small>'+sub+'</small>',rival?'':'pickSlot('+id+')',(rival?'visitor ':'')+'slot '+(!rival&&id===selection?'selected':''),rival)
 }
 const subs=accessiblePlayers().filter(id=>!lineup.includes(id))
 const players=lineup.map((id,i)=>slot(id,i)).join('')
 const field='<div class="formation"><div>'+players+'</div>'+(before&&!tab?'<div>'+[0,1,2].map((id,i)=>slot(id,i,true)).join('')+'</div>':tab===1&&subs.length?'<div>'+subs.map(id=>slot(id,3)).join('')+'</div>':'')+'</div>'
 const synergies=['Serve accuracy','Longer sets','Extra slide reach'].map((v,i)=>'<div class="row"><div>'+squad[lineup[i]]+' • '+roles[i]+'<small>'+v+'</small></div><b>'+(bonus(i)?'Active':'Inactive')+'</b></div>').join('')
 const text=info||(tab===1&&!subs.length?'Sign a recruit to build your bench.':selection<0?'Tap two players to swap. You control the ace.':'Choose who swaps with '+squad[selection]+'.')
 const actions=btn(ico('swap')+'Rotate','rotateTeam()')+btn('Save preset','presetTeam(true)')+btn('Load preset','presetTeam(false)','',!profile.preset)
 page('prep',label,'<div class="teamWrap"><div class="tabs">'+tabs+'</div><h2>VENOMS '+(before?' <em>vs</em> '+opponent:'')+'</h2>'+(tab===2?'<div class="box bonuses">'+synergies+'</div>':field+'<p>'+text+'</p><div class="tools">'+actions+'</div>')+'<div class="ready">'+btn('Auto-run　'+(profile.assist?'On':'Off'),'profile.assist=!profile.assist;saveClub();lineups(prep,tabPage)')+btn(before?'Start Game　▶':tab===1&&!subs.length?'Recruit　›':'Match　›',before?'speakLine(0)':tab===1&&!subs.length?'recruit()':'modes()','yellow')+'</div></div>',before?'prior()':'home()')
 club.querySelectorAll?.('[data-rival]').forEach(el=>{
  const context=c
  try{
   c=el.getContext('2d')
   c.translate(155,393);c.scale(2.78,2.78)
   player([0,0,0],Number(el.dataset.rival),true)
  }finally{c=context}
 })
 
}
function bonus(i){return athletes[lineup[i]][0]===specialties[i]}
function resetTeam(info=''){selection=-1;saveClub();lineups(prep,tabPage,info)}
function rotateTeam(){lineup.push(lineup.shift());resetTeam()}
function presetTeam(store){
 if(store)profile.preset=lineup.slice()
 else if(profile.preset)lineup=profile.preset.slice()
 resetTeam(store?'Lineup saved.':'Lineup restored.')
}
function pickSlot(id){
 if(selection<0||selection===id){selection=selection===id?-1:id;return lineups(prep,tabPage)}
 let a=lineup.indexOf(selection),b=lineup.indexOf(id)
 if(a>=0)lineup[a]=id
 if(b>=0)lineup[b]=selection
 resetTeam()
}
function switchVoice(){
 coachMuted=!coachMuted
 try{localStorage.skyCoach=coachMuted?'off':'on'}catch{}
}
let currentLine=0
function speakLine(i){
 if(i>=4)return startClubMatch()
 currentLine=i
 const k=stage+(matchType==='cup'?3:0)
 const turn=i%2,text=(i<2?talks:followUps)[k*2+turn],speaker=turn?'YVZ':'Coach Renji'
 const speech=globalThis.speechSynthesis
 show('dialogue',`<div class="duo turn${turn}">${art(0)}${art(3)}</div><div class="dialogtop"><strong>${matchType==='cup'?rounds[stage]:chapters[stage]}　 /　 ${opponent}</strong>${btn(ico('sound')+(coachMuted?'Off':'On'),'switchVoice();speakLine(currentLine)')}${btn('Skip　»','startClubMatch()')}</div>
 <div class="say"><strong>${speaker}</strong><div aria-live="polite">${text}</div><div>${btn('↻ Replay','speakLine(currentLine)')}${btn(i===3?'Play　▶':'Next　›','speakLine(currentLine+1)','yellow')}</div></div>`)
 const token=callID
 const after=ms=>{clearTimeout(callTimer);callTimer=setTimeout(()=>{if(callID===token&&route==='dialogue')speakLine(i+1)},ms)}
 after(Math.max(3900,text.length*77))
 if(!speech||coachMuted||!globalThis.SpeechSynthesisUtterance)return
 try{
  const v=new SpeechSynthesisUtterance(text);utter=v
  const all=speech.getVoices().filter(v=>v.lang.startsWith('en'))
  const males=all.filter(v=>/Alex|David|Daniel|Fred|Mark|Aaron|Guy|Ryan|Male\b|James|Evan|Tom\b|Arthur/i.test(v.name)&&!/female/i.test(v.name))
  v.voice=males[turn]||males[0]||all[turn]||all[0]||null
  v.lang=v.voice?.lang||'en-US';v.pitch=turn?1.14:.8;v.rate=turn?1.07:.96
  v.onstart=()=>{if(token===callID)after(11000)}
  v.onend=()=>{if(token===callID)after(650)}
  v.onerror=()=>{if(token===callID)after(4300)}
  speech.speak(v)
 }catch{}
}
function startClubMatch(){
 if(route!=='dialogue')return
 stopTalk();route='playing';begin()
}
function finish(){
 const win=score[0]===5,cup=matchType==='cup',story=matchType==='story'
 if(!playing)return
 creditRoster(win)
 if(win){
  profile.wins++;profile.coins+=50
  if(story){
   if(!profile.cleared.includes(level))profile.cleared.push(level)
   unlocked=Math.min(2,Math.max(unlocked,level+1))
  }
 }
 if(cup)advanceCup(win)
 const champion=cup&&profile.cup.winner==='VENOMS'
 saveClub()
 const action=cup?'cupPage()':story?'storyPage()':'quickPage()'
 const title=champion?'Cup champions':win&&story&&level===2?'National champions':win?'Victory':'Defeat'
 const earned=score[0]*10+(win?50:0)+(champion?150:0)
 page('result','Full time','<div class="box">'+ico(win?'cup':'ball')+'<h2>'+title+'</h2><p>VENOMS　 '+score[0]+' – '+score[1]+'　 '+opponent+'</p><p>+'+score[0]+' SP　　 + '+coin(earned)+'</p>'+(win?'<p>+1 Grit fragment per starter</p>':'')+btn(cup?'See bracket':story?'Story':'Quick Match',action,'yellow')+btn('Home','home()')+'</div>')
}
function clubKeys(e){
 if(club.hidden||e.repeat)return
 if(e.code==='Escape'){if(route==='dialogue')lineups(true);else if(route==='screen growth')goRoster();else home()}
 if(route==='dialogue'&&(e.code==='Space'||e.code==='Enter')&&e.target?.tagName!=='BUTTON'){e.preventDefault();speakLine(currentLine+1)}
}

