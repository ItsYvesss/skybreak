const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const js=fs.readFileSync('lobby-music.js','utf8')
const saved={}
function setup(){
 let update,starts=[],stops=0,unlock=false
 const listeners={},button={dataset:{},setAttribute(){},querySelector(){return {}}}
 const ctx={state:'suspended',currentTime:0,addEventListener(k,f){listeners[k]=f},
  createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelAndHoldAtTime(){},setTargetAtTime(){}}}},
  createBufferSource(){return {connect(){},start(t,position){assert(this.loop);starts.push(position)},stop(){stops++}}},
  decodeAudioData(){return {duration:60}}}
 const sandbox={audio:null,club:{hidden:true,querySelector:()=>button},route:'',playing:false,opening:true,
  localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},
  MutationObserver:class {observe(){ } constructor(f){update=f}},
  openAudio(){sandbox.audio=ctx;if(unlock)ctx.state='running'},
  window:{addEventListener(k,f){listeners[k]=f}},document:{hidden:false,addEventListener(k,f){listeners[k]=f}},
  fetch:async()=>({ok:true,arrayBuffer:async()=>null})}
 vm.runInNewContext(js+';this.toggle=lobbyMusic.toggle',sandbox)
 return {ctx,sandbox,button,starts,get stops(){return stops},listeners,update,enable(){unlock=true},
   enter(){sandbox.opening=false;sandbox.club.hidden=false;sandbox.route='lobby';update()}}
}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
async function run(){
 const a=setup()
 a.listeners.pageshow();assert.equal(a.starts.length,0)
 a.enter();await flush();assert.equal(a.button.dataset.state,'ready')
 a.enable();a.sandbox.toggle();assert.deepEqual(a.starts,[0])
 a.ctx.currentTime=8;a.sandbox.route='screen roster';a.update();assert.equal(a.starts.length,1)
 a.sandbox.route='dialogue';a.update();assert.equal(a.stops,1)
 a.sandbox.club.hidden=true;a.sandbox.playing=true;a.update();assert.equal(a.starts.length,1)
 a.sandbox.playing=false;a.enter();assert.deepEqual(a.starts,[0,8])
 a.ctx.currentTime=73;a.sandbox.document.hidden=true;a.listeners.visibilitychange();assert.equal(a.stops,2)
 a.sandbox.document.hidden=false;a.listeners.visibilitychange();assert.deepEqual(a.starts,[0,8,13])
 a.sandbox.toggle();assert.equal(a.stops,3);assert.equal(a.button.dataset.state,'muted')
 const b=setup();b.enable();b.enter();await flush();assert.equal(b.starts.length,0)
 b.sandbox.toggle();await flush();assert.deepEqual(b.starts,[0])
 b.sandbox.opening=true;b.update();assert.equal(b.stops,1)
 console.log('Music unlock, single loop, dialogue, return, visibility, saved mute and replay OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})
