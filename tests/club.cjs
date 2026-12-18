// Run classic scripts together, as they share global lexical bindings on the page.
const fs=require('node:fs')
const scripts=['film.js','skills.js','game.js','club.js','players.js'].map(f=>fs.readFileSync(f,'utf8'))
const stubCode=String.raw`
const stub=new Proxy(function(){return stub},{get:(o,k)=>k==="currentTime"?0:k==="clientWidth"?1440:stub,construct:()=>stub})
const document={createElement:stub,getElementById:id=>id==="stick"?{classList:stub,style:stub,setAttribute:stub}:stub,addEventListener(){},querySelector:()=>stub},l={},r={},hud={},menu={querySelector:()=>null},act={},pause={},AudioContext=stub,requestAnimationFrame=stub,assist={},gate={},skip={},alt={style:{}},Image=stub,Audio=stub,localStorage={}
const shield={},special={},strike={setPointerCapture(){}},leap={},hitLabel={},slideName={}
let fakeNow=0
const performance={now:()=>fakeNow}
`
const cases=String.raw`
const assert=require("node:assert/strict")
skipIntro()
assert(route==='lobby'&&club.innerHTML.includes('Tournament'))
function winMatch(side=0){
 speakLine(0);assert(route==='dialogue')
 speakLine(1);speakLine(2);speakLine(3);startClubMatch()
 assert(playing)
 for(let i=0;i<5;i++){point(side);for(let j=0;j<161;j++)step(1/120)}
 assert(!playing&&route==='screen result')
}
cupPage('buy');cupPage('buy');assert(profile.coins===0)
cupPage('play');assert.equal(opponent,'ORBIT');winMatch()
assert(!unlocked&&profile.cup.round===1)
cupPage('play');winMatch();cupPage('play');winMatch()
assert.equal(profile.cups,1);assert.equal(profile.coins,450)
cupPage('reset');cupPage('play');winMatch(1)
assert(profile.cup.winner!=='VENOMS'&&profile.cup.winner)
cupPage('reset');assert(profile.cup.round===0&&profile.coins===450)
daily(true);daily(true);assert(profile.coins===490)
missions(0);missions(0);assert(profile.coins===530)
shop(2);shop(2);assert(profile.kit===2&&profile.coins===440)
recruit(0);recruit(0);assert(profile.coins===350)
lineups(false,1);pickSlot(0);pickSlot(5);assert.deepEqual(lineup,[5,1,2])
presetTeam(true);rotateTeam();presetTeam(false);assert.deepEqual(lineup,[5,1,2])
prepare('quick',2);winMatch();assert(unlocked===0)
for(let i=0;i<3;i++){prepare('story',i);winMatch();assert.equal(unlocked,Math.min(i+1,2))}
assert.equal(profile.cleared.length,3);assert.deepEqual(JSON.parse(localStorage.skyClub),profile)
console.log('club OK')
prepare("quick",0);begin();basicServe();assert(phase==='receive');assert(!serveHit);draw()
`
const growthCases=String.raw`
const assert=require('node:assert/strict')
skipIntro();manage()
assert(club.innerHTML.includes("YVZ stats"))
inspectAthlete(0)
const current=profile.coins
const heights=athleticJump(0)
function stats(){
 begin();reset(1);let p=players[0]
 keys.d=true;let before=p[0];step(.04);const dx=p[0]-before
 bump();const duration=p.dig
 jump();const y=p.vertical
 phase='spike';ball=[-1.8,3.5,1];send('SPIKE',2)
 const time=dur
 home();inspectAthlete(0);return [time,duration,dx,y]
}
const before=stats()
for(let i=0;i<4;i++)changeStat(i,1)
const after=stats()
console.log(before,after)
assert(after[0]<before[0]&&after[1]>before[1]&&after[2]>before[2]&&after[3]>before[3])
assert.equal(profile.coins,current-40)
for(let i=0;i<4;i++){changeStat(i,-1);changeStat(i,-1)}
assert.equal(profile.coins,current)
for(let i=0;i<10;i++)changeStat(0,1)
assert.equal(profile.coins,current-80);assert.equal(rating(0,0),160)
changeStat(1,1);changeStat(2,1);changeStat(3,1)
assert.equal(profile.coins,0);assert.equal(rating(0,3),120)
inspectAthlete(9);signAthlete();assert(!accessiblePlayers().includes(9))
profile.coins=200;changeStat(0,1);assert.equal(rating(9,0),135)
signAthlete();assert.equal(profile.coins,30);assignAthlete(0)
assert.equal(lineup[0],9)
favoritePlayer();assert(profile.favorites.includes(9))
switchPreset(1);switchPreset(-1);assert.equal(lineup[0],9)
creditRoster(true);creditRoster(true);breakthrough();breakthrough()
assert.equal(rating(9,0),137);assert.equal(trainingFor(9).fragments,0)
assert.equal(JSON.parse(localStorage.skyClub).growth[9].tier,1)
assert.equal(trainingFor(0).wins,0)
for(const id of rosterIds){inspectAthlete(id);for(playerTab=1;playerTab<=4;playerTab++)athletePage()}
console.log('rating effects, stat caps, refunds, signings, presets, favorites, breakthroughs OK')
`
for(const test of [cases,growthCases])new Function('require',[stubCode,...scripts,test].join('\n'))(require)
