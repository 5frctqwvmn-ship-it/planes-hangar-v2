// Serve the game on 127.0.0.1:8811 with CHROME set like tools/test/probe.cjs.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const {p,browser}=await open(390,844);
  const errors=[],shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  try{
    await p.waitForFunction(()=>window.GroundCrew?.ready);
    await shot('airfield');
    await p.evaluate(()=>probe.pause=true);
    const report=await p.evaluate(()=>{
      const g=window.GroundCrew;
      const measure=(id,race)=>{
        const model=g.build(id,race);let tris=0;
        for(const geo of Object.values(model)){
          const n=geo.attributes.position.count;
          if(!geo.index.array.every(i=>i<n)||!Object.values(geo.attributes).every(a=>a.count===n&&a.array.every(Number.isFinite)))throw Error('Bad attributes '+id);
          tris+=geo.index.count/3;geo.dispose();
        }
        return tris;
      };
      const hangar=__hangar.shEval("AP.bld.getObjectByName('Hangar ground crew')?.geometry.index.count/3");
      return {hangar,detail:measure('pip',false),crowd:measure('pip',true),stacker:measure('scoot',false)};
    });
    console.log('Triangles',report);
    assert(report.hangar>report.detail+report.stacker);
    assert(report.crowd<report.detail/2);
    const fit=()=>p.evaluate(()=>{
      const [book,crew,menu]=['fieldLearn','fieldCrew','fieldList'].map(k=>document.getElementById(k).getBoundingClientRect());
      return book.right<=crew.left&&crew.right<=menu.left&&crew.height>=44;
    });
    for(const width of [320,375,390]){
      await p.setViewportSize({width,height:844});
      assert(await fit(),'field buttons overlap at '+width);
    }
    if(process.env.SHOTS){
      const img=await p.evaluate(()=>__hangar.gcStudio(384,288)[0]);
      fs.writeFileSync(process.env.SHOTS+'/racecrew.png',Buffer.from(img.split(',')[1],'base64'));
    }
    await p.locator('#fieldCrew').tap();
    await p.waitForFunction(()=>document.querySelector('#lift')?.disabled===false);
    assert.equal(await p.locator('h1').innerText(),'Pip the forklift');
    await p.locator('#lift').tap();
    assert.equal(await p.locator('#lift').innerText(),'Lower');
    await p.waitForTimeout(1100);await shot('raised');
    await p.goto('http://127.0.0.1:8811/crew.html?lang=es&crew=scoot&plane=extra');
    await p.waitForFunction(()=>document.querySelector('#lift')?.disabled===false);
    await p.setViewportSize({width:844,height:390});
    assert.equal(await p.locator('h1').innerText(),'Scoot el apilador');
    await p.locator('#lift').tap();assert.equal(await p.locator('#lift').innerText(),'Bajar');
    await p.waitForTimeout(1100);await shot('stacker');
    await p.locator('#lift').tap();assert.equal(await p.locator('#lift').innerText(),'Subir');
    await p.locator('#info').tap();assert(await p.locator('#credits').isVisible());
    await p.locator('#credits button').tap();
    assert.equal(await p.locator('#back').getAttribute('href'),'index.html?plane=extra');
    assert.deepEqual(errors,[]);
    console.log('PASS field, crew geometry, viewer, credits and English and Spanish forklift controls');
  }finally{if(errors.length)console.log(errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
