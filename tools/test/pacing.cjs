// Deterministic scheduling tests of the game's functions. There is no GPU or real-time measurement here.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function fragment(from,to){
  const start=html.indexOf(from),end=html.indexOf(to,start+1);
  assert(start>=0 && end>start,from);
  return html.slice(start,end)
}
const context=vm.createContext({
  window:{devicePixelRatio:3},document:{hidden:false,addEventListener(){}},
  performance:{now:()=>clock},$:()=>({hidden:true}),RACE:{phase:'race',on:true},
  FIELD:{},SC:{race:true},CE:{},DR:{},SHOW:{},flight:{mode:'parked'},
  renderer:{setPixelRatio(x){this.pr=x}},hawkMode:'auto',resize(){},
  economical:()=>false,mobileAuto:()=>true,hangarMax:()=>1.35,HANGAR_PR:1.35
});
let clock=100;
const api=vm.runInContext([
  fragment('const PACE =','for(const ev of [\'pointermove\''),
  fragment('const handBudget=','function frameStep('),
  fragment('const RQ =','/* Race commentary'),
  '({frameGap,handBudget,hangarQuality,RQ,raceQualityStart,raceQuality,rqCut})'
].join('\n'),context);
api.raceQualityStart();api.RQ.pr=api.RQ.max=.9;
assert.equal(api.frameGap(20000),1000/30);
function simulate(ms,n){
  for(let i=0;i<n;i++){clock+=ms;api.raceQuality(Math.min(.05,ms/1000))}
}
simulate(1000/30,40);simulate(150,1);simulate(1000/30,12);
assert.equal(api.RQ.pr,.9,'one hitch must not drop resolution');
simulate(1000/15,15);
assert.equal(api.RQ.pr,.6,'sustained overload must act before the next cut');
simulate(1000/30,100);
assert.equal(api.RQ.pr,.6,'stay at cheaper resolution during the hold');
simulate(1000/30,140);
assert(api.RQ.next>.6);api.rqCut();assert(api.RQ.pr>.6,'recover on a cut');
const saved=api.RQ.pr;
api.RQ.pinned=1;simulate(100,40);assert.equal(api.RQ.pr,saved);
context.RACE.on=false;context.SC.race=false;
assert.equal(api.frameGap(14000),0);assert.equal(api.frameGap(16000),1000/15);
api.handBudget.reset();
for(let i=0;i<30;i++)api.hangarQuality(1000/15,1000/15);
assert.equal(context.HANGAR_PR,1.35,'parked idle does not count as overload');
for(let i=0;i<24;i++)api.hangarQuality(1000/15,0);
assert.equal(context.HANGAR_PR,.8,'slow active orbit lowers resolution');
for(let i=0;i<120;i++)api.hangarQuality(1000/30,0);
assert(context.HANGAR_PR>.8,'headroom restores sharpness');
console.log('PASS simulated 15/30 Hz, transient, sustained overload, recovery, pinned quality and idle');
