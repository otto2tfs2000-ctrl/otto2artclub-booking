/* 2026-11-29 大熊：聖誕五個人換成 Meshy 做好的 3D 模型（禮物精靈、薑餅烘焙師、彩繪精靈、粉雪女王、薄荷雪怪）。
   原本 Meshy 檔一個 45～118MB（兩百萬面），先減到 1.6 萬面＋1024 貼圖，一個約 0.8MB，放在 folk3d/。
   Meshy 給的模型沒有骨架 → 這裡載入的時候自動綁 7 根骨頭（屁股、身體、頭、兩手、兩腳），照每個人量好的關節位置分權重，
   所以手腳可以動：走路擺手踏步、揮手、跳、丟東西。粉雪女王穿長裙，沒有腳，用身體搖擺滑著走。
   用法：立牌做好之後 Folk3D.attach(立牌group, 'giftelf', 身高, {roam:可以散步的半徑, ground:(x,z)=>地面高度, ok:(x,z)=>那裡可不可以走})；
   模型下載好之前、或下載失敗，原本的立牌照常顯示，不會壞。
   每一格由頁面的立牌 tick 呼叫 Folk3D.tick(g, now, 可不可以自己動, {y,sx,sy,rz,spin})：hop/wave/love… 照原本名字對到手腳動作 */
(function(){
const V='20261129a';
/* 關節位置：模型原始座標（身高 -0.95～0.95，臉朝 +z）。cx 身體中線、hip 屁股高度、legs 兩腳 x（null＝長裙沒有腳）、
   sh 肩膀高度、shX 肩膀離中線、hd 兩手手掌中心、ar 手臂粗細（肩膀到手掌這根管子裡的才算手，裙子披肩不會被拉走）、amp 手可以舉多大（披肩蓋住手的要小）、neck 脖子、
   box 拿在手上的東西整塊跟著那隻手（s:0 負x側、1 正x側）、hand 手的位置（噴粒子用）、tipSide 拿道具的那隻手 */
const CFG={
  giftelf:{cx:0,hip:-.66,legs:[-.115,.12],legOut:.26,sh:-.09,shX:.22,hd:[[-.36,-.47,.12],[.41,-.38,.24]],ar:.09,amp:.5,neck:-.02,
    box:[{s:1,x:[.08,.52],y:[-.46,-.04],z:[.16,.62]}],hand:[[-.36,-.47,.1],[.36,-.3,.35]],tipSide:1,wave:0},
  baker:{cx:-.02,hip:-.72,legs:[-.15,.11],legOut:.3,sh:-.08,shX:.22,hd:[[-.36,-.29,.17],[.31,-.26,.17]],ar:.09,amp:1,neck:-.02,
    box:[{s:1,x:[.14,.58],y:[-.38,.1],z:[-.05,.62]},{s:0,x:[-.6,-.2],y:[-.52,-.04],z:[-.05,.62]}],hand:[[-.4,-.35,.2],[.32,-.22,.2]],tipSide:0,wave:1},
  elf:{cx:-.055,hip:-.56,legs:[-.17,.07],legOut:.24,sh:-.1,shX:.2,hd:[[-.42,-.32,.15],[.35,-.32,.15]],ar:.08,amp:1,neck:-.03,
    box:[{s:1,x:[.18,.66],y:[-.46,.09],z:[-.3,.62]},{s:0,x:[-.62,-.28],y:[-.66,.05],z:[-.3,.62]}],hand:[[-.42,-.32,.1],[.57,.03,.1]],tipSide:1,wave:1},
  queen:{cx:0,hip:-.45,legs:null,sh:-.13,shX:.25,hd:[[-.39,-.38,.25],[.49,-.49,.15]],ar:.1,amp:.6,neck:-.04,
    box:[{s:0,x:[-.72,-.3],y:[-.5,.05],z:[.04,.62]}],hand:[[-.52,-.1,.2],[.49,-.49,.1]],tipSide:0,wave:0},
  yeti:{cx:0,hip:-.62,legs:[-.18,.18],legOut:.34,sh:-.06,shX:.3,hd:[[-.44,-.55,.05],[.44,-.55,.05]],ar:.13,amp:.7,neck:-.02,
    box:[],hand:[[-.44,-.55,.1],[.44,-.55,.1]],tipSide:1,wave:1}};
const cache={};
function load(k){if(!cache[k])cache[k]=new Promise((res,rej)=>{if(!THREE.GLTFLoader){rej('no loader');return}new THREE.GLTFLoader().load('folk3d/'+k+'.glb?v='+V,res,undefined,rej)});return cache[k]}
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function build(gl,k,H){const c=CFG[k],s=H/1.9;let src=null;gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(o.isMesh&&!src)src=o});
  const geo=src.geometry.clone().applyMatrix4(src.matrixWorld),P=geo.attributes.position,n=P.count,SI=new Uint16Array(n*4),SW=new Float32Array(n*4),w=new Float32Array(7);
  /* 骨頭：0 屁股 1 身體 2 頭 3 負x手 4 正x手 5 負x腳 6 正x腳 */
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),dx=x-c.cx;w.fill(0);
    const wh=sm(c.neck-.04,c.neck+.04,y);let side=dx<0?0:1,arm=0,inBox=false;
    for(const b of c.box)if(x>=b.x[0]&&x<=b.x[1]&&y>=b.y[0]&&y<=b.y[1]&&z>=b.z[0]&&z<=b.z[1]){inBox=true;side=b.s;arm=1;break}
    if(!inBox){for(let j=0;j<2;j++){const h=c.hd[j],Sx=c.cx+(j?1:-1)*c.shX,Dx=h[0]-Sx,Dy=h[1]-c.sh,Dz=h[2],L2=Dx*Dx+Dy*Dy+Dz*Dz,tt=((x-Sx)*Dx+(y-c.sh)*Dy+z*Dz)/L2,tc=Math.min(1,Math.max(0,tt)),
        ex=x-Sx-tc*Dx,ey=y-c.sh-tc*Dy,ez=z-tc*Dz,d=Math.sqrt(ex*ex+ey*ey+ez*ez),r=c.ar*(tt>1?1.25:1),a=(1-sm(r,r+.05,d))*sm(.02,.3,tt)*(1-wh);
        if(a>arm){arm=a;side=j}}}
    let leg=0;if(c.legs&&!inBox)leg=sm(c.hip+.03,c.hip-.07,y)*(1-sm(c.legOut-.03,c.legOut+.03,Math.abs(dx)));
    const lp=sm(-.025,.025,dx),hd=inBox?0:wh,rest=Math.max(0,1-hd-arm-leg),sp=rest*sm(c.hip-.02,c.hip+.12,y);
    w[0]=rest-sp;w[1]=sp;w[2]=hd;w[3+side]=arm;w[5]=leg*(1-lp);w[6]=leg*lp;
    const ord=[0,1,2,3,4,5,6].sort((a,b)=>w[b]-w[a]);let tot=0;for(let j=0;j<4;j++)tot+=w[ord[j]];if(tot<=0){ord[0]=0;w[0]=1;tot=1}
    for(let j=0;j<4;j++){SI[i*4+j]=ord[j];SW[i*4+j]=w[ord[j]]/tot}}
  geo.translate(0,.95,0);geo.scale(s,s,s);geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
  const m0=Array.isArray(src.material)?src.material[0]:src.material,map=m0.map;if(map){map.encoding=THREE.LinearEncoding;map.anisotropy=4;map.needsUpdate=true}
  /* 吃一點燈光有立體感，再加自己發光，晚上才不會黑掉（原本的立牌完全不吃燈光） */
  const mat=new THREE.MeshLambertMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.5,skinning:true});mat.color.setScalar(.62);
  if(window.F3DEBUG){const C=[[.5,.5,.5],[1,.9,.2],[.2,.8,.3],[1,.2,.2],[1,.5,.1],[.2,.4,1],[.4,.8,1]],col=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++){let v=0;for(let j=0;j<4;j++)v+=SW[i*4+j]*C[SI[i*4+j]][k];col[i*3+k]=v}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));mat.map=null;mat.emissiveMap=null;mat.emissive.setScalar(.3);mat.vertexColors=true;mat.color.setScalar(.8)}
  const Y=v=>(v+.95)*s,X=v=>v*s,B=()=>new THREE.Bone(),bn=[B(),B(),B(),B(),B(),B(),B()],hipY=Y(c.hip);
  bn[0].position.set(X(c.cx),hipY,0);bn[1].position.set(0,.02*s,0);bn[0].add(bn[1]);bn[2].position.set(0,Y(c.neck)-hipY-.02*s,0);bn[1].add(bn[2]);
  [-1,1].forEach((d,j)=>{const a=bn[3+j];a.position.set(d*X(c.shX),Y(c.sh)-hipY-.02*s,0);bn[1].add(a)});
  if(c.legs)c.legs.forEach((lx,j)=>{const l=bn[5+j];l.position.set(X(lx-c.cx),0,0);bn[0].add(l)});else{bn[5].position.set(0,0,0);bn[6].position.set(0,0,0);bn[0].add(bn[5],bn[6])}
  const mesh=new THREE.SkinnedMesh(geo,mat);mesh.add(bn[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bn));mesh.frustumCulled=false;
  /* 手的位置（相對手臂骨頭），噴顏料、丟薑餅、雪花從這裡出來 */
  const hands=[0,1].map(j=>{const h=c.hand[j];return new THREE.Vector3(X(h[0]-c.cx)-(j?1:-1)*X(c.shX),Y(h[1])-Y(c.sh),X(h[2]))});
  return{mesh,bn,hands,c,s,H}}
/* 換掉立牌的樣子：圖片、厚度、木頭底座藏起來；點擊用的 sp 改成看不到的長方體（還是點得到） */
function swap(g,f,o){const u=g.userData;if(u.atx){u.atx.dispose();u.atx=null}u.atlas=null;u.loading=false;
  u.st.children.forEach(ch=>{if(ch!==u.sp)ch.visible=false});
  g.children.forEach(ch=>{if(ch!==u.st&&ch!==u.csh&&!ch.isSprite)ch.visible=false});
  const sp=u.sp,W=f.H*.5;sp.geometry=new THREE.BoxGeometry(W,f.H,W*.8).translate(0,f.H/2,0);sp.material=new THREE.MeshBasicMaterial({visible:false});sp.position.set(0,0,0);sp.scale.set(1,1,1);sp.rotation.set(0,0,0);
  u.st.add(f.mesh);if(u.csh){u.csh.position.y=.02;u.cs0=f.H*.34;u.fk=1}if(u.bub)u.bub.position.y=f.H+.2;
  u.Hc=u.H=f.H;u.f3=Object.assign(f,{roam:o.roam||0,ground:o.ground,ok:o.ok,off:new THREE.Vector3(),to:null,wait:3+Math.random()*4,ph:0,spd:0,q:null,last:0,home:true});}
function attach(g,k,H,o){if(!CFG[k]||!window.THREE)return;o=o||{};load(k).then(gl=>{try{swap(g,build(gl,k,H),o)}catch(e){console.warn('folk3d',k,e)}}).catch(e=>console.warn('folk3d load',k,e))}
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_q=new THREE.Quaternion();
/* 一格：散步（走到附近一點、停一下、再走回原位）＋轉向（走路朝前進方向，停下來慢慢轉向鏡頭）＋手腳姿勢 */
function tick(g,now,idle,fx,cam){const u=g.userData,f=u.f3;if(!f)return false;const dt=f.last?Math.min(.05,(now-f.last)/1000):.016;f.last=now;
  const st=u.st,busy=!!u.anim;let walking=false;
  if(f.roam&&!busy&&idle){if(f.to){_a.copy(f.to).sub(f.off);_a.y=0;const d=_a.length(),v=.55*f.H/2.3;
      if(d<.04){f.to=null;f.wait=3+Math.random()*5}else{f.off.addScaledVector(_a.normalize(),Math.min(d,v*dt));walking=true}}
    else if((f.wait-=dt)<=0){if(f.home){g.getWorldPosition(_b);for(let k=0;k<8;k++){const a=Math.random()*6.283,r=f.roam*(.5+Math.random()*.5),px=Math.cos(a)*r,pz=Math.sin(a)*r;
        if(!f.ok||f.ok(_b.x+px,_b.z+pz)){f.to=new THREE.Vector3(px,0,pz);break}}if(!f.to){f.wait=4;return tick2(g,u,f,now,dt,fx,cam,false)}}else f.to=new THREE.Vector3();f.home=!f.home}}
  return tick2(g,u,f,now,dt,fx,cam,walking)}
function tick2(g,u,f,now,dt,fx,cam,walking){const st=u.st;
  f.spd+=((walking?1:0)-f.spd)*Math.min(1,dt*6);if(walking)f.ph+=dt*7.5;
  st.position.set(f.off.x,fx.y,f.off.z);
  if(f.ground){g.getWorldPosition(_b);const wx=_b.x+f.off.x,wz=_b.z+f.off.z;st.position.y+=f.ground(wx,wz)-_b.y}
  if(u.csh){const k=Math.max(.35,1-(fx.y||0)*1.1);u.csh.position.x=f.off.x;u.csh.position.z=f.off.z;u.csh.scale.set(f.H*.34*k,f.H*.27*k,1);u.csh.material.opacity=.45*k}if(u.bub){u.bub.position.x=f.off.x;u.bub.position.z=f.off.z}
  /* 轉向：先算要看哪裡，再慢慢轉過去（不會一格就轉過去） */
  if(!f.q)f.q=st.quaternion.clone();st.quaternion.copy(f.q);
  if(walking){g.localToWorld(_a.copy(f.to));st.getWorldPosition(_b);_a.y=_b.y;if(_a.distanceToSquared(_b)>1e-4)st.lookAt(_a)}
  else if(cam){st.getWorldPosition(_b);_a.set(cam.position.x,_b.y,cam.position.z);st.lookAt(_a)}
  _q.copy(st.quaternion);st.quaternion.copy(f.q).slerp(_q,Math.min(1,dt*(walking?6:2.2)));f.q.copy(st.quaternion);
  if(fx.spin)st.rotateY(fx.spin);if(fx.rz)st.rotateZ(fx.rz*.5);st.scale.set(fx.sx||1,fx.sy||1,fx.sx||1);
  pose(u,f,now,dt);
  /* 噴粒子的位置跟著手走 */
  const tw=f.bn[3+f.c.tipSide].localToWorld(_a.copy(f.hands[f.c.tipSide])),tl=st.worldToLocal(tw);u.tip=[tl.x,tl.y,tl.z];
  const ow=f.bn[4-f.c.tipSide].localToWorld(_a.copy(f.hands[1-f.c.tipSide])),ol=st.worldToLocal(ow);u.tip2=[ol.x,ol.y,ol.z];
  return true}
/* 手腳姿勢。手臂往前擺＝rotation.x 負；往外舉：負x手 rotation.z 負、正x手 rotation.z 正。
   Meshy 的手是跟身體黏在一起捏的，往旁邊舉太高腋下會拉出一片皮 → 舉手都是往前抬為主、往外只開一點 */
function pose(u,f,now,dt){const b=f.bn,c=f.c,T=now/1000,t=u.anim?(now-u.a0)/1000:0,w=f.spd,sw=Math.sin(f.ph),legs=!!c.legs;
  const R={hx:0,hy:0,hz:0,sx:0,sy:0,sz:0,dx:0,dy:0,dz:0,a:[[0,0,0],[0,0,0]],l:[[0,0,0],[0,0,0]],bob:0};
  /* 平常：呼吸、頭慢慢歪、手輕輕晃 */
  R.sx=Math.sin(T*1.7)*.025;R.dz=Math.sin(T*.9)*.06;R.dy=Math.sin(T*.6)*.12;
  for(let j=0;j<2;j++){const d=j?1:-1;R.a[j][2]=d*(.06+Math.sin(T*1.7+j)*.03);R.a[j][0]=Math.sin(T*1.1+j*2)*.05}
  /* 走路：腳前後踏、手反方向擺、身體一上一下；沒有腳的（粉雪女王）左右搖著滑 */
  if(w>.01){if(legs){R.l[0][0]=sw*.55*w;R.l[1][0]=-sw*.55*w;R.bob=Math.abs(Math.cos(f.ph))*.05*f.H*w;R.sy+=sw*.08*w}
    else{R.sz+=sw*.07*w;R.bob=Math.abs(Math.cos(f.ph))*.025*f.H*w}
    R.a[0][0]+=-sw*.4*w;R.a[1][0]+=sw*.4*w;R.sx+=.05*w}
  const ease=x=>Math.sin(Math.min(1,Math.max(0,x))*Math.PI),A=u.anim,tip=c.tipSide,wv=c.wave;
  if(A==='hop'){const q=Math.min(1,Math.max(0,(t-.12)/.63)),up=ease(q);for(let j=0;j<2;j++){R.a[j][2]+=(j?1:-1)*.4*up;R.a[j][0]-=.55*up}
    if(legs){R.l[0][0]-=.35*up;R.l[1][0]-=.35*up}R.hx-=.15*up;if(t<.12)R.sx+=.15*(t/.12)}
  else if(A==='wave'||A==='wand'){const e=ease(t/1.4),j=A==='wand'?tip:wv,d=j?1:-1;R.a[j][0]-=1.05*e;R.a[j][2]+=d*(.3+Math.sin(t*11)*.22)*e;R.dz+=-d*.15*e}
  else if(A==='love'){const e=ease(t);for(let j=0;j<2;j++){R.a[j][0]-=.85*e;R.a[j][2]+=(j?-1:1)*.35*e}R.dz+=Math.sin(t*9)*.12*e;R.sx+=.1*e}
  else if(A==='shake'||A==='shiver'){const e=ease(t/1.05);for(let j=0;j<2;j++)R.a[j][0]+=Math.sin(t*40+j*3)*.25*e;if(A==='shiver'){R.sz+=Math.sin(t*48)*.05*e;for(let j=0;j<2;j++)R.a[j][2]-=(j?1:-1)*.12*e}}
  else if(A==='pop'){const e=ease(t/1.1);for(let j=0;j<2;j++){R.a[j][0]-=.8*e;R.a[j][2]+=(j?1:-1)*.25*e}if(t<.25&&legs){R.l[0][0]-=.25;R.l[1][0]-=.25}}
  else if(A==='toss'||A==='throw'){const j=A==='toss'?tip:1,k=t<.4?t/.4:t<.65?1-(t-.4)/.25*2.2:-1.2*(1-Math.min(1,(t-.65)/.6));R.a[j][0]+=k*.9;R.sx-=k*.12;R.sy+=(j?-1:1)*k*.15}
  else if(A==='sway'){const e=ease(t/1.4);R.sz+=Math.sin(t*9)*.1*e;for(let j=0;j<2;j++)R.a[j][2]+=(j?1:-1)*.25*e}
  else if(A==='twirl'){const e=ease(t/1.8);for(let j=0;j<2;j++){R.a[j][2]+=(j?1:-1)*.35*e;R.a[j][0]-=.3*e}R.sy+=Math.sin(t*6)*.3*e}
  else if(A==='stomp'){const k=Math.min(2,Math.floor(t/.5)),q=(t-k*.5)/.5,e=ease(q);if(legs){R.l[k%2][0]-=.5*e}for(let j=0;j<2;j++)R.a[j][2]+=(j?1:-1)*.3*e}
  b[0].position.y=b[0].userData.y0==null?(b[0].userData.y0=b[0].position.y):b[0].userData.y0+R.bob;
  b[1].rotation.set(R.sx,R.sy,R.sz);b[2].rotation.set(R.dx+R.hx,R.dy+R.hy,R.dz+R.hz);
  for(let j=0;j<2;j++){const m=c.amp;b[3+j].rotation.set(R.a[j][0]*m,R.a[j][1]*m,R.a[j][2]*m);b[5+j].rotation.set(R.l[j][0],R.l[j][1],R.l[j][2])}}
window.Folk3D={attach,tick,load,CFG};
})();
