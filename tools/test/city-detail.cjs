// Serve on port 8811. Compare one frozen city frame in the same GL context.
// Pixel readback happens before timing. No image encoding in the timed pass.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
  process.env.QUERY='compare&quality=auto';
  process.env.TRIAL_SEED=process.env.TRIAL_SEED||'371';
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
      const {renderer:r,SC,crRender,scStatics}=probe.view(),gl=r.getContext();
      const tiles=[...SC.tiles.values()].map(t=>[t,t.lightsInView]);
      const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      function setup(cull){
        for(const [t,visible] of tiles)t.lightsInView=cull?visible:true;
        scStatics();crRender(0);
      }
      const wait=async()=>{
        const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
        const until=performance.now()+30000;
        while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED){
          if(performance.now()>until)throw Error('GL fence timed out');
          await new Promise(requestAnimationFrame)
        }
        gl.deleteSync(f);
      };
      window.trial=async(cull,n)=>{
        setup(cull);await wait();
        const queries=[],start=performance.now();
        for(let i=0;i<n;i++){
          if(ext){const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);queries.push(q)}
          crRender(0);
          if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT);
        }
        await wait();
        const wall=(performance.now()-start)/n;
        const samples=ext&&!gl.getParameter(ext.GPU_DISJOINT_EXT)?
          queries.filter(q=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)).map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6):[];
        for(const q of queries)gl.deleteQuery(q);
        return {cull,wall,samples,calls:r.info.render.calls,tri:r.info.render.triangles};
      };
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const shot=cull=>{
        setup(cull);const bytes=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes;
      };
      const a=shot(false),b=shot(true);
      let changed=0;
      for(let i=0;i<a.length;i++)if(a[i]!==b[i])changed++;
      return {size:[w,h],msaa:gl.getContextAttributes().antialias,changed,glError:gl.getError(),
        all:SC.nStatic,submitted:SC.glowS.geometry.instanceCount,err:document.getElementById('errNote').textContent};
    });
    console.log(JSON.stringify(info));
    assert.equal(info.err,'');assert.equal(info.glError,0);
    assert(info.msaa&&info.submitted>0&&info.submitted<info.all);
    assert.equal(info.changed,0,'all RGBA channels should match');
    const n=Number(process.env.N||6);
    if(n>0)for(const cull of [false,true,true,false])
      console.log(JSON.stringify(await p.evaluate(([c,n])=>trial(c,n),[cull,n])));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
