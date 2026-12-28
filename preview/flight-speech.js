// Strict English grammar. Only expand a complete recognized expression.
// Keep arbitrary text together for the device voice and leave Spanish alone.
const FlightSpeech=(()=>{
  const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens='  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const number=n=>n===100?'one hundred':n<20?small[n]:tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:'');
  function readable(text){
    return text.replace(/\b(\d{1,2}|100)\s*([+\-=×])\s*(\d{1,2}|100)\b/g,
      (_,x,op,y)=>x+' '+({'+':'plus','-':'take away','=':'equals','×':'times'})[op]+' '+y)
      .replace(/(?<![\w.])(?:100|[1-9]?\d)\b(?!\.\d)/g,n=>number(+n));
  }
  function expand(units,hk,has){
    const out=[];
    let changed=false;
    for(const [i,unit] of units.entries()){
      if(has(unit)){out.push(unit);continue}
      const eq=/^(100|[1-9]?\d)\s*(plus|take away|and how many more make|equals|[+=-])\s*(100|[1-9]?\d)[.?!]?$/i.exec(unit);
      if(eq){
        // No expansion inside a pilot's speech before the switch to the teacher.
        if(i<hk&&hk<units.length)return null;
        const op=eq[2].toLowerCase(),word=op==='+'||op==='plus'?'Plus.':
          op==='-'||op==='take away'?'Take away.':op==='and how many more make'?'And how many more make':'Equals.';
        out.push(eq[1],word,eq[3]);
      }else if(/^(100|[1-9]?\d)[.!?]$/.test(unit))out.push(unit.slice(0,-1));
      else if(/^six[.!?]?$/i.test(unit))out.push('6');
      else return null;
      changed=true;
    }
    return changed&&out.every(has)?out:null;
  }
  return {readable,expand};
})();
