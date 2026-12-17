// Sample the same Red Arrow path in the game, without image readback or changing
// cuts in the middle of a measurement. This is a camera test, not an FPS test.
// Serve on localhost:8811. Use SOURCE=/path/to/index.html BASELINE=1 for earlier builds.
const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
function sweep(){
  const r=RACE.racers[0],dt=1/30,N=Math.round(rL/8),B=V(0,0,0),res=[];
  const city=rCourse.city, arm=V(0,0,0), prev=V(0,0,0), screen=V(0,0,0);
  for(const type of city ? ['chase','talk'] : ['chase','talk','low','side','front']){
    newShot(type,r,{auto:type!=='talk'});
    const s=RACE.shot;
    let last=0,peak=0,min=Infinity,max=0,blocked=0,hidden=0,turn=0,off=0;
    for(let i=0;i<N;i++){
      RACE.clock=RACE.t=i*dt;
      r.d=r.take+rL*i/N;
      racerPos(r,r.d,RACE.t,r.P);racerPos(r,r.d+6,RACE.t,B);
      r.yaw=Math.atan2(r.P.z-B.z,B.x-r.P.x);
      r.root.position.copy(r.P);r.root.rotation.y=r.yaw;
      shotCamera(dt);
      arm.subVectors(rCam.position,r.P);
      const d=arm.length();
      if(i){peak=Math.max(peak,Math.abs(d-last));turn=Math.max(turn,arm.angleTo(prev)*180/Math.PI)}
      prev.copy(arm);min=Math.min(min,d);max=Math.max(max,d);last=d;
      rCam.updateMatrixWorld();
      screen.copy(r.P).project(rCam);
      if(Math.abs(screen.x)>1 || Math.abs(screen.y)>1 || Math.abs(screen.z)>1) off++;
      if(city){if(!crFreeV(rCam.position)) blocked++;if(!crSees(rCam.position,r.P)) hidden++}
    }
    res.push({type,N,min,max,peak,turn,off,hidden,blocked});
  }
  return res;
}
(async()=>{
  process.env.TRIAL_SEED='371';process.env.QUERY='compare&quality=enhanced';
  const failures=[];
  for(const course of (process.env.COURSES||'city,canyon,farm').split(',')){
    const {p,browser}=await open(...(process.env.WIDE?[844,390]:[390,844]));
    try{
      await p.evaluate(c=>{__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],probe.course().indexOf(c),'classic')},course);
      await p.waitForFunction(()=>__hangar.state().race==='intro');
      await p.evaluate(()=>{probe.pause=true;__hangar.holdIntro(false);probe.raceBegin()});
      const rows=await p.evaluate(src=>__hangar.shEval(src),'('+sweep.toString()+')()');
      console.log(course,JSON.stringify(rows,(_,v)=>typeof v==='number'?+v.toFixed(3):v));
      for(const row of rows){
        if(row.blocked || row.hidden || !Number.isFinite(row.peak) || row.peak>1 || row.max-row.min>2 || (row.type!=='talk' && row.off)) failures.push([course,row.type]);
      }
    }finally{await browser.close()}
  }
  if(!process.env.BASELINE) assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
