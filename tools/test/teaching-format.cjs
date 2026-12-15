// No voice generation or repacking. Verify a small MPEG-1 fixture in the real decoder.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
(async()=>{
 const {p,browser,boot}=await open(390,844);
 const packFormats={};
 for(const br of [64,96])packFormats['en-format-test-'+br]={version:1,sampleRate:44100,channels:1,codec:'mp3'};
 await p.route('**/vo/index-en.json',r=>r.fulfill({json:{...require('../../vo/index-en.json'),packFormats}}));
 await boot();
 await p.evaluate(()=>__hangar.shEval("voIndex('en').then(()=>true)"));
 await p.evaluate(()=>probe.pause=true);
 for(const br of [64,96]){
   const data=execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','sine=frequency=660:duration=0.9:sample_rate=44100','-af','adelay=500,apad=pad_dur=0.5','-ac','1','-b:a',br+'k','-codec:a','libmp3lame','-f','mp3','pipe:1']);
   const pack='en-format-test-'+br;
   await p.route('**/vo/'+pack+'.mp3',r=>r.fulfill({body:data,contentType:'audio/mpeg'}));
   const result=await p.evaluate(async pack=>{
     const h=__hangar,check=await h.voLineCheck(pack,.75,.25);
     const rms=async s=>(await h.voClipCheck(pack,s,.2)).rms;
     return {sliced:check.slice,lengths:check.len,lead:await rms(.1),signal:await rms(.75),tail:await rms(1.6)}
   },pack);
   console.log(br,JSON.stringify(result));
   assert(!result.sliced&&result.lengths[0]===11027&&result.lengths[0]===result.lengths[1]&&result.signal>.01&&result.lead<.001&&result.tail<.001)
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
