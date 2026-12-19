/* 吉祥物島過年外觀「年貨市集」：只有造型，動物的位置和動作都在 park.html，這裡不碰。
   立體模型（mascot-cny/*.glb）用 Meshy 做的；燈籠串、圍欄要配合動物的動線，用程式做 */
window.MascotCny=(()=>{const T=THREE,V='20261219a',C={};let L;
  const load=u=>C[u]||(C[u]=new Promise((ok,no)=>{if(!L){L=new T.GLTFLoader();L.setDRACOLoader(new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))}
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
  /* 天竺鼠立體版：模型是一整隻，走路左右搖、吃東西點頭、睡覺趴扁 */
  function pet(g,id){const w=new T.Group();g.userData.cny3d=w;w.visible=false;g.add(w);
    load(`pets3d/${id}-lite.glb`).then(a=>{const m=new T.Mesh(a.geo,a.mat);m.scale.setScalar(.98/a.h);m.castShadow=true;w.add(m);w.visible=true;
      const z=g.userData.zzz;g.children.forEach(c=>{if(c!==w&&c!==z)c.visible=false});w.userData.ok=1}).catch(e=>console.warn('天竺鼠模型沒載到，先用原本的',id,e))}
  function petTick(p,dt,now){const g=p.g,w=g.userData.cny3d;if(!w||!w.userData.ok)return;
    const e=p.id==='gabi'&&MI.elf;if(e&&e.userData.f3&&!e.userData.ny&&window.NYRoom)NYRoom.lab().dressUp(e,'elf');   /* 彩繪精靈換過年裝（和過年小屋同一套） */
    const u=w.userData,v=u.v=u.v||g.position.clone(),mv=Math.hypot(g.position.x-v.x,g.position.z-v.z)>dt*.2,a=p.cur||{},k=Math.min(1,dt*10);v.copy(g.position);
    const eat=a.eat!==undefined,q=p.sleeping;
    w.rotation.z+=((mv?Math.sin(now/85)*.09:0)-w.rotation.z)*k;
    w.rotation.x+=((eat?.13+Math.sin(now/90)*.07:mv?Math.sin(now/85+1)*.04:0)-w.rotation.x)*k;
    const sy=q?.8+Math.sin(now/700)*.02:1+Math.sin(now/420)*.012;w.scale.y+=(sy-w.scale.y)*k;w.scale.x=w.scale.z=1+(1-w.scale.y)*.35}
  return{hut,tree,pen,market,pet,petTick}})();
