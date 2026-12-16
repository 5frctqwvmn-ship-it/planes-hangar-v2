// Serve repository root on localhost:8811. Only the test page receives timing hooks.
const {chromium}=require('playwright'),fs=require('fs');
async function open(width=405,height=720){
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--enable-precise-memory-info']});
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,deviceScaleFactor:Number(process.env.DPR||1)});
 p.setDefaultTimeout(180000);
 if(process.env.TRIAL_SEED)await p.addInitScript(seed=>{let s=seed;Math.random=()=>((s=Math.imul(1664525,s)+1013904223)>>>0)/4294967296},Number(process.env.TRIAL_SEED));
 p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,350))});
 await p.route(u=>u.hostname!=='127.0.0.1',r=>{
  const path='tools/test/vendor/'+r.request().url().split('/').pop();
  return fs.existsSync(path)?r.fulfill({path,contentType:'application/javascript'}):r.fulfill({body:'',contentType:'text/css'});
 });
 let html=fs.readFileSync(process.env.SOURCE||'index.html','utf8');
 html=html.replace('function frame(now){',`
 window.probe={restartQuality:raceQualityStart,models:MODELS.map(m=>m.id),course:()=>COURSES.map(c=>c.id),endRace,raceBegin,get cam(){return cam},frameStep,frames:[],long:[],run:false,view:()=>({buildCourse,useCourse,raceEnvFrame,rCam,SC,crRender,crTowers:typeof crTowers==="function"?crTowers:null,scStatics,rScene,rSun,sun,cur,scene,camera,rCourse,rCourses,renderer})};
 if(${!!process.env.STARTUP}){
   probe.watchOpening=()=>{
     const events=probe.opening=[],start=performance.now(),record=name=>events.push({
       name,ms:Math.round(performance.now()-start),clock:RACE.clock,covered:!$('loading').hidden,
       phase:RACE.phase,shot:RACE.shot?.type,queued:typeof inFlight==='undefined'?null:inFlight.length
     });
     const original={say,scaStart,raceSound,showLoading};
     let heard=false;
     say=(...args)=>{if(RACE.on)record('voice');return original.say(...args)};
     scaStart=(...args)=>{record('citySound');return original.scaStart(...args)};
     raceSound=(...args)=>{if(!heard){record('engines');heard=true}return original.raceSound(...args)};
     showLoading=(...args)=>{original.showLoading(...args);if(!args[0])record('reveal')};
     const draw=renderer.render.bind(renderer);
     renderer.render=(...args)=>{
       const out=draw(...args);
       if(RACE.on&&args[0]===rScene&&events.length<100)record('composite');
       return out;
     };
     probe.cameraInfo=()=>({pr:renderer.getPixelRatio(),calls:renderer.info.render.calls,
       tris:renderer.info.render.triangles,auto:renderer.shadowMap.autoUpdate,
       msaa:renderer.getContext().getContextAttributes().antialias,city:!!rCourse?.city,
       shader:SC.mats?.tower?.defines?.SC_MOBILE,clock:RACE.clock,errors:ERR.n});
   }
 }
 new PerformanceObserver(l=>probe.long.push(...l.getEntries().map(x=>x.duration))).observe({entryTypes:['longtask']});
 let jsRender=0;const render0=renderer.render.bind(renderer);
 renderer.render=(...a)=>{const t=performance.now();render0(...a);jsRender+=performance.now()-t};
 function frame(now){`).replace('try{ frameStep(now); }',`try{if(probe.pause)return;const t=performance.now(),d=lastDraw;jsRender=0;frameStep(now);if(probe.run&&d!==lastDraw)probe.frames.push([t,performance.now()-t-jsRender,jsRender]);}`);
 if(process.env.CHECK_RGBA){
   if(!html.includes('  clipCourse(K);'))throw Error('Need current scene culling code');
   html=html.replace('  clipCourse(K);','  if(!probe.deferClip)clipCourse(K);')
     .replace('window.probe={restartQuality:', 'window.probe={clipCourse,restartQuality:');
 }
 if(process.env.NOAA)html=html.replace(/antialias:\s*true/g,'antialias:false');
 await p.route('**/index.html?*',r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}));
 const boot=async()=>{let t=Date.now();await p.goto('http://127.0.0.1:8811/index.html?debug&'+(process.env.QUERY||''));await p.waitForFunction(()=>window.__hangar?.state().ready);console.log('boot',Date.now()-t,await p.evaluate(()=>[__hangar.state().model,probe.models.length]));};
 await boot();
 const hawk=async()=>{let t=Date.now();await p.evaluate(()=>__hangar.load(probe.models.indexOf('hawk')));await p.waitForFunction(()=>__hangar.state().model==='hawk'&&__hangar.state().ready);console.log('switch',Date.now()-t)};
 return {p,browser,boot,hawk};
}
module.exports={open};
if(require.main===module)(async()=>{
 const {p,browser,boot,hawk}=await open();
 const sample=async(name,n=+(process.env.N||100))=>console.log(name,JSON.stringify(await p.evaluate(async n=>{
   const {renderer:r}=probe.view();probe.frames=[];probe.long=[];probe.run=true;
   while(probe.frames.length<n+4)await new Promise(requestAnimationFrame);
   probe.run=false;const f=probe.frames.slice(-n-1),d=f.slice(1).map((e,i)=>e[0]-f[i][0]).sort((a,b)=>a-b),mean=a=>+(a.reduce((a,b)=>a+b)/a.length).toFixed(2),q=k=>+d[Math.ceil(k*n)-1].toFixed(1);
   return {n,fps:+(1000/mean(d)).toFixed(2),ms:mean(d),median:q(.5),p95:q(.95),p99:q(.99),max:q(1),js:mean(f.map(a=>a[1])),submit:mean(f.map(a=>a[2])),calls:r.info.render.calls,tris:r.info.render.triangles,...r.info.memory,programs:r.info.programs.length,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),long:probe.long.length,pr:r.getPixelRatio()};
 },n)));
 await boot();await hawk();
 await sample('paced');await p.evaluate(()=>window.__nopace=true);await sample('unpaced');
 if(process.env.SHORT)return browser.close();
 await p.evaluate(()=>probe.view().renderer.shadowMap.autoUpdate=false);await sample('cached');await p.evaluate(()=>probe.view().renderer.shadowMap.autoUpdate=true);
 const race=async(k,num)=>{const t=Date.now();await p.evaluate(([k,num])=>{__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra','jung','bv141','bonanza','cap10'].slice(0,num),k,'classic')},[k,num]);await p.waitForFunction(()=>__hangar.state().race==='intro');console.log('load',k,num,Date.now()-t)};
 await race(0,2);
 await p.evaluate(()=>{__hangar.perfPin(1);__hangar.holdIntro(false);probe.raceBegin()});
 await sample('launch');await p.evaluate(()=>__hangar.raceNoDraw(true));await sample('sim',150);
 await p.evaluate(()=>{__hangar.raceNoDraw(false);__hangar.raceGo();__hangar.raceAblate({noShadow:true})});await sample('freeze');
 await p.evaluate(()=>{__hangar.raceAblate(null);__hangar.raceGo();__hangar.perfPin(.6)});await sample('lowPR');
 await p.evaluate(()=>{__hangar.perfPin(1);__hangar.twinEval(({RACE})=>RACE.racers.forEach(r=>{const d=r.D-40-r.d;r.boost+=d;r.boostT+=d}))});await sample('finish');
 await p.evaluate(()=>probe.endRace());for(const [k,num] of [[0,2],[1,6],[0,2],[1,6],[2,2]]){
 await race(k,num);await p.evaluate(()=>__hangar.raceGo());await sample('course'+k,15);await p.evaluate(()=>probe.endRace())}
 console.log(await p.evaluate(()=>[document.querySelector('#errNote').textContent,performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0)]));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
