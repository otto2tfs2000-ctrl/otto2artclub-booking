/* 開運籤的立體場景（2026-12-26 大熊：換成虎爺、要立體、拿手機搖）。虎爺住在桌子底下：搖手機桌子就晃，牠一步一步鑽出來，最後咬著籤跑到面前。
   cny-games.html 進「開運籤」時才載，載不到就用 cny-fun.js 的平面圖。要先載 three r128、GLTFLoader、DRACOLoader。
   CnyLot3D.load() 先把模型抓好；CnyLot3D.open(button, '第八籤') 回傳 {hit(n), out(), acc(x,y), tilt(yaw,pitch), turn(手指滑幾像素), stop()} */
window.CnyLot3D=(()=>{let P=null;const PI=Math.PI,H=1.5,TZ=[-.85,-.6,-.4,-.15,.14],LIFT=[0,.1,.42,.95,1.68],OUT=1.7;
const load=()=>P||(P=new Promise((ok,no)=>{const T=THREE,gl=new T.GLTFLoader();gl.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))));
 gl.load('nian3d/tiger.glb?v=20261222b',o=>{let ms;o.scene.updateMatrixWorld(true);o.scene.traverse(q=>{if(q.isMesh&&!ms)ms=q});if(!ms)return no(Error('虎爺模型是空的'));
  const g=ms.geometry.clone();g.applyMatrix4(ms.matrixWorld);g.computeBoundingBox();const b=g.boundingBox,s=H/(b.max.y-b.min.y);g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(s,s,s);const t=ms.material.map;t.encoding=T.LinearEncoding;ok({g,t})},undefined,no)})).catch(e=>{P=null;throw e});
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
/* 桌布：紅底、金邊、下面一圈流蘇，花樣用貔貅額頭那種四角星 */
const cloth=(w,star)=>cvs(w,512,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c93227');g.addColorStop(1,'#a8231d');x.fillStyle=g;x.fillRect(0,0,W,H-34);
  for(let i=0;i<W;i+=64){const v=x.createLinearGradient(i,0,i+64,0);v.addColorStop(0,'rgba(60,0,0,.2)');v.addColorStop(.45,'rgba(255,190,150,.09)');v.addColorStop(1,'rgba(60,0,0,.2)');x.fillStyle=v;x.fillRect(i,0,64,H-34)}
  x.fillStyle='#edbb52';x.fillRect(0,H-78,W,8);x.fillRect(0,H-62,W,28);x.fillStyle='#d79b35';for(let i=3;i<W;i+=12)x.fillRect(i,H-36,7,36);
  const st=(a,b,r)=>{x.beginPath();for(let k=0;k<8;k++){const q=k*PI/4,d=k%2?r*.34:r;x[k?'lineTo':'moveTo'](a+Math.sin(q)*d,b-Math.cos(q)*d)}x.closePath();x.fill()};x.fillStyle='#f3c95a';star.forEach(s=>st(...s))});
function open(el,name){return load().then(({g,t})=>{const T=THREE,cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),trash=[];R.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,60),W=new T.Group(),desk=new T.Group(),L=(c,o)=>new T.MeshLambertMaterial({color:c,...o}),add=(p,geo,m,x,y,z)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q};
 S.add(new T.HemisphereLight(0xffffff,0x7a5548,.66));const sun=new T.DirectionalLight(0xfff0d4,.72),rim=new T.DirectionalLight(0xffc46a,.75);sun.position.set(-4,6,6);rim.position.set(6,4,-2);S.add(sun,rim,W);W.add(desk);
 /* 影子 */
 const sh=cvs(128,128,(x)=>{const r=x.createRadialGradient(64,64,6,64,64,64);r.addColorStop(0,'rgba(20,4,4,.62)');r.addColorStop(1,'rgba(20,4,4,0)');x.fillStyle=r;x.fillRect(0,0,128,128)}),shade=(w,d)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false}));q.rotation.x=-PI/2;W.add(q);return q},dsh=shade(4.4,2.6);dsh.position.set(0,.005,-.6);const tsh=shade(1.9,1.5);tsh.position.y=.01;
 /* 桌子：桌面、桌布（正面那片會被虎爺頂起來） */
 const TH=1.78,F=.06,red=L(0xc2342a),gold=L(0xedbb52,{emissive:0x6a4408,emissiveIntensity:.35}),wood=L(0x7a4527),dark=new T.MeshBasicMaterial({color:0x2a0808});
 add(desk,new T.BoxGeometry(3.3,.1,1.42),wood,0,TH,-.62);add(desk,new T.BoxGeometry(3.24,.045,1.38),red,0,TH+.07,-.62);add(desk,new T.BoxGeometry(3.34,.05,.05),gold,0,TH+.02,F+.04);
 for(const s of[-1,1])add(desk,new T.PlaneGeometry(1.34,1.66),new T.MeshLambertMaterial({map:cloth(512,[[256,200,60]]),side:T.DoubleSide,transparent:true}),s*1.6,TH-.88,-.62).rotation.y=s*PI/2;
 add(desk,new T.PlaneGeometry(3.2,1.7),dark,0,TH-.9,-1.26);
 const flap=new T.Group();flap.position.set(0,TH-.05,F);desk.add(flap);const fg=new T.PlaneGeometry(3.2,1.71,24,10);fg.translate(0,-.855,0);const fp=fg.attributes.position,f0=fp.array.slice();flap.add(new T.Mesh(fg,new T.MeshLambertMaterial({map:cloth(1024,[[512,190,84],[230,215,46],[794,215,46]]),side:T.DoubleSide,transparent:true})));
 /* 桌上：籤筒、橘子、元寶，會跟著跳 */
 const tops=[],top=(x,z,f)=>{const q=new T.Group();q.position.set(x,TH+.09,z);f(q);desk.add(q);tops.push({q,y:TH+.09,v:0,h:0});return q},bam=L(0xe9c582),tipR=L(0xc8322a),org=L(0xf39a2b),leaf=L(0x4f8f45);
 top(0,-.62,q=>{add(q,new T.CylinderGeometry(.27,.24,.62,28),L(0xb9793c),0,.31,0);add(q,new T.CylinderGeometry(.285,.285,.06,28),gold,0,.6,0);add(q,new T.CylinderGeometry(.262,.262,.06,28),gold,0,.08,0);add(q,new T.CylinderGeometry(.25,.25,.01,28),dark,0,.632,0);
  for(let i=0;i<9;i++){const a=i*2.4,r=.05+.13*(i/9),s=new T.Group();s.position.set(Math.cos(a)*r,.55,Math.sin(a)*r);s.rotation.set(Math.sin(a)*r*1.5,0,-Math.cos(a)*r*1.5);add(s,new T.BoxGeometry(.055,.6,.02),bam,0,.18,0);add(s,new T.BoxGeometry(.058,.1,.023),tipR,0,.44,0);q.add(s)}});
 top(-1.05,-.6,q=>{add(q,new T.CylinderGeometry(.36,.26,.07,28),L(0xf4ead6),0,.035,0);[[-.16,.17,.05],[.16,.17,.05],[0,.17,-.18],[0,.41,-.02]].forEach(([x,y,z])=>{add(q,new T.SphereGeometry(.155,20,14),org,x,y,z).scale.y=.9;add(q,new T.SphereGeometry(.028,8,6),leaf,x,y+.14,z)})});
 top(1.05,-.6,q=>{[[-.17,.08,0],[.19,.08,.05],[.01,.24,0]].forEach(([x,y,z])=>{const b=add(q,new T.SphereGeometry(.17,20,12),gold,x,y,z);b.scale.set(1.25,.48,.75);add(q,new T.SphereGeometry(.1,14,10),L(0xffdf80),x,y+.06,z).scale.set(1,.8,.9)})});
 /* 虎爺＋咬著的籤（把模型裡那支畫筆包住，外面再補兩顆牙） */
 const tg=new T.Group(),body=new T.Group();tg.add(body);W.add(tg);body.add(new T.Mesh(g,new T.MeshPhongMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.14,specular:0x8a8276,shininess:14})));
 const kt=cvs(160,1040,(x,W,H)=>{const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#dcb06a');g.addColorStop(.4,'#f7dfa6');g.addColorStop(1,'#d3a156');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(140,92,38,.28)';x.lineWidth=2;[26,58,97,131].forEach(v=>{x.beginPath();x.moveTo(v,0);x.lineTo(v,H);x.stroke()});x.fillStyle='#c8322a';x.fillRect(0,0,W,120);x.fillStyle='#8d5f28';x.fillRect(0,120,W,8);
  x.fillStyle='#7c2018';x.textAlign='center';x.textBaseline='middle';x.font='700 112px "Kaiti TC","BiauKai","DFKai-SB","Songti TC","Noto Serif TC",serif';const a=[...name],s=Math.min(150,860/a.length);a.forEach((q,i)=>x.fillText(q,W/2,560+(i-(a.length-1)/2)*s))});kt.anisotropy=4;
 const sd=L(0xc99a55),fc=new T.MeshLambertMaterial({map:kt}),st=add(body,new T.BoxGeometry(.19,1.24,.13),[sd,sd,tipR,sd,fc,fc],.03,.9,.33);st.rotation.z=PI/2;
 for(const s of[-1,1]){const q=add(body,new T.ConeGeometry(.032,.12,10),L(0xfff8ea),s*.13+.01,.93,.405);q.rotation.x=PI}
 let on=true,last=performance.now(),yaw=0,pit=0,ty=0,tp=0,rz=0,vz=0,dy=0,vy=0,z=TZ[0],goal=TZ[0],lift=0,hop=0,wag=0,vw=0,fly=0,fa=0,va=0,held=false,face=0,turn=0,drag=0;const BASE=-.3,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const size=()=>{const r=el.getBoundingClientRect(),w=Math.max(120,Math.round(r.width)),e=Math.max(160,Math.round(r.height));if(size.w===w&&size.e===e)return;size.w=w;size.e=e;R.setSize(w,e,false);cam.aspect=w/e;const v=Math.tan(12*PI/180),D=Math.max(1.86/(v*cam.aspect),1.9/v);cam.position.set(0,1+D*.16,D);cam.lookAt(0,1.0,0);cam.updateProjectionMatrix()};
 const q0=new T.Quaternion(),qe=new T.Quaternion(),p0=new T.Vector3(),pe=new T.Vector3();
 function step(n){if(!on)return;if(!cv.isConnected&&step.up)return stop();step.up=true;const dt=Math.min(.033,(n-last)/1000),i=calm?0:n/1000;last=n;size();
  vz+=(-260*rz-10*vz)*dt;rz+=vz*dt;vy+=(-260*dy-13*vy)*dt;dy+=vy*dt;if(dy<0){dy=0;vy=Math.abs(vy)*.3}vw+=(-120*wag-7*vw)*dt;wag+=vw*dt;const s=Math.min(1,dt*7);yaw+=(ty-yaw)*s;pit+=(tp-pit)*s;
  W.rotation.set(pit,yaw+BASE*(1-face*.6),0);desk.rotation.z=Math.max(-.07,Math.min(.07,rz*.35));desk.position.y=Math.min(.16,dy);tops.forEach((o,k)=>{o.v-=16*dt;o.h+=o.v*dt;if(o.h<0){o.h=0;o.v=o.v<-1?-o.v*.35:0}o.q.position.y=o.y+o.h;o.q.rotation.z=rz*(.5+k*.2)});
  /* 虎爺往前鑽，跑的時候一跳一跳 */
  const dz=goal-z,mv=Math.min(1,Math.abs(dz)*2.2);z+=dz*Math.min(1,dt*(held?5:9));hop+=dt*(held?15:20);tg.position.set(0,Math.abs(Math.sin(hop))*.16*mv,z);if(held){face+=(1-face)*Math.min(1,dt*3);turn+=(1-turn)*Math.min(1,dt*(calm?20:4.2))}drag*=held?1:Math.exp(-dt*2);body.rotation.set(-.1*mv,wag+drag+(calm?0:Math.sin(i*1.4)*(held?.3:.12))+(held?-.42+(calm?0:(1-turn)*(PI*2+.42)):0),Math.sin(hop)*.07*mv+wag*.4);body.scale.set(1,1+(calm?0:Math.sin(i*2.2)*.008),1);tsh.position.z=z;tg.visible=goal!==TZ[0];const zt=held?1.28:1;if(Math.abs(cam.zoom-zt)>.001){cam.zoom+=(zt-cam.zoom)*Math.min(1,dt*3);cam.updateProjectionMatrix()}
  /* 桌布被頭頂起來，出來後自己垂下去、晃一晃 */
  const f=z+.34-F,need=Math.max(lift,f>0&&z-.45<F+.45?Math.atan2(f,.3):0);if(fa<need){fa=Math.min(need,fa+dt*7);va=0}else{va+=(-38*(fa-Math.max(0,need))-3.2*va)*dt;fa+=va*dt;if(fa<0){fa=0;va*=-.3}}flap.rotation.x=-fa+(calm?0:Math.sin(i*1.7)*.01);
  for(let k=0;k<fp.count;k++){const x=f0[k*3],y=f0[k*3+1];fp.setZ(k,Math.sin(x*9)*.022*(-y)+Math.sin(i*2+x*3)*.012*(-y)+rz*.12*(-y)*Math.sin(x*2))}fp.needsUpdate=true;fg.computeVertexNormals();
  if(fly&&n>fly){if(!held.s){held={s:1};st.updateMatrixWorld(true);W.attach(st);q0.copy(st.quaternion);p0.copy(st.position)}const u=Math.min(1,(n-fly)/800),e=1-Math.pow(1-u,3);qe.setFromEuler(new T.Euler(-.1,0,-.08));pe.set(0,.5,OUT+1.7);st.quaternion.copy(q0).slerp(qe,e);st.position.lerpVectors(p0,pe,e);st.position.y+=Math.sin(u*PI)*.4+(u===1&&!calm?Math.sin(i*3)*.012:0)}
  R.render(S,cam);requestAnimationFrame(step)}
 const stop=()=>{if(!on)return;on=false;S.traverse(o=>{if(!o.isMesh)return;if(o.geometry!==g)o.geometry.dispose();[].concat(o.material).forEach(m=>{if(m.map&&m.map!==t)m.map.dispose();m.dispose()})});R.dispose();if(R.forceContextLoss)R.forceContextLoss()};
 cv.style.cssText='width:100%;height:100%;display:block';cv.setAttribute('aria-hidden','true');el.replaceChildren(cv);el.classList.add('d3');requestAnimationFrame(step);let dir=1;const jump=v=>tops.forEach((o,k)=>{o.v=Math.max(o.v,v*(.8+k*.18))});
 return{hit(n){n=Math.min(n,4);goal=TZ[n];lift=LIFT[n];dir=-dir;vz+=dir*3.4;vy+=1.9;vw+=dir*1.6;jump(2.1)},
  acc(ax,ay){vz+=Math.max(-1,Math.min(1,-ax/22))*1.4;vy+=Math.min(1,Math.abs(ay)/24)*.8;jump(Math.min(1.5,Math.hypot(ax,ay)/12))},
  turn(dx){drag+=dx*.014},
  tilt(a,b){const m=held?.22:.5;ty=Math.max(-m,Math.min(m,a));tp=Math.max(-.1,Math.min(.2,b))},
  out(still){held={};if(still==='solo')desk.visible=dsh.visible=false;goal=OUT;setTimeout(()=>lift=0,420);ty=tp=0;jump(3);vz+=3;fly=still?0:performance.now()+950},stop}})}
return{load,open}})();
