// Use localhost:8811 and a fresh browser context. All scores are synthetic.
const {open}=require('./probe.cjs'), assert=require('node:assert/strict');
(async()=>{
  process.env.TRIAL_SEED='371';
  const {p,browser,boot}=await open(390,844);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const app=src=>p.evaluate(src=>__hangar.shEval(src),src);
  const click=selector=>p.locator(selector).tap({timeout:10000});
  const prefs=()=>app('lnPrefs()');
  const checkLayout=async()=>{
    const fit=await p.evaluate(()=>{
      const b=document.querySelector('#rsNumbers'), a=b.closest('.rs-body').getBoundingClientRect();
      return [...b.querySelectorAll('button')].every(btn=>{
        const r=btn.getBoundingClientRect();
        return r.top>=a.top-1 && r.bottom<=a.bottom+1 && r.height>=44 && btn.scrollWidth<=btn.clientWidth+1;
      });
    });
    assert(fit,'number controls should fit on screen');
  };
  try{
    await p.evaluate(()=>{probe.pause=true;document.querySelector('#learnBtn').click()});
    await click('#lsGrid [data-id="numbers"]');
    await checkLayout();
    assert.equal((await prefs()).active,'count');
    await click('#rsNumbers [data-level="4"]');
    await click('#rsNumbers [data-track="add"]');
    await click('#rsNumbers [data-level="6"]');
    await click('#rsNumbers input');
    await click('#rsNumbers [data-track="count"]');
    assert.equal((await prefs()).count.level,4);
    assert.equal(await p.locator('#rsNumbers input').isChecked(),false);
    await click('#rsNumbers [data-track="add"]');
    assert.equal(await p.locator('#rsNumbers input').isChecked(),true);
    await click('#rsTypes button:first-child');
    assert(!(await p.locator('#rsNumbers').isVisible()));
    await click('#rsTypes button:nth-child(2)');
    await p.setViewportSize({width:844,height:390});
    await app('lnReveal()');await checkLayout();
    await p.setViewportSize({width:390,height:844});
    await app('lnReveal()');
    if(process.env.CAPTURE) await p.screenshot({path:'/tmp/numbers-setup.png'});
    console.log('PASS Learn and Race setup, switching, independent locks and phone layouts');
    const scenarios=await app('('+function(){
      const p=lnPrefs(), results=[];
      for(const [key,row] of Object.entries(p)){
        if(key==='active') continue;
        if(key==='more') saveSet('hangar-grownup','1');
        for(let lv=LN_FIRST[key];lv<LN_FIRST[key]+4;lv++){
          lnSelect(lv);let prev=null;
          const kinds=new Set(), answers=new Set();
          for(let i=0;i<60;i++){
            const q=lnMake(prev);
            if(q.level!==lv || !q.choices.includes(q.n) || new Set(q.choices).size!==q.choices.length) throw Error('bad options '+lv);
            if(lv<=8 && (q.type!==key || q.n>LN_LIMIT[lv] || q.choices.some(v=>v<1 || v>LN_LIMIT[lv]))) throw Error('wrong range '+lv);
            if(key==='add' && (q.a+q.b!==q.n || q.a<1 || q.b<1 || (lv===5 && q.b!==1))) throw Error('wrong sum');
            if(prev && lv<=8 && q.n===prev.n && q.a===prev.a) throw Error('immediate repeat');
            kinds.add(q.type); answers.add(q.n); prev=q;
          }
          results.push([lv,[...kinds],Math.max(...answers)]);
        }
      }
      saveSet('hangar-grownup',null);
      if(lnLevel()>8) throw Error('gating');
      saveSet(LN_PREF,JSON.stringify(p));
      return results;
    }.toString()+')()');
    assert.deepEqual(scenarios.slice(0,8).map(r=>r[2]),[3,5,7,10,5,5,7,10]);
    console.log('PASS 720 questions across 12 levels and the advanced gate');
    await app("lnSelect(6);for(let i=0;i<7;i++) lnScore(lnMake(null),true)");
    assert.equal((await prefs()).add.level,6);
    await click('#rsNumbers input');
    await app("for(let i=0;i<4;i++) lnScore(lnMake(null),true)");
    assert.equal((await prefs()).add.run,4);
    await boot();
    assert.deepEqual((await prefs()).add,{level:6,run:4,fixed:false});
    await p.evaluate(()=>{__hangar.holdIntro(true);__hangar.startRaceWith(['hawk','extra'],0,'numbers')});
    await p.waitForFunction(()=>__hangar.state().race==='intro');
    await p.evaluate(()=>{probe.pause=true;__hangar.holdIntro(false);probe.raceBegin()});
    await app('lnAsk()');
    await p.waitForFunction(()=>__hangar.shEval('LEARN.q?.live'),null,{timeout:20000});
    assert.equal(await app("LEARN.q.type==='add' && lnTouchEls().length===LEARN.q.n"),true);
    assert(await p.locator('.rq-eq').isVisible());
    // Hold the first camera update across the whole entrance animation. The
    // card moves up 40px before the next frame on a software renderer.
    for(const [width,height] of [[844,390],[390,844]]){
      await p.setViewportSize({width,height});
      await app(`$('rQ').style.transform='translate(-50%,40px)';bubbleHer($('rBubble'),LEARN.q.bubble);$('rQ').style.transform=''`);
      const gap=await app(`$('rQ').getBoundingClientRect().top-$('rBubble').getBoundingClientRect().bottom`);
      assert(gap>=10 && gap<=14,'speaker overlap or drift at width '+width+': '+gap);
    }
    console.log('PASS card and speech bubble clearance on both phone layouts');
    if(process.env.CAPTURE) await p.screenshot({path:'/tmp/numbers-card.png'});
    const answer=ok=>app('(()=>{const q=LEARN.q; const b=[...$("rqAns").children].find(x=>(+x.textContent===q.n)==='+ok+'); b.click(); b.click()})()');
    await answer(true);
    assert.deepEqual((await prefs()).add,{level:7,run:0,fixed:false});
    assert.equal(await app('LEARN.stars'),1);
    const next=()=>app('lnClose();lnAsk();lnLive(LEARN.q)');
    await next();await app("$('rqSay').click()");await answer(true);
    await next();await app('lnTouchTap(lnTouchEls()[0])');await answer(true);
    assert.equal((await prefs()).add.run,0);
    await next();await answer(false);
    assert.equal(await app('LEARN.q.tries'),1);
    await app('lnTouchEnd(LEARN.q)');await answer(true);
    assert.equal((await prefs()).add.run,0);
    await next();await answer(false);await app('lnSkip(LEARN.q)');
    assert.equal(await app('LEARN.q===null && LEARN.redo.length===1'),true);
    await next();await answer(false);
    assert.equal((await prefs()).add.level,6);
    await app("lnClose();lnSelect(4);for(let i=0;i<10;i++) lnScore(lnMake(null),true)");
    assert.equal((await prefs()).count.level,4);
    await app("lnSelect(5);for(let i=0;i<6;i++) lnScore(lnMake(null),false)");
    assert.equal((await prefs()).add.level,5);
    await app("lnSelect(8);for(let i=0;i<10;i++) lnScore(lnMake(null),true)");
    assert.equal((await prefs()).add.level,8);
    assert.equal(await app('saveGet("hangar-mathlvl")'),null);
    assert.equal(await app('saveSet(LN_PREF,"broken");lnLevel()'),1);
    assert.deepEqual(errors,[]);
    console.log('PASS saved run, promotion, double tap, replay, touch, retry, skip, step down, caps and malformed save');
  }finally{ await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
