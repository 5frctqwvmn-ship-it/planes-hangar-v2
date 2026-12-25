// From the repo root, serve on 127.0.0.1:8811 then run CHROME=/path/to/chromium node tools/test/littleking.cjs
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {open}=require('./probe.cjs');
async function test(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'king-test-'));
  process.env.SOURCE=path.join(dir,'fixture.html');
  process.env.QUERY='plane=littleking&quality=enhanced';
  fs.writeFileSync(process.env.SOURCE,fs.readFileSync('index.html','utf8').replace('function frame(now){',`
    window.kingTest=()=>({voIndex,voLocate,voPack,voLine,audio,kingBell,WM,INK,inkTap,voStop,btState,btIdle,planeVoice,btKind,PLANE_TALK,FIELD_ROWS,buildKing});
    function frame(now){`));
  const {p,browser}=await open(390,844);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.on('console',m=>{if(m.type()==='error'||/deviceSay/.test(m.text()))errors.push(m.text().slice(0,130))});
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'king-'+name+'.jpg'),quality:94})};
  try{
    const state=await p.evaluate(()=>[__hangar.state().model,probe.models.at(-1),__hangar.faceInfo().meshes,kingTest().FIELD_ROWS.flat().filter(x=>x==='littleking').length]);
    assert.deepEqual(state,['littleking','littleking',2,1]);
    await shot('portrait');
    await p.locator('#infoMore').tap();
    await p.locator('#kingRadio').tap();
    await p.waitForFunction(()=>__hangar.voiceLog().some(x=>x.who==='dromader'&&x.a0!=null),null,{timeout:20000});
    const heard=await p.evaluate(()=>__hangar.voiceLog().filter(x=>['littleking','dromader'].includes(x.who)).slice(-2));
    assert.deepEqual(heard.map(x=>x.who),['littleking','dromader']);
    assert(heard.every(x=>x.packs?.[0]==='en-pv-xm_king-r')&&heard[1].a0>=heard[0].a1);
    console.log('Radio',heard.map(x=>x.u));
    await p.locator('#infoMore').tap();
    const result=await p.evaluate(async()=>{
      const k=kingTest(),ctx=k.audio(),idx=await k.voIndex('en');await k.voIndex('es');
      const counts={},bad=[];
      for(const [line,list] of Object.entries(idx.clips)){
        const [name,start,len]=list[0];if(!/-(bl-king|pv-xm_kings?-r)$/.test(name))continue;
        const pack=await k.voPack(name),[buf]=await k.voLine(ctx,pack,start,len),samples=buf.getChannelData(0);
        const rms=Math.sqrt(samples.reduce((n,v)=>n+v*v,0)/samples.length);
        if(rms<.01||!Number.isFinite(rms)||Math.abs(buf.duration-len)>.03)bad.push(line);
        counts[name]=(counts[name]||0)+1;
      }
      const racer=id=>({c:{def:{id}}}),me=racer('littleking');
      for(const id of ['dromader','dh88','hawk','extra','jung']){
        for(const [x,y] of [[me,racer(id)],[racer(id),me]])for(const kind of ['pass','ans','rep']){
          const key=k.btKind(x,kind,y),words=k.PLANE_TALK[x.c.def.id].en[key];
          const clips=k.voLocate(idx,'en',words,k.planeVoice(x).voice,false,null);
          if(key!==kind+':'+y.c.def.id||clips?.[0][0]!=='en-pv-xm_king-r')bad.push(key);
        }
      }
      for(const lod of [1,2])k.buildKing(lod).traverse(o=>{if(o.isMesh&&!o.geometry.attributes.position.array.every(Number.isFinite))bad.push('LOD '+lod)});
      return {counts,bad};
    });
    console.log('Decode and pair lookup',result);
    assert.deepEqual(result.bad,[]);
    assert.equal(result.counts['en-pv-xm_king-r'],48);
    assert.equal(result.counts['es-pv-xm_kings-r'],13);
    const n=await p.locator('#ruler button').count();assert.equal(n,7);
    for(let i=0;i<n;i++){
      await p.evaluate(i=>document.querySelectorAll('#ruler button')[i].click(),i);
      await p.waitForFunction(i=>__hangar.state().step===i,i,{timeout:12000});
      if(i===3)await shot('assembly');
    }
    console.log('Ruler',n);
    await p.setViewportSize({width:760,height:390});
    await p.evaluate(()=>{__hangar.setMaxDt(.22);kingTest().voStop()});
    await p.waitForTimeout(900);
    await shot('landscape');
    await p.evaluate(()=>__hangar.startRaceWith(['littleking','dh88'],0,'classic'));
    await p.waitForFunction(()=>__hangar.state().race==='intro');
    await p.evaluate(()=>{
      // Keep the race clock in sync with Web Audio under software GL during the exchange.
      __hangar.raceNoDraw(true);__hangar.raceGo();kingTest().voStop();__hangar.banterGo('littleking','dh88');
    });
    await p.waitForFunction(()=>__hangar.banter().log.some(e=>e.said==='ab'),null,{timeout:24000}).catch(async e=>{
      console.log(await p.evaluate(()=>[__hangar.state().race,__hangar.banter(),__hangar.voiceLog().slice(-3),kingTest().btState().force,kingTest().btIdle(.1),kingTest().audio().state]));
      throw e;
    });
    console.log('Overtake',await p.evaluate(()=>__hangar.banter().log.slice(-1)));
    await p.evaluate(()=>__hangar.raceNoDraw(false));
    await p.waitForTimeout(500);
    await shot('race');
    await p.evaluate(()=>__hangar.twinEval(({RACE})=>RACE.racers.forEach(r=>{
      const d=r.D-(r.c.def.id==='littleking'?18:470)-r.d;r.boost+=d;r.boostT+=d
    })));
    await p.waitForFunction(()=>kingTest().WM.on,null,{timeout:65000});
    assert.equal(await p.evaluate(()=>kingTest().WM.id),'littleking');
    await p.evaluate(()=>kingTest().inkTap());
    await p.waitForFunction(()=>!!kingTest().kingBell.src,null,{timeout:5000});
    await shot('show');
    await p.waitForFunction(()=>kingTest().WM.done);
    const win=await p.evaluate(()=>[__hangar.voiceLog().filter(x=>x.who==='littleking'&&x.a0!==null).map(x=>x.u.join(' ')),!!kingTest().kingBell.src,document.querySelector('#errNote').innerText]);
    console.log('Finish',win);assert(win[0].includes('Hear the chimes?'));assert.equal(win[1],false);assert.equal(win[2],'');
    assert.deepEqual(errors,[]);console.log('PASS Little King');
  } finally {if(errors.length)console.log('Errors',errors);await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
}
test().catch(e=>{console.error(e);process.exitCode=1});
