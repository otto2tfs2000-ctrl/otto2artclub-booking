/* 吉祥物島過年外觀「年貨市集」：只有造型，動物的位置和動作都在 park.html，這裡不碰。
   立體模型（mascot-cny/*.glb）用 Meshy 做的；燈籠串、圍欄要配合動物的動線，用程式做 */
window.MascotCny=(()=>{const T=THREE,V='20261222b',C={};let L;
  const load=u=>C[u]||(C[u]=new Promise((ok,no)=>{if(!L){L=new T.GLTFLoader();L.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))))}
    L.load(u+'?v='+V,g=>{const b=new T.Box3().setFromObject(g.scene),c=b.getCenter(new T.Vector3());let m;g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh)m=o});
      const geo=m.geometry.clone().applyMatrix4(m.matrixWorld);geo.translate(-c.x,-b.min.y,-c.z);const map=m.material.map;map.encoding=T.LinearEncoding;
      ok({geo,h:b.max.y-b.min.y,mat:new T.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.22})})},undefined,no)}));
  /* 先放空的群組，模型載到才長出來；h＝高度 */
  const put=(n,h,x=0,z=0,ry=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;g.userData.cny=n;
    load(`mascot-cny/${n}.glb`).then(a=>{const m=new T.Mesh(a.geo,a.mat);m.scale.setScalar(h/a.h);m.castShadow=m.receiveShadow=true;g.add(m)}).catch(e=>console.warn('模型沒載到',n,e));return g};
  const hut=sg=>{const g=new T.Group();g.add(put('shop',3.5),sg);return g};
  const tree=s=>put('tree',2.9*s);
  /* 小熊的圍欄：奶油色矮牆＋木頭邊＋一圈三角旗（比原本的玻璃矮，看得到他） */
  function pen(H,R,{M,lam,CYL}){
    H.add(M(new T.CylinderGeometry(R,R,.34,32,1,true),lam('#f6ead0',{side:T.DoubleSide}),0,.2,0));
    const rim=M(new T.TorusGeometry(R,.06,8,40),lam('#b8743a'),0,.38,0);rim.rotation.x=Math.PI/2;H.add(rim);
    const col=['#d9483b','#f2c14e','#2f9c8a','#f7ecd2'];for(let i=0;i<24;i++){const a=i/24*6.283,s=new T.Shape();s.moveTo(-.15,0);s.lineTo(.15,0);s.lineTo(0,-.25);const f=M(new T.ShapeGeometry(s),lam(col[i%4],{side:T.DoubleSide}),Math.sin(a)*(R+.05),.36,Math.cos(a)*(R+.05));f.rotation.y=a;H.add(f)}}
  /* 後面一排燈籠串：木柱沿著島的後緣，中間垂下來 */
  function lanterns(g,{M,lam,CYL},rAt){const P=[198,222,246,270,294,318,342].map(d=>{const a=d*Math.PI/180,r=rAt(a)*.93;return new T.Vector3(Math.cos(a)*r,2.75,Math.sin(a)*r)});
    const wood=lam('#8b5e34'),red=/night=1/.test(location.search)?new T.MeshBasicMaterial({color:'#ff5a3a'}):lam('#e23c2e'),gold=lam('#e8b23c'),rope=lam('#6b4a2c');
    P.forEach(p=>{g.add(M(CYL(.07,.09,2.8,7),wood,p.x,1.4,p.z),M(new T.SphereGeometry(.13,10,8),gold,p.x,2.86,p.z))});
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],q=t=>a.clone().lerp(b,t).setY(2.72-Math.sin(t*Math.PI)*.5);
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(q)),10,.018,4),rope));
      [.25,.5,.75].forEach(t=>{const p=q(t),l=M(new T.SphereGeometry(.17,12,9),red,p.x,p.y-.24,p.z);l.scale.y=.86;g.add(l);
        [.12,-.15].forEach(y=>g.add(M(CYL(.075,.075,.05,9),gold,p.x,p.y-.24+y,p.z)));g.add(M(CYL(.03,.015,.16,5),gold,p.x,p.y-.5,p.z))})}}
  function market(g,k,rAt){lanterns(g,k,rAt);
    g.add(put('candy',1.85,4.5,-3.75,-.25),put('fish',1.8,-5.3,-1.75,.5),put('gifts',1.2,-1.95,-1.9,.25))   /* 避開摩卡躲的地方、小熊翹家會去的點 */}
  /* 天竺鼠立體版：模型本來沒有骨架，載入時自動裝 7 根（底、身體、頭、四隻腳）。
     步伐照走的距離算，踩地那隻腳跟地面一起往後，不會滑步；對角兩腳一組，跑快步伐變大 */
  const FEET={gabi:[[-.17,.26],[.17,.26],[-.24,-.23],[.24,-.23]],kabu:[[-.18,.27],[.18,.27],[-.3,-.27],[.3,-.27]],moka:[[-.17,.34],[.17,.34],[-.28,-.28],[.28,-.28]]};
  const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  function rig(a,id){const F=FEET[id],geo=a.geo,P=geo.attributes.position,n=P.count,I=new Uint16Array(n*4),W=new Float32Array(n*4);
    for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let f=0,fw=0;
      F.forEach(([fx,fz],j)=>{const w=(1-sm(.13,.27,Math.hypot(x-fx,z-fz)))*(1-sm(.05,.26,y));if(w>fw){fw=w;f=j}});
      const h=(1-fw)*sm(.02,.3,z)*sm(.12,.42,y);I.set([1,2,3+f,0],i*4);W.set([1-fw-h,h,fw,0],i*4)}
    geo.setAttribute('skinIndex',new T.BufferAttribute(I,4));geo.setAttribute('skinWeight',new T.BufferAttribute(W,4));
    const B=[...Array(7)].map(()=>new T.Bone()),at=[[0,0,0],[0,.22,-.05],[0,.28,.2],...F.map(([x,z])=>[x,.04,z])];   /* 頭掛在身體上，位置是相對的 */
    B.forEach((o,i)=>{o.position.set(...at[i]);if(i)B[i===2?1:0].add(o)});
    const mat=a.mat.clone();mat.skinning=true;const m=new T.SkinnedMesh(geo,mat);m.add(B[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(B));m.frustumCulled=false;m.raycast=()=>{};   /* 點牠還是由原本的身體接 */
    m.userData.cnyRig={B,at};return m}
  function pet(g,id){const w=new T.Group();g.userData.cny3d=w;w.visible=false;g.add(w);
    load(`pets3d/${id}-lite.glb`).then(a=>{const m=rig(a,id);m.castShadow=true;w.add(m);w.visible=true;
      const z=g.userData.zzz;g.children.forEach(c=>{if(c!==w&&c!==z)c.visible=false});Object.assign(w.userData,{ok:1,B:m.userData.cnyRig.B,at:m.userData.cnyRig.at,ph:0,go:0,sp:0,hx:0,hy:0,sy:1,t0:id.charCodeAt(0)*9})}).catch(e=>console.warn('天竺鼠模型沒載到，先用原本的',id,e))}
  function petTick(p,dt,now){const g=p.g,w=g.userData.cny3d;if(!w||!w.userData.ok||!(dt>0))return;
    const e=p.id==='gabi'&&MI.elf;if(e&&e.userData.f3&&!e.userData.ny&&window.NYRoom)NYRoom.lab().dressUp(e,'elf');   /* 彩繪精靈換過年裝（和過年小屋同一套） */
    const u=w.userData,{B,at}=u,v=u.v=u.v||g.position.clone(),d=Math.hypot(g.position.x-v.x,g.position.z-v.z)/g.scale.x,k=Math.min(1,dt*9),jump=d>1;v.copy(g.position);
    const speed=jump?0:d/dt,walk=speed>.15,a=p.cur||{},eat=a.eat!==undefined,q=!!p.sleeping,air=p.hop>0;
    u.sp+=((walk?speed:0)-u.sp)*k;u.go+=((walk&&!air?1:0)-u.go)*k;
    const A=.085+Math.min(1,u.sp/3.5)*.085;if(!jump)u.ph+=d/(A*4);   /* 一個循環走 4A：踩地半圈、抬腳半圈 */
    const run=sm(1.6,3,u.sp),t=now/1000+u.t0,two=u.ph*Math.PI*2;
    for(let i=0;i<4;i++){const off=run>.5?(i<2?0:.5):(i===0||i===3?0:.5),c=((u.ph+off+(i%2)*.06*run)%1+1)%1,st=c<.5,z=st?A-c*4*A:-A+(c-.5)*4*A,y=st?0:Math.sin((c-.5)*2*Math.PI)*(.07+.03*run),b=B[3+i],o=at[3+i];
      b.position.set(o[0],o[1]+y*u.go+(air?.02:0),o[2]+z*u.go+(air?(i<2?.07:-.07):0));b.rotation.x=(st?0:.5*Math.cos((c-.5)*2*Math.PI))*u.go}
    u.sy+=((q?.84:1)-u.sy)*k;const br=Math.sin(t*(q?1.6:2.6))*(q?.02:.011);
    B[1].position.y=at[1][1]*u.sy+u.go*(.045+Math.abs(Math.sin(two))*.02);
    B[1].scale.set(1+(1-u.sy)*.4-br*.4,u.sy+br,1);
    B[1].rotation.set((run*Math.sin(two)*.09+(eat?.07:0)),u.go*Math.sin(two)*.05*(1-run),u.go*Math.cos(two)*.05*(1-run));
    /* 頭：走路跟著點、停下來左右張望聞一聞、吃東西低頭嚼、睡覺趴下 */
    const hx=q?.2:eat?.22+Math.sin(now/70)*.06:u.go*Math.sin(two*2)*.05+(1-u.go)*(Math.sin(t*9)*.018*(Math.sin(t*.9)>.2?1:0)-.02),hy=q||eat||walk?0:Math.sin(t*.55)*.26*sm(-.2,.5,Math.sin(t*.31));
    u.hx+=(hx-u.hx)*Math.min(1,dt*14);u.hy+=(hy-u.hy)*Math.min(1,dt*4);B[2].rotation.set(u.hx,u.hy,0)}
  return{hut,tree,pen,market,pet,petTick}})();
