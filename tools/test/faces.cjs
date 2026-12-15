// Run with the repository served at 127.0.0.1:8811 and CHROME set as for probe.cjs.
// SOURCE=/tmp/previous.html BASELINE=1 PLANES="bv141 beluga" captures comparison views.
const {open}=require('./probe.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  process.env.QUERY='compare&quality=enhanced';
  const {p,browser}=await open(490,310),base=!!process.env.BASELINE;
  const dir='/tmp/hangar-faces-'+(base?'previous':'current');
  fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  try{
    const ids=await p.evaluate(()=>probe.models);
    for(const id of process.env.PLANES?.split(' ')||['bv141','beluga',...ids.filter(id=>!['bv141','beluga'].includes(id))]){
      assert(ids.includes(id));
      await p.evaluate(i=>{probe.pause=true;__hangar.load(i)},ids.indexOf(id));
      await p.waitForFunction(id=>__hangar.state().ready&&__hangar.state().model===id,id);
      const [info,...photos]=await p.evaluate(()=>{
        window.__nopace=true;probe.frameStep(performance.now()+2700);
        const {cur,camera:c,scene:s,renderer:r}=probe.view(),a=cur.ctr,d=cur.size;
        const pic=(angle,up,k)=>{
          c.clearViewOffset();c.fov=32;c.aspect=490/310;c.updateProjectionMatrix();
          const x=a.x+d*.23,y=a.y+d*.015;
          c.position.set(x+d*k*Math.cos(angle),y+up*d*k,d*k*Math.sin(angle));c.lookAt(x,y,0);
          r.render(s,c);return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
        };
        const shots=[pic(0,.02,.71),pic(.59,Math.max(.16,Math.tan(cur.tilt+.17)),.82)];
        const f=cur.face,m=f?.meshes.find(o=>o.material.map===f.jT||o.material.map===f.eyeT[0]);
        if(!m)return [{error:'Missing face'}];
        const box=new THREE.Box3().setFromObject(m),q=box.getCenter(new THREE.Vector3());
        // Check solid geometry in front of each pupil. Pixel appearance still needs review.
        const clear=[.32,.68].map(z=>{
          const t=q.clone();t.z=box.min.z*(1-z)+box.max.z*z;t.x+=d*3;
          const ray=new THREE.Raycaster(t,new THREE.Vector3(-1,0,0));
          return ray.intersectObject(cur.model,true).find(h=>h.object.visible&&h.object.material?.opacity>.5)?.object===m;
        });
        return [{id:cur.def.id,shield:!!cur.faceSpec.eyeSpots.shield,expected:cur.def.faceEyes==='shield',
          clear,fitted:m.name==='crew-windshield',visible:m.visible&&m.material.opacity>.95,
          finite:m.geometry.attributes.position.array.every(Number.isFinite),error:document.getElementById('errNote').textContent},...shots];
      });
      console.log(id,JSON.stringify(info));assert(!info.error);assert(info.finite&&info.visible);
      if(!base){
        if(info.expected)assert(info.shield,id+' missing windshield target');
        if(['beluga','bv141'].includes(id))assert(info.fitted&&info.clear.every(Boolean),id+' obscured cockpit');
      }
      photos.forEach((jpg,i)=>fs.writeFileSync(dir+'/'+id+'-'+i+'.jpg',Buffer.from(jpg,'base64')));
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
