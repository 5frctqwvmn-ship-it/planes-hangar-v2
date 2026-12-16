// Exercise the production texture painter without starting WebGL or a game.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  const html=fs.readFileSync('index.html','utf8');
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
  try{
    const page=await browser.newPage();
    const start=html.indexOf('function portrait(w,h,'),end=html.indexOf('function drawMouth(',start);
    assert(start>=0&&end>start);
    await page.addScriptTag({content:html.slice(start,end)});
    const results=await page.evaluate(()=>{
      const make=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;return c};
      const f={jC:make(),jC2:make(),style:'friendly',lx:0,ly:0};
      function sample(blink,second=false){
        const c=second?f.jC2:f.jC;
        drawEyesJoined(f,blink,c);
        const data=c.getContext('2d').getImageData(0,0,512,256).data;
        let hash=0,white=0,lashes=0;
        for(let i=0;i<data.length;i+=4){
          hash=(Math.imul(hash,31)+data[i]+data[i+1]*3+data[i+2]*7)|0;
          const x=i/4%512,y=Math.floor(i/2048);
          if(y>125&&y<188&&data[i]>225&&data[i+1]>225&&data[i+2]>225)white++;
          if(y<73&&x>50&&x<150&&data[i+3]===255&&data[i]===17&&data[i+1]===19&&data[i+2]===33)lashes++;
        }
        return {data,hash,white,lashes};
      }
      const eyes=[];
      for(const id of Object.keys(EYE_FIT)){
        Object.assign(f,{charId:id,lx:0,ly:0,style:'friendly'});
        const a=sample(0),b=sample(1);
        let mask=0;
        for(let i=3;i<a.data.length;i+=4)if((a.data[i]>=128)!==(b.data[i]>=128))mask++;
        const other=id==='cap10'?sample(0,true).hash:null;
        f.lx=1;f.ly=-.2;
        const look=sample(0);
        f.style='racer';const racer=sample(0);
        eyes.push({id,hash:a.hash,mask,open:a.white,closed:b.white,lashes:a.lashes,
          female:!!CHAR_EYES[id].fem,gaze:look.hash!==a.hash,racer:look.hash!==racer.hash,other});
      }
      return eyes;
    });
    console.log('profiles',results.length,'feminine lash pixels',results.filter(r=>r.female).map(r=>[r.id,r.lashes]),
      'maximum mask change',Math.max(...results.map(r=>r.mask)));
    assert.equal(results.length,26);assert.equal(new Set(results.map(r=>r.hash)).size,26);
    for(const r of results){
      assert(r.gaze&&r.racer,r.id);
      assert(r.open>1000&&r.closed<r.open*.05,JSON.stringify(r));
      assert(r.mask<25,JSON.stringify(r)); // less than 0.02% of the texture
      if(r.female)assert(r.lashes>120,JSON.stringify(r));
      if(r.id==='cap10')assert.notEqual(r.other,r.hash);
    }
    console.log('PASS 26 eyes, gaze, lids, lashes, twin texture and racer expressions');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
