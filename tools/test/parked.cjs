// Run with server on port 8811 and CHROME as in probe.cjs. SOURCE can point
// at an older index. Count actual renders for a repeatable input trace.
// No timing, FPS or energy is inferred from this synthetic clock.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
  process.env.QUERY='compare&quality=enhanced';process.env.TRIAL_SEED='34';
  const {p,browser}=await open(240,160);
  try{
    const result=await p.evaluate(async()=>{
      probe.pause=true;
      const {renderer:r,scene:s,cur,camera:c}=probe.view(),f=cur.face;
      const gl=r.getContext(),pixel=new Uint8Array(4);
      const draw=r.render.bind(r),direct=r.renderBufferDirect.bind(r);
      let draws=0,shadowCalls=0,calls=0,tris=0,changes=0,misses=0;
      let now=performance.now()+25000;
      const next=()=>probe.frameStep(now+=1000/15);
      // Settle only, without paying the software GPU cost of the approach.
      window.__nopace=true;r.render=()=>{s.updateMatrixWorld();c.updateMatrixWorld()};
      for(let i=0;i<190;i++)next();
      r.render=(scene,camera)=>{
        draw(scene,camera);
        if(scene===s){
          draws++;calls+=r.info.render.calls;tris+=r.info.render.triangles;
          // Drain the GPU queue between ticks. This is a work counter only.
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        }
      };
      r.renderBufferDirect=(camera,...args)=>{
        if(camera!==c)shadowCalls++;
        direct(camera,...args);
      };
      window.__nopace=false;f.blinkT=1;
      const ticks=150;
      for(let i=0;i<ticks;i++){
        const prev=f.key,n=draws;next();
        await new Promise(resolve=>setTimeout(resolve,0));
        if(f.key!==prev){changes++;if(n===draws)misses++}
      }
      const parked={ticks,draws,calls,tris,shadowCalls,changes,misses};
      const a=draws;probe.cam.az+=.15;next();const orbit=draws>a;
      await new Promise(resolve=>setTimeout(resolve,0));
      const b=draws;window.dispatchEvent(new Event('pageshow'));next();
      return {parked,orbit,resume:draws>b,msaa:gl.getContextAttributes().antialias,
        pr:r.getPixelRatio(),size:[r.domElement.width,r.domElement.height],err:document.getElementById('errNote').textContent};
    });
    console.log(JSON.stringify(result));assert(!result.err);assert(result.orbit&&result.resume);
    assert(result.parked.changes>0&&!result.parked.misses);
    if(!process.env.SOURCE)assert(result.parked.draws<=result.parked.changes+2);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
