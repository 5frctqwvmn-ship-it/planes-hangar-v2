// Shared geometry for the hangar, the grandstands and the crew viewer.
// Adapted NVIDIA SimReady meshes, CC BY 4.0. See LICENSES/GROUND.md.
window.GroundCrew=(()=>{
  const T=window.THREE, parts={},V=(...a)=>new T.Vector3(...a);
  let waiting,ready=false;
  const load=()=>waiting||=(new Promise((resolve,reject)=>{
    new T.GLTFLoader().load('models/ground.glb',model=>{
      model.scene.traverse(obj=>{
        if(!obj.isMesh)return;
        const g=obj.geometry,c=g.attributes.color,colors=new Float32Array(c.count*3);
        for(let i=0;i<c.count;i++)for(let j=0;j<3;j++)colors[3*i+j]=c.array[i*c.itemSize+j]/(c.normalized?255:1);
        g.setAttribute('color',new T.BufferAttribute(colors,3));
        parts[obj.name]=g;obj.material.dispose();
      });
      if(!['pip','pipLift','scoot','scootLift','cart','bag','cone','pallet','crate','handcart','jack','chock'].every(k=>parts[k]))return reject(Error('Incomplete ground crew'));
      ready=true;resolve(parts);
    },undefined,reject);
  })).catch(e=>{waiting=null;throw e});
  const palette={red:0xfa4926,navy:0x142b44,glass:0x1c4965,teal:0x05b3a4,chrome:0xbfd9e5,light:0xfff7c1,gold:0xffb317};
  const tex=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
  function atlas(){
    const cv=tex(1024,1024),c=cv.getContext('2d');
    c.fillStyle='white';c.fillRect(0,0,1024,1024);
    for(const [y,number,accent] of [[0,'03','#ffbc21'],[360,'07','#34ced1']]){
      c.save();c.translate(0,y);
      const grad=c.createLinearGradient(0,0,0,340);
      grad.addColorStop(0,'#0a2841');grad.addColorStop(.52,'#4b90ae');grad.addColorStop(1,'#103754');
      c.fillStyle=grad;c.fillRect(0,0,1024,345);
      const shape=()=>{c.beginPath();c.moveTo(46,98);c.bezierCurveTo(117,30,291,32,507,76);
        c.bezierCurveTo(740,24,901,33,979,98);c.quadraticCurveTo(1004,263,867,281);
        c.quadraticCurveTo(713,320,512,282);c.quadraticCurveTo(288,321,139,279);c.quadraticCurveTo(22,255,46,98);c.closePath()};
      const white=c.createLinearGradient(0,38,0,300);
      white.addColorStop(0,'#a0bed4');white.addColorStop(.31,'#fffeee');white.addColorStop(.7,'white');white.addColorStop(1,'#b5d4de');
      shape();c.lineWidth=13;c.strokeStyle='#0a263b';c.stroke();c.fillStyle=white;c.fill();
      c.save();shape();c.clip();
      for(const x of [335,705]){
        c.save();c.translate(x+(y?32:-18),176);c.scale(1,1.04);
        const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
        circle(0,0,106,'#0c2437');
        const iris=c.createLinearGradient(0,-98,0,98);
        iris.addColorStop(0,y?'#583318':'#0c3357');iris.addColorStop(1,y?'#ffb53e':'#09cbec');
        circle(0,0,95,iris);
        for(let i=0;i<48;i++){c.rotate(Math.PI/24);c.fillStyle='#fffc';c.globalAlpha=.12;c.fillRect(-2,66,4,26)}
        c.globalAlpha=1;circle(0,-7,69,'#071626');circle(-26,-45,27,'#ffffff');circle(31,27,11,'#c8f4ff');c.restore();
      }
      c.restore();c.strokeStyle='#122334';c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(50,95);c.quadraticCurveTo(148,10,504,69);c.quadraticCurveTo(854,6,977,95);c.stroke();
      c.restore();
      c.save();c.translate(y?526:268,740);c.fillStyle='#0a2841';c.beginPath();c.arc(112,112,110,0,7);c.fill();c.strokeStyle='white';c.lineWidth=10;c.stroke();
      c.fillStyle=accent;c.font='italic 900 124px Arial,sans-serif';c.textAlign='center';c.fillText(number,110,154);c.restore();
    }
    c.fillStyle='#fff';c.fillRect(0,739,234,220);
    c.fillStyle='#142b44';for(let k=0;k<12;k++){const x=k*24-28;c.beginPath();c.moveTo(x,740);c.lineTo(x+12,740);c.lineTo(x+50,810);c.lineTo(x+38,810);c.fill()}
    // White texels are reserved for paint without markings.
    const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.anisotropy=4;
    return map;
  }
  const bodyMat=()=>new T.MeshStandardMaterial({map:atlas(),vertexColors:true,metalness:.11,roughness:.36});
  function combine(items){
    let count=0,size=0;
    for(const g of items){count+=g.attributes.position.count;size+=g.index?g.index.count:g.attributes.position.count}
    const dst=new T.BufferGeometry(),ix=new(count>65535?Uint32Array:Uint16Array)(size);
    for(const attr of ['position','normal','color','uv']){
      const n=attr==='uv'?2:3;
      dst.setAttribute(attr,new T.BufferAttribute(new Float32Array(count*n),n));
    }
    let offset=0,index=0;
    for(const g of items){
      for(const name in dst.attributes){const a=dst.attributes[name];a.array.set(g.attributes[name].array,offset*a.itemSize)}
      const len=g.index?g.index.count:g.attributes.position.count;
      for(let j=0;j<len;j++)ix[index++]=offset+(g.index?g.index.array[j]:j);
      offset+=g.attributes.position.count;g.dispose();
    }
    dst.setIndex(new T.BufferAttribute(ix,1));dst.computeBoundingSphere();return dst;
  }
  function build(id,race=false){
    const gs=[],lift=[],scoot=id==='scoot',truck=id==='pip',paint=scoot?palette.teal:palette.red;
    const mats={eyes:[0,scoot?360:0,1024,344],badge:[scoot?527:269,741,222,222],stripe:[5,745,208,60]};
    const white=race?[.971,.026]:[.95,.05];
    function append(g,color,x=0,y=0,z=0,ry=0,zone=null,list=gs){
      const p=g.attributes.position,n=p.count,base=g.attributes.uv,uv=new T.BufferAttribute(new Float32Array(2*n),2);
      if(color!=null){const c=new T.Color(color).convertSRGBToLinear(),cs=new T.BufferAttribute(new Float32Array(n*3),3);
        for(let i=0;i<n;i++)cs.setXYZ(i,c.r,c.g,c.b);g.setAttribute('color',cs)}
      const a=race?{eyes:[3,257,506,126],badge:[259,3,122,122],stripe:[386,2,124,60]}[zone]:mats[zone];
      for(let i=0;i<n;i++){
        if(!a)uv.setXY(i,...white);
        else{const d=race?512:1024;uv.setXY(i,(a[0]+2+base.getX(i)*(a[2]-4))/d,1-(a[1]+2+(1-base.getY(i))*(a[3]-4))/d)}
      }
      g.setAttribute('uv',uv);g.rotateY(ry);g.translate(x,y,z);list.push(g);return g;
    }
    function soft(w,h,d,rad,col,x,y,z,ry=0){
      if(race&&rad<.05)return append(new T.BoxGeometry(w,h,d),col,x,y,z,ry);
      const seg=race?3:4;
      const g=new T.BoxGeometry(w,h,d,seg,seg,seg),p=g.attributes.position,n=g.attributes.normal;
      // Move the inner rings to the bevel so broad panels stay flat.
      const half=V(w/2,h/2,d/2),inset=half.clone().subScalar(rad),q=V(),v=V();
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i);
        for(const k of ['x','y','z'])if(Math.abs(v[k])>1e-6&&Math.abs(v[k])<half[k]*.9)v[k]=Math.sign(v[k])*inset[k];
        q.copy(v).clamp(inset.clone().negate(),inset);v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,rad);p.setXYZ(i,q.x,q.y,q.z)
      }
      return append(g,col,x,y,z,ry);
    }
    const ell=(x,y,z,w,h,d,color)=>append(new T.SphereGeometry(1,race?8:10,race?5:6).scale(w,h,d),color,x,y,z);
    const panel=(x,y,z,w,h,zone,ry=Math.PI/2,col=0xffffff)=>append(new T.PlaneGeometry(w,h),col,x,y,z,ry,zone);
    const reduced=race&&id==='pip'&&!!parts.crowdBody;
    append(parts[reduced?'crowdBody':id].clone(),null);
    function wheel(x,y,z,r,sign){
      const ring=(scale,offset,depth,col)=>append(new T.CylinderGeometry(r*scale,r*scale,depth,race?12:24).rotateX(Math.PI/2),col,x,y,sign*(z+offset));
      if(reduced){
        ring(.989,-.144,.299,0x182637);
        ring(.63,.022,.041,0xb4c8d2);
        ring(.34,.046,.024,palette.gold);
        return;
      }
      ring(.981,-.063,.133,0x1b2635);
      ring(.73,.008,.032,0x111b26);
      ring(.656,.024,.028,0xb4c8d2);
      ring(.473,.041,.021,palette.navy);
      ring(.27,.053,.037,palette.gold);
      if(!race)for(let j=0;j<5;j++){
        const a=j*Math.PI*.4;
        ell(x+Math.cos(a)*r*.37,y+Math.sin(a)*r*.37,sign*(z+.052),r*.054,r*.054,r*.048,palette.chrome);
      }
    }
    if(truck||scoot){
      append(parts[id+'Lift'].clone(),null,0,0,0,0,null,lift);
      const x=truck?.91:.35,y=truck?1.64:1.34,w=truck?1.39:1.01,h=truck?.59:.46,depth=truck?1.61:.69;
      if(truck){
        soft(.208,.567,1.155,.09,paint,.895,.787,0);
        soft(.147,.397,.788,.047,palette.navy,.973,.812,0);
        soft(1.83,.25,1.26,.098,paint,-.12,1.045,0);
        soft(1.84,.081,1.28,.039,palette.gold,-.112,1.078,0);
        soft(1.65,.32,1.13,.05,palette.navy,-.13,.43,0);
      }else{
        soft(.661,.595,1.021,.09,paint,-.045,.62,0);
        soft(.669,.09,1.025,.04,palette.gold,-.048,.595,0);
        soft(.67,.159,1.033,.042,palette.navy,-.056,.306,0);
      }
      // Wrap the roof and cabin around the original chassis. A clear line of
      // sight above the lower lift frame keeps the pupils readable at a distance.
      soft(depth,h+.29,w+.035,.113,palette.navy,x-depth/2,y-.052,0);
      soft(depth-.04,h-.038,w+.048,.064,palette.glass,x-depth/2,y+.009,0);
      soft(.112,h+.008,w+.02,.052,palette.navy,x-.026,y,0);
      panel(x+.033,y,0,w-.066,h-.049,'eyes');
      soft(depth+.19,.137,w+.147,.064,paint,x-depth/2+.021,y+h/2+.066,0);
      soft(.134,.045,w+.047,.021,palette.gold,x+.116,y+h/2+.04,0);
      const my=y-h/2-.109;
      soft(.165,.211,w-.005,.065,paint,x-.022,my,0);
      const points=Array.from({length:11},(_,i)=>V(x+.067,my+.067*((i/5-1)**2)-.025,(i/5-1)*w*.226));
      append(new T.TubeGeometry(new T.CatmullRomCurve3(points),race?7:12,.018,race?4:6,false),0x1a2232);
      for(const sign of [-1,1]){
        ell(x+.055,my+.004,sign*w*.383,.04,.045,.065,palette.light);
        const side=sign*(w/2+.036);
        soft(.075,h+.017,.055,.025,paint,x-.21,y,side);
        soft(.071,h+.017,.055,.025,paint,x-depth+.136,y,side);
        soft(depth*.75,.039,.05,.018,palette.chrome,x-depth*.49,y-h/2-.024,side);
        if(truck){
          wheel(.845,.324,.81,.329,sign);
          wheel(-.803,.257,.828,.26,sign);
          soft(1.15,.457,.095,.042,paint,-.135,.796,sign*.718);
          soft(.99,.052,.018,.008,palette.gold,-.12,.794,sign*.77);
          append(new T.CircleGeometry(.178,24),0xffffff,-.14,.791,sign*.787,sign<0?Math.PI:0,'badge');
        }else{
          wheel(-.077,.157,.453,.157,sign);
          append(new T.CircleGeometry(.137,24),0xffffff,-.076,.60,sign*.524,sign<0?Math.PI:0,'badge');
        }
      }
      const top=y+h/2+.15;
      append(new T.CylinderGeometry(.089,.103,.09,12),palette.navy,x-depth*.72,top,.23);
      ell(x-depth*.72,top+.084,.23,.081,.102,.081,palette.gold);
      if(truck){
        soft(.168,.254,1.26,.05,palette.navy,-1.258,.532,0);
        panel(-1.346,.52,0,.965,.143,'stripe',-Math.PI/2,palette.gold);
        soft(.22,.086,1.23,.035,palette.gold,.63,1.17,0);
      }
    }else if(id==='crate'){
      soft(1.011,1.02,1.002,.022,0xd49350,0,.505,0);
      for(const z of [-.31,.31])soft(1.045,1.07,.038,.018,palette.navy,0,.497,z);
      for(const sign of [-1,1])panel(sign*.526,.52,0,.37,.113,'stripe',sign*Math.PI/2,palette.gold);
    }else if(id==='bag'){
      soft(.69,.318,.652,.095,0x3786c4,0,.165,0);
      for(const z of [-.205,.205])soft(.719,.342,.044,.02,palette.gold,0,.166,z);
      soft(.048,.345,.693,.019,0x122947,0,.166,0);
      soft(.042,.085,.137,.013,0xfdf6d8,.346,.183,0);
      soft(.021,.033,.087,.008,palette.navy,.362,.184,0);
    }else if(id==='cone'){
      for(const y of [.098,.152]){
        const r=.058-.187*y;
        append(new T.CylinderGeometry(r-.0023,r+.0023,.027,16),0xfffce7,0,y,0);
      }
    }
    return {body:combine(gs),lift:lift.length?combine(lift):null}
  }
  function fleet(){
    const cache={},mat=bodyMat();
    function model(id){
      const g=cache[id]||=(build(id)),group=new T.Group();
      group.name=id;
      for(const key of ['body','lift'])if(g[key]){
        const mesh=new T.Mesh(g[key],mat);mesh.name=key;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
      }
      return group;
    }
    return model;
  }
  function airport(group){
    const make=fleet(),objects=[];
    function place(k,x,z,angle,y=0,size=1){
      const item=make(k);item.scale.setScalar(3.281*size);item.position.set(x,.085+y,z);item.rotation.y=angle;
      item.updateMatrixWorld(true);
      item.children.forEach(child=>objects.push(child.geometry.clone().applyMatrix4(child.matrixWorld)));
    }
    place('pip',-63,-29,-.56,0,1.22);place('scoot',-59,33,.65,0,1.32);
    place('cone',-60,-36,0,0,3.1);place('cone',-48,36,0,0,3.1);
    place('pallet',-53,-22,.06);place('crate',-53,-22,.06,.74);
    place('jack',-60,42,1.08);place('handcart',-68,-38,-1.2);
    place('chock',-62,30,-.46,0,1.3);place('cart',-54,28,-1.34);
    place('bag',-54,28,.18,.82,.87);
    const assembly=new T.Mesh(combine(objects),make('pip').children[0].material);
    assembly.name='Hangar ground crew';assembly.receiveShadow=assembly.castShadow=true;group.add(assembly);
    return assembly;
  }
  return {load,build,fleet,airport,get ready(){return ready}};
})();
