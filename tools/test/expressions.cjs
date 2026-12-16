// Capture first with SOURCE=<previous index> BASELINE=1, then without either.
// Reuses the previous cameras. Set PLANES="longez p51d cap10" for a subset.
const {open}=require('./probe.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  process.env.QUERY='compare&quality=enhanced';
  const {p,browser}=await open(490,310);
  const dir='/tmp/hangar-portraits',baseline=!!process.env.BASELINE;
  fs.mkdirSync(dir,{recursive:true});
  try{
    const ids=await p.evaluate(()=>probe.models),errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    const order=new Set(['longez','p51d','cap10','bonanza','beluga','bv141','hawk',...ids]);
    for(const id of process.env.PLANES?.split(' ')||order){
      assert(ids.includes(id));
      await p.evaluate(i=>{probe.pause=true;__hangar.load(i)},ids.indexOf(id));
      await p.waitForFunction(id=>__hangar.state().ready&&__hangar.state().model===id,id);
      const path=dir+'/'+id+'.json',old=!baseline&&fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):null;
      const {aim,meta,shots}=await p.evaluate(old=>{
        window.__nopace=true;
        const {cur,camera:c,scene:s,renderer:r}=probe.view(),f=cur.face;
        f.blinkT=1;f.blinkT2=1.2;f.key='';probe.frameStep(performance.now()+2700);
        s.updateMatrixWorld(true);
        const m=f.meshes.find(o=>o.material.map===f.jT);
        const box=new THREE.Box3().setFromObject(m),q=box.getCenter(new THREE.Vector3()),w=box.max.z-box.min.z;
        const aim=old||[q.x,q.y-.12*w,q.z,Math.max(w*2.34,cur.size*.18),Math.max(.13,Math.tan(cur.tilt+.13))];
        const [x,y,z,d,u]=aim;
        function pic(angle,up,dist=d,a=x,b=y,k=z){
          c.clearViewOffset();c.fov=32;c.aspect=490/310;c.updateProjectionMatrix();
          c.position.set(a+dist*Math.cos(angle),b+dist*up,k+dist*Math.sin(angle));c.lookAt(a,b,k);
          r.render(s,c);return r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
        }
        const shots={side:pic(.55,u),front:pic(0,u+.06,Math.max(cur.size*.79,d))};
        if(cur.pair){
          let twin;
          cur.pair.b.traverse(o=>{if(o.material?.map===f.jT2)twin=o});
          const pt=new THREE.Box3().setFromObject(twin).getCenter(new THREE.Vector3());
          shots.twin=pic(-.55,u,d,x+pt.x-q.x,y+pt.y-q.y,z+pt.z-q.z);
        }
        return {aim,meta:{character:cur.def.character||cur.def.name,female:f.fem,joined:f.isJoined,
          visible:m.visible&&m.material.opacity>.95,err:document.getElementById('errNote').textContent},shots};
      },old);
      if(baseline)fs.writeFileSync(path,JSON.stringify(aim));
      console.log(id,JSON.stringify(meta));assert(meta.joined&&meta.visible&&!meta.err,id);
      for(const [key,shot] of Object.entries(shots))
        fs.writeFileSync(dir+'/'+(baseline?'old':'new')+'-'+id+'-'+key+'.jpg',Buffer.from(shot,'base64'));
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
