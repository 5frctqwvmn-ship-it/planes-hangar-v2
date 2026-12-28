// Word Pilot uses the same English whole-word recordings as the races.
window.installPilot=({$,audio,stop,say,chime,log,shuffle,reduce})=>{
  const picture={cat:'🐈',dog:'🐕',pig:'🐖',sun:'☀️',bus:'🚌',bug:'🐞',jet:'✈️',fox:'🦊',bed:'🛏️',box:'📦',cup:'🥤',map:'🗺️',hat:'🎩',bat:'🦇',cap:'🧢',pen:'🖊️',pin:'📌',pan:'🍳',pot:'🍲',log:'🪵',bag:'👜',fan:'🪭',nut:'🥜'};
  const words=Object.keys(picture).filter(w=>!['box','fox'].includes(w));
  const chains=['cat hat','hat bat','cat cap','cap cup','cap map','pin pen','pig pin','pen pan','pan fan','pan pin','bag bug','bag bat','bus bug','dog log','bed red','pot hot'];
  const contrasts=['cat hat','pin pen','dog log','pan fan','bag bug','bus bug'];
  const colors={red:'#da3326',blue:'#106ac9',green:'#0e835f',yellow:'#c99800'};
  const dlg=$('pilot'),title=$('pilotTask'),label=$('pilotWord'),box=$('pilotOptions'),hint=$('pilotHint'),hear=$('pilotHear'),skip=$('pilotSkip'),plane=$('pilotPlane');
  const L=FlightLog;
  let current=null,token=0,timer,round=0,last=[],previous='',active=false;
  const kinds=L.kinds;
  function plan(){
    const chosen=L.setting('focus'),all=L.rows(),profiles=kinds.map(k=>L.profile(k,all));
    const assisted=profiles.filter(p=>['support','simplify'].includes(p.state));
    const done=profiles.filter(p=>p.state==='advance');
    const core=profiles.filter(p=>!done.includes(p)&&p.kind!=='Sentence');
    const next=core[0]?.kind||'Read';
    const roll=Math.random();
    const kind=kinds.includes(chosen)?chosen:
      roll<.15&&done.length?shuffle(done)[0].kind:
      roll<.30&&assisted.length?shuffle(assisted)[0].kind:
      roll>.8?shuffle(['Build','Change','Read','Listen',...(done.some(p=>p.kind==='Read')?['Sentence']:[])])[0]:
      round===0?next:shuffle(core.slice(0,4).filter(p=>p.kind!==previous))[0]?.kind||next;
    previous=kind;
    const p=profiles.find(x=>x.kind===kind),easy=['support','simplify'].includes(p.state)&&round%2===0;
    const target=L.setting('sound').toLowerCase(),silent=L.setting('pilotAudio')==='off';
    const pairs=kind==='Change'?chains:contrasts;
    const position={Ending:2,Beginning:0,Middle:1}[kind];
    const stack=kind==='Sentence'?Object.keys(colors):['Change','Listen'].includes(kind)?[...new Set(pairs.flatMap(s=>s.split(' ')))]:kind==='Read'?Object.keys(picture):words;
    let pool=shuffle(stack.filter(w=>!last.slice(-2).includes(w)));
    const aimed=pool.filter(w=>target&&(position!=null?w[position]===target:w.includes(target)));
    if(aimed.length)pool=aimed;
    const seen=new Map();
    for(const r of all)if(r.e.kind===kind&&L.first(r.e))seen.set(r.e.word,r);
    const review=pool.filter(w=>seen.has(w)&&(!seen.get(w).e.ok||seen.get(w).e.assisted||Date.now()-seen.get(w).time>3*86400000));
    const word=(roll<.3&&review[0])||pool.find(w=>!seen.has(w))||pool[0];
    last.push(word);
    const match=shuffle(pairs.filter(s=>s.split(' ').includes(word)))[0]?.split(' ').find(w=>w!==word);
    const slot=kind==='Change'?[...word].findIndex((c,i)=>c!==match[i]):position;
    const build=kind==='Build',read=kind==='Read',listen=kind==='Listen',sentence=kind==='Sentence';
    const slots=build?(easy?[1,2]:[0,1,2]):[slot];
    const answer=slot==null?word:word[slot],hard=['closer','advance'].includes(p.state);
    const bank=slot===1?'aeiou':'bcdfghjlmnprst';
    const distract=shuffle([...bank].filter(c=>!word.includes(c)));
    const near=hard?shuffle(words.filter(w=>w!==word&&w.slice(0,slot)===word.slice(0,slot)&&w.slice(slot+1)===word.slice(slot+1))).map(w=>w[slot]):[];
    const options=shuffle(sentence?[word,...shuffle(stack.filter(c=>c!==word)).slice(0,2)]:read||listen?[word,...shuffle(Object.keys(picture).filter(w=>w!==word&&w!==match&&!(word==='hat'&&w==='cap')&&!(word==='cap'&&w==='hat'))).slice(0,listen?1:2),...(listen?[match]:[])]:
      build?[...slots.map(i=>word[i]),...distract.slice(0,hard?2:1)]:
      [...new Set([answer,...near,...distract])].slice(0,3));
    return {kind,word,match,slots,options,build,read,listen,sentence,easy,silent}
  }
  function note(action,data={}){
    const q=current;if(!q)return;
    log('reading',{action,kind:q.kind,word:q.word,options:q.options.length,assisted:q.help,quiet:q.silent,
      replay:q.replay,ms:Math.round(performance.now()-q.start),card:q.id,...data})
  }
  function cancel(){
    if(!active)return;
    if(current)note('abandon',{abandoned:true});
    active=false;current=null;token++;clearTimeout(timer);stop();L.checkpoint()
  }
  function next(){
    if(!active||!dlg.open)return;
    stop();const id=++token;
    box.replaceChildren();hint.textContent='';label.style.fontSize='44px';plane.getAnimations().forEach(a=>a.cancel());
    skip.hidden=hear.hidden=round===5;
    if(round===5){
      title.textContent='Back at the hangar';label.textContent='High five!';
      hint.textContent='Five stops on your flight.';L.checkpoint();return
    }
    const q=current={...plan(),id,pos:0,miss:0,start:performance.now(),help:false,replay:0};
    const {kind,word,slots,options,read,listen,build,sentence,silent}=q;
    const spoken=sentence?['the','jet','is',word]:[word];
    // A few legacy standalone takes include a lead-in. Favor reviewed teacher
    // takes and the same speaker on both sides of listening contrasts.
    const teacher=sentence||listen||['cat','hat','map','cup','pin','pot','hot','dog','log','fan','jet','bed'].includes(word);
    const play=()=>{if(!silent)say(spoken,{L:'en',force:true,plain:spoken,rate:1,her:teacher,qpref:/-wl-q$/})};
    const draw=()=>{
      if(sentence){label.style.fontSize='24px';label.textContent='The jet is '+word+'.'}
      else if(listen)label.textContent=silent?picture[word]:'👂';
      else if(read)label.textContent=word.toUpperCase();
      else label.textContent=[...word].map((c,i)=>slots.slice(q.pos).includes(i)?'_':c.toUpperCase()).join('');
      const parts=plane.querySelectorAll('g');
      parts.forEach((g,i)=>g.style.opacity=(!build||i<q.pos)?1:.15);
    };
    title.textContent=(round+1)+' / 5 · '+(read?'Read and find it':listen?'Listen and find it':sentence?'Which jet?':build?'Build the word':kind==='Change'?'Change '+q.match.toUpperCase():'Find the missing letter');
    label.style.letterSpacing=sentence?'normal':'.12em';draw();
    if(!read&&!sentence){
      if(silent||q.easy){hint.textContent=picture[word]||word.toUpperCase();q.help=true}
      play()
    }
    hear.hidden=silent;
    hear.onclick=()=>{if(q!==current)return;q.help=true;q.replay++;note('replay');play()};
    skip.onclick=()=>{if(q!==current)return;note('skip',{skip:true});current=null;round++;next()};
    note('start');dlg.scrollTop=0;
    let lock=0;
    for(const choice of options){
      const b=document.createElement('button');
      b.className='btn main';b.dataset.pick=choice;
      b.style.cssText='min-width:49px;min-height:57px;font-size:29px;padding:6px;flex:1';
      b.textContent=sentence?'✈︎':read||listen?picture[choice]:choice.toUpperCase();
      if(sentence)b.style.cssText+=';font-size:43px;background:white;border:2px solid #b5d5de;color:'+colors[choice];
      b.setAttribute('aria-label',sentence?choice+' jet':choice);box.append(b);
      b.onclick=()=>{
        if(current!==q||lock>performance.now())return;
        lock=performance.now()+175;
        const expect=read||listen||sentence?word:word[slots[q.pos]],ok=expect===choice;
        const end=!build||q.pos===slots.length-1;
        note(ok&&!end?'part':'answer',{pick:choice,right:expect,ok,try:q.miss+1,part:q.pos+1});
        if(!ok){q.miss++;q.help=true;hint.textContent='Try again';if(!read&&!sentence)play();return}
        if(build){q.pos++;b.disabled=true;draw();if(!end){chime();return}}
        current=null;round++;for(const bt of box.children)bt.disabled=true;
        if(!sentence)label.textContent=word.toUpperCase();
        hint.textContent='Ready for takeoff!';chime();play();
        if(!reduce)plane.animate([{transform:'translate(0)'},{transform:'translate(110%,-26px)'}],{duration:1000,easing:'ease-in',fill:'forwards'});
        timer=setTimeout(()=>{if(id===token)next()},sentence?2800:1800)
      }
    }
  }
  $('pilotClose').onclick=()=>{cancel();dlg.close()};
  dlg.onclose=()=>{if(!dlg.open)cancel()};
  dlg.oncancel=cancel;
  addEventListener('pagehide',()=>{cancel();if(dlg.open)dlg.close()});
  $('practiceStart').onclick=async()=>{
    if(active)return;
    const turn=++token;active=true;audio();stop();round=0;last=[];dlg.showModal();await L.ready;if(turn===token)next()
  };
  if(new URLSearchParams(location.search).has('debug'))window.pilotTest=()=>current
};
