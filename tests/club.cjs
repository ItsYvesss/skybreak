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
new Function('require',[stubCode,...scripts,cases].join('\n'))(require)
