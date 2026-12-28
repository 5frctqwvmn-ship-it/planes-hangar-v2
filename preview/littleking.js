// Little King. Builder coordinates are feet aft of the spinner, up, and starboard.
// One shared atlas keeps the asymmetrical markings on the skin as the parts move.
window.KingAirframe=(()=>{
  const C=8.5, X=x=>C-x, green=0x006e30;
  let atlas;
  function paint(T){
    if(atlas)return atlas;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
    const g=canvas.getContext('2d'),white='#fffcf1',gold='#ffbe46',edge='#014628';
    g.fillStyle='#006e30';g.fillRect(0,0,1024,1024);
    const mark=(x,y,w,h,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);fn();g.restore()};
    function clover(){
      g.fillStyle=white;
      g.fill(new Path2D('M-5 -8Q7 42 -19 85L-4 86Q14 56 5 -8Z'));
      for(const a of [-1.75,0,1.75]){
        mark(0,1,1,1,a,()=>{
          g.beginPath();g.moveTo(-1,9);
          g.bezierCurveTo(-68,-43,-25,-99,0,-66);
          g.bezierCurveTo(26,-99,67,-43,1,9);g.fill();
        });
      }
    }
    function numeral(){
      const path=new Path2D('M-53 -28L-34 -46H-20V45H-34V-27L-53 -11Z M18 -46H42V9H52V23H42V45H27V23H-10V8Z M27 -30L6 9H27Z');
      g.transform(1,0,-.18,1,0,0);g.lineJoin='round';g.fillStyle='#075731';g.strokeStyle=gold;
      g.lineWidth=3.4;g.fill(path,'evenodd');g.stroke(path);
    }
    function checks(len,w){
      g.fillStyle=white;g.fillRect(0,0,len,w);
      g.fillStyle='#eaa136';
      for(let i=0;i<len/w;i++){
        g.beginPath();g.moveTo(w*i,w*.5);g.lineTo(w*(i+.5),0);g.lineTo(w*(i+1),w*.5);
        g.lineTo(w*(i+.5),w);g.fill();
      }
    }
    for(const side of [0,1]){
      mark(side?1000:24,side*200,side?-1:1,1,0,()=>{
        // Side lettering has its own orientation on each half of the fuselage.
        mark(16.55*42,109,.92,.63,.05,clover);
        mark(16.55*42,107,side?-1:1,1,0,()=>{
          mark(0,0,.89,.75,-.08,numeral);
          g.fillStyle=gold;g.font='italic 900 17px sans-serif';g.textAlign='center';
          g.fillText('LITTLE KING',side?119:-119,0,106);
          g.font='bold 10px sans-serif';g.fillText('IRELAND',side?119:-119,14);
        });
      });
    }
    // Seen from above with the nose up. Left wing carries 14, right carries the clover.
    mark(132,503,1.02,.96,0,numeral);
    mark(886,503,.73,.63,0,clover);
    for(const sign of [-1,1]){
      mark(512,0,sign,1,0,()=>{
        g.beginPath();g.moveTo(95,587);g.lineTo(95,542);g.lineTo(306,531);
        g.lineTo(306,567);g.moveTo(306,531);g.lineTo(448,524);g.lineTo(448,558);
        g.strokeStyle=edge;g.lineWidth=2;g.stroke();
        g.translate(0,-2);g.strokeStyle='#62b980';g.lineWidth=1;g.stroke();
      });
    }
    for(const side of [0,1]){
      mark(side?930:94,646,side?-1:1,1,0,()=>{
        g.save();g.beginPath();g.moveTo(167,0);g.lineTo(228,0);g.lineTo(311,181);g.lineTo(193,181);g.closePath();g.clip();
        mark(230,-1,1,1,1.39,()=>checks(185,53));g.restore();
        mark(154,112,side?-1:1,1,.02,()=>{
          g.fillStyle='#102f29';g.fillRect(-53,-20,106,18);
          g.fillStyle=gold;g.font='italic 900 14px sans-serif';g.textAlign='center';
          g.fillText('AIR RACER',0,-6,99);g.fillText('AERO TEAM',0,13,95);
        });
      });
    }
    for(const sign of [-1,1])mark(512,943,sign,1,-.062*sign,()=>checks(459,47));
    atlas=new T.CanvasTexture(canvas);atlas.encoding=T.sRGBEncoding;
    return atlas;
  }
  // The windshield and animated eyes share the crown's surface equation.
  function crown(K){
    const x=[8.2,9.0,10.2,11.1,12.6,15,18.5,22.8];
    const top=K.curve(x,[5.45,5.84,7.06,7.35,7.27,6.71,5.83,4.9]);
    const width=K.curve(x,[1.37,1.52,1.53,1.52,1.46,1.21,.8,.08]);
    return t=>[5.02-.025*(t-8.2),width(t),top(t)-5.02+.025*(t-8.2),.1,2.7,2];
  }
  function pane(K,scale,lift){
    const section=crown(K);
    return K.surf((u,v)=>{
      const a=(1-2*u)*scale,t=.5+(v-.5)*scale;
      const x=8.88+1.47*t+(.95-.32*t)*a*a;
      const [y,w,h]=section(x),angle=a*(1.15-.21*t);
      return [x,y+(h+lift)*K.sp(Math.cos(angle),2.7),(w+lift)*K.sp(Math.sin(angle),2.7)];
    },0,1,32,0,1,12,()=>[1,1,0]);
  }
  function eyes(T,bkKit,mat,scale){
    const g=pane(bkKit(T,X),Math.min(1.11,Math.max(.48,scale)),.045);
    const m=new T.Mesh(g.scale(.3048,.3048,.3048),mat);m.userData.decal=true;m.receiveShadow=true;return m;
  }
  function build(T,bkKit,hvKit,nose,lod){
    const root=new T.Group();root.name='littleking';
    const K=bkKit(T,X),H=hvKit(T,K,X,lod),{put,loft,n,foil,M,D,L}=H,pi=Math.PI;
    const grp=nm=>{const g=new T.Group();g.name=nm;root.add(g);return g};
    const body=grp('body'),wing=grp('wing'),gear=grp('gear'),cab=grp('cab'),prop=grp('prop'),tail=grp('tail');
    const skin=M(green,.32,.21), art=D?M(0xffffff,.32,.21,{map:paint(T)}):skin;
    const black=H.keep(M(0x161721,.46,.12)),dark=H.keep(M(0x03271a,.6,.05)),alloy=H.keep(M(0xc0c5c6,.27,.46));
    const gold=H.keep(M(0xffbd31,.32,.22));
    const wrap=(group,geo,uv)=>{
      const {position:p,uv:t}=geo.attributes;
      if(D)for(let i=0;i<p.count;i++){
        const [u,v]=uv(C-p.getX(i),p.getY(i),p.getZ(i));
        t.setXY(i,u/1024,1-v/1024);
      }
      put(group,geo,art);
    };
    const xs=[1.26,2,3.5,6,9,12,16,19,21.9,22.8];
    const bottom=K.curve(xs,[3.48,3.0,2.65,2.37,2.25,2.38,2.94,3.6,4.08,4.4]);
    const top=K.curve(xs,[4.78,5,5.21,5.49,5.63,5.65,5.7,5.29,4.91,4.66]);
    const width=K.curve(xs,[.83,1.38,1.63,1.76,1.79,1.62,1.19,.83,.43,.02]);
    const sec=x=>{const y=4.13+.029*(x-6),e=nose(x-1.26,.59,2)*nose(22.81-x,.42,2);
      return [y,width(x)*e,(top(x)-y)*e,(y-bottom(x))*e,2.45,2.28]};
    const cs=crown(K);
    for(const s of [-1,1]){
      const tex=(x,y)=>[s<0?24+x*42:1000-x*42,(s<0?0:200)+(8-y)*32];
      wrap(body,loft(sec,1.26,22.8,n(64,10),s<0?-pi:0,s<0?0:pi,n(22,6),{ease:2}),tex);
      // The dorsal spine fades into the taper instead of ending in a second canopy.
      wrap(cab,loft(cs,8.2,22.79,n(52,10),s<0?-1.74:0,s<0?0:1.74,n(18,4),{ease:1}),tex);
      if(D){
        const window=K.surf((a,b)=>{
          const x=10.97+a*.17+(1.53-1.2*a)*b,angle=s*(.91+.47*a);
          const [y,w,h]=cs(x);
          return [x,y+(h+.024)*K.sp(Math.cos(angle),2.7),(w+.024)*K.sp(Math.sin(angle),2.7)];
        },0,1,9,0,1,8,()=>[0,0,s]);
        put(cab,window,H.keep(M(0x99b0bb,.22,.28)));
      }
      const cheek=x=>[4.15,.68*nose(x-1.72,.44,2)*nose(7.2-x,4.15,1.7),.72*nose(x-1.72,.52,2)*nose(7.2-x,4.15,1.7),.61*nose(x-1.72,.4,2)*nose(7.2-x,4.15,1.7),2.6,2.5];
      put(body,loft(cheek,1.72,7.2,n(20,5),0,2*pi,n(18,5),{zc:s*1.37,ease:2}),skin);
      if(D)put(body,H.at(new T.SphereGeometry(1,16,10).scale(.19,.27,.41),1.87,4.13,s*1.37),dark);
      const st=[[6.32,3.81,.2,6.05,.156],[6.4,3.85,1.5,5.96,.155],[6.81,3.93,9.8,4.57,.136],[7.08,3.99,14.25,3.69,.13],[7.24,4,14.58,3.34,.108],[7.56,4.02,14.72,2.61,.001]].map(([x,y,z,...r])=>[x,y,z*s,...r]);
      wrap(wing,foil(st,[0,1,0],1,0,1,n(20,5),n(20,5)),(x,y,z)=>[512+32*z,417+31*(x-6)]);
      put(wing,foil(st,[0,1,0],-1,0,1,n(14,5),n(15,5)),skin);
      const tp=[[18.3,4.76,0,4.15,.105],[18.6,4.76,4.81*s,3.22,.132],[18.87,4.76,5.22*s,2.84,.128],[19.48,4.76,5.4*s,1.94,.002]];
      for(const side of [-1,1])wrap(tail,foil(tp,[0,1,0],side,0,1,n(12,4),n(12,3)),(x,y,z)=>[512+84*z,845+(x-18)*35]);
      const fin=[[17.95,4.54,0,4.75,.11],[18.9,5.79,0,3.75,.12],[20.1,8.3,0,2.17,.135],[20.49,8.64,0,1.59,.12],[20.81,8.77,0,1,.002]];
      wrap(tail,foil(fin,[0,0,1],s,0,1,n(17,5),n(16,4)),(x,y)=>[s<0?94+(x-17)*51:930-(x-17)*51,646+(9-y)*36]);
      // Wide molded spats with visible metal axle ends and a narrow exposed tread.
      H.tube(gear,skin,[7.24,3.56,s*1.21],[6.7,.94,s*3.7],.59,.295,n(14,6));
      put(gear,loft(x=>{const f=nose(x-5.34,.83,2.55)*nose(8.67-x,2.06,2);return [.85,.67*f,.76*f,.71*f,2.45,3]},5.34,8.67,n(16,6),0,2*pi,n(20,6),{zc:3.7*s,ease:2}),skin);
      if(D){H.tube(gear,alloy,[6.54,.63,s*4.27],[6.54,.63,s*4.39],.12,.12,14);H.wheel(gear,.56,.42,6.54,.56,s*3.7,black,alloy)}
    }
    if(!L)put(cab,pane(K,.92,.02),H.glass(),'glass');
    H.tube(gear,skin,[21.21,4.46,0],[21.34,3.84,0],.32,.21,8,'gear-t');
    H.wheel(gear,.38,.35,21.38,3.69,0,skin,alloy,'gear-t');
    const hy=4.13;
    put(prop,H.lathe(x=>.635*nose(x,.86,2),0,.88,n(12,4),hy,0,n(24,6)),skin,'prop');
    H.tube(prop,black,[.84,hy,0],[1.65,hy,0],.65,.65,n(24,7),'prop');
    for(const s of [-1,1]){
      const blade=(a,b,mat)=>put(prop,K.surf((t,v)=>{
        const e=nose(t-.42,1.32,2)*nose(3.86-t,2.2,1.72);
        return [1.18+e*.113*Math.cos(v),hy+s*t,s*e*.39*Math.sin(v)];
      },a,b,n(11,3),0,2*pi,n(12,5),(p,t,v)=>[-Math.cos(v),0,s*Math.sin(v)]),mat,'prop');
      blade(.42,3.53,black);blade(3.53,3.86,gold);
    }
    K.done();return root;
  }
  return {build,eyes};
})();
