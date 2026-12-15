// Alternate complete V2 builds. New browser per trial, known seed per pair, no screenshots.
// First export the older branch with git show 6c97967:index.html > /tmp/v2-before.html
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
 const n=Number(process.env.N||50);
 for(const [k,id] of ['before','preview','preview','before'].entries()){
   process.env.SOURCE=id==='before'?'/tmp/v2-before.html':'index.html';
   process.env.TRIAL_SEED=String(14+Math.floor(k/2));
   console.log('trial',k,id);
   const {p,browser,hawk}=await open();
   await hawk();
   const start=Date.now();
   await p.evaluate(()=>{__hangar.holdIntro(true);__hangar.setMaxDt(1/30);__hangar.startRaceWith(['hawk','extra'],0,'classic')});
   await p.waitForFunction(()=>__hangar.state().race==='intro');
   const load=Date.now()-start;
   const result=await p.evaluate(async n=>{
     const {renderer:r}=probe.view(),gl=r.getContext();
     const gpu=!!gl.getExtension('EXT_disjoint_timer_query_webgl2');
     __hangar.holdIntro(false);__hangar.raceGo();
     probe.frames=[];probe.long=[];probe.run=true;
     while(probe.frames.length<n+6)await new Promise(requestAnimationFrame);
     probe.run=false;
     const frames=probe.frames.slice(-n-1);
     const times=frames.slice(1).map((x,i)=>x[0]-frames[i][0]).sort((a,b)=>a-b);
     const q=f=>+times[Math.ceil(f*n)-1].toFixed(1);
     const avg=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);
     return {n,mean:avg(times),fps:+(1000/avg(times)).toFixed(2),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),js:avg(frames.map(x=>x[1])),submit:avg(frames.map(x=>x[2])),pr:r.getPixelRatio(),long:probe.long.length,gpu,...__hangar.showDraws(),heap:performance.memory.usedJSHeapSize,shot:__hangar.showShot().type,error:document.getElementById('errNote').textContent}
   },n);
   console.log(id,JSON.stringify({load,...result}));assert.equal(result.error,'');assert.equal(result.shot,'launch');
   await browser.close()
 }
})().catch(e=>{console.error(e);process.exit(1)})
