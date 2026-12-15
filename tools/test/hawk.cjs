const {open}=require('./probe.cjs'),fs=require('fs');
(async()=>{
 process.env.QUERY='compare&quality=original';
 const {p,browser}=await open(1024,600);
 await p.waitForTimeout(1300);
 await p.screenshot({path:'/tmp/hangar.png'});
 console.log(await p.evaluate(()=>[__hangar.state(),__hangar.gfx(),document.querySelector('#errNote').textContent]));
 for(const [name,a,e,d,y] of [['quarter',.617,.149,47,5],['left',0,.08,54,6],['right',Math.PI,.08,54,6],['front',Math.PI/2,.1,58,5],['above',0,1.53,65,4],['face',1,.16,25,6],['wheels',.32,.04,18,2]]){
  for(const mode of ['original','enhanced']){
   const result=await p.evaluate(([mode,a,e,d,y])=>{
    probe.pause=true;
    const {renderer:r,scene:s,camera:c,cur}=probe.view();
    const select=document.querySelector('#hawkQuality');select.value=mode;select.onchange({target:select});
    probe.frameStep(performance.now()+100);
    c.clearViewOffset();const x=d===25?9:0;
    c.aspect=r.domElement.width/r.domElement.height;c.fov=d===25?38:31;c.updateProjectionMatrix();
    c.position.set(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),d*Math.cos(a)*Math.cos(e));c.lookAt(x,y,0);
    r.render(s,c);return [__hangar.showDraws(),r.domElement.toDataURL('image/jpeg',.94).split(',')[1]];
   },[mode,a,e,d,y]);
   fs.writeFileSync('/tmp/'+name+'-'+mode+'.jpg',Buffer.from(result[1],'base64'));console.log(name,mode,result[0])
  }
 }
 await p.evaluate(()=>probe.pause=false);
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/portrait.png'});
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
