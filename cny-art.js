/* 作品小屋過年版：套在 art.html 上面的佈置。島的地形、大家房子的位置和作品完全不動，只加東西、只換會飛的和會站的。
   用到 art.html 的 scene、makeHouse、bigTree…；要在 art.html 的主程式之後、safeStart 之前呼叫 CnyArt()。
   先載入：newyear-room.js、island-items.js、cny-props.js、cny-folk.js、cny-godfly.js。
   12/28 正式換：art.html 關掉聖誕（XDECO、XMAS）、ANIGHT 不再綁 XDECO，再加這一行呼叫；cny-art-sketch.html 就是照這樣改的 */
/* 春聯＋福字貼圖五種（小鎮全景 cny-28.html 也用） */
window.CnyCouplets=(T,dark)=>[['新春大吉','花開富貴','滿堂歡喜'],['五福臨門','筆下生花','彩色人生'],['歡喜過年','畫裡有春','家中有福'],['年年有餘','平安如意','萬事順心'],['春回大地','一筆一畫','都是好年']].map(([h,r,l])=>{const c=Object.assign(document.createElement('canvas'),{width:300,height:360}),x=c.getContext('2d');
  const strip=(X,Y,W,H,t,v)=>{x.fillStyle='#c62f25';x.fillRect(X,Y,W,H);x.strokeStyle='#f0c05a';x.lineWidth=4;x.strokeRect(X+3,Y+3,W-6,H-6);x.fillStyle='#ffe3a0';x.font='900 '+(v?40:42)+'px "Otto Play","PingFang TC",sans-serif';x.textAlign='center';x.textBaseline='middle';[...t].forEach((s,i)=>v?x.fillText(s,X+W/2,Y+H*(i+.5)/4+3):x.fillText(s,X+W*(i+.5)/4,Y+H/2+3))};
  strip(52,8,196,58,h,0);strip(4,82,56,236,l,1);strip(240,82,56,236,r,1);x.save();x.translate(150,186);x.rotate(Math.PI/4);x.fillStyle='#c62f25';x.fillRect(-44,-44,88,88);x.strokeStyle='#f0c05a';x.lineWidth=5;x.strokeRect(-40,-40,80,80);x.restore();x.fillStyle='#ffe3a0';x.font='900 66px "Otto Play","PingFang TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('福',150,190);
  const t=new T.CanvasTexture(c);t.anisotropy=4;return new T.MeshBasicMaterial({map:t,transparent:true,color:dark?0xe8dcd4:0xffffff})});
/* 畫面後面的煙火：host 裡最底層放一張畫布，回傳每一格要呼叫的 tick；show() 是 false 時不畫 */
window.CnyFireworks=(host,show)=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.prepend(c);let fw=[],nx=0;
  return(dt,t)=>{const w=innerWidth,h=innerHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h}x.clearRect(0,0,w,h);if(!show())return;
    if(t>nx){nx=t+800+Math.random()*1100;const X=w*(.3+Math.random()*.66),Y=h*(.12+Math.random()*.2),C=['#ffd36b','#ff7d6b','#8fe0c8','#ffb3c8','#ffe9b0'][Math.random()*5|0],r=44+Math.random()*34;for(let k=0;k<2;k++)for(let i=0;i<26;i++)fw.push({x:X,y:Y,a:i/26*6.283,r:r*(k?.55:1),t,c:k?'#fff1c4':C})}
    fw=fw.filter(p=>{const q=(t-p.t)/1500;if(q>1)return false;const e=1-Math.pow(1-Math.max(0,q),3);x.globalAlpha=1-q*q;x.strokeStyle=p.c;x.lineWidth=2;x.beginPath();[Math.max(0,e-.13),e].forEach((v,i)=>x[i?'lineTo':'moveTo'](p.x+Math.cos(p.a)*p.r*v,p.y+Math.sin(p.a)*p.r*v+q*q*14));x.stroke();return true});x.globalAlpha=1}};
window.CnyArt=()=>{const T=THREE,PI=Math.PI,L=NYRoom.lab(),{kit,cyl,sph,tor,rbox}=L,RD=0xd23a2c,GD=0xf0b94a,N0={line:0};let IT=null,gf=null;const tick=[];
/* 一盞燈籠（半徑 1）；全部燈籠共用同一份形狀和材質 */
const lampG=(()=>{const g=kit(0).a(sph(1,16,12),RD,0,0,0,{s:[1,.86,1],b:0xf0683c,line:0}).a(cyl(.5,.5,.18,14),GD,0,.82,0,N0).a(cyl(.5,.5,.18,14),GD,0,-.82,0,N0).a(cyl(.1,.2,.7,8),GD,0,-1.2,0,N0).done();return g.children[0].geometry})();
const lampM=ANIGHT?new T.MeshBasicMaterial({vertexColors:true,color:0xffe0c8}):new T.MeshLambertMaterial({vertexColors:true,emissive:0x7a1c10,emissiveIntensity:.5}),decoM=new T.MeshLambertMaterial({vertexColors:true});
const many=(list,par)=>{const m=new T.InstancedMesh(lampG,lampM,list.length),o=new T.Object3D();list.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;par.add(m);return m};
/* ── 每間房子：春聯、福字、屋簷燈籠、門口一盆年桔、一串鞭炮 ── */
const CP=CnyCouplets(T,ANIGHT);
const cpG=new T.PlaneGeometry(.5,.6),decoG=(()=>{const k=kit(0);   /* 原點＝一樓正面中央的地板 */
  k.a(cyl(.1,.075,.13,12),0x3f7f9a,.21,.06,.13,N0).a(sph(.13,12,9),0x3f7a45,.21,.25,.13,{s:[1,1.1,1],line:0});for(let i=0;i<9;i++){const a=i*2.4,y=.17+i*.02;k.a(sph(.03,7,5),0xf39a2c,.21+Math.cos(a)*.12,y,.13+Math.sin(a)*.12,N0)}
  k.a(rbox(.96,.03,.05,.01),GD,0,.67,.06,N0);for(let i=0;i<8;i++)k.a(cyl(.022,.022,.055,6),i%2?0xc62f25:0xe0523c,-.47+(i%2?.02:-.02),.58-i*.05,.05,{r:[0,0,i%2?.5:-.5],line:0});return k.done().children[0].geometry})();
const lg=[[-.36,.56,.12,.085],[0,.6,.12,.07],[.36,.56,.12,.085]],make=makeHouse;
makeHouse=(m,i)=>{const g=make(m,i),wing=normStyle(m.style,i)==='wing',d=new T.Group();d.position.set(wing?-.47:0,.26,wing?.71:.41);const c=new T.Mesh(cpG,CP[i%CP.length]);c.position.set(-.21,.22,.035);d.add(c,new T.Mesh(decoG,decoM));
  many(lg,d);
  /* 屋頂兩邊各一盞大的，高的房子每兩層再掛一對，整座島看的時候也看得到紅紅的 */
  const u=g.userData,hi=[];for(let y=(u.topY||1)-.06,s=.2;y>1.1||!hi.length;y-=1.45,s=.15)[-1,1].forEach(k=>hi.push([(u.ox||0)+k*.64,y,(u.oz||0)+.46,s]));many(hi,g);g.add(d);return g};
/* ── 感恩節的長桌牆收起來 ── */
buildDinnerWall=()=>{};document.head.insertAdjacentHTML('beforeend','<style>#alDinner{display:none!important}</style>');
/* ── 大樹掛滿燈籠、廣場圍一圈燈籠串、擺幾攤 ── */
const tree=buildBigTree;buildBigTree=()=>{tree();
  /* 樹冠外面掛一圈一圈的大燈籠：從樹心往外打一條線，掛在最外層葉子的表面 */
  bigTree.updateMatrixWorld(true);const leafs=bigTree.children.filter(o=>o.isMesh&&o.material.visible!==false&&o.geometry.type!=='CylinderGeometry'&&o.position.y>4),ray=new T.Raycaster(),out=[];
  [[6.6,9,.46],[8.2,10,.5],[9.8,8,.46],[11.2,5,.42]].forEach(([y,n,s],j)=>{for(let i=0;i<n;i++){const a=(i+j*.5)/n*PI*2,d=new T.Vector3(Math.cos(a),0,Math.sin(a)),o=bigTree.localToWorld(new T.Vector3(0,y,0)).addScaledVector(d,14);ray.set(o,d.clone().negate());const h=ray.intersectObjects(leafs,false)[0];if(h&&h.distance<12.5){const p=bigTree.worldToLocal(h.point.clone().addScaledVector(d,s*.8));out.push([p.x,p.y,p.z,s])}}});many(out,bigTree);
  lanterns.forEach((g,i)=>{const b=g.children[1];b.geometry=lampG;b.material=lampM;b.scale.setScalar(i%3?.42:.54);b.position.y-=.3});
  const R=6.5,H=3.6,n=9,list=[],k=kit(0),y0=a=>heightAt(Math.cos(a)*R,Math.sin(a)*R);
  for(let i=0;i<n;i++){const a=i/n*PI*2+.35,b=(i+1)/n*PI*2+.35,A=new T.Vector3(Math.cos(a)*R,y0(a)+H,Math.sin(a)*R),B=new T.Vector3(Math.cos(b)*R,y0(b)+H,Math.sin(b)*R);
    k.a(cyl(.07,.09,H+.5,8),0xb8392f,A.x,A.y-H/2,A.z,N0).a(sph(.14,10,8),GD,A.x,A.y+.1,A.z,N0);const at=u=>A.clone().lerp(B,u).setY(A.y+(B.y-A.y)*u-Math.sin(u*PI)*.75);
    k.a(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(at)),12,.025,5),0x7a3a28,0,0,0,N0);for(let j=1;j<5;j++){const p=at(j/5);list.push([p.x,p.y-.4,p.z,j%2?.38:.32])}}
  const poles=new T.Mesh(k.done().children[0].geometry,decoM);poles.castShadow=true;scene.add(poles);many(list,scene)};
/* 島上的白花樹換成粉紅梅花 */
const lp=lpTree,PK3=['#f2a3b3','#f7bcc6','#e98fa4'];lpTree=(x,z,s,kind,seed)=>{const g=lp(x,z,s,kind,seed);if(kind==='blossom')g.children.filter(o=>o.isMesh).slice(-3).forEach((o,i)=>{o.material=o.material.clone();o.material.color.set(PK3[i])});return g};
/* 找一塊空地：離房子、畫家、畫架都夠遠 */
const used=[],free=(r0,r1,gap,near)=>{let best=null,bd=1e9;for(let r=r0;r<=r1;r+=.4)for(let a=0;a<6.28;a+=.1){const x=Math.cos(a)*r,z=Math.sin(a)*r,far=(q,d)=>Math.hypot(q.x-x,q.z-z)>d;if(!HSPOTS.every(q=>far(q,gap+.3))||!onIsland(x,z,.9)||pathDist(x,z)<1||!ESPOTS.every(q=>far({x:q[0],z:q[1]},gap))||!artists.every(q=>far(q.position,gap))||!used.every(q=>far(q,gap+1))||!PONDS.every(q=>far(q,q.r+.8))||!TREEPOS.every(q=>far(q,gap-.2)))continue;const d=Math.hypot(near.x-x,near.z-z);if(d<bd){bd=d;best={x,z}}}if(best)used.push(best);return best};
const folk=buildAnimals;buildAnimals=()=>{folk();IT=IslandItems(L,120);
  /* 市集：靠近大樹一圈 */
  [['lstall',1],['candy',2.6],['cstall',4.1],['tea',5.4]].slice(0,LOWMEM?2:4).forEach(([id,a])=>{const p=free(3.4,11,1.2,{x:Math.cos(a)*5,z:Math.sin(a)*5});if(!p)return;const g=IT.ITEMS[id].make();g.name='stall';g.scale.setScalar(1.25);g.position.set(p.x,heightAt(p.x,p.z),p.z);g.rotation.y=Math.atan2(p.x,p.z);scene.add(g)});
  /* 雪人的位置換成大熊的貔貅，湖邊再一隻 */
  const gl=new T.GLTFLoader();gl.setDRACOLoader(new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'));
  const a=PIER_A-.15,rr=outline(a)*.66,P=PONDS[1];[['blue',{x:Math.cos(a)*rr,z:Math.sin(a)*rr},2],['orange',free(15,19.5,1.6,{x:P.x+5,z:P.z+6}),2.6]].slice(0,LOWMEM?1:2).forEach(([id,p,h],n)=>p&&gl.load(`nian3d/gacha-${id}.glb`,o=>{const m=o.scene;
    m.traverse(q=>{if(q.isMesh){q.castShadow=true;if(q.material.map){q.material.map.encoding=T.LinearEncoding;q.material.emissive=new T.Color(0xffd9a8);q.material.emissiveMap=q.material.map;q.material.emissiveIntensity=ANIGHT?.4:.14;q.material.needsUpdate=true}}});
    const b=new T.Box3().setFromObject(m),s=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),g=new T.Group(),y=heightAt(p.x,p.z);m.position.set(-c.x,-b.min.y,-c.z);g.add(m);g.scale.setScalar(s);g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(p.x,p.z);scene.add(g);
    const st={hop:0};m.traverse(q=>{if(q.isMesh){q.userData.nian=st;picks.push(q)}});tick.push((dt,now)=>{st.hop=Math.max(0,st.hop-dt);const u=now/1000+n*2,j=st.hop?Math.abs(Math.sin(st.hop*7))*.7:Math.max(0,Math.sin(u*.9)-.8)*.8;g.position.y=y+j;g.scale.set(s*(1+j*.04),s*(1+Math.sin(u*2)*.012),s*(1+j*.04));g.rotation.z=st.hop?Math.sin(st.hop*9)*.1:0})},undefined,e=>console.warn('貔貅沒載到',e)));
  /* 財神爺（代替雪橇） */
  gf=CnyGodFly(L,scene,camera,{R:renderer});gf.night(ANIGHT);
  if(ANIGHT){scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity*=.74;if(o.isDirectionalLight)o.intensity*=.62});const w=new T.PointLight(0xffa860,1.1,26,1.6);w.position.set(0,6,0);scene.add(w);skyLamps();fireworks()}};   /* 晚上暗一點、廣場暖一點，燈籠才亮 */
/* ── 晚上：天燈慢慢往上飄、島後面放煙火（拿掉極光） ── */
function skyLamps(){const N=26,g=new T.CylinderGeometry(.42,.3,.8,8,1),col=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)/.8+.5;col.push(1,.86-.34*u,.5-.3*u)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false}),N),o=new T.Object3D(),q=[...Array(N)].map((_,i)=>{const a=i*2.4,r=9+(i*7.3)%24;return{x:Math.cos(a)*r,z:Math.sin(a)*r,y:(i*5.7)%30,v:.35+(i%5)*.08,s:.8+(i%4)*.15}});m.frustumCulled=false;scene.add(m);
  tick.push((dt,now)=>{q.forEach((l,i)=>{l.y=(l.y+l.v*dt)%30;const e=Math.min(1,l.y/3,(30-l.y)/4);o.position.set(l.x+Math.sin(now/3000+i)*.8,l.y+3,l.z+Math.cos(now/3600+i)*.6);o.rotation.z=Math.sin(now/1500+i)*.07;o.scale.setScalar(Math.max(.001,l.s*e));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true})}
function fireworks(){document.body.classList.remove('xnite');tick.push(CnyFireworks($('stage'),()=>!focus))}
/* ── 每一格；點到財神爺、貔貅 ── */
aSantaTick=(dt,now)=>{tick.forEach(f=>f(dt,now));if(gf){gf.tick(dt,now);if(focus||!$('modal').hidden)gf.root.visible=false}};   /* 看房子、開視窗時財神爺先躲起來 */
const pick0=pick;pick=e=>{if(gf&&!focus&&gf.hit(e.clientX,e.clientY)){if(!gf.busy)ANIGHT?gf.give(()=>toast('財神爺送你一包紅包，恭喜發財！')):toast('財神爺：晚上再來找我，發紅包喔！');gf.pause(2.5);return{cny:1}}const u=pick0(e);if(u&&u.nian){u.nian.hop=1.3;toast('貔貅：發、財、旺！新年快樂');return{cny:1}}return u};
return{god:()=>gf}};
