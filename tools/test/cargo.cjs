// From repository root, run python3 -m http.server 8811, then node tools/test/cargo.cjs.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url='http://127.0.0.1:8811/cargo.html?debug';
const failures=[];
function monitor(p){
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,180))});
  p.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
}
const state=p=>p.evaluate(()=>cargoTest());
const shot=(p,name)=>process.env.SHOTS?p.screenshot({path:process.env.SHOTS+'/'+name+'.png'}):null;
const wait=(p,s)=>p.waitForFunction(s=>cargoTest().phase===s,s);
const click=(p,sel)=>p.locator(sel).evaluate(b=>b.click());
async function answer(p){
  const {round:r}=await state(p);
  const wanted=r.targets.slice().reverse().filter(t=>!t.done);
  const used=[];
  for(const t of wanted){
    const i=r.boxes.findIndex((b,i)=>!used.includes(i)&&t.what===b.what&&(!t.color||t.color===b.color)&&(!t.size||t.size===b.size));
    assert(i>=0);used.push(i);
  }
  await p.evaluate(ids=>ids.forEach(i=>{
    const b=document.querySelector('[data-box="'+i+'"]');
    b.click();b.click(); // duplicate taps on the same item must be ignored
  }),used);
  const a=await state(p);
  assert(['delivery','choose','ready'].includes(a.phase));
  if(a.phase==='delivery')assert.equal(a.round.loaded,r.targets.length);
  await p.waitForFunction(()=>cargoTest().phase!=='delivery');
}
async function standalone(){
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    monitor(p);
    await p.goto(url);await p.tap('.cg-action');
    await p.waitForFunction(()=>cargoTest().buffers>0);
    await p.evaluate(()=>document.getElementById('cargoGame').scrollTo(0,100));
    assert((await p.locator('.cg-bar').boundingBox()).y>=0,'toolbar shifted off the screen');
    assert.equal((await state(p)).round.id,0);
    await p.tap('.cg-order');
    await p.tap('.cg-sound');assert.equal((await state(p)).spoken,null);
    await p.tap('.cg-sound');await p.waitForFunction(()=>cargoTest().spoken===0);
    const wrong='.cg-box:not([aria-label$=circle])';
    await p.tap(wrong);await p.tap(wrong);
    assert.equal(await p.locator('.cg-nudge').count(),1);
    await p.tap('.cg-box[aria-label$=circle]');
    await p.waitForFunction(()=>document.querySelector('.cg-freight svg'));
    await shot(p,'forks');await wait(p,'choose');
    assert.equal((await state(p)).save.used.length,1);
    const events=await p.evaluate(()=>FlightLog.rows().map(r=>r.e));
    assert.deepEqual(events.filter(e=>e.action==='answer').map(e=>[e.ok,e.try,e.assisted]),[[false,1,true],[false,2,true],[true,3,true]]);
    assert.equal(events.filter(e=>e.action==='replay').length,1);
    assert.equal(await p.evaluate(()=>FlightLog.rows().filter(r=>FlightLog.first(r.e)).length),1);
    await p.reload();await p.tap('.cg-action');
    assert.equal((await state(p)).save.used.length,1);
    assert.notEqual((await state(p)).round.id,0);
    const durations=await p.evaluate(async()=>{
      const clips=await (await fetch('vo/en-cargo.json')).json(),ctx=new OfflineAudioContext(1,44100,44100),times=[];
      for(const clip of Object.values(clips)){
        const a=await ctx.decodeAudioData(Uint8Array.from(atob(clip),c=>c.charCodeAt(0)).buffer);
        times.push([a.numberOfChannels,a.duration]);
      }
      return times;
    });
    assert.equal(durations.length,33);assert(durations.every(([ch,d])=>ch===1&&d>.5&&d<6));
    console.log('PASS replay, mute, hint, first picks, retries, saved star and 33 decodes');
    await p.tap('.cg-level');await p.tap('[data-level="6"]');
    const idx=(await state(p)).round.boxes.findIndex(b=>b.what==='square');
    await p.tap('[data-box="'+idx+'"]');
    assert.equal((await state(p)).round.loaded,1);
    await click(p,'.cg-level');await click(p,'[data-level="2"]');
    await p.waitForTimeout(1700);
    assert.equal((await state(p)).save.level,2);
    assert.equal((await state(p)).save.used.length,0);
    assert.equal(await p.locator('.cg-freight svg').count(),0);
    assert.equal(await p.evaluate(()=>FlightLog.rows().filter(r=>r.e.skip).length),2);
    console.log('PASS mixed order in reverse, cancel in transit, skip log');
    await p.evaluate(()=>localStorage.setItem('v2-cargo-v1',JSON.stringify({mute:true})));
    await p.emulateMedia({reducedMotion:'reduce'});await p.reload();
    await click(p,'.cg-action');
    for(let i=1;i<=6;i++){
      assert.equal((await state(p)).save.level,i);
      for(let j=0;j<3;j++){
        const [width,height]=[[320,568],[844,390],[390,844]][j];
        await p.setViewportSize({width,height});
        assert.equal(await p.evaluate(()=>{
          const boxes=[...document.querySelectorAll('.cg-box,.cg-order,.cg-tool,.cg-list')].filter(b=>b.offsetWidth);
          return boxes.every(b=>{const r=b.getBoundingClientRect();return r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1});
        }),true,'layout '+[width,height,i]);
        assert.equal((await state(p)).save.used.length,j);
        await answer(p);
      }
      await wait(p,'ready');assert.equal(await p.locator('.won').count(),3);
      if(i===1){await p.reload();await click(p,'.cg-action');await wait(p,'ready')}
      await click(p,'.cg-action');await wait(p,'start');
      assert.equal((await state(p)).save.flights,i);
      await click(p,'.cg-action');assert.equal((await state(p)).spoken,null);
    }
    assert.equal((await state(p)).save.level,6);
    const totals=await p.evaluate(async()=>{await FlightLog.ready;return FlightLog.rows().filter(r=>r.e.action==='flight').length});
    assert.equal(totals,6);console.log('PASS 18 orders, fast double taps, six takeoffs, three layouts, reduced motion, promotion and level cap');
    await p.goto(new URL('progress.html',url).href);
    await p.waitForFunction(()=>document.getElementById('scores').innerText.includes('Cargo · Mixed orders'));
    assert.equal((await p.locator('#scores').innerText()).split('Cargo · ').length,7);
    console.log('PASS all six skills on the parent dashboard');
    await p.evaluate(()=>localStorage.setItem('v2-cargo-v1','{bad'));await p.goto(url);
    assert.equal((await state(p)).save.level,1);
    await p.locator('#localWarning').waitFor();
    console.log('PASS damaged settings recover safely');
  }finally{await browser.close()}
}
async function integrated(){
  const {p,browser}=await require('./probe.cjs').open(390,844);
  try{
    monitor(p);
    await p.evaluate(()=>__hangar.learnOpen());
    const tile='#lsGrid [data-id="cargo"]';
    await shot(p,'learncargo');
    assert(await p.evaluate(()=>[...document.querySelectorAll('#lsGrid button')].every(b=>b.scrollHeight<=b.clientHeight+1)),'Learn card overflow');
    await p.tap(tile);await wait(p,'choose');
    await p.waitForFunction(()=>cargoTest().buffers>0);
    const frame=()=>p.evaluate(()=>probe.view().renderer.info.render.frame);
    const f=await frame();await shot(p,'ingame');await p.waitForTimeout(650);assert.equal(await frame(),f);
    await p.tap('.cg-level');await p.keyboard.press('Escape');
    assert.equal((await state(p)).phase,'choose');
    await p.tap('.cg-order');await p.tap('[data-task=back]');
    assert.equal((await state(p)).spoken,null);
    await p.waitForFunction(()=>__hangar.learnSheet().nav===1&&!document.getElementById('app').inert);
    assert.equal(await p.evaluate(()=>FlightLog.rows().filter(r=>r.e.abandoned).length),1);
    await p.tap(tile);
    await p.tap('.cg-box[aria-label$=circle]');
    await p.goBack();await wait(p,'closed');
    await p.tap(tile);await wait(p,'choose');
    assert.equal((await state(p)).save.used.length,1);
    await p.keyboard.press('Escape');await wait(p,'closed');
    await p.waitForFunction(frame=>probe.view().renderer.info.render.frame>frame,f);
    console.log('PASS Learn, voice, pause and resume 3D, Escape, back, cancel, abandonment and reentry');
  }finally{await browser.close()}
}
(async()=>{
  if(!process.env.ONLY_HANGAR)await standalone();
  if(!process.env.ONLY_CARGO)await integrated();
  assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e,failures);process.exit(1)});
