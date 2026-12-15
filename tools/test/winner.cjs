// Exercise the actual Win show control. Fast-forward the simulation to the first maneuver.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
 process.env.QUERY='compare&quality=enhanced';
 const {p,browser}=await open(720,405);
 await p.evaluate(()=>{__hangar.setMaxDt(.2);__hangar.raceNoDraw(true);document.getElementById('soloBtn').click()});
 await p.waitForFunction(()=>__hangar.winMoveInfo().active?.on);
 const active=await p.evaluate(()=>{
   const a=__hangar.winMoveInfo().active;
   __hangar.winMoveAt(a.len*.4);__hangar.perfPin(.9);__hangar.raceNoDraw(false);return a
 });
 assert.equal(active.plane,'hawk');
 await p.waitForFunction(()=>__hangar.showDraws().calls>60);
 await p.waitForTimeout(650);await p.screenshot({path:'/tmp/flight-win.jpg',quality:94});
 console.log(await p.evaluate(()=>[__hangar.winMoveInfo().active,__hangar.showDraws(),document.getElementById('errNote').textContent]));
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
