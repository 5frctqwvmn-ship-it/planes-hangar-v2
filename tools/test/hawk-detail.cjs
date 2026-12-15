// Local test page only. Run with DPR=3 to simulate a high-density touch viewport.
// Use SOURCE=/tmp/old-index.html OBSERVE=1 to collect older pictures.
const {open}=require('./probe.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  process.env.TRIAL_SEED='371';
  process.env.QUERY='compare&quality='+(process.env.MODE||'auto');
  const portrait=!!process.env.DPR;
  const {p,browser}=await open(...(portrait?[390,844]:[920,530]));
  try{
    const observe=!!process.env.OBSERVE;
    const result=await p.evaluate(observe=>{
      probe.pause=true;
      const {renderer:r,scene,camera:c,cur,sun}=probe.view();
      const gl=r.getContext(),sm=r.shadowMap;
      const draws=[],render=sm.render;
      sm.render=function(...args){draws.push(this.autoUpdate||this.needsUpdate);return render.apply(this,args)};
      const rig=cur.groups.cab;
      const canopy=rig.children.find(m=>m.material?.userData?.hawkRole==='canopy');
      const read=()=>{
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,bytes=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes;
      };
      // Run through the actual frame code without wall pacing. Advance beyond assembly.
      window.__nopace=true;
      let t=performance.now()+1500;
      const tick=()=>probe.frameStep(t+=80);
      tick();tick();tick();
      const a=read();const history=draws.splice(0);
      r.render(scene,c);
      const b=read();
      let changed=0;
      for(let i=0;i<a.length;i++)if(a[i]!==b[i])changed++;
      draws.length=0;
      const cast=canopy.castShadow;
      canopy.castShadow=false;tick();canopy.castShadow=cast;tick();tick();
      const restored=sm.autoUpdate;
      sm.render=render;
      return {pr:r.getPixelRatio(),msaa:gl.getContextAttributes().antialias,
        size:[gl.drawingBufferWidth,gl.drawingBufferHeight],shadow:sun.shadow.mapSize.x,
        opaque:canopy.material.opacity===1&&!canopy.material.transparent,
        windshield:cur.face.meshes[0].parent===rig,history,changed,draws,restored,
        err:document.getElementById('errNote').textContent,glError:gl.getError()};
    },observe);
    console.log(JSON.stringify(result));
    if(!observe){
      assert(result.msaa&&result.opaque&&result.windshield&&result.restored);
      assert.equal(result.shadow,2048);
      assert.equal(result.pr,Math.min(2,Number(process.env.DPR||1)));
      assert.equal(result.changed,0);
      assert.equal(result.history.at(-1),false,'parked camera should reuse the shadow');
      assert.deepEqual(result.draws,[true,true,false],'removing or adding a caster must refresh');
      assert.equal(result.err,'');assert.equal(result.glError,0);
    }
    const angles=portrait?[['phone',1.08,.17,35,6.6,9]]:
      [['side',0,.015,14,7,8.8],['quarter',.82,.24,13,7.1,9],['nose',1.52,.18,13,6.7,9],
       ['right',Math.PI,.17,15,7,9],['top',.025,1.41,15,6,9],['whole',.59,.155,46,5,0]];
    for(const [name,...view] of angles){
      const image=await p.evaluate(([a,e,d,y,x])=>{
        const {renderer:r,scene:s,camera:c}=probe.view();
        c.clearViewOffset();c.aspect=r.domElement.width/r.domElement.height;
        c.fov=32;c.updateProjectionMatrix();
        c.position.set(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),d*Math.cos(a)*Math.cos(e));
        c.lookAt(x,y,0);r.render(s,c);return r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      },view);
      fs.writeFileSync('/tmp/'+(observe?'previous':'revised')+'-'+name+'.jpg',Buffer.from(image,'base64'));
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
