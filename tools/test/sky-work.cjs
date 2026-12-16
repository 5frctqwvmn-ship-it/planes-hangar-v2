// Same GL context, time, camera and city. Test the actual sprint profile.
// Readback is for a pixel comparison only. No FPS is derived here.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
  process.env.QUERY='compare&quality=enhanced';process.env.TRIAL_SEED='371';
  const {p,browser}=await open(...(process.env.WIDE?[844,390]:[390,844]));
  try{
    await p.evaluate(()=>{
      __hangar.holdIntro(true);
      __hangar.startRaceWith(['hawk','extra'],probe.course().indexOf('city'),'classic');
    });
    await p.waitForFunction(()=>__hangar.state().race==='intro');
    await p.evaluate(()=>{__hangar.holdIntro(false);probe.raceBegin()});
    await p.waitForFunction(()=>__hangar.state().raceT>.05);
    const info=await p.evaluate(()=>{
      probe.pause=true;
      const {renderer:r,SC,crRender,crTowers}=probe.view(),gl=r.getContext();
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      function capture(full){
        crTowers(full);
        crRender(0);
        const bytes=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return {bytes,tri:r.info.render.triangles,calls:r.info.render.calls};
      }
      const a=capture(true),b=capture(false),c=capture(false);
      let changed=0;
      for(let i=0;i<a.bytes.length;i++)if(a.bytes[i]!==b.bytes[i]||a.bytes[i]!==c.bytes[i])changed++;
      return {size:[w,h],msaa:gl.getContextAttributes().antialias,changed,glError:gl.getError(),
        counts:[a,b,c].map(o=>[o.calls,o.tri]),err:document.getElementById('errNote').textContent};
    });
    console.log(JSON.stringify(info));
    assert.equal(info.err,'');assert.equal(info.glError,0);assert(info.msaa);
    assert.equal(info.changed,0,'all RGBA channels should match');
    assert(info.counts[1][1]<info.counts[0][1]);assert.deepEqual(info.counts[1],info.counts[2]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
