// Synthetic data only. Run as documented in docs/handoff/11_INTEGRATION.md.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const {p,browser}=await open(390,844);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluate(()=>{probe.pause=true;document.querySelector('#learnBtn').click()});
 const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
 const start=async(kind)=>{await p.evaluate(k=>FlightLog.set('focus',k),kind);await click('practiceStart');await p.waitForFunction(()=>!!pilotTest())};
 const pick=async(ok=true,double=false)=>{
   await p.evaluate(([ok,double])=>{
    const q=pilotTest(),right=q.read||q.listen||q.sentence?q.word:q.word[q.slots[q.pos]];
    const choices=[...document.querySelectorAll('#pilotOptions button')].filter(x=>!x.disabled);
    if(choices.filter(x=>x.dataset.pick===right).length!==1)throw Error('ambiguous');
    const b=choices.find(x=>(x.dataset.pick===right)===ok);b.click();if(double)b.click()
   },[ok,double]);
   await p.waitForTimeout(190)
 };
 await p.evaluate(()=>FlightLog.set('sound','d'));await start('Ending');await p.evaluate(()=>FlightLog.set('sound',''));
 await p.waitForTimeout(1300);await p.screenshot({path:'/tmp/pilot.png'});
 await p.waitForFunction(()=>__hangar.voiceLog().some(v=>v.u.includes('bed')&&v.packs?.includes('en-words-q')),{},{timeout:15000});
 console.log('PASS selected ending D, scheduled recorded teacher take');
 await pick(false,true);await pick(false);await click('pilotHear');await pick(true,true);
 await p.waitForFunction(()=>pilotTest()?.kind==='Ending');await click('pilotSkip');
 for(let i=0;i<3;i++){await pick(true);await p.waitForTimeout(1900)}
 const actions=await p.evaluate(()=>FlightLog.rows().map(r=>r.e).filter(e=>e.g==='reading'));
 assert.equal(actions.filter(e=>e.action==='start').length,5);
 assert.equal(actions.filter(e=>e.action==='skip').length,1);
 assert.equal(actions.filter(e=>e.action==='replay').length,1);
 const answers=actions.filter(e=>e.action==='answer');
 assert.deepEqual(answers.map(e=>e.ok),[false,false,true,true,true,true]);
 assert(answers[2].assisted&&answers[2].try===3);assert.equal(await p.textContent('#pilotWord'),'High five!');await click('pilotClose');
 console.log('PASS five, immediate misses, double tap, replay, assisted completion, skip');
 for(const kind of ['Build','Read','Sentence','Beginning','Change','Middle','Listen']){
   await start(kind);
   const q=await p.evaluate(()=>pilotTest());assert.equal(q.kind,kind);
   if(kind==='Read'||kind==='Sentence')assert.equal(q.help,false);
   if(kind==='Build'){await pick();await pick();await p.screenshot({path:'/tmp/build.png'})}
   await pick(true,true);await click('pilotClose')
 }
 await p.evaluate(()=>FlightLog.set('pilotAudio','off'));await start('Listen');assert(await p.isHidden('#pilotHear'));await click('pilotClose');
 await p.waitForTimeout(2000);assert.equal(await p.evaluate(()=>pilotTest()),null);
 console.log('PASS overrides, build, print match, sentence, change, listen, quiet mode, abandon and cancel');
 const legacy=[{sid:'synthetic-old',start:new Date().toISOString(),ev:[{g:'num',try:1,ok:false},{g:'num',try:2,ok:true}]}];
 const before=await p.evaluate(old=>{localStorage.setItem('hangar-pgq',JSON.stringify(old));return FlightLog.rows().length},legacy);
 await p.goto('http://127.0.0.1:8811/progress.html');
 await p.waitForFunction(()=>!document.querySelector('#download').disabled);
 await p.screenshot({path:'/tmp/dashboard.png',fullPage:true});
 const d=p.waitForEvent('download');await click('download');const file=await d;
 assert.equal(file.suggestedFilename(),'hangar-progress.json');const backup=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
 assert.equal(backup.sessions.flatMap(s=>s.ev).length,before+2);
 const result=await p.evaluate(async b=>{
  const L=FlightLog;
  await L.restore(b);await L.restore({version:1,sessions:b.sessions});
  let bad=false;try{await L.restore({version:2,sessions:[{}]})}catch{bad=true}
  const data=Array.from({length:12},(_,i)=>({sid:i<6?'a':'b',e:{word:'word'+i%5,kind:'Build',g:'reading',action:'answer',options:3,try:1,v:2,ok:true}}));
  return [bad,L.rows().length,L.rows().filter(r=>r.e.abandoned).length,L.profile('Build',data).state,L.profile('Build',data.slice(0,3)).state,
   L.profile('Build',data.map(r=>({...r,e:{...r.e,ok:false}}))).state,JSON.parse(localStorage.getItem('hangar-pgq'))]
 },backup);
 assert.deepEqual(result,[true,before+2,1,'advance','explore','simplify',legacy]);assert.deepEqual(errors,[]);
 console.log('PASS journal, reload, v1/v2 idempotence, corrupt import, export, two sessions, reduction, no premature promotion');
 await p.evaluate(()=>localStorage.setItem('hangar-pgq','{broken'));await p.reload();await p.waitForSelector('#localWarning');
 assert.equal(await p.evaluate(()=>localStorage.getItem('hangar-pgq')),'{broken');
 console.log('PASS corrupt legacy queue left untouched with warning');await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
