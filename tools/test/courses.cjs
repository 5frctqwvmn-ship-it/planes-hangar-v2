const {open}=require('./probe.cjs'),fs=require('fs'),assert=require('assert');
(async()=>{
 const {p,browser}=await open(560,340);
 const list=await p.evaluate(()=>probe.course());console.log(list);
 for(const i of [0,list.length-1,...list.map((_,i)=>i).slice(1,-1)]){
  await p.evaluate(i=>{window.__lifeErr=null;__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],i,'classic')},i);
  await p.waitForFunction(()=>__hangar.state().race==='intro');
  const [meta,pic]=await p.evaluate(()=>{
   const {rCourse:k,rScene,renderer}=probe.view(),m=k.group.getObjectByName('fan-terrace');
   const meta={course:k.C.id,seats:m?.userData.seats,error:String(window.__lifeErr||document.getElementById('errNote').textContent)};
   if(!m)return [meta,null];
   const c=new THREE.PerspectiveCamera(43,560/340,1,5000);
   const a=m.getWorldPosition(new THREE.Vector3());c.position.copy(m.localToWorld(new THREE.Vector3(-35,46,133)));c.lookAt(a.x,a.y+18,a.z);
   renderer.render(rScene,c);
   return [meta,renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]]
  });
  console.log(i,meta);assert.equal(meta.course,list[i]);assert(!meta.error);assert(meta.seats>60);
  fs.writeFileSync('/tmp/stand-'+i+'.jpg',Buffer.from(pic,'base64'));
  if(i===list.length-1){
   await p.evaluate(()=>{__hangar.holdIntro(false);__hangar.raceGo();__hangar.raceTime(5)});
   await p.mouse.move(150,200);await p.mouse.down();await p.mouse.move(380,80);await p.mouse.up();
   assert(await p.evaluate(()=>!__hangar.crCtl()&&document.getElementById('crHint').hidden));
   console.log('PASS city pointer and hint')
  }
  await p.evaluate(()=>probe.endRace())
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
