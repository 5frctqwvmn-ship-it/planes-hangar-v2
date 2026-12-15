// New browser context only. Exercise the public settings and the in-game saved level readers.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
 process.env.QUERY='compare';
 const {p,browser,boot}=await open(390,844);
 const livery={pat:0,c:['#347aca','#fdb705','#967aca','#514dee','#fefefe']};
 const check=async()=>p.evaluate(()=>__hangar.twinEval(({cur})=>{
   const body=cur.groups.body.userData.mats.find(m=>m.userData.hawkRole==='paint');
   const canopy=cur.groups.cab.userData.mats.find(m=>m.userData.hawkRole==='canopy');
   return [body.userData.paintUni.paintMix.value,body.userData.paintUni.pC0.value.clone().convertLinearToSRGB().getHexString(),
     body.clearcoat,canopy.userData.baseOpacity,!!cur.face,document.getElementById('errNote').textContent]
 }));
 await p.evaluate(v=>{__hangar.paint(v);const e=document.getElementById('hawkQuality');e.value='enhanced';e.dispatchEvent(new Event('change'))},livery);
 const enhanced=await check();assert.deepEqual(enhanced,[1,'347aca',.6,1,true,'']);
 await p.evaluate(()=>document.getElementById('hawkCompare').click());
 assert.deepEqual(await check(),[1,'347aca',0,.21,true,'']);
 await p.evaluate(()=>document.getElementById('hawkCompare').click());assert.deepEqual(await check(),enhanced);
 await p.evaluate(()=>{localStorage.setItem('hangar-letterlvl','5');localStorage.setItem('hangar-lettercaps','1');localStorage.setItem('hangar-mathlvl','12')});
 await boot();assert.deepEqual(await check(),enhanced);
 assert.deepEqual(await p.evaluate(()=>__hangar.shEval('[ltLevel(),lnLevel()]')),[6,8]);
 assert.deepEqual(await p.evaluate(()=>__hangar.shEval("saveSet('hangar-grownup','1');saveSet('hangar-letterlvl','8');[ltLevel(),lnLevel()]")),[8,12]);
 assert.deepEqual(await p.evaluate(()=>__hangar.shEval("saveSet('hangar-grownup',null);[ltLevel(),lnLevel()]")),[7,8]);
 console.log('PASS paint uniforms, canopy, face, saved quality and livery on reload, grown-up gates, capitals');
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
