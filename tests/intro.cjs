// Use the actual startup script from the page, including the muted autoplay retry.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const js=fs.readFileSync('game.js','utf8')
const html=fs.readFileSync('index.html','utf8')
const main=[...html.matchAll(/<script>([^<]*)<\/script>/g)].at(-1)[1]
const openingCode=js.slice(0,js.indexOf('const mint='))+js.slice(js.indexOf('function skipIntro'),js.indexOf('const squad='))
async function check(codec){
 let now=0,tick,homeCount=0,plays=0
 const screen={hidden:true,querySelector:()=>({}),setAttribute(){}}
 const video={currentTime:0,readyState:3,pause(){},canPlayType:()=>codec,
  play(){plays++;if(plays===1&&!this.muted)return Promise.reject({name:'NotAllowedError'})
   this.onplaying();return Promise.resolve()}}
 const document={getElementById:id=>id==='movie'?video:id==='court'?{getContext:()=>({drawImage(){},setTransform(){}})}:screen}
 class Audio{play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
 const run=new Function('document','Image','Audio','home','performance','requestAnimationFrame','film','gate','menu','skip',
  openingCode+'\n'+main+'\nreturn {toggleIntroSound,skipIntro,active:()=>opening}')
 const api=run(document,class{},Audio,()=>homeCount++,{now:()=>now},fn=>tick=fn,()=>{},{},{},{})
 await Promise.resolve()
 assert(api.active()&&!screen.hidden&&homeCount===0)
 if(codec){
  assert.equal(plays,2);assert(video.muted)
  api.toggleIntroSound();assert(!video.muted)
  video.onended()
 }else{
  tick(now=9900);assert(api.active())
  tick(now=10000)
 }
 assert.equal(homeCount,1);assert(!api.active()&&screen.hidden)
}
Promise.all([check('probably'),check('')]).then(()=>console.log('Automatic intro, audio unlock, video fallback and menu transition OK'))
