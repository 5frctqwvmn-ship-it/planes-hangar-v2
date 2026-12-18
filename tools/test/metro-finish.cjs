// Run from the repository root with the same localhost:8811 server as probe.cjs.
// Deterministic race clock. Web Audio, the sprite decoder and WebGL are real.
const assert = require('node:assert/strict');
const {open} = require('./probe.cjs');
process.env.TRIAL_SEED = '813';
process.env.QUERY = 'quality=enhanced';
const landscape = !!process.env.LANDSCAPE;
const larger = !!process.env.LARGE;
(async()=>{
  const {p, browser} = await open(...(landscape ? [844,390] : [390,844]));
  const app = s=>p.evaluate(s=>__hangar.shEval(s),s);
  const wait = s=>p.waitForFunction(s=>__hangar.shEval(s),s,{timeout:15000,polling:100});
  const errors = [], requests = [];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,160))});
  p.on('response',r=>{if(r.status()>=400) errors.push(r.url())});
  p.on('request',r=>{if(r.url().endsWith('en-pv-bm_george-dh88-r.mp3')) requests.push(r.url())});
  const start = async()=>{
    await p.waitForFunction(()=>__hangar.state().race==='intro');
    await p.evaluate(()=>{probe.pause=true;__hangar.holdIntro(false);probe.raceBegin()});
    await app('RACE.racers.forEach((r,i)=>r.Tp=55+i*1.2)');
  };
  const frame = (t,n=1,draw=false)=>app(`(()=>{
    RACE.t=${t}; RACE.clock=RACE.t+16; RACE.noDraw=${!draw};
    for(let i=0;i<${n};i++)raceFrame(.05);
    const dog=RACE.racers.find(r=>r.c.def.id==='dh88');
    // r128 wraps glTF ImageBitmaps in CanvasTexture too. Inspect the real fuselage.
    const art=dog.c.groups.body.userData.mats.some(m=>{
      const image=m.map?.image;
      return image?.width===512 && image.height===512;
    });
    return {lap:RACE.lapShown,phase:RACE.phase,shot:RACE.shot.type,
      distance:Math.round(dog.D-dog.d),px:Math.round(dog.c.size*DET.focal/rCam.position.distanceTo(dog.P)),
      full:dog.piv.visible&&!dog.c.far.visible,art:art && dog.c.look===1,
      drawCalls:renderer.info.render.calls,gl:renderer.getContext().getError()};
  })()`);
  const signal = async label=>{
    const before=await app('actx.currentTime');
    await p.waitForTimeout(320);
    const out=await app(`(()=>{const d=new Float32Array(window._qaMeter.fftSize);window._qaMeter.getFloatTimeDomainData(d);
      return {state:actx.state,clock:actx.currentTime,peak:Math.max(...d.map(Math.abs))}})()`);
    console.log(label,out);
    assert.equal(out.state,'running');assert(out.clock>before);assert(out.peak>0.0001);
  };
  try{
    const ids=['hawk','dh88'];
    if(larger) ids.push('f18','stearman','geebee','dromader');
    await p.evaluate(ids=>{
      document.dispatchEvent(new Event('click')); __hangar.holdIntro(true);
      __hangar.startRaceWith(ids,probe.course().indexOf('skyline'),'classic');
    },ids);
    await start();
    await wait("!!RACE.racers[1].c.far");
    await app('window._qaMeter=actx.createAnalyser();audioOut().connect(window._qaMeter);void 0');
    assert.equal(await app('gsWarm(RACE.racers[0]).then(x=>!!x)'),false);
    await frame(27.3);
    await signal('First lap');
    const lap=await frame(31.8,2);
    assert.equal(lap.lap,2);
    await wait("VOS.cal && [...VOS.lines.keys()].some(k=>k.includes('dh88-r|137.5847'))");
    const mem=await p.evaluate(()=>__hangar.voMem());
    console.log('Final lap',mem,'pack requests',requests.length);
    assert.equal(mem.fullMB,0);assert.equal(requests.length,1);
    await frame(49.5,3);
    await frame(54.5);
    const shot=await frame(55.92,1,true);
    console.log('Finish camera',shot);
    assert.equal(shot.gl,0);assert.equal(shot.shot,'finish');
    assert(shot.distance>0 && shot.distance<1200 && shot.art);
    if(shot.px>=36) assert(shot.full);
    assert(await app("finishDetail(RACE.racers[1],52) && !finishDetail(RACE.racers[1],14)"));
    // Inspect the actual side of the trailing plane on the same approach. Count
    // saturated pixels only on its silhouette, using a transparent background.
    const paint=await app(`(()=>{
      const dog=RACE.racers[1], oldColor=renderer.getClearColor(new T.Color()), oldAlpha=renderer.getClearAlpha();
      const hidden=rScene.children.filter(o=>o!==dog.root && o.visible && !o.isLight);
      const cam=rCam.clone();cam.aspect=1;cam.updateProjectionMatrix();
      cam.position.copy(dog.P).add(new T.Vector3(47,23,79));cam.lookAt(dog.P);
      const prev=renderer.getRenderTarget(), target=new T.WebGLRenderTarget(192,192);
      target.texture.encoding=renderer.outputEncoding;
      const pixels=new Uint8Array(192*192*4);
      try{
        hidden.forEach(o=>o.visible=false);renderer.setClearColor(0,0);renderer.setRenderTarget(target);
        renderer.render(rScene,cam);renderer.readRenderTargetPixels(target,0,0,192,192,pixels);
      }finally{
        hidden.forEach(o=>o.visible=true);renderer.setClearColor(oldColor,oldAlpha);renderer.setRenderTarget(prev);target.dispose();
      }
      let red=0,blue=0,white=0;
      for(let i=0;i<pixels.length;i+=4){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];if(pixels[i+3]<230)continue;
        if(r>105 && r>g*1.45 && r>b*1.45) red++;
        if(b>70 && b>r*1.45 && b>g*1.12) blue++;
        if(Math.min(r,g,b)>175) white++;
      }
      return {red,blue,white};
    })()`);
    console.log('Paint pixels',paint);
    if(shot.full) assert(paint.red>10 && paint.blue>10 && paint.white>5);
    await signal('Approach');
    // No frames or gestures during this interruption. Preserve the original graph.
    await app("window._qaAudio=actx;actx.suspend()");
    await wait("actx.state==='running'");
    await signal('Visible resume');
    await app('SND.on=false;actx.suspend()');
    await p.waitForTimeout(240);
    assert.equal(await app('actx.state'),'suspended');
    // Real stopped clock, but simulate a browser reporting "running". Advance the
    // sampling interval only. The recovery cycle must resume the original context.
    await app(`(()=>{
      const a=actx, suspend=a.suspend.bind(a);
      Object.defineProperty(a,'state',{configurable:true,value:'running'});
      a.suspend=()=>{ delete a.state; delete a.suspend; return suspend() };
      SND.on=true; raceClock.sample=null;
      for(let i=0;i<3;i++){raceClock.next=0;raceAudioFrame(a)}
    })()`);
    await wait("!Object.hasOwn(actx,'state') && actx.state==='running' && actx===window._qaAudio");
    await signal('Frozen clock recovery');
    await frame(56.7);
    const end=await frame(63,1,true);
    assert.equal(end.phase,'results');assert.equal(end.gl,0);
    await signal('Results');
    await p.evaluate(()=>{__hangar.holdIntro(true);probe.pause=false;__hangar.shEval('raceAgain(false)')});
    await start();
    await app("RACE.racers.forEach((r,i)=>r.Tp=i===1?55:57+i);saveSet('hangar-wmturn-dh88q','0')");
    await frame(31.8,2);await frame(54.5,2);
    const leading=await frame(55.92,1,true);
    console.log('Leading',leading);assert(leading.full && leading.art && !leading.gl);
    await signal('Restart');
    await frame(56.7);
    assert.equal(await app('WM.id'),'dh88q');
    await app('RACE.clock=WM.at;for(let i=0;i<14;i++)raceFrame(.05)');
    await wait('!!GS.sing');
    const sung=await app('GS.st.sing');
    console.log('Victory song',sung);assert.equal(sung.dur,6.355);assert.equal(sung.skip,0);
    await signal('Anthem');
    assert.equal(await app('Object.keys(VO.full||{}).length'),0);
    assert(await app('gsEnd(true);!GS.sing && !GS.bus'));
    // Test-only full decodes for reference, strictly AFTER the memory assertions.
    for(const L of ['en','es']){
      const result=await app(`(async()=>{const clip=(await voIndex('${L}')).clips['${L}|'+GS_SING.key][0];
        return __hangar.voLineCheck(...clip)})()`);
      console.log(L,result);
      assert(result.slice && result.len[0]===result.len[1] && result.off[0]===result.off[1] && result.maxDiff<0.0001);
    }
    assert.deepEqual(errors,[]);assert.equal(await app('ERR.n'),0);
    console.log('PASS Metro Spire finish');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
