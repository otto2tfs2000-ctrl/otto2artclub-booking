/* 我的小島四周的風景（2026-12-28 大熊：打開小島很空很無聊，要有主島剪影、連過去的橋、水上的船夫）。
   const V=CnyIsleView(L,sc,haloTex); V.build(r) 島變大就重蓋；V.night(n)；V.tick(dt,t,cam)
   主島照小鎮的樣子：大樹、萬神殿圓頂、高塔、攤子。都是遠遠的影子，不能點，也不進佈置的格子。 */
window.CnyIsleView=(L,sc,haloTex)=>{const T=THREE,PI=Math.PI,{kit,cyl,sph,rbox}=L,WY=-.9,MA=3.64,PIER=1.05;let f=1,pr=0,MS=.86;   /* MA：主島的方向，剛好在一打開的鏡頭正後方 */
const U={n:{value:0},t:{value:0},hr:{value:9.8}},dir=(a,q)=>[Math.sin(a)*q,Math.cos(a)*q];
/* 水：近的深、遠的淡，白天有細細的波紋，晚上有月光碎在水上 */
const water=new T.Mesh(new T.CircleGeometry(150,64),new T.ShaderMaterial({uniforms:U,
 vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform float n,t;varying vec3 w;
 void main(){float r=length(w.xz);vec2 p=w.xz;
  vec3 c=mix(mix(vec3(.46,.75,.80),vec3(.80,.91,.92),smoothstep(12.,85.,r)),mix(vec3(.105,.155,.40),vec3(.24,.31,.60),smoothstep(12.,85.,r)),n);
  float a=sin(p.x*.55+sin(p.y*.8+t*.25)*1.3+t*.12),b=sin(p.y*2.1+sin(p.x*.45-t*.2)*2.2+t*.3);
  float far=1.-smoothstep(30.,75.,r);
  c+=smoothstep(.86,.98,b)*smoothstep(.1,.8,a)*far*mix(vec3(.17,.13,.12),vec3(.05,.07,.13),n);
  /* 月光：一條往主島方向的碎光，一小片一小片的 */
  vec2 d=vec2(-.478,-.878);float al=dot(p,d),ac=dot(p,vec2(d.y,-d.x)),wd=3.+al*.11;
  float g=sin(al*2.3+sin(ac*.9+t*.4)*1.1+t*.7),h=sin(ac*1.5+sin(al*.7-t*.3)*2.+t*.2);
  float s=smoothstep(.72,.98,g)*smoothstep(.15,.9,h)*exp(-ac*ac/(wd*wd))*smoothstep(8.,16.,al)*(1.-smoothstep(55.,95.,al));
  c+=n*s*vec3(.62,.52,.34);
  gl_FragColor=vec4(c,1.);}`}));
water.rotation.x=-PI/2;water.position.y=WY;sc.add(water);
/* 剪影：越遠越淡，腳邊化進水氣裡；aE＝晚上會亮的窗戶和燈籠 */
const sil=new T.ShaderMaterial({uniforms:U,vertexColors:true,side:T.DoubleSide,
 vertexShader:'attribute float aE;varying vec3 w,nn,vc;varying float e;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;nn=normal;vc=color;e=aE;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform float n,hr;varying vec3 w,nn,vc;varying float e;
 void main(){float r=length(w.xz),l=.80+.20*smoothstep(-.2,.5,dot(normalize(nn),mix(vec3(-.47,.72,.5),vec3(-.35,.8,-.3),n)));
  float g=smoothstep(12.,85.,r);
  vec3 hz=mix(mix(vec3(.46,.75,.80),vec3(.80,.91,.92),g),mix(vec3(.105,.155,.40),vec3(.24,.31,.60),g),n);
  vec3 c=vc*l*mix(vec3(1.),vec3(.40,.47,.86),n);
  float h=mix(.16,.40,smoothstep(16.,30.,r))+smoothstep(45.,75.,r)*.32;h=mix(h,h*.8,n);
  h=mix(h*.3,max(h,1.-smoothstep(-1.1,1.1,w.y)*.85),smoothstep(hr+1.,hr*1.55,r));   /* 接在自己島上的橋腳要清楚，遠的才化進水氣 */
  c=mix(c,hz,h);c=mix(c,mix(vc*.95,vec3(1.,.70,.34),n),e*mix(.35,1.,n));
  gl_FragColor=vec4(c,1.);}`});
function geo(){const ps=[];let M=new T.Matrix4();const k={a(g,c,x=0,y=0,z=0,o={}){const q=g.index?g.toNonIndexed():g.clone();g.dispose();
   q.applyMatrix4(M.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(o.s||[1,1,1])))));ps.push([q,new T.Color(c),o.e||0]);return k},
  at(x,y,z,ry,s,f){const o=M;M=M.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s)));f(k);M=o;return k},
  lamp(x,y,z,s=.16){k.a(sph(s,8,6),0xd8432f,x,y,z,{s:[1,1.2,1],e:1});lamps.push(new T.Vector3(x,y,z).applyMatrix4(M).toArray());return k},
  done(){let n=0;ps.forEach(p=>n+=p[0].attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),E=new Float32Array(n);let i=0;
   ps.forEach(([q,c,e])=>{const m=q.attributes.position.count;P.set(q.attributes.position.array,i*3);N.set(q.attributes.normal.array,i*3);for(let v=i;v<i+m;v++){K[v*3]=c.r;K[v*3+1]=c.g;K[v*3+2]=c.b;E[v]=e}i+=m;q.dispose()});
   const g=new T.BufferGeometry();[['position',P,3],['normal',N,3],['color',K,3],['aE',E,1]].forEach(([a,b,s])=>g.setAttribute(a,new T.BufferAttribute(b,s)));const o=new T.Group();o.add(new T.Mesh(g,sil));
   if(lamps.length){const h=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lamps.flat(),3)),haloM);o.add(h)}return o}},lamps=[];return k}
const haloM=new T.PointsMaterial({map:haloTex,size:2,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false});
const bx=(w,h,d)=>new T.BoxGeometry(w,h,d),roof=(w,h,d)=>{const s=new T.Shape();s.moveTo(-d/2-.12,-.06);s.quadraticCurveTo(-d/6,h*.35,0,h);s.quadraticCurveTo(d/6,h*.35,d/2+.12,-.06);const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:4});g.translate(0,0,-w/2);g.rotateY(PI/2);return g};
const isl=(k,r)=>{k.a(cyl(r*.97,r*1.06,1.5,30),0xa8977a,0,-.55,0).a(cyl(r*.9,r*.98,.3,30),0x7f9a50,0,.28,0);const n=Math.round(r*4);for(let i=0;i<n;i++){const a=i/n*PI*2,q=.35+((i*7)%5)*.09;k.a(sph(q,7,5),0xb9a988,Math.cos(a)*r,-.25,Math.sin(a)*r,{s:[1.2,.8,1]})}};
const tower=(k,x,z,f,c,s=1)=>k.at(x,.4,z,.3,s,k=>{for(let i=0;i<f;i++){k.a(bx(1.3,.7,1.2),i%2?0xe9dfd0:c,0,.35+i*.72,0).a(bx(1.45,.07,1.35),0xb8a488,0,.7+i*.72,0);[-.32,.32].forEach(v=>k.a(bx(.26,.3,.04),0xe8c98c,v,.38+i*.72,.61,{e:(i*3+(v>0?1:0)+f)%4?1:0}).a(bx(.04,.3,.26),0xe8c98c,-.66,.38+i*.72,v,{e:(i+f)%3?1:0}))}k.a(new T.ConeGeometry(1.15,.75,4),0xb9603c,0,.72*f+.36,0,{r:[0,PI/4,0]})});
const house=(k,x,z,ry,s,c)=>k.at(x,.42,z,ry,s,k=>{k.a(bx(2.4,1.1,1.5),0xeadfcb,0,.55,0).a(roof(2.9,.85,1.9),c,0,1.12,0).a(bx(.5,.75,.05),0x9c3226,0,.38,.77);[-.75,.75].forEach(v=>k.a(bx(.45,.45,.05),0xe8c98c,v,.62,.77,{e:1}));[-1.1,1.1].forEach(v=>k.lamp(v,.98,1,.13))});
const tree=(k,x,z,s,c)=>k.at(x,.4,z,x,s,k=>{k.a(cyl(.1,.16,1.1,7),0x7a5a40,0,.5,0);[[0,1.5,0,.75],[.5,1.2,.1,.5],[-.45,1.25,.15,.52],[.05,1.25,-.45,.5]].forEach(([a,b,d,q])=>k.a(sph(q,10,7),c,a,b,d))});
/* 拱橋：中間拱起來，船夫可以從底下過 */
function bridge(k,[ax,az],[bx2,bz],ya,yb,up){const dx=bx2-ax,dz=bz-az,l=Math.hypot(dx,dz),n=Math.max(10,Math.round(l/.5)),Y=t=>ya+(yb-ya)*t+Math.sin(t*PI)*up;
 k.at(ax,0,az,Math.atan2(-dz,dx),1,k=>{for(let i=0;i<n;i++){const t=(i+.5)/n,y=Y(t),tl=Math.atan2(Y(t+.02)-Y(t-.02),.04*l),w=l/n/Math.cos(tl);k.a(bx(w*.9,.1,1.15),i%2?0xa87548:0xbb8757,t*l,y,0,{r:[0,0,tl]});
   [-.56,.56].forEach(z=>{k.a(bx(w*1.06,.08,.07),0xc23e2c,t*l,y+.5,z,{r:[0,0,tl]}).a(bx(w*1.06,.12,.05),0x8e3826,t*l,y-.08,z,{r:[0,0,tl]});if(i%2===0)k.a(bx(.07,.5,.07),0xa83222,t*l,y+.25,z)})}
  const m=Math.max(2,Math.round(l/2.6));for(let i=0;i<=m;i++)[-.56,.56].forEach(z=>{const t=.04+.92*i/m;k.a(bx(.07,.75,.07),0x8e3826,t*l,Y(t)+.4,z);k.lamp(t*l,Y(t)+.86,z,.13)})})}
/* 主島 */
function mainIsle(){const k=geo();isl(k,8.2);k.a(cyl(5,5,.1,36),0xe6d3b4,0,.46,0);
 k.a(cyl(.7,1.15,3.4,12),0x7a5a40,0,2,-.4);[[0,6.1,-.4,2.9],[2.2,5,0,2.1],[-2.2,5.1,-.1,2.1],[1.1,4.7,1.5,1.9],[-1.2,4.6,1.4,1.9],[0,4.9,-2.3,2.1],[1.5,7.1,-.6,1.7],[-1.4,7.2,-.6,1.7],[0,8.1,-.4,1.6]].forEach(([x,y,z,q],i)=>k.a(sph(q,16,11),[0x8fae5e,0x7f9f52,0x88a758][i%3],x,y,z));
 for(let i=0;i<14;i++){const a=i*2.4,y=3.6+(i%7)*.72,q=4.15-(y>5.6?(y-5.6)*.72:0);k.lamp(Math.cos(a)*q,y,Math.sin(a)*q-.3,.17)}
 k.at(-5.3,.4,-1.6,.5,1,k=>{k.a(cyl(1.75,1.9,.3,24),0xe9e4da,0,.15,0).a(cyl(1.2,1.2,1.7,20),0xd9d3c8,0,1.1,0);for(let i=0;i<12;i++){const a=i/12*PI*2;k.a(cyl(.11,.13,1.6,7),0xf4f0e6,Math.cos(a)*1.5,1.1,Math.sin(a)*1.5)}k.a(cyl(1.7,1.7,.25,24),0xf0ebe0,0,2,0).a(sph(1.45,20,12),0x5c86bd,0,2.1,0,{s:[1,.95,1]}).a(sph(.16,8,6),0xe8b94a,0,3.6,0);k.a(bx(.6,1,.05),0xe8c98c,0,.8,1.22,{e:1})});
 tower(k,5.4,-1.2,7,0xc3a9c9);tower(k,3.6,-4.6,9,0xa9b7d2,.95);tower(k,-3.6,-5,6,0xd9b8a8,.9);house(k,5.6,2.4,-.6,.95,0xc06a44);house(k,-5.2,2.7,.6,.95,0x4f7f86);
 [[-2.6,4.6,0xc94b3a],[0,5.4,0xe0b04a],[2.6,4.6,0x4f8f8a]].forEach(([x,z,c])=>k.at(x,.45,z,0,1,k=>{[-.6,.6].forEach(a=>[-.4,.4].forEach(b=>k.a(cyl(.04,.04,1.1,5),0x7a4a2c,a,.55,b)));k.a(bx(1.3,.5,.8),0xb98a5a,0,.25,0).a(roof(1.5,.4,1.1),c,0,1.1,0);k.lamp(0,.95,.5,.13)}));
 for(let i=0;i<16;i++){const a=i/16*PI*2;k.a(cyl(.045,.06,1.7,5),0x8e3826,Math.cos(a)*7,1.2,Math.sin(a)*7);k.lamp(Math.cos(a)*7,2.1,Math.sin(a)*7,.17)}
 return k.done()}
const LEAF=[0x86a85a,0xd98a5a,0xe3a6b4,0x9ab05c],RF=[0xc06a44,0x4f7f86,0xb0503c,0x6f7fa8];
function neighbor(i){const k=geo(),q=3.3;isl(k,q);house(k,.7,.5,.2+i*.3,.8,RF[i%4]);tower(k,-1.4,-.7,3+(i*5)%5,[0xc3a9c9,0xa9b7d2,0xd9b8a8][i%3],.8);tree(k,1.6,-1.5,1,LEAF[i%4]);tree(k,-1.7,1.5,.75,LEAF[(i+1)%4]);
 for(let j=0;j<4;j++){const a=j*1.6+i;k.a(cyl(.03,.04,1.3,5),0x8e3826,Math.cos(a)*2.7,1,Math.sin(a)*2.7).lamp(Math.cos(a)*2.7,1.7,Math.sin(a)*2.7,.14)}return k.done()}
/* 遠山：一層一層淡掉 */
const hills=[];for(let i=0;i<22;i++){const k=geo(),a=i/22*PI*2,R=i%2?84:98;k.a(new T.SphereGeometry(1,24,10,0,PI*2,0,PI/2),i%2?0x7fa3a6:0x93b4b8,0,-1.2,0,{s:[15+(i*5)%7,6+(i*7)%8,8]});const g=k.done(),[x,z]=dir(a,R);g.position.set(x,0,z);g.rotation.y=a;sc.add(g);hills.push(g)}
/* 船夫：站在船尾撐篙，戴斗笠，船頭掛一盞燈 */
const lampM=new T.MeshBasicMaterial({color:0xd8432f,fog:false}),wakeM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.22,depthWrite:false,fog:false});
const wakeG=new T.BufferGeometry();wakeG.setAttribute('position',new T.Float32BufferAttribute([-.8,0,.3,-2.1,0,.78,-1.9,0,.6,-.8,0,-.3,-1.9,0,-.6,-2.1,0,-.78],3));
const toonB=L.G.toon.clone();toonB.userData={};toonB.emissive=new T.Color(0x000000);   /* 晚上船頭的燈照著船夫，不會黑成一團 */
const mkBoat=i=>{const o=new T.Group(),b=new T.Group(),k=kit(.02),s=new T.Shape();s.moveTo(-1.15,0);s.quadraticCurveTo(-.9,.36,-.2,.4);s.quadraticCurveTo(.7,.38,1.3,0);s.quadraticCurveTo(.7,-.38,-.2,-.4);s.quadraticCurveTo(-.9,-.36,-1.15,0);
 const ex=d=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:10});
 k.a(ex(.26),[0x8a5636,0x9c4a34,0x6f5a48,0x8a5636,0xc4472f][i],0,-.06,0,{r:[-PI/2,0,0],b:0x5a3520}).a(ex(.02),0xc79a68,0,.24,0,{r:[-PI/2,0,0],s:[.85,.78,1],line:0});
 k.a(new T.CylinderGeometry(.42,.42,.95,16,1,false,-PI/2,PI),0xd2ae72,.12,.28,0,{r:[0,0,PI/2],s:[1,1,.9],b:0xb08a50});[-.36,.12,.6].forEach(x=>k.a(new T.TorusGeometry(.43,.022,5,16,PI),0x8a6238,x,.28,0,{r:[0,PI/2,0],s:[.9,1,1],line:0}));
 k.a(cyl(.02,.02,.75,6),0x6b4a2c,1.02,.55,0);
 /* 4：客人自己從「佈置庭院」放下水的，朱紅船身、篷上插一面小旗，認得出是自己的 */
 if(i===4){const g=new T.Shape();g.moveTo(0,0);g.lineTo(-.5,.13);g.lineTo(0,.3);k.a(cyl(.018,.018,.72,6),0x6b4a2c,.12,1.02,0).a(new T.ExtrudeGeometry(g,{depth:.02,bevelEnabled:false}),0xf0b83c,.11,1.06,-.01)}
 b.add(k.done());
 const la=new T.Mesh(new T.SphereGeometry(.12,10,8),lampM);la.scale.y=1.2;la.position.set(1.02,.98,0);b.add(la);const hp=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([1.02,.98,0],3)),haloM);b.add(hp);
 const man=new T.Group(),q=kit(.016),co=[0x3f6fa3,0x4f8a6a,0xc9763a,0xb0453a,0x2f5d9c][i];[-.08,.08].forEach(z=>q.a(cyl(.055,.06,.3,8),0x3b3f58,0,.15,z));q.a(cyl(.11,.19,.46,12),co,0,.5,0).a(cyl(.2,.2,.05,12),0xe8d3a0,0,.34,0,{line:0}).a(sph(.145,12,9),0xf0c9a0,0,.84,0).a(new T.ConeGeometry(.33,.2,18),0xdcb870,0,1.0,0,{b:0xb98f4c});
 q.a(cyl(.04,.045,.34,7),co,.14,.6,.13,{r:[0,.5,-1.15]}).a(cyl(.04,.045,.34,7),co,.14,.52,-.1,{r:[0,-.5,-1.2]});man.add(q.done());
 const pole=new T.Group(),pq=kit(.012);pq.a(cyl(.025,.03,2.5,6),0xcfa95e,0,-.52,0);pole.add(pq.done());pole.position.set(.3,.62,.1);man.add(pole);man.position.set(-.72,.26,0);b.add(man);b.traverse(m=>{m.castShadow=false;if(m.material===L.G.toon)m.material=toonB});
 const wk=new T.Mesh(wakeG,wakeM);wk.material.side=T.DoubleSide;wk.position.y=.08;o.add(b,wk);o.scale.setScalar(1.6);sc.add(o);return{o,b,man,pole,a:[2.75,4.4,5.85,PIER][i],ph:i*2.1,moor:i===3,wk,s:1}},boats=[0,1,2,3].map(mkBoat);
/* 天燈：晚上從主島慢慢飄上去 */
const skyM=new T.MeshBasicMaterial({color:0xffc46a,fog:false}),sky=[...Array(7)].map((_,i)=>{const o=new T.Group();o.add(new T.Mesh(new T.CylinderGeometry(.34,.25,.62,10),skyM),new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0],3)),haloM));sc.add(o);return{o,p:i/7,x:((i*5)%7-3)*2.4,z:((i*3)%7-3)*1.6}});
let isles=[],ring=0,mp=[0,0];
function build(r){isles.forEach(g=>{sc.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose())});isles=[];f=r/9.8;U.hr.value=r;MS=.86*f;ring=r+6.3*f;pr=r+2+.84*f;boats.forEach(b=>b.o.scale.setScalar(1.6*f));const RN=r+12.4*f,RM=r+18.5*f,A=[0,1.15,2.05,MA-.68,MA+.68,5.3],add=(g,x,z,q,ry)=>{g.position.set(x,0,z);g.rotation.y=ry;g.userData.q=q;sc.add(g);isles.push(g)};
 mp=dir(MA,RM);{const m=mainIsle();m.scale.setScalar(MS);add(m,...mp,8.2*MS,MA+PI)}const at=A.map((a,i)=>i?dir(a,RN):[.5,RN]);at.forEach((p,i)=>{const g=neighbor(i);g.scale.setScalar(f);add(g,...p,3.3*f,Math.atan2(-p[0],-p[1]))});
 const k=geo(),e=(p,q,a,b)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);return[[p[0]+dx/l*a,p[1]+dz/l*a],[q[0]-dx/l*b,q[1]-dz/l*b]]};
 bridge(k,[.5,r-.2],[.5,RN-3*f],.24,.4*f,1.95*f);bridge(k,dir(MA,r-.2),dir(MA,RM-7.7*MS),.24,.4*f,2.1*f);
 [[1,2],[2,3],[4,5],[5,0]].forEach(([i,j])=>bridge(k,...e(at[i],at[j],3*f,3*f),.4*f,.4*f,1.3*f));[3,4].forEach(i=>bridge(k,...e(at[i],mp,3*f,7.7*MS),.4*f,.4*f,1.1*f));
 const g=k.done();sc.add(g);g.userData.q=0;isles.push(g)}
function night(n){toonB.emissive.setHex(n?0x4a2f1c:0);U.n.value=n?1:0;haloM.opacity=n?.5:0;lampM.color.setHex(n?0xffa24a:0xd8432f);wakeM.opacity=n?.13:.3;sky.forEach(s=>s.o.visible=n)}
const near=(g,c,m)=>Math.hypot(g.position.x-c.x,g.position.z-c.z)<m;
/* 客人的小木船：跟其他船走同一圈、同樣快，所以不會相撞。放在最空、又不會躲在橋後面的地方；grow：剛下水，從小變大 */
function launch(grow){const on=boats.filter(b=>!b.moor),d=(a,m)=>Math.abs(Math.atan2(Math.sin(a-m),Math.cos(a-m)));let best=0,bs=-1;
 for(let i=0;i<120;i++){const a=i/120*PI*2,q=Math.min(...on.map(b=>d(a,b.a)))-(Math.min(d(a,0),d(a,MA))<.3?.35:0);if(q>bs){bs=q;best=a}}
 const b=mkBoat(4);b.a=best;b.ph=best*3;b.s=grow?.01:1;b.o.scale.setScalar(1.6*f*b.s);boats.push(b);b.o.userData.a=best;return b.o}
function dock(o){const i=boats.findIndex(b=>b.o===o);if(i<0)return;boats.splice(i,1);sc.remove(o);o.traverse(m=>m.geometry&&m.geometry!==wakeG&&m.geometry.dispose())}
function tick(dt,t,cam){U.t.value=t/1000;const c=cam.position;
 hills.forEach(g=>g.visible=g.position.x*c.x+g.position.z*c.z<0);isles.forEach(g=>{if(g.userData.q)g.visible=!near(g,c,g.userData.q+8)});   /* 鏡頭快撞到的島先收起來，才不會擋住自己的小島 */
 boats.forEach(b=>{if(b.moor)b.wk.visible=false;else b.a+=dt*.055;const[x,z]=dir(b.a,b.moor?pr:ring),w=t/1000*1.5+b.ph;b.o.position.set(x,WY+Math.sin(w*.8)*.04,z);b.o.rotation.y=b.a;b.b.rotation.x=Math.sin(w*.7)*.035;if(b.s<1)b.o.scale.setScalar(1.6*f*(b.s=Math.min(1,b.s+dt*1.6)));const g=b.moor?.12:1;   /* 靠在碼頭的那艘只輕輕晃，船夫在等人 */
  b.man.rotation.z=-.06*g-Math.sin(w)*.1*g;b.pole.rotation.z=-.3*g+Math.sin(w)*.24*g;b.o.visible=!near(b.o,c,5)});
 if(U.n.value)sky.forEach(s=>{s.p=(s.p+dt*.012)%1;const p=s.p;s.o.position.set(mp[0]+s.x*f+Math.sin(p*9+s.x)*.8,(5+p*15)*f,mp[1]+s.z*f);s.o.visible=s.o.position.distanceTo(c)>26;s.o.scale.setScalar(f*Math.min(1,p*8,(1-p)*8)+.001)})}
return{build,night,tick,boats,PIER,launch,dock}};
