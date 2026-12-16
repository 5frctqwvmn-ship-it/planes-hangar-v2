// Compare identical cameras at the same pixel ratio. This is a scene cost
// and visual inspection utility. No timing is inferred from captured frames.
const {open}=require('./probe.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  process.env.TRIAL_SEED='34';process.env.QUERY='compare&quality=enhanced';
  const {p,browser}=await open(640,360);
  const dir='/tmp/hangar-venues-'+(process.env.BASELINE?'previous':'current');
  fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))});
  try{
    const list=await p.evaluate(()=>{probe.pause=true;return probe.course()});
    for(const id of (process.env.LEGS||'farm skyline mountain coast').split(' ')){
      const [meta,...pics]=await p.evaluate(async ([i,check])=>{
        const {buildCourse,useCourse,raceEnvFrame}=probe.view();window.__lifeErr=null;
        await buildCourse(i);useCourse(i);
        const {rCourse:k,rScene:s,rCam:c,rSun:sun,renderer:r}=probe.view();
        const counts=[],rgba=[];
        // Restore the full, ordered index range and draw the exact same world
        // again. This avoids differences due to async loading across processes.
        function fullScene(){
          for(const m of k.terrain.children){m.visible=true;m.geometry.setDrawRange(0,Infinity)}
          for(const q of k.life.regs){
            const m=q.o,g=m.geometry;
            if(m.userData.courseBounds)m.frustumCulled=false;
            if(q.slices){
              if(g.index){
                for(let i=0;i<g.index.count;i++)g.index.array[i]=i;
                g.index.updateRange.count=-1;g.index.needsUpdate=true;
                g.setDrawRange(0,g.index.count);
              }
              for(const b of q.slices)b.on=!!g.index;
            }
          }
        }
        const gl=r.getContext();
        function pixels(){
          const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
          return data;
        }
        function pic(cam,target){
          c.fov=51;c.aspect=640/360;c.near=2;c.far=12000;c.clearViewOffset();c.updateProjectionMatrix();
          c.position.set(...cam);c.lookAt(...target);
          sun.position.set(...target).add(sun.userData.off);sun.target.position.set(...target);
          if(check){
            for(const q of k.life.regs)if(q.o.userData.courseBounds)q.o.frustumCulled=true;
            probe.deferClip=true;
          }
          raceEnvFrame(0);
          if(check){
            fullScene();r.render(s,c);
            const a=pixels();
            for(const q of k.life.regs)if(q.o.userData.courseBounds)q.o.frustumCulled=true;
            probe.clipCourse(k);r.render(s,c);
            const b=pixels();let changed=0;
            for(let i=0;i<a.length;i++)if(a[i]!==b[i])changed++;
            rgba.push(changed);
          }else r.render(s,c);
          counts.push([r.info.render.calls,r.info.render.triangles]);
          return r.domElement.toDataURL('image/jpeg',.96).split(',')[1];
        }
        const d=k.deck||0,shots=[pic([330,220+d,385],[-370,30+d,0])];
        for(const u of [.18,.45,.68]){
          const a=k.curve.getPointAt(u),b=k.curve.getPointAt(u+.044);
          shots.push(pic([a.x,a.y+45,a.z],[b.x,b.y-45,b.z]));
        }
        return [{course:k.C.id,error:String(window.__lifeErr||document.getElementById('errNote').textContent),
          px:[r.domElement.width,r.domElement.height],counts,rgba},...shots];
      },[list.indexOf(id),!!process.env.CHECK_RGBA]);
      console.log(JSON.stringify(meta));assert(!meta.error);assert.equal(id,meta.course);
      if(process.env.CHECK_RGBA)assert.deepEqual(meta.rgba,[0,0,0,0]);
      pics.forEach((data,i)=>fs.writeFileSync(dir+'/'+id+'-'+i+'.jpg',Buffer.from(data,'base64')));
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
