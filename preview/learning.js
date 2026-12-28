// Local-only V2 event journal. The shared legacy queue is read-only, including on failure.
window.FlightLog=(()=>{
  const warn=()=>{
    let note=document.getElementById('localWarning');
    if(!note){note=document.createElement('div');note.id='localWarning';note.role='alert';
      note.style.cssText='position:fixed;bottom:0;left:0;right:0;background:#fff0bd;color:#532e08;padding:9px;z-index:99999;font:15px system-ui';
      document.body.append(note)}
    note.textContent='Some progress could not be read or saved. Back up progress before closing this page.'
  };
  const kinds=['Ending','Middle','Beginning','Build','Change','Read','Listen','Sentence'];
  const db=new Promise((resolve,reject)=>{
    const q=indexedDB.open('hangar-v2-local',1);
    q.onupgradeneeded=()=>{q.result.createObjectStore('events',{keyPath:['sid','key']});q.result.createObjectStore('skills')};
    q.onsuccess=()=>resolve(q.result);q.onblocked=q.onerror=()=>reject(q.error);
  });
  db.catch(warn);
  const memory=new Map();
  const rows=()=>[...memory.values()].sort((a,b)=>a.time-b.time||a.seq-b.seq);
  function records(sessions){
    if(!Array.isArray(sessions))throw Error('Invalid backup');
    return sessions.flatMap(s=>{
      if(typeof s?.sid!=='string'||!s.sid||!Array.isArray(s.ev)||!Number.isFinite(Date.parse(s.start)))throw Error('Bad session');
      const seen=new Map();
      return s.ev.map((e,i)=>{
        if(typeof e?.g!=='string'||!e.g)throw Error('Bad event');
        const raw=JSON.stringify(e),n=seen.get(raw)||0;seen.set(raw,n+1);
        const key=e.v===2&&Number.isSafeInteger(e.seq)?'v2-'+e.seq:raw+'#'+n;
        return {sid:s.sid,start:s.start,last:s.last||s.start,key,seq:e.seq??i,time:Date.parse(s.start)+1000*(Number(e.s)||0),e};
      });
    });
  }
  function remember(r){memory.set(JSON.stringify([r.sid,r.key]),r)}
  async function merge(list){
    const fresh=list.filter(r=>!memory.has(JSON.stringify([r.sid,r.key])));
    if(!fresh.length)return;
    const d=await db;
    await new Promise((ok,fail)=>{
      const t=d.transaction('events','readwrite'),store=t.objectStore('events');
      t.oncomplete=ok;t.onabort=()=>fail(t.error);
      for(const r of fresh)store.put(r);
    });
    fresh.forEach(remember);
  }
  const ready=(async()=>{
    let old=[];
    try{old=records(JSON.parse(localStorage.getItem('hangar-pgq')||'[]'))}catch{warn()}
    try{
      const d=await db;
      const persisted=await new Promise((ok,fail)=>{const q=d.transaction('events').objectStore('events').getAll();q.onsuccess=()=>ok(q.result);q.onerror=fail});
      persisted.forEach(remember);await merge(old)
    }catch{old.forEach(remember);warn()}
  })();
  function log(session,e){
    const [r]=records([{sid:session.sid,start:new Date(session.t0).toISOString(),last:new Date().toISOString(),ev:[e]}]);
    remember(r);
    db.then(d=>{
      const t=d.transaction('events','readwrite');t.onabort=warn;t.objectStore('events').put(r)
    }).catch(warn);
  }
  function sessions(){
    const groups=new Map();
    for(const r of rows()){
      if(!groups.has(r.sid))groups.set(r.sid,{sid:r.sid,start:r.start,last:r.last,ev:[]});
      const s=groups.get(r.sid);s.ev.push(r.e);if(r.last>s.last)s.last=r.last
    }
    return [...groups.values()]
  }
  function first(e){return ['letter','reading','pair','num','cargo'].includes(e.g)&&e.try===1&&typeof e.ok==='boolean'&&!e.skip&&!e.abandoned&&!e.count&&(!e.action||e.action==='answer')}
  function profile(kind,all=rows()){
    const set=all.filter(({e})=>e.v===2&&e.g==='reading'&&e.kind===kind&&first(e)).slice(-24);
    const words=new Set(set.map(r=>r.e.word)),visits=new Set(set.map(r=>r.sid));
    const score=set.filter(({e})=>e.ok&&!e.assisted&&e.options>=3).length/Math.max(1,set.length);
    const enough=set.length>=10&&visits.size>=2&&words.size>=4;
    return {kind,n:set.length,score,visits:visits.size,distinct:words.size,
      state:!enough?'explore':score>=.95?'advance':score>=.85?'closer':score>=.7?'practice':score>=.5?'support':'simplify'};
  }
  const profiles=()=>{const a=rows();return kinds.map(k=>profile(k,a))};
  function checkpoint(){db.then(d=>{const t=d.transaction('skills','readwrite');t.onabort=warn;for(const p of profiles())t.objectStore('skills').put(p,p.kind)}).catch(warn)}
  const setting=(k,def='')=>{try{return localStorage.getItem('v2-'+k)||def}catch{warn();return def}};
  function set(k,v){try{localStorage.setItem('v2-'+k,v)}catch{warn()}}
  return {log,ready,rows,sessions,kinds,profile,profiles,checkpoint,first,warn,setting,set,
    async restore(b){await ready;if(![1,2].includes(b.version))throw Error('Backup version');await merge(records(b.sessions));checkpoint()}}
})();
