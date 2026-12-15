// Fixed-scene attribution. Deliberately excludes simulation, screenshot work and presentation caps.
const {open}=require('./probe.cjs');
(async()=>{
 const {p,browser}=await open(405,720);
 await p.evaluate(()=>{__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],0,'classic')});
 await p.waitForFunction(()=>__hangar.state().race==='intro');
 await p.evaluate(()=>{__hangar.holdIntro(false);__hangar.perfPin(1);__hangar.raceGo();__hangar.setMaxDt(1/30)});
 await p.waitForFunction(()=>__hangar.state().raceT>.15);
 console.log(await p.evaluate(()=>{
   probe.pause=true;
   const {renderer:r,rScene:s,rCourse:k,rSun:sun}=probe.view(),c=__hangar.twinEval(x=>x.rCam);
   const gl=r.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
   const assets=new Set();
   s.traverse(o=>{if(o.material)for(const m of [].concat(o.material))for(const x of Object.values(m))if(x?.isTexture)assets.add(x)});
   let bytes=0;for(const t of assets){const a=t.image;if(a?.width&&a?.height)bytes+=a.width*a.height*4*(t.generateMipmaps?4/3:1)}
   const unlit=new THREE.MeshBasicMaterial({color:0xcccccc});
   window.study=async(mode,n,drain)=>{
     const base=mode.split('/')[0];
     s.overrideMaterial=base==='plain'?unlit:null;
     k.group.visible=base!=='noCourse';
     if(k.life)k.life.g.visible=base!=='noLife';
     const fans=k.group.getObjectByName('fan-terrace');fans.visible=base!=='noTerrace';
     r.shadowMap.autoUpdate=base!=='frozen';
     if(sun.shadow.mapSize.x!==(base==='smallShadow'?1024:2048)){
       sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.setScalar(base==='smallShadow'?1024:2048)
     }
     __hangar.perfPin(base==='low'?.6:1);
     const gpu=[],times=[],pending=[];
     const frame=()=>new Promise(requestAnimationFrame);
     function harvest(){
       if(!ext)return;
       const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT);
       while(pending.length&&(disjoint||gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE))){
         const q=pending.shift();
         if(!disjoint)gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
         gl.deleteQuery(q)
       }
     }
     // A software driver can queue a whole short trial before returning a
     // single timer query. Optionally drain at the boundaries, never read pixels.
     const settle=async()=>{
       if(!drain||!gl.fenceSync)return;
       const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
       const deadline=performance.now()+15000;
       while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<deadline)await frame();
       gl.deleteSync(sync);harvest()
     };
     for(let i=-4;i<n;i++){
       if(!i)await settle();
       await frame();harvest();if(i>=0)times.push(performance.now());
       if(ext&&i>=0){const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);pending.push(q)}
       r.render(s,c);
       if(ext&&i>=0)gl.endQuery(ext.TIME_ELAPSED_EXT);
     }
     await settle();await frame();times.push(performance.now());
     for(let i=0;i<6&&pending.length;i++){harvest();if(pending.length)await frame()}
     pending.forEach(q=>gl.deleteQuery(q));
     const summary=a=>{if(!a.length)return null;a.sort((a,b)=>a-b);return {n:a.length,median:+a[Math.floor(a.length/2)].toFixed(1),avg:+(a.reduce((a,b)=>a+b,0)/a.length).toFixed(1)}};
     return {mode,wall:summary(times.slice(1).map((v,i)=>v-times[i])),timer:summary(gpu),...__hangar.showDraws()}
   };
   return {glTimer:!!ext,antialias:gl.getContextAttributes().antialias,materialTextureMiB:+(bytes/1048576).toFixed(1),shadowSize:sun.shadow.mapSize.x}
 }));
 const modes=['full','frozen','smallShadow','low','noCourse','noLife','noTerrace','plain'];
 const order=process.env.DRAIN?['full','low','noLife']:process.env.NOAA?['full','low']:modes;
 for(const m of [...order,...[...order].reverse()])console.log(JSON.stringify(await p.evaluate(args=>study(...args),[m,Number(process.env.N||16),!!process.env.DRAIN])));
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
