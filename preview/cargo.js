// One game for the quick start page and the V2 hangar. No WebGL or microphone required.
window.installCargo=function(root,host){
  const $=sel=>root.querySelector(sel), L=window.FlightLog;
  const levels=['Shapes','Colors','Count to 2','Count to 3','Big and small','Mixed orders'];
  const cues=[
    "Tap the circle.",
    "Tap the square.",
    "Tap the triangle.",
    "Tap the star.",
    "Tap the blue circle.",
    "Tap the red square.",
    "Tap the yellow triangle.",
    "Tap the green star.",
    "Tap the red circle.",
    "Tap the blue star.",
    "Tap two blue circles.",
    "Tap two green squares.",
    "Tap two red triangles.",
    "Tap two yellow stars.",
    "Tap three red squares.",
    "Tap three green circles.",
    "Tap three blue stars.",
    "Tap three yellow triangles.",
    "Tap the big yellow triangle.",
    "Tap the small blue circle.",
    "Tap the big red square.",
    "Tap the small green star.",
    "Load two circles and one square.",
    "Load two stars and one triangle.",
    "Load one star and two squares.",
    "Load one circle and two triangles.",
    "One!",
    "Two!",
    "Three!",
    "All loaded!",
    "Ready for takeoff!",
    "You did it!",
    "Let’s fly!"
  ];
  const ranges=[0,4,10,14,18,22,26];
  const star='M50 5L64 34L96 38L73 61L78 93L50 78L22 93L27 61L4 38L36 34Z';
  const shape={
    circle:'M50 6a44 44 0 1 0 .01 0Z',
    triangle:'M45 10Q50 1 55 10L96 82Q100 91 90 91H10Q0 91 4 82Z',
    star,square:'M19 8H81Q92 8 92 19V81Q92 92 81 92H19Q8 92 8 81V19Q8 8 19 8Z'
  };
  const palette={blue:['#46cbff','#0877ee','#104399'],red:['#ff8776','#f53337','#b51b32'],
    green:['#94eb80','#0bb36a','#027648'],yellow:['#fff186','#ffbf13','#ce7710']};
  const defs=Object.entries(palette).map(([name,c])=>`<linearGradient id="tile-${name}" x2=".25" y2="1">
    <stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('');
  const piece=({what,color,size})=>`<svg aria-hidden="true" class="cg-piece" viewBox="-4 -4 108 111">
    <g transform="${size==='small'?'translate(11 11) scale(.78)':''}" stroke-linejoin="round">
    ${color?`<path d="${shape[what]}" transform="translate(0 5)" fill="${palette[color][2]}" stroke="${palette[color][2]}" stroke-width="5"/>
    <path d="${shape[what]}" fill="url(#tile-${color})" stroke="${palette[color][2]}" stroke-width="4"/>
    <path d="${shape[what]}" transform="translate(5 4) scale(.90)" fill="none" stroke="white" stroke-opacity=".43" stroke-width="3.5"/>`:
    `<path d="${shape[what]}" fill="#fff" stroke="#174965" stroke-width="8"/>`}
    </g></svg>`;
  const pallet=`<svg class="cg-pallet" viewBox="0 0 120 34" aria-hidden="true">
    <g stroke="#84452b" stroke-width="1.6" stroke-linejoin="round"><path fill="#6b4433" d="M3 18H117V29H3Z"/>
    <path fill="#d28a47" d="M2 16L13 2H107L118 16ZM4 21H20V32H4ZM52 21H68V32H52ZM100 21H116V32H100Z"/>
    <path d="M10 7H110M6 12H114M17 20V32M65 20V32M113 20V32"/>
    <rect x="2" y="15" width="116" height="8" rx="2" fill="#fab96c"/></g>
    <path d="M5 17H115" stroke="#ffdc9a" stroke-width="2"/>
    <path d="M9 20h2M59 20h2M109 20h2" stroke="#8e5532" stroke-width="2"/></svg>`;
  const icon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const speaker=off=>icon('M3 9H7L12 4V20L7 15H3Z '+(off?'M16 9L22 15M22 9L16 15':'M16 9Q19 12 16 15M19 5Q25 12 19 19'));
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  function shuffle(a){
    for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  // Only the controlled English prompt list is parsed. A colorless order accepts any matching color.
  function build(id){
    const targets=[], boxes=[], colors=shuffle(Object.keys(palette));
    for(const [,n,size,color,what] of cues[id].matchAll(/(the|one|two|three) (?:(big|small) )?(?:(blue|red|green|yellow) )?(circle|square|triangle|star)/gi)){
      for(let i=0;i<({two:2,three:3}[n]||1);i++){
        targets.push({what,color,size});
        boxes.push({what,color:color||colors[i],size});
      }
    }
    const {what,color,size}=targets[0];
    const others=shuffle(Object.keys(shape).filter(w=>!targets.some(t=>t.what===w)));
    const alt=pick(colors.filter(c=>c!==color));
    if(!color)boxes.push({what:others[0],color:colors[2]},{what:others[1],color:colors[3]});
    else {
      boxes.push(size?{what,color,size:size==='big'?'small':'big'}:{what,color:alt});
      boxes.push({what:others[0],color,size});
    }
    return {id,targets,boxes:shuffle(boxes),loaded:0,tries:0,helped:false};
  }
  const matches=(t,b)=>!t.done&&t.what===b.what&&(!t.color||t.color===b.color)&&(!t.size||t.size===b.size);
  const label=b=>[b.size,b.color,b.what].filter(Boolean).join(' ');
  // Each cue is independently encoded. Cancel pending fetch/decode continuations as well as live speech.
  let bank,ctx,source,voiceToken=0,spoken;
  const buffers=new Map();
  function stop(){
    voiceToken++;
    if(source){source.stop();source.disconnect();source=null}
    spoken=null;
  }
  const volume=()=>host.volume?host.volume():1;
  function unlock(){
    if(save.mute||!volume())return;
    try{
      if(host.audio)ctx=host.audio();
      else if(!ctx){
        try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
        ctx=new (window.AudioContext||window.webkitAudioContext)();
      }
      if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{}
  }
  async function speak(id){
    stop();
    if(save.mute||!volume()||document.hidden||root.hidden||!$('.cg-picker').hidden||id==null)return;
    const token=voiceToken, key=cues[id];
    try{
      if(!ctx)throw Error('Audio unavailable');
      if(!buffers.has(key)){
        bank??=fetch('vo/en-cargo.json').then(r=>{if(!r.ok)throw Error('Cargo audio');return r.json()});
        const clips=await bank;
        if(token!==voiceToken)return;
        const data=Uint8Array.from(atob(clips[key]),c=>c.charCodeAt(0));
        const buffer=await ctx.decodeAudioData(data.buffer);
        if(token!==voiceToken)return;
        if(buffers.size>=5)buffers.delete(buffers.keys().next().value);
        buffers.set(key,buffer);
      }
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      gain.gain.value=volume();gain.connect(host.out?host.out():ctx.destination);
      src.buffer=buffers.get(key);src.connect(gain);
      src.onended=()=>{gain.disconnect();if(source===src){source=null;spoken=null}};
      source=src;spoken=id;src.start();$('.cg-notice').hidden=true;
    }catch{
      if(token===voiceToken){bank=null;$('.cg-notice').hidden=false}
    }
  }
  const key='cargo-v1';
  function read(){
    let s;
    try{s=JSON.parse(L.setting(key,'{}'))||{}}catch{L.warn();s={}}
    const flights=Number.isSafeInteger(s.flights)&&s.flights>=0?s.flights:0;
    const level=Number.isInteger(s.level)&&levels[s.level-1]?s.level:1;
    const used=Array.isArray(s.used)?[...new Set(s.used.filter(i=>Number.isInteger(i)&&i>=ranges[level-1]&&i<ranges[level]))].slice(0,3):[];
    const clean=Number.isInteger(s.clean)&&s.clean>=0&&s.clean<=used.length?s.clean:0;
    return {level,flights,clean,used,mute:s.mute===true};
  }
  let save,session,seq,round,phase,returnFocus,landing,hauling=false;
  const persist=()=>L.set(key,JSON.stringify(save));
  function log(action,data={}){
    L.log(session,{g:'cargo',kind:'Cargo · '+levels[save.level-1],lvl:save.level,v:2,source:'v2',lang:'en',
      s:(Date.now()-session.t0)/1000,seq:++seq,action,order:round?.id,...data});
  }
  const timers=new Set(),queue=[];
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  function after(ms,fn){
    const id=setTimeout(()=>{timers.delete(id);fn()},ms);
    timers.add(id);
  }
  function cancel(){
    stop();timers.forEach(clearTimeout);timers.clear();
    landing?.remove();landing=null;hauling=false;queue.length=0;
    root.classList.remove('cg-haul','cg-sealed','cg-away','cg-busy');
    $('.cg-freight').replaceChildren();
  }
  function bar(){
    $('.cg-level').innerHTML='Level '+save.level+icon('M4 8L12 16L20 8');
    const n=save.used.length,off=save.mute||!volume();
    $('.cg-medals').innerHTML=[0,1,2].map(i=>`<svg class="${i<n?'won':''}" viewBox="0 0 100 100"><path d="${star}"/></svg>`).join('');
    $('.cg-medals').setAttribute('aria-label',n+' of 3 orders loaded');
    $('.cg-sound').innerHTML=speaker(off);
    $('.cg-sound').setAttribute('aria-label',off?'Turn voice on':'Mute voice');
    $('.cg-sound').disabled=!volume();
  }
  function action(text,task){
    $('.cg-pallets').removeAttribute('data-n');
    $('.cg-pallets').innerHTML=`<button class="cg-action" data-task="${task}"><svg viewBox="0 0 30 30" aria-hidden="true"><path fill="currentColor" d="M6 5Q6 1 10 3L26 13Q29 15 26 17L10 27Q6 29 6 25Z"/></svg>${text}</button>`;
  }
  function intro(again){
    cancel();bar();phase='start';round=null;
    $('.cg-cue').innerHTML=`<div class="cg-intro"><h1>${again?'You did it!':'Load the Cargo'}</h1>
      <p>${again?('Next up · '+levels[save.level-1]):'Fill three orders to fly!'}</p></div>`;
    action(again?'Fly again':save.used.length?'Continue':'Play','play');
    const button=$('.cg-action');
    button.insertAdjacentHTML('beforebegin','<div class="cg-play"><div class="cg-samples">'+
      ['circle','star','square'].map((what,i)=>piece({what,color:['red','yellow','blue'][i]})).join('')+'</div></div>');
    $('.cg-play').append(button);
    if(again)speak(31);
  }
  function order(){
    cancel();bar();round=null;
    if(save.used.length===3){
      phase='ready';root.classList.add('cg-sealed');
      $('.cg-cue').innerHTML='<div class="cg-intro"><h1>All loaded!</h1><p>Ready for takeoff!</p></div>';
      action('Take off','go');speak(30);return;
    }
    const from=ranges[save.level-1],to=ranges[save.level];
    const ids=Array.from({length:to-from},(_,i)=>from+i).filter(i=>!save.used.includes(i));
    round=build(!save.flights&&!save.used.length?from:pick(ids));
    phase='choose';log('start');
    $('.cg-cue').innerHTML=`<button data-task="repeat" class="cg-order" aria-label="Replay. ${cues[round.id]}">
      <span class="cg-repeat">${speaker(false)}</span>${cues[round.id]}</button>
      <div class="cg-list" aria-hidden="true">${round.targets.map(t=>'<span>'+piece(t)+'</span>').join('')}</div>`;
    $('.cg-pallets').dataset.n=round.boxes.length;
    $('.cg-pallets').innerHTML=round.boxes.map((b,i)=>`<button data-box="${i}" class="cg-box ${b.size||''}" aria-label="${label(b)}">${pallet}${piece(b)}</button>`).join('');
    speak(round.id);
  }
  function haul(){
    const {button,n}=queue.shift();
    hauling=true;root.classList.add('cg-busy');
    speak(25+n);
    const box=button.querySelector('.cg-piece'),r=box.getBoundingClientRect();
    const item=box.cloneNode(true);
    if(!quiet.matches&&item.animate){
      // Move the tapped piece from its actual pallet to the forks, even in landscape.
      const m=$('.cg-world').getScreenCTM(),d=42*m.a;
      landing=item;
      item.style.cssText=`position:fixed;z-index:4;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      root.append(item);
      const dx=m.e+131*m.a-r.left-r.width/2,dy=m.f+191*m.d-r.top-r.height/2;
      item.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${d/r.width})`}],{duration:295,easing:'ease-in-out',fill:'both'});
    }
    after(quiet.matches?0:300,()=>{
      landing?.remove();landing=null;
      const freight=box.cloneNode(true);
      for(const [k,v] of Object.entries({x:110,y:170,width:42,height:42}))freight.setAttribute(k,v);
      $('.cg-freight').replaceChildren(freight);root.classList.add('cg-haul');
      after(quiet.matches?(save.mute?240:1170):1220,()=>{
        $('.cg-freight').replaceChildren();root.classList.remove('cg-haul','cg-busy');hauling=false;
        if(queue.length)haul();
        else if(phase==='delivery')order();
      });
    });
  }
  function choose(button){
    if(phase!=='choose'||button.disabled)return;
    const b=round.boxes[+button.dataset.box],slot=round.targets.findIndex(t=>matches(t,b));
    log('answer',{step:round.loaded+1,try:++round.tries,ok:slot>=0,assisted:round.helped,selected:label(b),options:round.boxes.length-round.loaded});
    if(slot<0){
      round.helped=true;
      button.classList.add('cg-wrong');after(420,()=>button.classList.remove('cg-wrong'));
      if(!hauling)speak(round.id);
      if(round.tries>=2){
        const i=round.boxes.findIndex((box,i)=>!$('[data-box="'+i+'"]').disabled&&round.targets.some(t=>matches(t,box)));
        if(i>=0)$('[data-box="'+i+'"]').classList.add('cg-nudge');
      }
      return;
    }
    round.tries=0;round.targets[slot].done=true;round.loaded++;
    $('.cg-list').children[slot].classList.add('cg-ok');
    button.disabled=true;button.classList.add('taken');button.classList.remove('cg-nudge','cg-wrong');
    button.insertAdjacentHTML('beforeend','<span class="cg-number">'+round.loaded+'</span>');
    if(round.loaded===round.targets.length){
      phase='delivery';
      log('complete',{assisted:round.helped});
      if(!round.helped)save.clean++;
      save.used.push(round.id);persist();bar();
      $('.cg-order').disabled=true;
    }
    queue.push({button,n:round.loaded});if(!hauling)haul();
  }
  function fly(){
    phase='flying';log('flight',{clean:save.clean});
    if(save.clean>=2&&save.level<levels.length)save.level++;
    save.flights++;save.used=[];save.clean=0;persist();
    $('.cg-pallets').replaceChildren();root.classList.add('cg-away');
    $('.cg-level').disabled=true;speak(32);
    after(quiet.matches?(save.mute?380:1850):2350,()=>{$('.cg-level').disabled=false;intro(true)});
  }
  function picker(on){
    for(const el of root.querySelectorAll('.cg-bar,.cg-cue,.cg-yard'))el.inert=on;
    $('.cg-picker').hidden=!on;
    if(!on){$('.cg-level').focus();return}
    stop();
    $('.cg-panel').innerHTML=`<header>Choose a level<button data-task="close" class="cg-tool" aria-label="Close levels">${icon('M6 6L18 18M6 18L18 6')}</button></header>
      ${levels.map((title,i)=>`<button data-level="${i+1}" aria-current="${i+1===save.level}">${i+1} · ${title}</button>`).join('')}
      <small>${save.flights} flights · Changing levels starts a fresh flight.</small>`;
    $('.cg-panel [aria-current=true]').focus();
  }
  function abandon(skip=false){
    if(phase==='choose')log(skip?'skip':'abandoned',skip?{skip:true}:{abandoned:true});
  }
  function back(){
    if(root.hidden)return;
    if(!$('.cg-picker').hidden){picker(false);host.sync?.();return}
    abandon();cancel();root.hidden=true;root.replaceChildren();phase='closed';
    buffers.clear();bank=null;
    if(host.app)host.app.inert=false;
    returnFocus?.focus();host.leave();
  }
  function open(welcome=false){
    if(!root.hidden)return;
    returnFocus=document.activeElement;
    if(host.app)host.app.inert=true;
    save=read();seq=0;session={sid:'cargo-'+Date.now()+'-'+Math.random().toString(36).slice(2),t0:Date.now()};
    root.innerHTML=`<svg style="position:absolute" width="0" height="0" aria-hidden="true"><defs>${defs}</defs></svg>
      <header class="cg-bar"><button class="cg-tool" data-task="back" aria-label="Back">${icon('M20 12H4M11 5L4 12L11 19')}</button>
      <button class="cg-level" data-task="level"></button><div class="cg-medals" role="img"></div>
      <button class="cg-tool cg-sound" data-task="sound"></button></header>
      <div class="cg-cue" aria-live="polite"></div>
      <div class="cg-apron" aria-hidden="true">${window.cargoArt}</div>
      <div class="cg-yard"><div class="cg-pallets"></div></div>
      <div class="cg-picker" hidden><div class="cg-panel" role="dialog" aria-modal="true" aria-label="Choose a level"></div></div>
      <div class="cg-notice" role="status" hidden>Voice unavailable. Match the pictures.</div>`;
    root.hidden=false;
    if(welcome)intro(false);else{unlock();order()}
    if(!welcome)$('[data-task=back]').focus();
    host.sync?.();
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||root.hidden)return;
    if(b.dataset.box!=null){choose(b);return}
    if(b.dataset.level){
      const level=+b.dataset.level;picker(false);
      if(save.level!==level){abandon(true);save.level=level;save.used=[];save.clean=0;persist();unlock();order()}
      else if(phase==='start'){unlock();order()}
      return;
    }
    switch(b.dataset.task){
      case 'back':back();break;
      case 'level':picker(true);break;
      case 'close':picker(false);break;
      case 'play':unlock();order();break;
      case 'go':if(phase==='ready'){unlock();fly()}break;
      case 'sound':
        save.mute=!save.mute;persist();stop();bar();$('.cg-notice').hidden=true;
        if(!save.mute){unlock();if(phase==='choose')speak(round.id)}
        break;
      case 'repeat':
        if(phase==='choose'){
          unlock();round.helped=true;log('replay');speak(round.id);
          if(save.mute||!volume())root.querySelectorAll('.cg-list span:not(.cg-ok)').forEach(el=>el.animate?.([{opacity:.45},{opacity:1}],{duration:260}));
        }
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!root.hidden)stop()});
  window.addEventListener('pagehide',e=>{if(!root.hidden){stop();if(!e.persisted)abandon()}});
  if(new URLSearchParams(location.search).has('debug'))window.cargoTest=()=>({phase,save,round,hauling,spoken,buffers:buffers.size});
  return {open,back};
};
