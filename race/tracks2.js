/* 高難度場地（12-27）：第 5 個「燈會夜賽道」。跟 art.js 的 trackDef 同一個格式，接在後面。
   翻轉的路怎麼做：車子的物理、名次、連線全部還是在平的路上算（跟其他場地一模一樣），
   只有畫出來的時候，把 A～B 這一段路「折」成大迴圈或螺旋（tr.warp／tr.lift）。所以不會卡住、不會掉出去，連線也不用改 */
{
const {sm,mix}=LS,V3=(x,y,z)=>new T.Vector3(x,y,z);
// 自己決定每一段路多高，再重算坡度
function hills(tr,Y){const N=tr.N,L0=tr.len/N;tr.P.forEach((p,i)=>p.y=Y(i));tr.P.forEach((p,i)=>p.s=(tr.P[(i+1)%N].y-tr.P[(i+N-1)%N].y)/(2*L0));return tr}
const flat=(tr,s)=>{const N=tr.N,j=Math.floor(s),e=s-j,a=tr.P[((j%N)+N)%N],b=tr.P[(((j+1)%N)+N)%N],w=a.a+atan2(sin(b.a-a.a),cos(b.a-a.a))*e;return{x:mix(a.x,b.x,e),y:mix(a.y,b.y,e),z:mix(a.z,b.z,e),a:w,s:mix(a.s,b.s,e)}};
/* g(u) 回傳 [往前幾公尺, 往右, 往上, 上方向的(右,上,前)]；k 是路面縮多窄。整段照弧長分配，頭尾慢慢接起來，不會突然變快 */
function warp(tr,A,B,g,k){const L0=tr.len/tr.N,M=900,raw=[];for(let i=0;i<=M;i++){const[z,x,y,u]=g(i/M,(B-A)*L0),p=flat(tr,A+z/L0),r=V3(-cos(p.a),0,sin(p.a)),f=V3(sin(p.a),0,cos(p.a));raw.push({p:V3(p.x,p.y,p.z).addScaledVector(r,x).add(V3(0,y,0)),u:r.clone().multiplyScalar(u[0]).add(V3(0,u[1],0)).addScaledVector(f,u[2])})}
 const D=[0];for(let i=1;i<=M;i++)D.push(D[i-1]+raw[i].p.distanceTo(raw[i-1].p));const Lf=(B-A)*L0,n=(B-A)*3,bump=u=>sm(0,.16,u)*(1-sm(.84,1,u));let S=0;const acc=[0];for(let i=1;i<=n;i++){S+=bump((i-.5)/n)/n;acc.push(S)}const c=(D[M]/Lf-1)/S,f=[];let m=0;
 for(let i=0;i<=n;i++){const d=Math.min(D[M],(i/n+c*acc[i])*Lf);while(m<M-1&&D[m+1]<d)m++;const e=Math.min(1,(d-D[m])/Math.max(1e-6,D[m+1]-D[m]));f.push({p:raw[m].p.clone().lerp(raw[m+1].p,e),h:raw[m].u.clone().lerp(raw[m+1].u,e)})}
 f.forEach((q,i)=>{const a=f[Math.max(0,i-1)].p,b=f[Math.min(n,i+1)].p;q.f=b.clone().sub(a).normalize();if(!i||i==n){const p=flat(tr,i?B:A),l=Math.hypot(1,p.s);q.f.set(sin(p.a)/l,p.s/l,cos(p.a)/l)}q.r=q.f.clone().cross(q.h).normalize();q.u=q.r.clone().cross(q.f);q.k=1-(1-k)*bump(i/n)});
 (tr.warp||(tr.warp=[])).push({A,B,n,f});return tr}
/* 平路上的 (第幾格, 左右, 離地) → 折過之後的位置和方向；不在翻轉路段就回傳 null */
const lift=function(s,d,h){for(const w of this.warp)if(s>w.A&&s<w.B){const k=(s-w.A)/(w.B-w.A)*w.n,i=Math.min(w.n-1,Math.floor(k)),e=k-i,a=w.f[i],b=w.f[i+1],r=a.r.clone().lerp(b.r,e).normalize(),f=a.f.clone().lerp(b.f,e).normalize(),u=r.clone().cross(f).normalize(),z=mix(a.k,b.k,e);return{p:a.p.clone().lerp(b.p,e).addScaledVector(r,d*z).addScaledVector(u,h),r,u,f}}return null};
const inW=(tr,i,g=0)=>tr.warp.some(w=>i>=w.A-g&&i<w.B+g);
// 翻轉路段的路面＋兩邊護欄＋燈泡
function warpRoad(root,tr,half,mat,per,thick,rail,bulb){const k=new Kit();for(const w of tr.warp){const v=[],uv=[],ix=[],H=half,L0=tr.len/tr.N,pf=[[-1,0],[1,0],[1,0],[1,-1],[1,-1],[-1,-1],[-1,-1],[-1,0]],n=pf.length;w.f.forEach((q,i)=>{pf.forEach(([x,y],j)=>{const p=q.p.clone().addScaledVector(q.r,x*H*q.k).addScaledVector(q.u,.1+y*thick);v.push(p.x,p.y,p.z);uv.push(j%2*WK,(w.A+i/3)*L0/per)});if(i<w.n)for(let j=0;j<n;j+=2){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);mat.side=T.DoubleSide;m.receiveShadow=true;m.frustumCulled=false;root.add(m);
  for(const s of[-1,1])for(const[y,R0]of[[1.3,.2],[.65,.13],[-.9,.3]]){const c=new T.CatmullRomCurve3(w.f.filter((_,i)=>i%3==0||i==w.n).map(q=>q.p.clone().addScaledVector(q.r,s*(H*q.k+.5)).addScaledVector(q.u,y))),t=new T.Mesh(new T.TubeGeometry(c,Math.round(w.n/1.6),R0,5),rail);t.frustumCulled=false;root.add(t)}
  w.f.forEach((q,i)=>{if(i%7==0)for(const s of[-1,1]){const p=q.p.clone().addScaledVector(q.r,s*(H*q.k+.5)).addScaledVector(q.u,1.65);k.a('s',K.g,p.x,p.y,p.z,.26,.26,.26,0,0,0,bulb)}})}k.done(root)}

const LOOP=[264,392],ROLL=[532,626],WHEEL=480;
trackDef.push({n:'燈會夜賽道',a:'高難度：大迴圈加螺旋翻轉',b:'衝下大坡、倒著開、穿過摩天輪',light:['#bdb8ff','#7a4a5a',1.75,'#ffc48a',2.2],fog:['#4a3474',110,470],sun:[-40,44,-26],warp:[LOOP,ROLL],gaps:[[508,515]],wheel:WHEEL,
 sc:[676,792,15,.35,6.4],pts:[[0,0,-90],[0,0,-30],[4,0,30],[30,0,72],[80,0,86],[140,0,82],[186,0,52],[196,0,0],[196,0,-60],[196,0,-130],[196,0,-196],[172,0,-232],[134,0,-218],[100,0,-250],[60,0,-256],[10,0,-256],[-40,0,-256],[-90,0,-256],[-136,0,-240],[-140,0,-190],[-96,0,-174],[-76,0,-206],[-40,0,-210],[-26,0,-174],[-50,0,-142],[-34,0,-112],[-6,0,-116]],f(root){
  const tr=track(this.pts,3);
  // 高低：爬坡 → 最高點 → 直直衝下去 → 迴圈 → 摩天輪 → 斷路 → 螺旋 → 回來
  hills(tr,i=>{const b=(a,z)=>sm(a,z,i);return 3+43*b(88,200)*(1-b(204,264))+6*b(404,456)*(1-b(640,690))+8*b(700,745)*(1-b(790,860))});
  tr.warp=[];tr.k=1;
  const R1=17;warp(tr,LOOP[0],LOOP[1],(u,L)=>{const a=.27,b=.73,t=sm0((u-a)/(b-a)),th=t*PI*2,D=36,run=(L-D)/2,z=u<a?run*u/a:u>b?run+D+run*(u-b)/(1-b):run+D*t+R1*sin(th),x=9*(u<a?-sm(0,1,u/a):u>b?1-sm(0,1,(u-b)/(1-b)):-1+2*sm(.1,.9,t));return[z,x,R1*(1-cos(th)),[0,cos(th),-sin(th)]]},.72);
  const R2=9;warp(tr,ROLL[0],ROLL[1],(u,L)=>{const th=sm(.06,.94,u)*PI*2;return[u*L,R2*sin(th),R2*(1-cos(th)),[-sin(th),cos(th),0]]},.74);
  tr.lift=lift;flyPath(tr,this.sc);
  const k=new Kit(),N=tr.N,L0=tr.len/N,near=LS.near(tr);
  sky(root,(x,w,h)=>{grad(x,w,h,[[0,'#120d38'],[.26,'#2b1d5c'],[.41,'#5b3b86'],[.49,'#c8708a'],[.53,'#6a4a80'],[1,'#4a3474']]);starDots(x,w,h*.42,620,'#fff2d0');LS.clouds(x,w,h,['#3b2c70','#5a3f8a','#8a5a98'],10,5)});
  LS.mtn(root,300,420,60,4,'#3a2c66','#54407e');LS.mtn(root,420,560,120,3.2,'#4a3876','#6a4f90');
  const land=(x,z)=>.2+sin(x*.03)*cos(z*.027)*.7+sm(170,300,hypot(x-55,z+10))*16;
  {const a=new T.Color('#4a3f6e'),b=new T.Color('#3b3560'),s=new T.Color('#6e5470');LS.ground(root,land,(C,x,z)=>{const d=tr.far(x,z);C.copy(a).lerp(b,.5+.5*sin(x*.07+2*sin(z*.05))).lerp(s,.75*(1-sm(9,15,d)))},700,90)}
  const road=LS.slab('#4b3560',['#6d4f86','#644879','#775893','#5d4270','#7f60a0'],10,16,9),w0=this.gaps,rw=road.clone(),skip=i=>inW(tr,i)||w0.some(g=>i>=g[0]&&i<g[1]);
  ribbon(root,tr,0,6.4,.1,road,8,skip,1.2);const edge=new T.MeshBasicMaterial({color:'#ffc45e'});for(const s of[-1,1])ribbon(root,tr,s*6.15,.16,.16,edge,8,skip);
  rw.emissive=new T.Color('#fff');rw.emissiveMap=road.map;rw.emissiveIntensity=.42;warpRoad(root,tr,6.4*WK,rw,8,1.1,L('#ff8a3a',.8),'#ffe9a0');
  // 柱子：路離地就要有腳撐著
  for(let i=0;i<N;i+=7){if(skip(i)||skip(i+1))continue;const p=tr.P[i],g=land(p.x,p.z);if(p.y-g<3.2)continue;for(const s of[-1,1]){const q=tr.at(i,s*5.2),h=q[1]-1-g;k.a('c',K.n,q[0],g+h/2,q[2],.42,h,.42,0,0,0,'#d9964e');if(h>9)for(let y=g+7;y<q[1]-4;y+=8)k.a('b',K.n,p.x,y,p.z,5.2*2*WK,.35,.35,0,p.a,0,'#b8743e')}}
  // 迴圈和螺旋的架子：立在路外面，不擋路
  for(const[i,h,o1]of[[(LOOP[0]+LOOP[1])/2,2*R1+4,33],[ROLL[0]+30,2*R2+4,21],[ROLL[1]-30,2*R2+4,21]]){const p=tr.P[i|0],g=land(p.x,p.z),H=p.y+h-g;for(const q of[-1,1]){const o=loc([p.x,g,p.z],p.a,q*o1,0,0);k.a('c',K.n,o[0],g+H/2,o[2],.75,H,.75,0,0,0,'#d9964e');k.lan(o[0],g+H+1.6,o[2],1.3,'#ffb04a')}k.a('b',K.n,p.x,g+H,p.z,o1*2+1,.9,.9,0,p.a,0,'#c4553b')}
  // 摩天輪：車廂真的會掃過路面，位置照 gondola() 算，撞到會打轉
  const wp=tr.P[WHEEL],wy=wp.y,GR=22,wl=new T.Group();{for(const z of[-3.2,3.2]){P(wl,new T.TorusGeometry(GR,.42,6,48),L('#f7c948',.8),0,0,z);P(wl,new T.TorusGeometry(GR*.7,.24,5,40),L('#ff8a3a',.8),0,0,z);for(let i=0;i<10;i++){const a=i/10*PI*2;P(wl,'b','#fff3d6',cos(a)*GR/2,sin(a)*GR/2,z,GR,.26,.26,0,0,a)}}P(wl,'s',L('#ffd257',.95),0,0,0,2.6);wl.position.set(wp.x,wy+GR+5.4,wp.z);wl.rotation.y=wp.a;root.add(wl);
   for(const s of[-1,1])for(const z of[-5,5]){const q=loc([wp.x,0,wp.z],wp.a,s*13.6,0,z),g=land(q[0],q[2]),t=[wp.x,wy+GR+5.4,wp.z],b=V3(q[0],g,q[2]),d=V3(...t).sub(b),m=new T.Mesh(G.c,M('#c4553b'));m.scale.set(.8,d.length(),.8);m.position.copy(b).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.clone().normalize());m.castShadow=true;root.add(m)}}
  const gon=Array.from({length:10},(_,i)=>{const g=new T.Group(),c=['#ff6a3a','#ffd257','#4a90d9'][i%3];lantern(g,0,0,0,2,c);P(g,'c','#6a4a3a',0,2.9,0,.09,2.4,.09);root.add(g);return g});
  // 帳篷、旋轉木馬、攤子
  const sp=[],free=(x,z,r)=>tr.far(x,z)>r/WK*1.0&&!tr.near(x,z,14)&&sp.every(q=>hypot(q[0]-x,q[1]-z)>r*.8);
  for(let i=0;i<900&&sp.length<74;i++){const x=rr(-190,280),z=rr(-330,160),q=rr(.9,1.6);if(tr.far(x,z)<13+q*2||tr.far(x,z)>70||!free(x,z,16))continue;sp.push([x,z]);const c=pick(['#ff8a3a','#3f7fc0','#f2bd3c','#d9553c']),y=land(x,z);for(let u=0;u<8;u++)k.a('b',K.n,x+cos(u*PI/4)*3*q,y+1.8*q,z+sin(u*PI/4)*3*q,2.45*q,3.6*q,.3,0,-u*PI/4+PI/2,0,u%2?'#fff3d6':c);k.a('k',K.n,x,y+5.7*q,z,4.4*q,4.4*q,4.4*q,0,0,0,c);k.a('s',K.g,x,y+8.1*q,z,.45*q,.45*q,.45*q,0,0,0,'#ffe9a0');k.a('b',K.g,x+cos(i)*2.6*q,y+1.3*q,z+sin(i)*2.6*q,1.6*q,2.2*q,1.6*q,0,-i,0,'#ffb24f')}
  // 路邊燈柱＋地上的光
  const pl=[];for(let i=5,n=0;i<N;i+=13,n++){if(skip(i)||inW(tr,i,3))continue;for(const s of[-1,1]){const q=tr.at(i,s*7.4);k.a('c',K.n,q[0],q[1]+2.7,q[2],.13,5.6,.13,0,0,0,'#6e3830');k.lan(q[0],q[1]+5.7,q[2],.85,n%3==1?'#ffd76a':'#ff7a3a')}if(n%2)pl.push([...tr.at(i,0,.2),24])}LS.pools(root,pl,'#ff9a5a',.26);
  for(let i=8;i<74;i+=16){for(let u=1;u<8;u++){const t=u/8,q=tr.at(i,(t-.5)*14.8,9.6-sin(t*PI)*1.5);k.lan(q[0],q[1],q[2],.5,u%3==1?'#ffb03a':'#ff6a40')}for(const s of[-1,1]){const q=tr.at(i,s*7.4);k.a('c',K.n,q[0],q[1]+4.9,q[2],.2,10,.2,0,0,0,'#6e3830')}}
  for(let i=4;i<78;i+=2)for(const s of[-1,1]){const q=tr.at(i+rnd(),s*rr(9.2,12.5));LS.man(k,q[0],land(q[0],q[2]),q[2],pick(['#a8453c','#4f6684','#c29a56','#6b7d62','#d6c8b2','#7a5a78']),pick(['#33272a','#4a342c','#a8453c']))}
  // 滿天天燈
  for(let i=0;i<70;i++){const a=rnd()*7,r=rr(60,250);k.lan(50+cos(a)*r,rr(52,120),-80+sin(a)*r,rr(.9,2.1),pick(['#ffd76a','#ff9a5a','#ffe9a0']))}
  k.done(root);
  const res={tr,v:15,gon,gondola:(j,t)=>{const a=t*.36+j/10*PI*2;return[GR*sin(a),GR*(1-cos(a))+1.9]}};
  (root.mov||(root.mov=[])).push(()=>{const t=res.clock?res.clock():0;wl.rotation.z=t*.36;gon.forEach((g,j)=>{const[d,h]=res.gondola(j,t),q=loc([wp.x,wy,wp.z],wp.a,-d,h,0);g.position.set(...q)})});
  return res}});
function sm0(v){return Math.min(1,Math.max(0,v))}

// 路離地（離海）就要有腳撐著
const legs=(k,tr,half,land,c,c2,skip,st=7)=>{for(let i=0;i<tr.N;i+=st){if(skip(i)||skip((i+1)%tr.N))continue;const p=tr.P[i],g=land(p.x,p.z);if(p.y-g<2.2)continue;for(const s of[-1,1]){const q=tr.at(i,s*half*.82),h=q[1]-.8-g;k.a('c',K.n,q[0],g+h/2,q[2],.42,h,.42,0,0,0,c);if(h>9)for(let y=g+7;y<q[1]-4;y+=8)k.a('b',K.n,p.x,y,p.z,half*1.64*WK,.35,.35,0,p.a,0,c2)}}};
// 滾一段：th(u) 是轉到幾度，R 是滾的半徑
const rollW=(tr,W0,R,th,k)=>warp(tr,W0[0],W0[1],(u,L)=>{const a=th(u);return[u*L,R*sin(a),R*(1-cos(a)),[-sin(a),cos(a),0]]},k);

/* ───────── 第 6 個：北齋大浪 ─────────
   整條木棧道架在海上。中段是一個大浪，路貼著浪的內側往上斜到快 90 度再下來。海水每一圈漲高，第三圈 WET 那段淹水，走捷徑飛過去才不會慢 */
{const TUBE=[384,520],WET=[556,648],SEA=[100,300],TR=25;/* SEA：海水道，車子變成船（water.js） */
trackDef.push({n:'北齋大浪',a:'高難度：衝進海裡，車子變成船',b:'騎上白色浪頭會加速，穿過大浪上岸',light:['#fff1d6','#3f6a8c',1.9,'#fff0d0',2.1],fog:['#dfcfa6',120,480],sun:[-40,44,30],warp:[TUBE],gaps:[[66,73]],wet:WET,sea:SEA,
 sc:[540,662,13,.25,6.6],pts:[[0,0,-80],[0,0,-20],[2,0,36],[30,0,84],[78,0,84],[104,0,44],[140,0,16],[186,0,30],[222,0,74],[266,0,76],[284,0,30],[284,0,-30],[284,0,-90],[284,0,-150],[272,0,-206],[226,0,-222],[186,0,-188],[150,0,-150],[108,0,-162],[88,0,-206],[44,0,-222],[8,0,-196],[0,0,-140]],f(root){
  const tr=track(this.pts,3),b=(a,z,i)=>sm(a,z,i);
  hills(tr,i=>(i<SEA[0]?5.2+2.3*b(80,SEA[0]-1,i):i<SEA[1]?3.6+max(0,1-(i-SEA[0])/3)*3.9+1.5*b(116,136,i)*(1-b(276,SEA[1],i))*sin((i-SEA[0])/200*PI*2*4):3.6+1.6*b(SEA[1],322,i))+17*b(300,372,i)*(1-b(400,505,i))-3.9*b(524,552,i)*(1-b(650,684,i))+8*b(700,752,i)*(1-b(780,850,i)));
  tr.warp=[];tr.k=1;const amp=u=>sm(.01,.38,u)*(1-sm(.6,1,u)),th=u=>amp(u)*1.75;rollW(tr,TUBE,TR,th,.8);tr.lift=lift;flyPath(tr,this.sc);
  const k=new Kit(),N=tr.N,L0=tr.len/N,c1='#173a5e',c2='#2f6d9e',c3='#f3ead6';
  sky(root,(x,w,h)=>{grad(x,w,h,[[0,'#a9a88f'],[.22,'#cfc29b'],[.47,'#efe0ba'],[.5,'#f1e3c0'],[1,'#dfcfa6']]);LS.clouds(x,w,h,['#c6b890','#dccda6','#eee1bf'],9,5)});
  // 海：起伏的浪，一條一條白邊，整片一起漲
  const sea=new T.Group();{const g=new T.PlaneGeometry(900,900,190,190);g.rotateX(-PI/2);g.translate(120,0,-60);const p=g.attributes.position,c=[],C=new T.Color(),a1=new T.Color(c1),a2=new T.Color(c2),a3=new T.Color(c3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=tr.far(x,z),far=sm(26,90,d),v=sin(x*.055+z*.03+sin(z*.04))*1+sin(x*.03-z*.07)*.8;p.setY(i,v*(.22+far*5));const s=(sin(x*.12+z*.05+sin(z*.09)*1.7)+1)/2;C.copy(s>.6?a2:a1);if(v>1.25)C.copy(a3);c.push(C.r,C.g,C.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;sea.add(m);root.add(sea)}
  const inS=(i,g=0)=>i>=SEA[0]-g&&i<SEA[1]+g,skip=i=>inW(tr,i)||inS(i)||this.gaps.some(g=>i>=g[0]&&i<g[1]),wood=LS.slab('#8a5a3a',['#c98a5a','#bd7f50','#d29665','#b87848'],2,22,3,'rgba(255,240,210,.16)'),rw=wood.clone();rw.emissive=new T.Color('#fff');rw.emissiveMap=wood.map;rw.emissiveIntensity=.25;
  ribbon(root,tr,0,6.4,.1,wood,8,skip,1);const ed=new T.MeshLambertMaterial({color:'#fff3d6'});for(const s of[-1,1])ribbon(root,tr,s*6.1,.2,.16,ed,8,skip);
  warpRoad(root,tr,6.4*WK,rw,8,.8,M('#c4553b'),'#ffe9b0');
  const land=()=>-5;legs(k,tr,6.4,land,'#8a5a3a','#a5443a',skip,9);
  // 大浪：內側貼著路，頂端捲過來，背後斜斜落到海裡
  {const n=150,m=60,v=[],uv=[],ix=[],e=[],P0=[];for(let j=0;j<=n;j++){const u=-.1+j/n*1.2,q=flat(tr,TUBE[0]+(TUBE[1]-TUBE[0])*u),r=V3(-cos(q.a),0,sin(q.a)),A=sm(-.1,.4,u)*(1-sm(.62,1.1,u)),top=.12+A*(3.35+.12*sin(j*.5)),pt=(x,y)=>{const o=V3(q.x,q.y,q.z).addScaledVector(r,x);return[o.x,o.y+y,o.z]},Ri=TR+1.6;
     for(let i=0;i<=m;i++){let x,y;if(i<=38){const a=-.16*A-.02+(top+.18*A)*i/38;x=Ri*sin(a);y=TR-Ri*cos(a)}else{const f=(i-38)/(m-38),a=top*(1-f)+(.9*A)*f,Ro=Ri+(12*A+.4)*Math.pow(sin(PI*min(1,f*1.15+.02)),.7)*1;x=Ro*sin(a)+f*f*34*A;y=(TR-Ro*cos(a))*(1-f*f)-f*f*(q.y+7)}const w=pt(x,y);v.push(...w);uv.push(i/m,j/n*3);if(i==38)e.push([w,A,r])}
     if(j<n)for(let i=0;i<m;i++){const a=j*(m+1)+i;ix.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}}
   const wt=tex(1024,512,(x,w,h)=>{x.fillStyle=c2;x.fillRect(0,0,w,h);for(let i=0;i<30;i++){const X=i/30*w,W1=w/30*(.35+.4*abs(sin(i*2.3)));x.fillStyle=i%3==1?c3:c1;x.beginPath();x.moveTo(X,0);for(let y=0;y<=h;y+=16)x.lineTo(X+sin(y/h*PI*2+i)*9,y);for(let y=h;y>=0;y-=16)x.lineTo(X+W1+sin(y/h*PI*2+i)*9,y);x.fill()}x.fillStyle='#fffaf0';x.beginPath();x.moveTo(w*.66,0);for(let y=0;y<=h;y+=8)x.lineTo(w*(.575+.03*sin(y/h*PI*8)+.014*sin(y/h*PI*22)),y);x.lineTo(w*.66,h);x.fill()});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const w=new T.Mesh(g,new T.MeshLambertMaterial({map:wt,emissive:'#ffffff',emissiveMap:wt,emissiveIntensity:.34,side:T.DoubleSide}));w.frustumCulled=false;root.add(w);
   // 浪花爪子
   e.forEach(([p,A,r],j)=>{if(A<.12)return;const cl=Math.pow(abs(sin(j*.42)),3);for(let i=0;i<8;i++){const f=rnd(),z=rr(.5,1.5)*(1.15-f*.6)*(.4+A*.6),dn=f*cl*7*A;k.a('s',K.n,p[0]-r.x*dn*.3+rr(-1,1),p[1]-dn+rr(-.8,.8),p[2]-r.z*dn*.3+rr(-1,1),z,z*.9,z,0,0,0,pick(['#fffaf0','#f3ead6','#dfe8ea']))}});
   for(let i=0;i<150;i++){const q=pick(e.filter(x=>x[1]>.5))[0];k.a('s',K.n,q[0]+rr(-9,9),q[1]+rr(-16,6),q[2]+rr(-9,9),rr(.12,.36),rr(.12,.36),rr(.12,.36),0,0,0,'#fffaf0')}}
  Water.build(root,tr,SEA,6.4*WK);
  // 遠遠的小浪
  for(let i=0;i<300&&k.nw!==16;i++){const x=rr(-120,400),z=rr(-330,190),d=tr.far(x,z);if(d<24||d>110)continue;k.nw=(k.nw||0)+1;const R0=rr(6,13),a=rr(0,7);for(let u=0;u<9;u++){const t=u/8*2.7-.4;k.a('s',K.n,x+cos(a)*sin(t)*R0*1.25,-1+R0*(1-cos(t))*.62,z+sin(a)*sin(t)*R0*1.25,R0*(.62-u*.045),R0*(.4-u*.03),R0*(.95-u*.06),0,-a,0,u>6?c3:u%2?c1:c2);if(u>5)for(let j=0;j<4;j++)k.a('s',K.n,x+cos(a)*sin(t)*R0*1.25+rr(-2,2),1+R0*(1-cos(t))*.62+rr(-1,2),z+sin(a)*sin(t)*R0*1.25+rr(-2,2),rr(.6,1.4),rr(.6,1.3),rr(.6,1.4),0,0,0,'#fffaf0')}}
  // 小船
  const boats=[];for(let i=0;i<260&&boats.length<12;i++){const x=rr(-90,370),z=rr(-300,170),d=tr.far(x,z);if(d<16||d>60||boats.some(q=>hypot(q[0]-x,q[1]-z)<34))continue;boats.push([x,z]);const r=rnd()*7;k.a('s',K.n,x,.4,z,2.6,1.5,10,0,r,0,'#d9b27a').a('s',K.n,x,1.2,z,2,1.1,8.600,0,r,0,'#8a5a3a');for(let u=-2;u<3;u++)LS.man(k,x+sin(r)*u*2.500,1.300,z+cos(r)*u*2.500,'#2f5d8a','#33272a')}
  // 起點的紅鳥居和旗子
  for(let i=16;i<52;i+=17){for(const s of[-1,1]){const q=tr.at(i,s*7.3);k.a('c',K.n,q[0],q[1]+4,q[2],.5,9,.5,0,0,0,'#c4553b')}const p=tr.P[i];k.a('b',K.n,p.x,p.y+8.200,p.z,24,.7,.9,0,p.a,0,'#c4553b').a('b',K.n,p.x,p.y+9.800,p.z,27,.9,1.300,0,p.a,0,'#a5443a')}
  for(let i=80;i<N;i+=22){if(skip(i))continue;for(const s of[-1,1]){const q=tr.at(i,s*7);k.a('c',K.n,q[0],q[1]+2.500,q[2],.12,5.200,.12,0,0,0,'#8a5a3a');k.lan(q[0],q[1]+5.200,q[2],.7,'#fff0c8')}}
  k.done(root);const LV=[-1.300,-.2,1.75];
  const res={tr,v:15,sea,level:l=>LV[max(0,min(2,l))]};let lv=LV[0];(root.mov||(root.mov=[])).push(t=>{const w=res.level(res.lap?res.lap():0);lv+=(w-lv)*.012;res.lv=lv;sea.position.y=lv+sin(t*.9)*.12;sea.position.x=sin(t*.35)*1.500});
  return res}})}

/* ───────── 第 7 個：畢卡索翻轉城 ─────────
   BOX 那段開上牆、倒著過屋頂、再從另一面牆下來；SWAY 左右牆輪流爬；TILE 紅黃路面每四秒換一次；FORK 三條岔路，每場最快的那條不一樣 */
{const BOX=[264,394],SWAY=[640,718],TILE=[66,116],FORK=[424,474],HW=19,HH=32,CR=11,BT=u=>{const v=sm0(u),a=.3;return v<a?v*v/(2*a*(1-a)):v>1-a?1-(1-v)*(1-v)/(2*a*(1-a)):(v-a/2)/(1-a)};/* 慢慢開始、等速、慢慢結束 */
// 圓角方框走一圈：t 0→1，從底邊中間往右；回傳位置和往裡面的方向
const peri=(()=>{const a=HW-CR,b=HH-2*CR,q=PI*CR/2,S=[a,q,b,q,2*a,q,b,q,a],L=S.reduce((x,y)=>x+y);return t=>{let d=t*L,i=0;while(i<8&&d>S[i])d-=S[i++];const ang=(x,y,p)=>{const s=p+d/CR;return[x+CR*sin(s),y-CR*cos(s),-sin(s),cos(s)]};return[()=>[d,0,0,1],()=>ang(a,CR,0),()=>[HW,CR+d,-1,0],()=>ang(a,HH-CR,PI/2),()=>[a-d,HH,0,-1],()=>ang(-a,HH-CR,PI),()=>[-HW,HH-CR-d,1,0],()=>ang(-a,CR,PI*1.5),()=>[-a+d,0,0,1]][i]()}})();
trackDef.push({n:'畢卡索翻轉城',a:'最難：開上牆、倒著過屋頂',b:'紅黃路面會換邊，三條岔路選一條',light:['#ffecd0','#8a4a40',1.9,'#ffe2b0',2.4],fog:['#d99a68',120,460],sun:[-36,46,30],warp:[BOX,SWAY],gaps:[],
 sc:[738,846,13,.3,6.6],pts:[[0,0,-70],[0,0,-10],[0,0,50],[14,0,86],[52,0,92],[80,0,74],[92,0,40],[116,0,24],[160,0,24],[210,0,24],[260,0,24],[310,0,24],[340,0,8],[346,0,-30],[330,0,-62],[290,0,-70],[262,0,-90],[254,0,-126],[226,0,-150],[180,0,-152],[130,0,-152],[90,0,-146],[60,0,-120],[30,0,-150],[4,0,-140],[0,0,-108]],f(root){
  const tr=track(this.pts,2),b=(a,z,i)=>sm(a,z,i);
  hills(tr,i=>1.2+13*b(130,196,i)*(1-b(206,258,i))+9*b(480,530,i)*(1-b(566,624,i))+8*b(724,766,i)*(1-b(790,850,i)));tr.warp=[];tr.k=1;
  warp(tr,BOX[0],BOX[1],(u,L)=>{const[x,y,nx,ny]=peri(BT(u));return[u*L,x,y,[nx,ny,0]]},.72);
  rollW(tr,SWAY,8,u=>1.5*sin(u*PI*2)*sm(0,.34,u)*(1-sm(.66,1,u)),.78);tr.lift=lift;flyPath(tr,this.sc);
  const k=new Kit(),N=tr.N,cs=['#c9553b','#efb84a','#f3e2c0','#3f7d86','#2f4a6a','#e8894a'];
  sky(root,(x,w,h)=>{x.fillStyle='#e0a064';x.fillRect(0,0,w,h);const c=['#d9764a','#e8b45e','#c9603f','#efcf8a','#8fb0b4','#5f8f98','#e6a05a'];for(let i=0;i<170;i++){x.fillStyle=pick(c);x.globalAlpha=.7;const X=rnd()*w,Y=rnd()*h*.6,r=rr(50,190);x.beginPath();x.moveTo(X,Y);x.lineTo(X+rr(-r,r),Y+rr(-r,r)*.7);x.lineTo(X+rr(-r,r),Y+rr(-r,r)*.7);x.fill()}x.globalAlpha=1;const g=x.createLinearGradient(0,h*.4,0,h*.52);g.addColorStop(0,'rgba(217,154,104,0)');g.addColorStop(1,'rgba(217,154,104,1)');x.fillStyle=g;x.fillRect(0,h*.4,w,h*.2)});
  {const t=tex(1024,1024,(x,w,h)=>{x.fillStyle='#a8573f';x.fillRect(0,0,w,h);for(let i=0;i<240;i++){x.fillStyle=pick(['#b8654a','#c9804f','#8f4a40','#d99a5a','#b06a48']);const X=rnd()*w,Y=rnd()*h,r=rr(40,120);x.beginPath();x.moveTo(X,Y);for(let u=1;u<4;u++)x.lineTo(X+cos(u*1.7+i)*r,Y+sin(u*1.7+i)*r);x.fill()}},7,7),g=new T.Mesh(new T.PlaneGeometry(1000,1000),new T.MeshLambertMaterial({map:t}));g.rotation.x=-PI/2;g.position.set(120,-.6,-40);g.receiveShadow=true;root.add(g)}
  const skip=i=>inW(tr,i),rt=tex(512,512,(x,w,h)=>{x.fillStyle='#41587a';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=i*64,Y=j*64;x.fillStyle=pick(['#4a6388','#3a4f70','#537099','#46607f']);x.beginPath();x.moveTo(X,Y);x.lineTo(X+64,Y+(i+j)%2*64);x.lineTo(X+(i+j)%2*64,Y+64);x.fill()}}),road=new T.MeshLambertMaterial({map:rt}),rw=new T.MeshLambertMaterial({map:rt,emissive:'#fff',emissiveMap:rt,emissiveIntensity:.38});
  ribbon(root,tr,0,6.4,.1,road,10,skip,1);const ed=new T.MeshLambertMaterial({color:'#f3e2c0',emissive:'#f3e2c0',emissiveIntensity:.3});for(const s of[-1,1])ribbon(root,tr,s*6.1,.2,.16,ed,8,skip);
  warpRoad(root,tr,6.4*WK,rw,10,1,M('#f2bd3c'),'#ffe9b0');legs(k,tr,6.4,()=>-.6,'#c9553b','#2f4a6a',skip,8);
  // 紅黃路面：亮的那一半跑得快，暗的那一半會拖住
  const tl=[-1,1].map(s=>{const c=s<0?['#d8402c','#ec6a50']:['#f2bd3c','#ffdc74'],t=tex(256,256,(x,w,h)=>{x.fillStyle=c[0];x.fillRect(0,0,w,h);x.fillStyle=c[1];for(let i=0;i<4;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.lineTo(i%2*w,i*64+64);x.fill()}}),m=new T.MeshBasicMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});ribbon(root,tr,s*3.05,2.95,.17,m,9,i=>i<TILE[0]||i>=TILE[1]);return m});
  // 三條岔路的隔牆：立體派的板子
  for(let i=FORK[0];i<FORK[1];i+=3)for(const s of[-1,1]){const q=tr.at(i,s*6.4/3),p=tr.P[i],h=2.8+1.600*abs(sin(i*1.3+s));k.a('b',K.n,q[0],q[1]+h/2,q[2],.7,h,3.900,0,p.a,0,cs[(i/3+(s>0?2:0)|0)%6]);if(i%6==0)k.a('k4',K.n,q[0],q[1]+h+.7,q[2],.8,1.500,.8,0,p.a+PI/4,0,cs[(i+3)%6])}
  // 翻轉大樓：左牆、屋頂、右牆，路就貼著裡面走
  const pan=(i,x,y,sx,sy,sz,c,face)=>{const p=tr.P[i|0],q=loc([p.x,p.y,p.z],p.a,-x,y,0);k.a('b',K.n,...q,sx,sy,sz,0,p.a,0,c);return q},wid=BOX[1]-BOX[0],T1=(tr.len/N);
  pan(BOX[0]+wid*.31,HW+5.500,HH/2,8,HH+16,56,'#3f7d86');pan(BOX[0]+wid*.5,0,HH+5.500,HW*2+20,8,60,'#c9553b');pan(BOX[0]+wid*.69,-HW-5.500,HH/2,8,HH+16,56,'#efb84a');
  for(const[f,x,c0]of[[.31,1,3],[.69,-1,1]])for(let u=0;u<4;u++)for(let v=0;v<5;v++){const p=tr.P[(BOX[0]+wid*f)|0],q=loc([p.x,p.y,p.z],p.a,-x*(HW+9.700),3+v*9,-20+u*13.5);k.a('b',(u+v)%3?K.n:K.g,...q,.5,rr(4,6.5),rr(4,7),rr(-.35,.35),p.a,0,(u+v)%3?cs[(u*2+v+c0+1)%6]:'#ffe08a')}
  for(let u=0;u<7;u++){const p=tr.P[(BOX[0]+wid*.5)|0],q=loc([p.x,p.y,p.z],p.a,-26+u*8.700,HH+5.500,-30.300);k.a('b',K.n,...q,6,rr(4,6.500),.8,0,p.a,rr(-.3,.3),cs[(u+2)%6])}
  // 立體派的房子
  const hs=[];for(let i=0;i<3000&&hs.length<120;i++){const x=rr(-110,430),z=rr(-260,200),w=rr(8,15),d=rr(8,13),f=tr.far(x,z);if(f<(w+d)*.36/WK+9.500||f>78||tr.near(x,z,17)||hs.some(q=>hypot(q[0]-x,q[1]-z)<(q[2]+w)*.62))continue;let bad=0;for(const o of tr.warp)for(let j=0;j<=o.n;j+=12)if(hypot(o.f[j].p.x-x,o.f[j].p.z-z)<w*.7+9)bad=1;if(bad)continue;hs.push([x,z,w]);const h=rr(11,20)+(f>30?rr(0,26):0),r=rnd()*7,t=rr(-.08,.08),c=pick(cs);
   k.a('b',K.n,x,h/2,z,w,h,d,0,r,t,c);for(let u=0;u<2;u++)k.a('b',K.n,x+rr(-.3,.3)*w,h*rr(.25,.8),z+rr(-.1,.1)*d,w*rr(.5,.85),h*rr(.18,.36),d*1.050,0,r+rr(-.12,.12),rr(-.25,.25),pick(cs));for(let v=0;v<h/7;v++)for(const s of[-.25,.25])for(const e of[-1,1])if(rnd()<.6){const q=loc([x,3+v*6.200,z],r,s*w,0,e*d*.54);k.a('b',K.g,...q,1.700,2.700,.3,0,r,rr(-.2,.2),pick(['#ffe08a','#fff3d6','#2b2a3a']))}if(rnd()<.7)k.a('k4',K.n,x,h+3,z,w*.74,7,d*.74,0,r+PI/4,rr(-.15,.15),pick(cs))}
  // 飄在空中的碎片、路邊的燈
  for(let i=0;i<46;i++){const x=rr(-60,380),z=rr(-220,160);k.a(pick(['b','k4']),K.n,x,rr(44,84),z,rr(2,6),rr(2,6),rr(.6,3),rnd()*3,rnd()*7,rnd()*3,pick(cs))}
  for(let i=9,n=0;i<N;i+=17,n++){if(inW(tr,i,3))continue;for(const s of[-1,1]){const q=tr.at(i,s*7.1);k.a('b',K.n,q[0],q[1]+2.300,q[2],.35,5,.35,0,tr.P[i].a,s*.08,cs[(n+4)%6]);k.a('b',K.g,q[0],q[1]+5.200,q[2],1.200,1.200,1.200,.5,n,.4,n%2?'#ffe08a':'#fff3d6')}}
  k.done(root);const res={tr,v:15,side:t=>Math.floor(t/4)%2?1:-1};
  (root.mov||(root.mov=[])).push(()=>{const t=res.clock?res.clock():0,s=res.side(t),bl=t%4>3.2&&(t*7%1)<.5;tl.forEach((m,i)=>m.color.setScalar((i?1:-1)==s?(bl?.45:1):(bl?.6:.24)))});
  return res}})}
}
