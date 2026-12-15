const {open}=require('./probe.cjs'),assert=require('node:assert/strict');
(async()=>{
 process.env.QUERY='compare&meter';
 const {p,browser}=await open(390,844);
 await p.waitForFunction(()=>document.getElementById('frameMeter')?.textContent.includes(' fps'));
 const label=await p.textContent('#frameMeter');
 assert(label.includes('auto')&&label.includes('p95')&&!label.includes('NaN'));
 console.log('PASS',label);
 await p.screenshot({path:'/tmp/phone.png'});
 await p.evaluate(()=>document.getElementById('hawkCompare').click());
 await p.waitForFunction(()=>document.getElementById('frameMeter').textContent.includes('original'));
 await p.evaluate(()=>document.getElementById('hawkCompare').click());
 await p.waitForFunction(()=>document.getElementById('frameMeter').textContent.includes('enhanced'));
 console.log('PASS reset on quality change');await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
