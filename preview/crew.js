// A small independent inspection scene. No race or saved progress is initialized.
(async()=>{
  const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),es=q.get('lang')==='es',t=(a,b)=>es?b:a;
  const back=$('back'),canvas=$('view'),title=document.querySelector('h1'),lift=$('lift'),about=$('credits');
  document.documentElement.lang=es?'es':'en';
  if(q.has('plane'))back.href='index.html?plane='+encodeURIComponent(q.get('plane'));
  $('info').onclick=()=>about.showModal();about.querySelector('button').onclick=()=>about.close();
  $('credit').textContent=t('Ten NVIDIA models were simplified and repainted for Hangar 3. We added faces, cab details and moving lift assemblies.','Adaptamos y pintamos diez modelos de NVIDIA para el Hangar 3. Agregamos caras, cabinas y horquillas móviles.');
  if(es){$('how').textContent='Desliza el dedo para girar la vista. Pulsa Subir para elevar la carga y Bajar para dejarla en el suelo.';about.querySelector('h2').textContent=title.textContent='Equipo de tierra';$('info').ariaLabel='Información';canvas.ariaLabel='Desliza para girar la vista'}
  try{
    const T=THREE,r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.04,150);
    r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    const sky=new T.Color('#b5dfef');scene.background=sky;scene.fog=new T.FogExp2(0xc6e2ed,.024);
    const sun=new T.DirectionalLight(0xfff2dd,1.04);sun.position.set(6,9,-4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-4.8,right:4.8,bottom:-4.8,top:4.8,near:.5,far:27});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.011;
    scene.add(sun,new T.HemisphereLight(0xfffbf2,0xa0b7cc,1.19));
    const rim=new T.DirectionalLight(0xffebca,.56);rim.position.set(-4,3,4);scene.add(rim);
    const still=new T.Group();scene.add(still);
    const surface=(geo,col,x,y,z,mat={})=>{
      const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:new T.Color(col).convertSRGBToLinear(),...mat}));o.position.set(x,y,z);o.receiveShadow=true;still.add(o);return o};
    const box=(w,h,d,c,x,y,z)=>surface(new T.BoxGeometry(w,h,d),c,x,y,z);

    const load=new T.TextureLoader();
    const backdrop=document.createElement('canvas');backdrop.width=4;backdrop.height=256;
    const bc=backdrop.getContext('2d'),blue=bc.createLinearGradient(0,0,0,256);
    blue.addColorStop(0,'#76c9f5');blue.addColorStop(.55,'#d8f4ff');blue.addColorStop(1,'#fff3d5');
    bc.fillStyle=blue;bc.fillRect(0,0,4,256);
    const gradient=new T.CanvasTexture(backdrop);gradient.encoding=T.sRGBEncoding;scene.background=gradient;
    for(let i=0;i<22;i++){
      const a=i*Math.PI/11;
      surface(new T.SphereGeometry(1,16,10).scale(12,3+2*Math.sin(4*a),11),0x729685,Math.cos(a)*40,-.7,Math.sin(a)*40);
    }
    const floor=surface(new T.PlaneGeometry(110,110),0x9aabb3,0,-.003,0);floor.rotation.x=-Math.PI/2;
    const map=load.load('env/t_asphalt.jpg',()=>{render()});map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(13,13);
    floor.material.map=map;map.encoding=T.sRGBEncoding;floor.material.color.set(0xacbbc3);
    for(let j=-3;j<=3;j++){
      box(.014,.003,34,0x464e57,j*4.8,-.002,0);box(34,.003,.014,0x464e57,0,-.002,j*4.8);
    }
    for(const z of [-2.1,2.1])box(9,.003,.095,0xffad18,-.5,.001,z);
    for(let i=-2;i<3;i++)box(.1,.002,.49,0xfffce1,2.38,.001,i*.81);
    const hanger=(x,z,angle)=>{
      const wall=new T.Group();wall.position.set(x,0,z);wall.rotation.y=angle;
      const add=(w,h,d,col,x,y,z)=>{const a=box(w,h,d,col,x,y,z);wall.add(a);return a};
      add(8,4.8,16,0xa3c6cc,-4,2.4,0);add(.09,1,16,0x154879,.04,.5,0);
      add(.12,3.45,9.2,0x18354b,.07,1.725,0);add(.13,.18,16.4,0xfab23b,.145,3.62,0);
      for(const s of [-1,1]){
        add(.12,3.48,1.6,0x4e7d96,.16,1.74,s*3.85);
        add(8.6,.16,8.45,0x2b5171,-4,5.36,s*4.11).rotation.x=s*.16;
        for(let j=0;j<4;j++)add(.1,.5,1.79,0xc2e9fa,.09,4.23,s*(.99+2*j));
      }
      const side=new T.Shape();side.moveTo(-8,0);side.lineTo(8,0);side.lineTo(0,1.3);
      const roof=surface(new T.ShapeGeometry(side),0x5381a3,.01,4.78,0);roof.rotation.y=Math.PI/2;wall.add(roof);still.add(wall);
    };
    hanger(-12,-6,0);hanger(-12,12,0);hanger(6,16,Math.PI/2);
    for(const z of [-22,22])box(78,.01,9,0x84ac49,0,0,z);
    for(const x of [-22,22])box(10,.01,40,0x84ac49,x,0,0);
    const pole=surface(new T.CylinderGeometry(.07,.10,5,16),0xa3bcc0,-6,2.5,-9);
    const sock=surface(new T.CylinderGeometry(.19,.33,1.8,20),0xff521c,-6,4.7,-9.85);sock.rotation.x=-1.76;
    for(let i=0;i<3;i++)surface(new T.CylinderGeometry(.285-.03*i,.30-.03*i,.19,20),0xfaf8e9,-6,4.79-i*.075,-9.35-i*.4).rotation.x=-1.76;
    // A soft contact pool keeps the tires visibly grounded even with a low sun.
    const c=document.createElement('canvas');c.width=c.height=128;
    const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(9,26,40,.9)');gr.addColorStop(.45,'rgba(9,26,40,.55)');gr.addColorStop(1,'rgba(9,26,40,0)');
    ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);
    const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
    function shadow(w,d,x,z){const mesh=new T.Mesh(new T.PlaneGeometry(w,d),contact);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.009,z);scene.add(mesh);return mesh}
    let id='',height=0,target=0,yaw=-.82,tilt=.19,zoom=1,drag=null,model=null,loadGroup=null,request=0;
    function render(){
      if(!model||request||document.hidden)return;
      request=requestAnimationFrame(()=>{
        request=0;
        const now=performance.now(),step=Math.min(.1,(now-(render.last||now-16))/650);
        render.last=now;
        height+=Math.sign(target-height)*Math.min(Math.abs(target-height),step);
        const dy=height*height*(3-2*height)*(id==='pip'?.51:.63);
        model.getObjectByName('lift').position.y=dy;loadGroup.position.y=dy;
        const wide=camera.aspect>1.05,d=(id==='pip'?5.22:4.33)*Math.max(wide?1.39:1.15,(id==='pip'?1.335:1.137)/camera.aspect)*zoom;
        const h=(id==='pip'?.98:.855)-(wide?.105:0);
        camera.position.set(Math.cos(yaw)*Math.cos(tilt)*d,h+Math.sin(tilt)*d,Math.sin(yaw)*Math.cos(tilt)*d);
        camera.lookAt(0,h,0);r.render(scene,camera);
        if(height!==target)render();
      });
    }
    function fit(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(innerWidth,innerHeight,false);render()}
    fit();window.addEventListener('resize',fit);document.addEventListener('visibilitychange',render);
    await GroundCrew.load();
    const make=GroundCrew.fleet(),place=(k,x,z,rot=0,s=1,y=0,parent=still)=>{
      const o=make(k);o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=rot;parent.add(o);return o};
    place('handcart',-3.5,-3.3,-.5);place('cart',-3.8,2.1,-1.4);place('bag',-3.8,2.1,0,.91,.253);place('jack',-3.65,3.5,-.1);
    for(const [x,z] of [[-3.2,-1.4],[-2.76,2.53],[2.7,2.43],[2.3,-3.7]])place('cone',x,z,0,2.58);
    place('chock',-2.3,-1.9,.5,1.28);
    for(const [x,z] of [[-4,0],[-5,-1.2],[-5.1,0]]){place('pallet',x,z);place('crate',x,z,0,.94,.23)}
    const rigs={};
    for(const name of ['pip','scoot']){
      const big=name==='pip',vehicle=place(name,big?-.51:-.62,0),goods=new T.Group(),cx=big?1.36:.41;
      still.add(goods);const s=big?1:.86;
      place('pallet',cx,0,0,s,big?.025:.003,goods);
      place('bag',cx,0,0,big?1.03:.84,big?.236:.184,goods);
      rigs[name]={vehicle,goods,pool:shadow(big?4.1:2.6,big?2.3:1.7,-.5,0),load:shadow(1.95,1.67,cx,0)};
    }
    function label(){lift.querySelector('b').textContent=target?t('Lower','Bajar'):t('Lift','Subir');lift.setAttribute('aria-pressed',String(Boolean(target)))}
    function select(name){
      id=name;target=height=0;label();zoom=1;tilt=.18;yaw=id==='pip'?-.69:-.72;
      for(const [key,rig] of Object.entries(rigs)){Object.values(rig).forEach(o=>o.visible=key===id);$(key).setAttribute('aria-pressed',String(key===id))}
      model=rigs[id].vehicle;loadGroup=rigs[id].goods;
      title.textContent=id==='pip'?t('Pip the forklift','Pip el montacargas'):t('Scoot the stacker','Scoot el apilador');
      render();
    }
    for(const name in rigs)$(name).onclick=()=>select(name);
    lift.disabled=false;lift.onclick=()=>{target=1-target;label();render()};
    canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,tilt};canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*.009;tilt=Math.max(.045,Math.min(.85,drag.tilt+(e.clientY-drag.y)*.005));render()};
    canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)lift.click();drag=null};
    canvas.onpointercancel=()=>drag=null;
    canvas.onwheel=e=>{zoom=Math.min(1.5,Math.max(.66,zoom+e.deltaY*.001));render()};
    canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=(e.key==='ArrowLeft'?-.18:.18);if(e.key===' ')lift.click();render()};
    select(q.get('crew')==='scoot'?'scoot':'pip');
  }catch(error){title.textContent=t('Unable to load the crew. Reload to try again.','Vuelve a cargar para ver el equipo.');console.error(error)}
})();
