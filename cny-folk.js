/* 過年老街五位老闆（大熊的老師公仔 → Meshy 立體檔，壓到 1MB 以下放 cny-folk/；燈籠師傅的骨架是自己補的）。
   骨頭名稱五位一樣、站姿時都沒有旋轉，所以動作全部用程式算：給手掌位置，肩膀手肘自己彎。道具在 cny-props.js。
   用法：CnyFolk.load(THREE,'god'|'cloth'|'tea'|'candy'|'lantern').then(g=>{scene.add(g); 每一格 g.userData.tick(秒數,'idle'|'wave'|'walk'|'show')})
   身高 1.9、腳底 y=0、臉朝 +z。g.userData.quiet=true 就不噴紅包糖果 */
(function(){
/* hold：捧東西時手腕離肩膀多遠（x 正往外、負往中間，y 上下，z 往前）；at：道具離兩手中間多遠；one：揮手時單手拿的大小；leg：走路步伐（長袍長裙要小步） */
var CFG={
  god:{prop:'ingot',s:.2,hold:[-.1,-.17,.27],at:[0,.1,.05],one:.7,leg:.34,rest:.0},
  cloth:{prop:'cloth',s:.2,hold:[-.02,-.15,.2],at:[0,.05,.07],one:.75,leg:.5},
  tea:{prop:'tea',s:.155,hold:[-.08,-.15,.24],at:[0,.1,.03],one:.8,leg:.26},
  candy:{prop:'candy',s:.19,hold:[.0,-.16,.22],at:[0,.07,.1],one:.75,leg:.4},
  lantern:{prop:'lantern',s:.2,hold:[.02,-.12,.24],leg:.42}};
var V='20261222b';
function load(T,k,lite){return new Promise(function(ok,no){new T.GLTFLoader().setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/')))).load('cny-folk/'+k+(lite||'')+'.glb?v='+V,function(gl){try{ok(build(T,k,gl.scene))}catch(e){no(e)}},undefined,no)})}
function build(T,k,root){var c=CFG[k],B={},bind={},skin,tips=null,v3=function(x,y,z){return new T.Vector3(x,y,z)};
  root.traverse(function(o){if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh){skin=o;o.frustumCulled=false;o.castShadow=o.receiveShadow=true}if(o.userData.tip)tips=o.userData.tip});
  root.updateMatrixWorld(true);for(var n in B)bind[n]=B[n].getWorldPosition(v3());var base=bind.Spine2,hipY=B.Hips.position.y;
  var P=window.CnyProps.make(T,true),hold=new T.Group();B.Spine2.add(hold);
  function dress(g){g.traverse(function(o){if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
  var prop=dress(window.CnyProps.bake(T,P[c.prop])),brush=k==='lantern'?dress(window.CnyProps.bake(T,P.brush)):null;prop.scale.setScalar(c.s);hold.add(prop);if(brush){brush.scale.setScalar(.15);hold.add(brush)}
  var arms=[1,-1].map(function(d){var s=d>0?'Left':'Right',S=bind[s+'Arm'].clone().sub(base),E=bind[s+'ForeArm'].clone().sub(base),H=bind[s+'Hand'].clone().sub(base),U=E.clone().sub(S),F=H.clone().sub(E);
    return{d:d,S:S,U:U.clone().normalize(),F:F.clone().normalize(),a:U.length(),b:F.length(),up:B[s+'Arm'],fo:B[s+'ForeArm'],tip0:v3(tips[s][0],tips[s][1],tips[s][2]).sub(bind[s+'Hand']),tip:v3(),cur:null,q:new T.Quaternion()}});
  var _v=v3(),_p=v3(),_e=v3(),_q=new T.Quaternion(),_r=new T.Quaternion();
  function reach(A,o){_v.set(o[0]*A.d,o[1],o[2]);var D=Math.max(.04,Math.min(_v.length(),(A.a+A.b)*.985));_v.normalize();var m=(A.a*A.a-A.b*A.b+D*D)/(2*D),h=Math.sqrt(Math.max(0,A.a*A.a-m*m));
    _p.set(.9*A.d,-1,-.5);_p.addScaledVector(_v,-_p.dot(_v)).normalize();_e.copy(_v).multiplyScalar(m).addScaledVector(_p,h);
    _q.setFromUnitVectors(A.U,_p.copy(_e).normalize());A.up.quaternion.copy(_q);_p.copy(A.F).applyQuaternion(_q);_v.multiplyScalar(D).sub(_e).normalize();_r.setFromUnitVectors(_p,_v);_r.multiply(_q);
    A.q.copy(_r);A.fo.quaternion.copy(_q).invert().multiply(_r);A.tip.copy(A.tip0).multiplyScalar(.6).applyQuaternion(_r).add(A.S).add(_e).addScaledVector(_v,A.b)}
  /* 噴出來的東西：財神爺撒紅包、年貨行撒糖 */
  var fly=[],beat=-1;if(k==='god'||k==='candy')for(var i=0;i<9;i++)fly.push({o:(function(){var o;if(k==='god'){var cv=document.createElement('canvas');cv.width=64;cv.height=96;var x=cv.getContext('2d');x.fillStyle='#d42a20';x.fillRect(0,0,64,96);x.fillStyle='#e8503e';x.beginPath();x.moveTo(0,0);x.lineTo(64,0);x.lineTo(64,15);x.quadraticCurveTo(32,44,0,15);x.fill();x.fillStyle='#ffc94a';x.font='bold 33px serif';x.textAlign='center';x.fillText('發財旺'[i%3],32,76);var tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;o=new T.Mesh(new T.BoxGeometry(.1,.15,.01),new T.MeshStandardMaterial({map:tx,roughness:.6}))}
      else{o=new T.Group();var m=new T.MeshStandardMaterial({color:new T.Color(['#e8323a','#ff9d2e','#33a06a','#f2699a','#ffd23f'][i%5]).convertSRGBToLinear(),roughness:.35,side:T.DoubleSide});o.add(new T.Mesh(new T.SphereGeometry(.034,14,10),m));[-1,1].forEach(function(d){var t=new T.Mesh(new T.ConeGeometry(.028,.04,10,1,true),m);t.position.x=.05*d;t.rotation.z=d*Math.PI/2;o.add(t)})}
      o.visible=false;root.add(o);return o})(),t:9,v:v3(),w:0});
  function throwIt(y){fly.forEach(function(f,j){f.t=0;f.w=3+Math.random()*4;f.v.set((j-4)*.17+Math.random()*.1-.05,1.25+Math.random()*.5,.5+Math.random()*.35);f.o.position.set(k==='god'?(j<4?-1:1)*.36:0,y,k==='god'?.2:.45)})}
  var last=null,st={y:0,bx:0,bz:0,hx:0,hy:0,hz:0,l:0,sc:1},pp=v3(),H=c.hold;
  function mix(a,b,q){return a+(b-a)*q}
  root.userData.tick=function(t,act){var dt=last==null?1:Math.min(.1,Math.max(0,t-last));last=t;var q=1-Math.exp(-dt*9),fq=act==='walk'?Math.min(1,q*2.5):q,L=H.slice(),R=H.slice(),g={y:Math.sin(t*2.2)*.006,bx:0,bz:0,hx:0,hy:Math.sin(t*.7)*.12,hz:Math.sin(t*1.1)*.035,l:0,sc:1},ph=t*6.2,one=false,A=arms[0],Z=arms[1];
    if(k==='lantern'){L=[.1,-.02,.23];R=[.12,-.18,.14]}
    if(act==='walk'){g.l=Math.sin(ph);g.y=Math.abs(Math.cos(ph))*.035;g.bz=Math.sin(ph)*.035;g.hz=-g.bz*.8;g.hy=0}
    else if(act==='wave'){var w=Math.sin(t*9)*.05;if(k==='lantern')R=[.2+w,.14,.1];else{L=[.2+w,.15,.1];one=true;g.sc=c.one}g.hz=k==='lantern'?.07:-.07;g.hy=0;g.bz=g.hz*.3}
    else if(act==='show'){
      if(k==='god'){var u=(t%1.2)/1.2,b=Math.floor(t/1.2);u=u<.45?u/.45:1-(u-.45)/.55;u=u*u*(3-2*u);L=R=[mix(.06,.22,u),mix(-.14,.16,u),mix(.24,.12,u)];g.y=u*.05;g.bx=-u*.06;g.sc=0;if((t%1.2)>.42&&b!==beat){beat=b;if(!root.userData.quiet)throwIt(1.12)}}
      else if(k==='candy'){var s=Math.max(0,Math.sin(t*4)),bb=Math.floor((t*4-1.2)/6.283);L=R=[H[0],H[1]+.05+s*.07,H[2]];g.y=s*.03;if(bb!==beat){beat=bb;if(!root.userData.quiet)throwIt(1.0)}}
      else if(k==='tea'){var o=.5-.5*Math.cos(t*2.2);L=R=[H[0],H[1]+.04,H[2]+.03];g.bx=o*.24;g.hx=o*.1;g.hy=0}
      else if(k==='cloth'){var r=.5-.5*Math.cos(t*2.4);L=R=[H[0]+.05,H[1]+r*.16,H[2]];g.hz=Math.sin(t*2.4)*.06;g.y=r*.015}
      else{L=[.0,.0,.25];R=[-.12+Math.sin(t*5)*.03,-.1+Math.cos(t*3.3)*.04,.24];g.hy=.14;g.hz=.05+Math.sin(t*2.5)*.02}}
    if(one&&c.prop)R=[H[0]+.12,H[1],H[2]];
    for(var n in g)st[n]=mix(st[n],g[n],n==='l'||(n==='y'&&act==='walk')?fq:q);
    [[A,L],[Z,R]].forEach(function(z){var a=z[0];a.cur=a.cur||z[1].slice();for(var i=0;i<3;i++)a.cur[i]=mix(a.cur[i],z[1][i],fq);reach(a,a.cur)});
    B.Hips.position.y=hipY+st.y;B.Spine.rotation.set(st.bx,0,st.bz);B.Head.rotation.set(st.hx,st.hy,st.hz);
    ['Left','Right'].forEach(function(s,i){var x=(i?-1:1)*st.l*c.leg;B[s+'UpLeg'].rotation.x=-x;B[s+'Leg'].rotation.x=Math.max(0,x)*.9;B[s+'Foot'].rotation.x=-Math.max(0,x)*.3});
    /* 道具跟著手 */
    if(k==='lantern'){prop.position.copy(A.tip);prop.position.y-=1.14*c.s;prop.rotation.z=Math.sin(t*2.6)*.06-st.l*.12;prop.rotation.y=-.35;brush.position.copy(Z.tip);brush.rotation.set(act==='show'?-.5:.2,0,act==='show'?1.15:2.75)}
    else{pp.copy(A.tip).add(Z.tip).multiplyScalar(.5);pp.x+=c.at[0];pp.y+=c.at[1];pp.z+=c.at[2];if(one){pp.copy(Z.tip);pp.y+=c.at[1]*.85;pp.z+=c.at[2]*.5}if(prop.userData.p)prop.position.lerp(pp,Math.min(1,q*2.2));else{prop.position.copy(pp);prop.userData.p=1}prop.scale.setScalar(Math.max(.001,c.s*st.sc));prop.visible=st.sc>.05}
    fly.forEach(function(f){if(f.t>1.8){f.o.visible=false;return}f.t+=dt;f.v.y-=2.1*dt;f.o.position.addScaledVector(f.v,dt);if(f.o.position.y<.03){f.o.position.y=.03;f.v.set(0,0,0);f.o.rotation.x=-Math.PI/2}else f.o.rotation.set(Math.sin(f.t*f.w)*.5,f.t*f.w*.5,Math.sin(f.t*3)*.4);f.o.visible=f.t<1.8})};
  root.userData.tick(0,'idle');last=null;return root}
/* 放進沒開 sRGB 的場景（走格子小鎮、貔貅跳跳）前先過這個：顏色轉回來、換成便宜的材質 */
function flat(T,g,o){o=o||{};var done={};g.traverse(function(n){if(!n.isMesh)return;n.castShadow=n.receiveShadow=false;var m=n.material,tx=m.map,a=n.geometry.attributes.color;if(tx){tx.encoding=T.LinearEncoding;tx.needsUpdate=true;if(o.R)o.R.initTexture(tx)}
  if(m.vertexColors&&a&&!a.srgb){var c=new T.Color();for(var i=0;i<a.count;i++){c.setRGB(a.getX(i),a.getY(i),a.getZ(i)).convertLinearToSRGB();a.setXYZ(i,c.r,c.g,c.b)}a.srgb=true}
  n.material=done[m.uuid]||(done[m.uuid]=new T.MeshLambertMaterial({map:tx||null,vertexColors:!!m.vertexColors,color:m.color.clone().convertLinearToSRGB(),emissive:new T.Color(tx?'#ffffff':'#000000'),emissiveMap:tx||null,emissiveIntensity:.06,skinning:!!n.isSkinnedMesh,side:m.side,fog:o.fog!==false}))});return g}
window.CnyFolk={load:load,flat:flat};
})();
