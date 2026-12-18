// Player IDs 3 and 4 belong to the opposing side in the original court rig.
const athletes={
 0:['WS',183,[120,95,115,120],'Skybreaker','A left-handed ace who takes the ball high and hits down the line.'],
 1:['Se',178,[90,115,130,100],'High set','A patient setter who waits for the block to commit before releasing the ball.'],
 2:['MB',190,[100,130,110,100],'Last line','A middle blocker who covers the open court after landing.'],
 5:['WS',187,[130,90,110,115],'Redline','An aggressive server who attacks the seam between two passers.'],
 6:['Se',180,[95,120,130,110],'Sky set','A setter with soft hands and a high release for long approaches.'],
 7:['MB',196,[110,135,90,125],'Iron wall','A towering middle who takes the angle away with his outside hand.'],
 8:['Se',182,[105,115,135,110],'Tempo','A fast setter who chases down passes all the way to the sideline.'],
 9:['WS',188,[135,100,110,130],'Nightfall','A powerful wing who hangs in the air and hits late over the block.']
}
const rosterIds=Object.keys(athletes).map(Number)
const specialties=['WS','Se','MB'],positions=['Wing spiker','Setter','Middle blocker']
const statNames=['Attack','Defense','Speed','Jump'],stepCost=10,maxTraining=8,maxBreak=5
Object.assign(icons,{
 attack:'M13 2c1 6-5 6-4 12-2-1-3-3-3-5C0 19 9 22 12 22c9 0 12-10 6-15 0 2-1 3-2 4 1-4-1-7-3-9Z',
 shield:'M12 2l9 4-1 8-8 8-8-8-1-8 9-4ZM12 2v20',
 speed:'M13 6l-3 7 6 3-1 6M4 10l5-4h5l3 5h5M10 13l-4 5H2M17 3a1 1 0 1 1-2 0 1 1 0 1 1 2 0M2 14h4',
 jump:'M3 20Q13 16 15 6l-4 1 8-5 3 10-3-3Q15 20 3 20ZM3 15l4-4M3 10l3-3',
 gem:'M4 6l5-4h6l5 4 2 4-10 12L2 10zM2 10h20M9 2l-2 8 5 12 5-12-2-8',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',down:'M4 8l8 8 8-8'
})
profile.growth??={}
profile.favorites??=[]
profile.activeSlot??=0
profile.squads??=[lineup.slice(),profile.preset?.slice()||[1,2,0],[2,0,1]]
if(!lineup.every(id=>accessiblePlayers().includes(id)))lineup=[0,1,2]
function trainingFor(id){
 return profile.growth[id]??={steps:[0,0,0,0],played:0,wins:0,fragments:0,tier:0}
}
function rating(id,s){
 const g=trainingFor(id)
 return athletes[id][2][s]+5*g.steps[s]+2*g.tier
}
function totalRating(id){return statNames.reduce((sum,n,i)=>sum+rating(id,i),0)}
function grade(id){
 const n=totalRating(id)
 return n>=600?'S+':n>=525?'S':n>=460?'A+':n>=445?'A':n>=430?'B+':'B'
}
function creditRoster(win){
 for(const id of lineup){
  const g=trainingFor(id)
  g.played++
  if(win){g.wins++;g.fragments++}
 }
}
// Ace contributes 70%, the two supporting players 15% each.
// Ratings are relative to the original Venoms starting three.
function teamRating(s){
 const lead=rating(lineup[0],s)-athletes[0][2][s]
 const support=rating(lineup[1],s)+rating(lineup[2],s)-athletes[1][2][s]-athletes[2][2][s]
 return .7*lead+.15*support
}
function athleticJump(tier){return tiers[tier]+teamRating(3)*.005}
function playerArt(id){
 return '<img class="cutout" alt="" src="player-'+id+'.webp" draggable="false">'
}
function crest(id){
 const g=grade(id)
 return '<span class="crest grade'+g[0]+'">'+g+'</span>'
}
let chosenPlayer=0,filterRole='',starsOnly=false,sortKey='Recent',place=-1,playerTab=0,signList=false,detailReturn=false
function manage(signing=false){
 signList=signing;filterRole='';starsOnly=false;place=-1;sortKey='Recent'
 rosterView()
}
function rosterTile(id,slot=-1){
 const field=slot>=0,owned=accessiblePlayers().includes(id),start=lineup.includes(id)
 const role=field?specialties[slot]:athletes[id][0]
 let status=field?roles[slot]:!owned?ico('lock')+' '+coin(recruits[id-5][4]):start?'Starter':'Bench'
 let action=field&&place>=0?'selectStarter('+slot+')':!field&&place>=0&&owned?'putIn('+id+')':'inspectAthlete('+id+')'
 return btn(playerArt(id)+crest(id)+'<span class="position">'+role+'</span><div class="cardName"><small>'+status+'</small>'+squad[id]+'</div>'+(profile.favorites.includes(id)?ico('star'):''),
 action,'athlete '+(field?'starter ':'')+(field&&place===slot||!field&&start?'goldEdge ':'')+(!owned?'unsigned':''),false,(field?roles[slot]+' ':'')+squad[id]+(field?'':owned?' stats':' recruit'))
}
function selectStarter(slot){
 place=slot;starsOnly=false;filterRole='';rosterView()
}
function putIn(id){
 if(place<0||!accessiblePlayers().includes(id))return
 let old=lineup.indexOf(id)
 if(old>=0)lineup[old]=lineup[place]
 lineup[place]=id;place=-1;saveClub();rosterView()
}
function switchPreset(d){
 profile.squads[profile.activeSlot]=lineup.slice()
 profile.activeSlot=(profile.activeSlot+d+3)%3
 lineup=profile.squads[profile.activeSlot].slice()
 place=-1;saveClub();rosterView()
}
function rosterView(){
 const owned=accessiblePlayers()
 let ids=rosterIds.filter(id=>(!filterRole||athletes[id][0]===filterRole)&&(!starsOnly||profile.favorites.includes(id))&&(place<0||owned.includes(id)))
 const recent=[...profile.roster.slice().reverse().map(i=>i+5),0,1,2,...rosterIds]
 ids.sort((a,b)=>sortKey==='Power'?totalRating(b)-totalRating(a):sortKey==='Name'?squad[a].localeCompare(squad[b]):recent.indexOf(a)-recent.indexOf(b))
 if(signList)ids.sort((a,b)=>Number(owned.includes(a))-Number(owned.includes(b)))
 const preset=btn(ico('back'),'switchPreset(-1)','',false,'Previous preset')+'Preset '+(profile.activeSlot+1)+btn(ico('next'),'switchPreset(1)','',false,'Next preset')
 const filters=['','WS','MB','Se'].map(f=>btn(f||'All',"filterRole='"+f+"';rosterView()",f===filterRole?'activeP':'')).join('')
 const hint=place<0?'Tap a player to view and upgrade stats.':'Choose a player for '+roles[place].toLowerCase()+' from your roster.'
 const main='<div class="starting"><div class="presetName">'+preset+'</div><div class="trio">'+lineup.map((id,i)=>rosterTile(id,i)).join('')+'</div><div class="profileDots">'+profile.squads.map((v,i)=>'<span class="'+(profile.activeSlot===i?'on':'')+'"></span>').join('')+'</div><p>'+hint+'</p><div class="presetTools">'+(place>=0?btn('Cancel','place=-1;rosterView()')+btn('Next slot','selectStarter((place+1)%3)','yellow'):btn(ico('team')+'Preset Management','selectStarter(0)','yellow')+btn(ico('swap'),'lineup.push(lineup.shift());saveClub();rosterView()','',false,'Rotate lineup'))+'</div></div>'
 const sort='<select aria-label="Sort players" onchange="sortKey=this.value;rosterView()">'+['Recent','Power','Name'].map(n=>'<option '+(sortKey===n?'selected':'')+'>'+n+'</option>').join('')+'</select>'
 const roster='<div class="collection"><div class="filters">'+sort+btn(ico('star'),'starsOnly=!starsOnly;rosterView()','starToggle '+(starsOnly?'activeP':''),false,'Favorites only')+filters+'</div><div class="rosterGrid">'+(ids.map(id=>rosterTile(id)).join('')||'<div class="noPlayers">No matching players. '+btn('Show all','manage(signList)')+'</div>')+'</div><div class="rosterCount">'+owned.length+' / '+rosterIds.length+' signed</div></div>'
 page('roster',signList?'Recruit':'Manage Players',main+roster)
}
function inspectAthlete(id,direct=false){
 chosenPlayer=id;playerTab=0;place=-1;detailReturn=direct;athletePage()
}
function goRoster(){if(detailReturn)home();else rosterView()}
function favoritePlayer(){
 const i=profile.favorites.indexOf(chosenPlayer)
 if(i===-1)profile.favorites.push(chosenPlayer)
 else profile.favorites.splice(i,1)
 saveClub();athletePage()
}
function signAthlete(){
 const id=chosenPlayer-5
 if(recruits[id]&&buy(id,profile.roster,recruits[id][4])){saveClub();athletePage('Signed to Venoms')}
}
function assignAthlete(slot){
 const id=chosenPlayer
 if(!accessiblePlayers().includes(id))return
 const old=lineup.indexOf(id)
 if(old>=0)lineup[old]=lineup[slot]
 lineup[slot]=id;saveClub();playerTab=0;athletePage('Now starting at '+roles[slot].toLowerCase())
}
function changeStat(s,dir){
 const id=chosenPlayer,g=trainingFor(id)
 if(!accessiblePlayers().includes(id)||![1,-1].includes(dir)||!statNames[s])return
 const next=g.steps[s]+dir
 if(next<0||next>maxTraining||profile.coins<dir*stepCost)return
 g.steps[s]=next;profile.coins-=stepCost*dir;saveClub()
 openAudio();sound(dir>0?520+30*next:285,.15)
 athletePage(statNames[s]+(dir>0?' +5':' −5')+'　•　'+(dir>0?'10 coins spent':'10 coins returned'),s)
}
function breakthrough(){
 const g=trainingFor(chosenPlayer)
 if(!accessiblePlayers().includes(chosenPlayer)||g.fragments<2||g.tier>=maxBreak)return
 g.fragments-=2;g.tier++;saveClub();openAudio();sound(870,.4)
 athletePage('Breakthrough '+g.tier+'　•　All stats +2')
}
function progressRow(id,s,changed){
 const value=rating(id,s),g=trainingFor(id),base=athletes[id][2][s]+2*g.tier,max=base+maxTraining*5
 const action=dir=>btn(ico(dir>0?'plus':'minus'),'changeStat('+s+','+dir+')','adjust',!accessiblePlayers().includes(id)||(dir>0?value>=max||profile.coins<stepCost:value<=base),(dir>0?'Increase ':'Decrease ')+statNames[s])
 return '<div class="statrow '+(changed===s?'boosted':'')+'">'+ico(['attack','shield','speed','jump'][s])+'<span>'+statNames[s]+'</span><div class="track"><small>≥ '+base+'</small><div><div style="width:'+value/max*100+'%"></div></div></div><span class="value">'+value+' / '+max+'</span>'+action(1)+action(-1)+'</div>'
}
function growthPane(id,msg,changed){
 const g=trainingFor(id),owned=accessiblePlayers().includes(id)
 const meter=Array.from({length:5},(_,i)=>'<span class="'+(i<g.tier?'on':'')+'"></span>').join('')
 const info=owned?(profile.coins<stepCost?'Earn 10 coins per point. Minus refunds 10.':'10 coins for +5. Minus refunds 10.'):'Sign this player to train or assign a position.'
 return '<div class="growthRows">'+statNames.map((n,s)=>progressRow(id,s,changed)).join('')+'</div><div class="growthInfo" role="status">'+(sessionOnly?'Progress lasts this session.':msg||info)+'</div><div class="breakBox"><div>'+ico('gem')+' Grit fragments　× '+g.fragments+'<div class="breakTicks">'+meter+'</div></div>'+btn(g.tier>=maxBreak?'Max level':ico('gem')+' Breakthrough','breakthrough()','',!owned||g.fragments<2||g.tier>=maxBreak)+'</div><div class="breakNote"><span>Breakthrough '+g.tier+' / 5</span><small>'+(g.tier>=maxBreak?'All stats +10':'2 fragments for +2 to every stat')+'</small></div>'
}
function athletePane(id){
 const [role,height,base,title,bio]=athletes[id],g=trainingFor(id),slot=lineup.indexOf(id)
 const row=(a,b)=>'<div class="row"><span>'+a+'</span><strong>'+b+'</strong></div>'
 if(playerTab===1)return '<h2>'+title+'</h2><p>'+bio+'</p>'+row('Natural position',positions[specialties.indexOf(role)])+row('Current role',slot<0?'Reserve':roles[slot])+row('Height',height+' cm')+row('Team number','#'+nums[id])
 if(playerTab===2)return '<h2>On the court</h2><p>Starters share their ratings. Your ace contributes 70% and the other two players contribute 15% each.</p>'+row('Attack','Faster hits and jump serves')+row('Defense','Longer digs and wider reach')+row('Speed','Quicker movement')+row('Jump','More height on top of Skills')
 if(playerTab===3)return '<h2>'+squad[id]+' mastery</h2>'+row('Matches played',g.played)+row('Matches won',g.wins)+row('Grit fragments',g.fragments)+row('Breakthrough',g.tier+' / 5')+'<p>Win a match with this player in your starting three to earn one fragment. Spend two on Growth to raise every stat.</p>'
 return '<h2>Choose a starting role</h2><p>Pick a position to replace or swap a starter. You control the ace.</p><div class="assign">'+lineup.map((a,i)=>btn(roles[i]+'　•　'+squad[a],'assignAthlete('+i+')',a===id?'activeP':'')).join('')+'</div>'
}
function athletePage(msg='',changed=-1){
 const id=chosenPlayer,owned=accessiblePlayers().includes(id),slot=lineup.indexOf(id),index=rosterIds.indexOf(id)
 const [pos,height,base,title]=athletes[id]
 const status=owned?btn(ico('team')+'<small>'+(slot<0?'Bench':'Starter '+(slot+1))+'</small>','playerTab=4;athletePage()',slot>=0?'activeP':''):btn('<b>Sign</b>'+coin(recruits[id-5][4]),'signAthlete()','yellow',profile.coins<recruits[id-5][4],'Sign '+squad[id])
 const favorite=btn(ico('star')+'<small>Favorite</small>','favoritePlayer()','starToggle '+(profile.favorites.includes(id)?'activeP':''))
 const tabs=['Growth','Information','Characteristics','Mastery'].map((t,i)=>btn(t,'playerTab='+i+';athletePage()',playerTab===i?'activeP':'')).join('')
 const prev=btn(ico('back'),'inspectAthlete('+rosterIds[(index+7)%8]+',detailReturn)','moveCard prevCard',false,'Previous player')
 const next=btn(ico('next'),'inspectAthlete('+rosterIds[(index+1)%8]+',detailReturn)','moveCard nextCard',false,'Next player')
 const hero='<div class="portraitStage">'+playerArt(id)+prev+next+btn(ico('bolt')+'<div><small>Specialization</small>'+title+'</div>','playerTab=1;athletePage()','specialty')+'</div>'
 const top='<div class="playerTop">'+crest(id)+'<div><strong>'+squad[id]+'</strong><small>'+pos+'　/　'+height+' cm</small></div>'+status+favorite+'</div>'
 const pane='<div class="playerPanel">'+top+'<div class="playerTabs">'+tabs+'</div>'+(playerTab===0?growthPane(id,msg,changed):'<div class="infoPane">'+athletePane(id)+'</div>')+'</div>'
 show('screen growth',header('','goRoster()')+hero+pane)
}
