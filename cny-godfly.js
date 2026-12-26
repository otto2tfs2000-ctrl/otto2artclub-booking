/* 財神爺騎雲：過年版的「聖誕老公公雪橇」。永遠飛在鏡頭前面的天空（不管鏡頭轉到哪都看得到），點到會停下來撒紅包。
   只管畫面；有沒有得領、領到什麼由頁面決定（12/28 接原本伺服器的 /gacha/sled，規則、機率、每晚次數不變）。
   雲是 CnyCloud，在 island-items.js，要先載入。
   用法：const gf=CnyGodFly(NYRoom.lab(),scene,cam,{R})；每一幀 gf.tick(dt,t)；gf.hit(x,y) 點到了嗎；gf.give(落地後做什麼)；gf.night(n) */
window.CnyGodFly=(L,sc,cam,{R,who:WHO,y:Y=.39,gap=[18,14],first=8,skip}={})=>{const T=THREE,PI=Math.PI,{kit,sph,tor,cvs}=L,root=new T.Group(),body=new T.Group(),PASS=11;root.visible=false;root.add(body);sc.add(root);
let god=null,crew=[],turn=0,fly=false,t0=0,next=first,dir=-1,K=1,hold=0,clock=0,drop=null,dark=false,talked=false,cm=null;
{const g=CnyCloud({s:1.75,two:true,gap:.5,own:true});cm=g.mat;cm.fog=false;g.position.y=-.42;body.add(g)}
const pkT=['發','財','旺'].map(w=>cvs(96,140,(q,W,H)=>{q.fillStyle='#d8372b';q.fillRect(0,0,W,H);q.fillStyle='#ec6a50';q.beginPath();q.moveTo(0,0);q.lineTo(W,0);q.lineTo(W,26);q.quadraticCurveTo(W/2,66,0,26);q.fill();q.strokeStyle='#f2c14e';q.lineWidth=5;q.stroke();q.strokeRect(2,2,W-4,H-4);q.fillStyle='#ffe08a';q.font=`700 54px ${L.KAI}`;q.textAlign='center';q.textBaseline='middle';q.fillText(w,W/2,94)})),
 pkM=pkT.map(m=>new T.MeshBasicMaterial({map:m,fog:false})),pkG=new T.BoxGeometry(.3,.44,.03),coinG=new T.CylinderGeometry(.1,.1,.025,14),coinM=new T.MeshBasicMaterial({color:0xf7c948,fog:false});
/* 尾巴掉金幣、點到時撒紅包：同一批零件重複用 */
const bits=[...Array(26)].map((_,i)=>{const m=i<10?new T.Mesh(coinG,coinM):new T.Mesh(pkG,pkM[i%3]);m.visible=false;sc.add(m);return{m,v:new T.Vector3(),t:0,w:1+Math.random()*4}});
const gift=new T.Mesh(pkG,pkM[0]);gift.visible=false;gift.renderOrder=2;sc.add(gift);
const F=new T.Vector3(),RT=new T.Vector3(),A=new T.Vector3(),UP=new T.Vector3(0,1,0),D=7;let coinT=0;
const shoot=(b,x,y,vx,vy)=>{b.t=1.7;b.m.visible=true;b.m.scale.setScalar(K);b.m.position.copy(root.localToWorld(A.set(x,y,.5)));b.v.copy(RT).multiplyScalar(vx*K).addScaledVector(UP,vy*K)};
const lit=()=>{cm.emissiveIntensity=dark?.5:.3;crew.forEach(c=>c.g.traverse(o=>{if(o.isMesh&&o.material.emissiveMap)o.material.emissiveIntensity=dark?.4:.24}))};
/* 12-26 大熊：天上撒錢的只留財神爺（貔貅、虎爺要回來就用 who 指定） */
/* 12-18 大熊：財神爺太常出來、太大隻 → 縮小、隔久一點，跟藍貔貅、橘貔貅輪流坐雲（貔貅是他自己的模型）。順序：財神爺→藍→財神爺→橘→財神爺→虎爺（12-18 加：黑色布老虎虎爺，咬畫筆、尾巴是筆毛） */
const join=(n,g)=>{CnyFolk.flat(T,g,{R,fog:false});g.visible=false;body.add(g);crew.push({n,g});if(!god){god=g;g.visible=true}lit()};
const ORDER=WHO||['財神爺'],O=ORDER.length;
/* 12-18：who＝這條航線輪流誰（小鎮開兩條，天上同時飛兩位）、y＝飛多高（0 中間～.5 頂）、gap＝隔幾秒［最少,再多隨機］ */
ORDER.includes('財神爺')&&window.CnyFolk&&CnyFolk.load(T,'god','-s').then(g=>{g.userData.quiet=true;g.scale.setScalar(1.15);g.position.y=.08;join('財神爺',g)}).catch(e=>console.warn('財神爺沒載到',e));
[['藍貔貅','gacha-blue'],['橘貔貅','gacha-orange'],['虎爺','tiger']].filter(([n])=>ORDER.includes(n)).forEach(([n,f],i,a,G=T.GLTFLoader&&new T.GLTFLoader())=>G&&(T.DRACOLoader&&G.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/')))),G).load(`nian3d/${f}-s.glb?v=1`,o=>{const m=o.scene,w=new T.Group(),b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3());m.position.set(-c.x,-b.min.y,-c.z);w.add(m);w.scale.setScalar(1.9/(b.max.y-b.min.y));w.position.y=.05;w.userData.tick=t=>{w.position.y=.05+Math.abs(Math.sin(t*3))*.12};join(n,w)},undefined,e=>console.warn(n+'沒載到',e)));
const pick=()=>{for(let i=0;i<O;i++){const c=crew.find(c=>c.n===ORDER[(turn+i)%O]);if(c&&!(skip&&skip(c.n))){turn=(turn+i+1)%O;crew.forEach(o=>o.g.visible=o===c);god=c.g;return c}}};let who=null;
function tick(dt,now){if(!god)return;cam.getWorldDirection(F);RT.crossVectors(F,UP).normalize();
  for(const b of bits)if(b.m.visible){b.t-=dt;if(b.t<=0){b.m.visible=false;continue}b.v.y-=dt*4.2*K;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*b.w;b.m.rotation.y+=dt*b.w*1.3;if(b.t<.4)b.m.scale.setScalar(K*b.t/.4)}
  /* 掉給客人的那一包：從財神爺手上飛到畫面中間、越來越大 */
  if(drop){drop.t+=dt;const u=Math.min(1,drop.t/1.15),e=u*u*(3-2*u);A.set(0,.06,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(D*.8).add(cam.position);gift.position.lerpVectors(drop.from,A,e).addScaledVector(UP,Math.sin(u*PI)*.35);gift.quaternion.copy(cam.quaternion);gift.rotateY(u*PI*4);gift.scale.setScalar(K*(1+e*3.2));if(u>=1){gift.visible=false;const f=drop.done;drop=null;f()}}
  if(!fly){root.visible=false;if((next-=dt)<=0){const c=pick();if(!c){next=3;return}fly=true;t0=0;dir=-dir;talked=false;who=c}return}
  if(hold>0)hold-=dt;else t0+=dt;const p=t0/PASS;if(p>=1){fly=false;next=gap[0]+Math.random()*gap[1];root.visible=false;return}
  const vh=2*D*Math.tan(cam.fov*PI/360),vw=Math.min(vh*cam.aspect,vh*.62);K=.14*vw/2.9;  /* 12-18 大熊：還是太大、像突然衝到鏡頭前 → 再小一半 */
  A.set(dir*(-1.4+2.8*p)*Math.min(1,1),Y+Math.sin(p*PI)*.08,.5).unproject(cam).sub(cam.position).normalize();root.position.copy(cam.position).addScaledVector(A,D);root.position.y+=Math.sin(now/420)*.07*K*3;
  root.scale.setScalar(K);root.rotation.set(0,Math.atan2(-F.x,-F.z),0);root.visible=true;body.rotation.z=Math.sin(now/600)*.04;
  body.children[0].scale.x=dir;clock+=dt;god.rotation.y+=((hold>0?0:dir*.5)-god.rotation.y)*Math.min(1,dt*5);god.userData.tick(clock,hold>0||drop?'show':'wave');
  if((coinT-=dt)<0&&hold<=0){coinT=.28;const b=bits.slice(0,10).find(b=>!b.m.visible);if(b)shoot(b,-dir*1.6,0,-dir*.5,.5)}}
function give(done){if(drop)return;hold=3.2;drop={t:-.55,from:root.localToWorld(new T.Vector3(0,1.1,.9)),done};gift.visible=true;gift.material=pkM[Math.random()*3|0];gift.position.copy(drop.from);gift.scale.setScalar(.001);bits.slice(10).forEach((b,i)=>shoot(b,(i-7.5)*.06,1.3,(i-7.5)*.38,2.4+Math.random()*1.6))}
const px=h=>{A.copy(root.localToWorld(A.set(0,h,0))).project(cam);return[(A.x+1)/2*innerWidth,(1-A.y)/2*innerHeight]};
return{root,tick,give,px,hit(x,y){if(!root.visible)return false;const[a,t]=px(2.4),[,b]=px(-.8);return Math.abs(x-a)<(b-t)*.62&&y>t-12&&y<b+12},night(n){dark=n;lit()},pause(s){hold=Math.max(hold,s)},
  get on(){return root.visible},get name(){return who?who.n:'財神爺'},get mid(){const p=t0/PASS;return root.visible&&p>.28&&p<.6},get busy(){return!!drop},get talked(){return talked},set talked(v){talked=v},fly(){next=0}}};
