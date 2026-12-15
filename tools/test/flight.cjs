const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
 process.env.QUERY='compare&quality=enhanced';
 const {p,browser}=await open(740,410);
 const shot=async(name,ms=1100)=>{
   await p.waitForTimeout(ms);await p.screenshot({path:'/tmp/flight-'+name+'.jpg',quality:92});
   const out=await p.evaluate(()=>[__hangar.state().race,__hangar.state().step,__hangar.showDraws().calls,document.getElementById('errNote').textContent]);
   console.log(name,out);assert(!out[3])
 };
 await shot('home');
 for(const k of [0,3,6,8]){
   await p.evaluate(k=>document.querySelectorAll('#ruler button')[k].click(),k);
   await p.waitForFunction(k=>__hangar.state().step===k,k);await shot('build'+k)
 }
 await p.evaluate(()=>document.getElementById('soloBtn').click());
 await p.waitForFunction(()=>__hangar.soloInfo().on&&__hangar.state().race==='race');
 await shot('show',1850);
 await p.evaluate(()=>probe.endRace());
 await p.evaluate(()=>{__hangar.showStop();__hangar.setMaxDt(.25);__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],0,'classic')});
 await p.waitForFunction(()=>__hangar.state().race==='intro');
 await p.evaluate(()=>{__hangar.holdIntro(false);__hangar.showWin('hawk');__hangar.raceGo()});
 await shot('launch');
 await p.evaluate(()=>{__hangar.raceTime(10);__hangar.raceShot('chase','hawk')});
 await shot('chase',1800);
 await p.evaluate(()=>__hangar.twinEval(({RACE})=>{for(const r of RACE.racers){const d=r.D-(r.c.def.id==='hawk'?65:320)-r.d;r.boost+=d;r.boostT+=d}}));
 await shot('finish',2200);await shot('finish2',2900);
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
