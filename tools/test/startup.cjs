// Serve port 8811 as in probe.cjs. SOURCE=<previous index> OBSERVE=1 prints old timing without asserting new behavior.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
  process.env.STARTUP='1';process.env.QUERY='compare&meter&'+(process.env.EXTRA||'');
  const {p,browser}=await open(...(process.env.WIDE?[844,390]:[390,844]));
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
  try{
    const names=await p.evaluate(()=>probe.course()),course=names.indexOf(process.env.COURSE||'city');
    assert(course>=0);
    const planes=['hawk','extra','jung','bv141','bonanza','cap10'].slice(0,Number(process.env.NUM||2));
    const start=()=>p.evaluate(([ids,k])=>{
      __hangar.holdIntro(true);
      __hangar.startRaceWith(ids,k,'classic')
    },[planes,course]);
    await p.evaluate(()=>probe.watchOpening());
    await start();
    await p.waitForFunction(()=>__hangar.state().race==='intro');
    await p.waitForFunction(()=>probe.opening.some(x=>x.name==='engines')&&probe.opening.some(x=>x.name==='composite'));
    const {events,info}=await p.evaluate(()=>({events:probe.opening,info:probe.cameraInfo()}));
    console.log('opening',JSON.stringify(events.slice(0,9)),JSON.stringify(info));
    if(!process.env.OBSERVE){
      const at=key=>events.findIndex(e=>e.name===key);
      const shown=at('reveal');
      assert.equal(info.city,names[course]==='city');
      const ready=events.slice(0,shown).filter(e=>e.name==='composite');
      assert.equal(ready.length,2);
      assert.equal(ready[0].shot,'launch');
      assert.notEqual(ready[1].shot,'launch');
      assert(ready.every(e=>e.covered&&e.clock===0));
      assert.equal(events[shown].clock,0);
      for(const k of info.city?['citySound','voice','engines']:['voice','engines']){
        assert(at(k)>shown,k+' must follow reveal');
        assert(!events[at(k)].covered);
      }
      assert.equal(info.errors,0);assert.equal(info.auto,true);
      if(!process.env.EXTRA){
        assert(info.msaa);
        assert.equal(info.pr,Math.min(1.5,Number(process.env.DPR||1)));
        if(info.city)assert.equal(info.shader,undefined)
      }
      console.log('PASS warm shots, zero clock, picture before audio');
    }
    const timings=await p.evaluate(async n=>{
      __hangar.holdIntro(false);document.getElementById('rTitle').hidden=true;
      document.getElementById('rAnn').hidden=true;probe.raceBegin();probe.frames=[];probe.run=true;
      while(probe.frames.length<=n)await new Promise(requestAnimationFrame);
      probe.run=false;
      const f=probe.frames,d=f.slice(1).map((x,i)=>Math.round(x[0]-f[i][0]));
      return {intervals:d,mean:Math.round(d.reduce((s,x)=>s+x)/d.length),meter:document.getElementById('frameMeter').textContent,...probe.cameraInfo()}
    },Number(process.env.N||20));
    console.log('launch',JSON.stringify(timings));assert.equal(timings.errors,0);
    if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
    if(!process.env.OBSERVE){
      assert(timings.clock>info.clock);
      if(info.city){
        const {above,visible}=await p.evaluate(()=>__hangar.twinEval(({rCam,RACE})=>{
          const inFrame=RACE.racers.filter(r=>{
            const v=r.P.clone().project(rCam);
            return r.root.visible&&Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1
          });
          return {above:rCam.position.y>RACE.racers[0].gridPos.y,visible:inFrame.length}
        }));
        assert(above&&visible>0,'launch camera should see at least one full racer from above the deck');
        console.log('PASS above deck, full racers in frame',visible);
      }
      if(!process.env.EXTRA)assert.equal(timings.pr,info.pr,'Auto must keep the opening sharp');
      await p.evaluate(()=>{probe.endRace();probe.opening.length=0});
      await p.waitForFunction(()=>__hangar.state().ready);
      await start();
      await p.waitForFunction(()=>__hangar.state().race==='warming');
      await p.evaluate(()=>document.getElementById('rQuit').click());
      await p.waitForFunction(()=>!__hangar.state().race&&__hangar.state().ready);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const late=await p.evaluate(()=>probe.opening.filter(e=>['voice','citySound','engines'].includes(e.name)));
      assert.deepEqual(late,[]);assert.deepEqual(errors,[]);
      console.log('PASS leaving during preparation cancels deferred audio');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
