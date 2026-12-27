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
}
