// Live prompt generators cover variable quantities, levels, names and combinations.
// Run on the same HTTP server as probe.cjs, or pass an inventory from fleet.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict'),{open}=require('./probe.cjs');
const {spawnSync}=require('node:child_process');
(async()=>{
 const idx=JSON.parse(fs.readFileSync('vo/index-en.json')).clips;
 const html=fs.readFileSync('index.html','utf8');
 const parse=Function('return '+html.slice(html.indexOf('function voParse('),html.indexOf('function voDecodeF(')))();
 const errors=[],packs=new Map();let entries=0;
 for(const [key,locs] of Object.entries(idx)){
   if(!Array.isArray(locs)||!locs.length)errors.push(key);
   for(const [name,s,d] of locs){
     if(!packs.has(name)){
       assert(/^en-[a-z0-9_-]+$/i.test(name));const path='vo/'+name+'.mp3';
       const data=fs.readFileSync(path),p=parse(data,name);
       const duration=p?p.length/p.sr:Number(spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path]).stdout);
       packs.set(name,duration);
     }
     if(!(Number.isFinite(s)&&Number.isFinite(d)&&s>=0&&d>0&&s+d<=packs.get(name)+.001))errors.push([key,name,s,d,packs.get(name)]);
     entries++
   }
 }
 let lines;
 if(process.argv[2])lines=JSON.parse(fs.readFileSync(process.argv[2]));
 else{
   const {p,browser}=await open();
   lines=await p.evaluate(async()=>{probe.pause=true;return (await __hangar.voLines()).en});
   for(const name of ['en-lt1','en-wl-nat','en-nums-q','en-words','en-hide','en-story']){
    const all=Object.values(idx).flat().filter(l=>l[0]===name).sort((a,b)=>a[1]-b[1]);assert(all.length);
    for(const a of [all[0],all[Math.floor(all.length/2)],all.at(-1)]){
     const v=await p.evaluate(a=>__hangar.voLineCheck(...a),a);
     console.log(name,a[1],v.slice,v.maxDiff,v.len);
     if(v.maxDiff>.01||!v.len[0]||Math.abs(v.len[0]-v.len[1])>3)errors.push([a,v])
    }
   }
   await browser.close()
 }
 const pilot=fs.readFileSync('pilot.js','utf8');
 const pics=[...pilot.match(/const picture=\{(.+)\};/)[1].matchAll(/(\w+):/g)].map(v=>v[1]);
 const chains=pilot.match(/const chains=\[(.+)\];/)[1].match(/[a-z]+/g);
 lines.pilot=[...new Set([...pics,...chains,'the','jet','is','red','green','blue','yellow'])];
 const required=['learn','nums','words','wl','wlw','lt1','lt3','lt4','lt5','wf1','wf2','wf3','wf4','wf5','wf6','hide','story','phr','pilot'];
 for(const k of required)assert(lines[k]?.length,k);
 let n=0;const unique=new Set();
 for(const [group,strings] of Object.entries(lines)){
   if(!required.includes(group.replace(/-q$/,'')))continue;
   for(const key of strings){
     n++;unique.add(key);if(!idx['en|'+key]?.length)errors.push([group,key])
   }
 }
 console.log({entries,packs:packs.size,prompts:n,unique:unique.size,failures:errors.length},errors.slice(0,6));
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exit(1)})
