const {open}=require('./probe.cjs'),fs=require('fs'),assert=require('assert');
(async()=>{
 const {p,browser,hawk}=await open(612,390);await hawk();
 const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
 await click('raceBtn');
 for(const id of ['rsRndPlanes','rsSurprise','rsRndPlanes','rsClose','raceBtn']){
   await click(id);const a=await p.evaluate(()=>__hangar.rsInfo());
   assert.equal(a.sel[0],'hawk');assert(!a.fill.includes('hawk'));assert.equal(new Set(a.sel).size,8);
 }
 console.log('PASS lead through random, surprise and reopen');await click('rsClose');
 const list=await p.evaluate(()=>probe.models);
 fs.mkdirSync('/tmp/hangar-fleet',{recursive:true});
 for(const [i,id] of list.entries()){
  await p.evaluate(i=>__hangar.load(i),i);await p.waitForFunction(id=>__hangar.state().ready&&__hangar.state().model===id,id);
  const [jpg,stats,err]=await p.evaluate(()=>{
   const {cur,camera,scene,renderer}=probe.view();
   probe.pause=true;probe.frameStep(performance.now()+2000);
   camera.clearViewOffset();camera.fov=36;camera.aspect=renderer.domElement.width/renderer.domElement.height;
   camera.updateProjectionMatrix();const c=cur.ctr,d=cur.size*(cur.def.id==='shuttle'?1.04:1.31);camera.position.set(c.x+.62*d,c.y+(cur.def.id==='shuttle'?.07:.21)*d,.85*d);camera.lookAt(c);
   renderer.render(scene,camera);
   const windows=[];for(const g of Object.values(cur.groups))for(const m of g.userData.mats)if(m.userData.glass)windows.push(m.opacity);
   return [renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1],windows,document.getElementById('errNote').textContent];
  });
  fs.writeFileSync('/tmp/hangar-fleet/'+id+'.jpg',Buffer.from(jpg,'base64'));console.log(i,id,stats.length,stats.filter(x=>x<.95).length,err);assert(!err)
 }
 const lines=await p.evaluate(async()=> (await __hangar.voLines()).en);
 fs.writeFileSync('/tmp/english.json',JSON.stringify(lines));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
