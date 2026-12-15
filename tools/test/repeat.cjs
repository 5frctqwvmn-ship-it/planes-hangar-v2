// Interleaved A/B. Fixed simulation step and initial launch shot. No pixel readbacks.
const {open}=require('./probe.cjs');
(async()=>{
 const {p,browser,hawk}=await open();
 await hawk();
 const stats=async(label,n=60)=>{
 const s=await p.evaluate(async n=>{
  probe.frames=[];probe.long=[];probe.run=true;
  while(probe.frames.length<n+5)await new Promise(requestAnimationFrame);
  probe.run=false;
  const f=probe.frames.slice(-n-1),a=f.slice(1).map((x,i)=>x[0]-f[i][0]).sort((a,b)=>a-b);
  const q=k=>Math.round(a[Math.ceil(n*k)-1]),avg=x=>+(x.reduce((a,b)=>a+b)/x.length).toFixed(2),{renderer:r}=probe.view();
  return {n,mean:avg(a),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),js:avg(f.map(x=>x[1])),submit:avg(f.map(x=>x[2])),long:probe.long.length,pr:r.getPixelRatio(),...__hangar.showDraws(),heap:performance.memory.usedJSHeapSize};
 },n);console.log(label,JSON.stringify(s))};
 for(const m of ['original','enhanced','enhanced','original']){
  await p.evaluate(m=>{const el=document.querySelector('#hawkQuality');el.value=m;el.dispatchEvent(new Event('change'));__hangar.hangarCam(.61,.15,1);window.__nopace=true},m);
  await stats(m,50)
 }
 await p.evaluate(()=>{__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],0,'classic')});
 await p.waitForFunction(()=>__hangar.state().race==='intro');
 await p.evaluate(()=>{__hangar.holdIntro(false);__hangar.setMaxDt(1/30);window.__nopace=false});
 for(const m of ['original','auto','auto','original']){
  await p.evaluate(m=>{
   const el=document.querySelector('#hawkQuality');el.value=m;el.dispatchEvent(new Event('change'));
   probe.restartQuality();__hangar.raceGo()
  },m);
  await stats('launch-'+m,50)
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
