/* 開運籤的立體貔貅頭（2026-12-26 大熊：要真的立體、拿手機搖）。cny-games.html 進「開運籤」時才載，載不到就用 cny-fun.js 的平面圖。
   CnyLot3D.load() 先把模型抓好；CnyLot3D.open(button, '第八籤') 回傳 {hit(n), out(), acc(x,y), tilt(yaw,pitch), stop()}
   模型是大熊的藍貔貅 nian3d/gacha-blue.glb，只留頭，顏色轉成石頭、金色留金箔。要先載 three r128、GLTFLoader、DRACOLoader */
window.CnyLot3D=(()=>{let P=null;const S0=1.35,CY=1.36;
const load=()=>P||(P=new Promise((ok,no)=>{const T=THREE,gl=new T.GLTFLoader();gl.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))));
 gl.load('nian3d/gacha-blue.glb?v=20261222b',o=>{try{let ms;o.scene.updateMatrixWorld(true);o.scene.traverse(q=>{if(q.isMesh&&!ms)ms=q});
  const g=ms.geometry.index?ms.geometry.toNonIndexed():ms.geometry.clone();g.applyMatrix4(ms.matrixWorld);g.computeBoundingBox();const b=g.boundingBox,s=2.2/(b.max.y-b.min.y)*S0;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(s,s,s);g.translate(0,-CY,0);
  /* 只留脖子以上；兩隻手剛好貼在下巴旁邊，一起去掉 */
  const p=g.attributes.position,keep=[],lo=x=>.14*Math.max(0,Math.min(1,(Math.abs(x)-.26)/.14));for(let i=0;i<p.count;i+=3)if([0,1,2].some(k=>p.getY(i+k)>lo(p.getX(i+k))))keep.push(i,i+1,i+2);keep.forEach(i=>p.setY(i,Math.max(p.getY(i),lo(p.getX(i)))));   /* 邊緣削平 */
  const h=new T.BufferGeometry();['position','normal','uv'].forEach(n=>{const a=g.attributes[n],z=a.itemSize,f=new Float32Array(keep.length*z);keep.forEach((v,i)=>{f[i*z]=a.getX(v);f[i*z+1]=a.getY(v);if(z>2)f[i*z+2]=a.getZ(v)});h.setAttribute(n,new T.BufferAttribute(f,z))});
  const im=ms.material.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),q=d.data;
  for(let i=0;i<q.length;i+=4){const r=q[i],G=q[i+1],B=q[i+2];if(r>170&&G>120&&B<110){q[i]=232;q[i+1]=176;q[i+2]=66;continue}const v=72+(r*.35+G*.5+B*.15)*.56+((i/4*7919)%97)/97*14-7;q[i]=v;q[i+1]=v*.985;q[i+2]=v*.93}x.putImageData(d,0,0);
  ok({h,c})}catch(e){no(e)}},undefined,no)})).catch(e=>{P=null;throw e});
function open(el,name){return load().then(({h,c})=>{const T=THREE,cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,40),piv=new T.Group(),t=new T.CanvasTexture(c);t.flipY=false;S.add(new T.HemisphereLight(0xffffff,0x6d6558,.72));const l=new T.DirectionalLight(0xfff0d4,.58);l.position.set(-3,6,6);S.add(l);
 piv.add(new T.Mesh(h,new T.MeshLambertMaterial({map:t,side:T.DoubleSide})));const pl=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshLambertMaterial({color:0x6f6a60}));pl.scale.set(.66,.16,.5);pl.position.set(0,.13,-.12);piv.add(pl);S.add(piv);
 /* 地上的影子 */
 const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d'),gr=sx.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(20,4,4,.6)');gr.addColorStop(1,'rgba(20,4,4,0)');sx.fillStyle=gr;sx.fillRect(0,0,128,128);const sh=new T.Mesh(new T.PlaneGeometry(3,2.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=-.03;S.add(sh);
 /* 竹籤：紅頭朝外，一節一節吐 */
 const W=160,H=1040,k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d'),g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#dcb06a');g.addColorStop(.4,'#f7dfa6');g.addColorStop(1,'#d3a156');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(140,92,38,.28)';x.lineWidth=2;[26,58,97,131].forEach(v=>{x.beginPath();x.moveTo(v,0);x.lineTo(v,H);x.stroke()});x.fillStyle='#c8322a';x.fillRect(0,H-150,W,150);x.fillStyle='#8d5f28';x.fillRect(0,H-160,W,8);
 x.fillStyle='#7c2018';x.textAlign='center';x.textBaseline='middle';x.font='700 104px "Kaiti TC","BiauKai","DFKai-SB","Songti TC","Noto Serif TC",serif';const a=[...name];a.forEach((q,i)=>x.fillText(q,W/2,H-226-(a.length-1-i)*116));
 const kt=new T.CanvasTexture(k);kt.anisotropy=4;const side=new T.MeshLambertMaterial({color:0xc99a55}),tip=new T.MeshLambertMaterial({color:0xb32b24}),face=new T.MeshLambertMaterial({map:kt}),st=new T.Mesh(new T.BoxGeometry(.2,1.3,.035),[side,side,side,tip,face,face]);
 const MY=.4,Z0=.08,ZO=[0,.36,.52,.7,.9,1.08],RX=-Math.PI/2+.2;st.rotation.x=RX;piv.add(st);
 let tilt0=false,push=0,goal=0,on=true,last=performance.now(),yaw=0,pit=0,ty=0,tp=0,rz=0,vz=0,py=0,vy=0,tw=0,vt=0,fly=0,from=null;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,size=()=>{const r=el.getBoundingClientRect(),w=Math.max(120,Math.round(r.width)),e=Math.max(160,Math.round(r.height));if(size.w===w&&size.e===e)return;size.w=w;size.e=e;R.setSize(w,e,false);cam.aspect=w/e;const v=Math.tan(12*Math.PI/180),D=Math.max(1.52/(v*cam.aspect),1.75/v);cam.position.set(0,1.15+D*.13,D);cam.lookAt(0,.42,0);cam.updateProjectionMatrix()};
 const qe=new T.Quaternion(),pe=new T.Vector3(),q0=new T.Quaternion(),p0=new T.Vector3();
 function step(n){if(!on)return;if(!cv.isConnected&&step.up)return stop();step.up=true;const dt=Math.min(.033,(n-last)/1000);last=n;size();
  /* 三條彈簧：左右晃、上下跳、扭頭 */
  vz+=(-190*rz-9*vz)*dt;rz+=vz*dt;vy+=(-230*py-12*vy)*dt;py+=vy*dt;if(py<0){py=0;vy=Math.abs(vy)*.35}vt+=(-150*tw-8*vt)*dt;tw+=vt*dt;const s=Math.min(1,dt*7);yaw+=(ty-yaw)*s;pit+=(tp-pit)*s;
  const i=calm?0:n/1000;piv.rotation.set(pit+Math.sin(i*1.3)*.012,yaw+tw+(calm?0:Math.sin(i*.8)*.07),Math.max(-.42,Math.min(.42,rz)));piv.position.y=Math.min(.5,py);sh.material.opacity=1-piv.position.y*1.2;
  if(!fly){push+=(goal-push)*Math.min(1,dt*14);st.position.set(0,MY-push*.2,Z0+push)}
  else{const u=Math.min(1,(n-fly)/900),e=1-Math.pow(1-u,3);qe.setFromEuler(new T.Euler(-.13,0,-.1*e));pe.set(.02,-.2,2.05);st.quaternion.copy(q0).slerp(qe,e);st.position.lerpVectors(p0,pe,e);st.position.y+=Math.sin(u*Math.PI)*.35+(u===1&&!calm?Math.sin(i*3)*.012:0);st.position.z+=Math.sin(u*Math.PI)*.35}
  R.render(S,cam);requestAnimationFrame(step)}
 const stop=()=>{if(!on)return;on=false;t.dispose();kt.dispose();R.dispose();if(R.forceContextLoss)R.forceContextLoss()};
 cv.style.cssText='width:100%;height:100%;display:block';cv.setAttribute('aria-hidden','true');el.replaceChildren(cv);el.classList.add('d3');requestAnimationFrame(step);let dir=1;
 return{hit(n){goal=ZO[n]||0;dir=-dir;vz+=dir*3.6;vy+=2.1;vt+=dir*2.4},
  acc(ax,ay){vz+=Math.max(-1,Math.min(1,-ax/22))*1.5;vy+=Math.min(1,Math.abs(ay)/24)*.9;vt+=Math.max(-1,Math.min(1,ax/22))*.7},
  tilt(a,b){if(tilt0)return;ty=Math.max(-.6,Math.min(.6,a));tp=Math.max(-.2,Math.min(.24,b))},
  out(){vy+=2.6;vt=0;ty=tp=0;tilt0=true;st.updateMatrixWorld(true);S.attach(st);q0.copy(st.quaternion);p0.copy(st.position);fly=performance.now()},stop,_:{piv,st}}})}
return{load,open}})();
