/* 畫室財神爺（樣品）：照老師公仔原圖的比例用程式捏的，手腳有關節、會動。圍裙是原圖剪的（cny-art/apron.webp）。
   用法：var g=CnyGod.make(THREE); scene.add(g); 每一格 g.userData.tick(秒數, 'idle'|'wave'|'walk'|'toss')；身高約 6.2，腳底在 y=0，臉朝 +z */
(function(){
function make(T){
var root=new T.Group(),bod=new T.Group(),head=new T.Group();root.add(bod);bod.add(head);head.position.y=4.15;
function M(c,r,o){return new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:r==null?.62:r,metalness:0},o||{}))}
var SK=M('#f3b58b',.55),SK2=M('#e59a72',.6),INK=M('#211d1e',.55),RED=M('#c01d18',.72),RD=M('#99150f',.7),AU=M('#ffbe3a',.3,{metalness:.22}),WH=M('#fffdf8',.28),BLK=M('#26262a',.38),BR=M('#9a5426',.55),JADE=M('#2f9a68',.25);
function ms(g,m,x,y,z,p){var o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(p||bod).add(o);return o}
function ball(r,m,x,y,z,p,sx,sy,sz){var o=ms(new T.SphereGeometry(r,32,24),m,x,y,z,p);o.scale.set(sx||1,sy||1,sz||1);return o}
function tube(pts,r,m,p,n){return ms(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function(a){return new T.Vector3(a[0],a[1],a[2])})),n||40,r,10),m,0,0,0,p)}
function lathe(pts,m,p,n){var v=new T.SplineCurve(pts.map(function(a){return new T.Vector2(a[0],a[1])})).getPoints(48);return ms(new T.LatheGeometry(v,n||56),m,0,0,0,p)}
function cv(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}

/* ---- 頭 ---- */
var RX=1.05,RY=1.22,RZ=.98;
function wid(y){var v=Math.max(-1,Math.min(1,y/RY));return Math.pow(1-Math.pow(Math.abs(v),2.5),1/2.1)*(1-.12*v-.05*v*v)}
function sz(x,y){var k=wid(y);return RZ*k*Math.sqrt(Math.max(0,1-Math.pow(x/(RX*k),2)))}
var hg=new T.SphereGeometry(1,64,48),P=hg.attributes.position,U=hg.attributes.uv;
for(var i=0;i<P.count;i++){var x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.sqrt(x*x+z*z)||1e-6,Y=y*RY,k=wid(Y);if(Math.abs(y)>.9999)k=0;P.setXYZ(i,x/r*RX*k,Y,z/r*RZ*k);U.setXY(i,(x/r*RX*k)/2.4+.5,z<-.1?Math.max(Y/2.6+.5,.3):Y/2.6+.5)}
hg.computeVertexNormals();
var face=cv(1024,1024,function(c,w,h){function X(v){return(v/2.4+.5)*w}function YY(v){return(.5-v/2.6)*h}
  c.fillStyle='#f3b58b';c.fillRect(0,0,w,h);
  [-1,1].forEach(function(d){var g=c.createRadialGradient(X(.66*d),YY(-.42),8,X(.66*d),YY(-.42),150);g.addColorStop(0,'rgba(236,112,84,.5)');g.addColorStop(1,'rgba(236,112,84,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  c.strokeStyle='rgba(92,58,44,.62)';c.lineWidth=3;c.lineCap='round';for(var i=0;i<230;i++){var a=rnd()*6.28,q=Math.sqrt(rnd()),px=.43*q*Math.cos(a),py=-.95+.2*q*Math.sin(a);if(py>-.82&&Math.abs(px)>.3)continue;c.beginPath();c.moveTo(X(px),YY(py));c.lineTo(X(px)+(rnd()-.5)*3,YY(py)+5+rnd()*4);c.stroke()}});
ms(hg,M('#ffffff',.55,{map:face}),0,0,0,head).receiveShadow=false;
[-1,1].forEach(function(d){
  ball(.27,SK,1.06*d,-.32,-.05,head,.62,1.05,.8);ball(.17,SK2,1.16*d,-.32,.05,head,.45,1,.7);
  ball(.215,WH,.3*d,.02,sz(.3,.02)+.02,head);var ez=sz(.3,.02)+.02;ball(.072,INK,.272*d,.02,ez+.163,head);ball(.02,WH,.272*d+.028,.052,ez+.228,head);
  /* 眉毛 */tube([[.2*d,.43,sz(.2,.43)+.03],[.42*d,.5,sz(.42,.5)+.04],[.66*d,.43,sz(.66,.43)+.03]],.07,INK,head).scale.z=1.0;
  ball(.07,INK,.2*d,.43,sz(.2,.43)+.03,head);ball(.07,INK,.66*d,.43,sz(.66,.43)+.03,head);
  /* 玳瑁眼鏡：上半粗框、下半細金框 */
  var gz=1.16,lo=ms(new T.TorusGeometry(.31,.015,10,60),AU,.4*d,-.01,gz,head);lo.rotation.y=.12*d;
  var up=ms(new T.TorusGeometry(.318,.042,12,40,Math.PI*.92),shell(),.4*d,.0,gz+.004,head);up.rotation.set(0,.12*d,.12);up.scale.z=.8;
  tube([[.7*d,.1,gz-.03],[.9*d,.08,.82],[1.06*d,.0,.35],[1.07*d,-.06,.05]],.026,shell(),head);ball(.022,AU,.685*d,.1,gz+.02,head)});
function shell(){return shell.m||(shell.m=M('#ffffff',.25,{map:cv(256,64,function(c,w,h){c.fillStyle='#5a2c12';c.fillRect(0,0,w,h);for(var i=0;i<46;i++){c.fillStyle=i%2?'#c9792a':'#2a130a';c.beginPath();c.ellipse(rnd()*w,rnd()*h,5+rnd()*12,4+rnd()*8,rnd()*3,0,7);c.fill()}})}))}
head.children.forEach(function(o){if(o.material===AU||o.material===shell.m||(o.material===INK&&o.geometry.type==='TubeGeometry'))o.castShadow=false});
tube([[-.1,.09,1.17],[0,.12,1.2],[.1,.09,1.17]],.022,AU,head,16).castShadow=false;
ball(.145,M('#ee9479',.5),0,-.24,sz(0,-.24)+.05,head,1,.95,.95);
tube([[-.24,-.53,sz(.24,-.53)+.004],[-.12,-.6,sz(.12,-.6)+.006],[0,-.62,sz(0,-.62)+.008],[.12,-.6,sz(.12,-.6)+.006],[.24,-.53,sz(.24,-.53)+.004]],.016,M('#8e2f22',.6),head);
/* 頭髮：帽子底下露出來的黑髮，一束一束 */
function lock(x,y,z,l,w,rx,ry,rz){var o=ball(1,INK,x,y,z,head,w,l,w*.62);o.rotation.set(rx,ry,rz);return o}
for(i=0;i<15;i++){var a=(78+i*204/14)*Math.PI/180,s=Math.sin(a),c=Math.cos(a),back=Math.max(0,-c),yy=.36-back*.28;lock(s*RX*.99,yy,c*RZ*.97,.5+back*.28,.235,0,a,0)}
[-1,1].forEach(function(d){lock(.93*d,.42,.42,.36,.15,.1,1.0*d,.1*d)});
/* ---- 財神帽 ---- */
var hat=new T.Group();head.add(hat);hat.position.set(0,.72,-.04);hat.rotation.x=-.09;
lathe([[1.02,0],[1.07,.06],[1.07,.26],[1.02,.32]],AU,hat);lathe([[.98,.28],[.97,.6],[.9,.86],[.6,.98],[0,1.0]],RED,hat).scale.z=.95;
lathe([[.74,.8],[.75,1.2],[.66,1.5],[.4,1.63],[0,1.66]],RED,hat).position.z=-.14;var rb=ms(new T.TorusGeometry(.77,.035,10,56),AU,0,.98,-.14,hat);rb.rotation.x=Math.PI/2;ball(.12,AU,0,1.75,-.14,hat);
/* 前面的金牌、玉、絨球 */
[[0,.46,.3],[-.27,.36,.2],[.27,.36,.2]].forEach(function(p){var o=ball(p[2],AU,p[0],p[1],.94-Math.abs(p[0])*.25,hat,1,1,.28);o.rotation.y=p[0]});ball(.12,JADE,0,.47,1.04,hat,1,1,.6);ball(.05,JADE,0,.16,1.07,hat);
[-.62,-.36,.36,.62].forEach(function(x,j){ball(.1,j%3?AU:RD,x,.64,Math.sqrt(.92-x*x)*.98,hat)});
/* 帽翅 */
[-1,1].forEach(function(d){var w=new T.Group();hat.add(w);w.position.set(1.02*d,.2,-.1);w.rotation.z=.16*d;var sh=new T.Shape();sh.moveTo(0,-.07);sh.bezierCurveTo(.3,-.1,.45,-.2,.72,-.17);sh.absarc(.74,.0,.17,-Math.PI/2,Math.PI/2);sh.bezierCurveTo(.45,.2,.3,.1,0,.07);
  var e={depth:.07,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:4,curveSegments:20},g=ms(new T.ExtrudeGeometry(sh,e),AU,0,0,-.035,w);if(d<0)g.rotation.y=Math.PI,g.position.z=.035;
  var r=ball(.12,RED,.74*d,0,.07,w,1,1,.4);ball(.12,RED,.74*d,0,-.07,w,1,1,.4)});

/* ---- 身體：大紅袍＋原本那件圍裙 ---- */
var silk=cv(512,512,function(c,w,h){c.fillStyle='#c4201a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,176,70,.34)';c.lineWidth=5;for(var r=0;r<4;r++)for(var k=0;k<4;k++){var x=k*128+(r%2?64:0)+32,y=r*128+64;c.beginPath();c.arc(x,y,30,0,7);c.stroke();c.strokeRect(x-9,y-9,18,18)}});silk.wrapS=silk.wrapT=T.RepeatWrapping;silk.repeat.set(4,2);
var SILK=M('#ffffff',.6,{map:silk}),ROBE=[[.99,.5],[.95,.75],[.87,1.35],[.79,1.95],[.7,2.45],[.5,2.82],[.3,2.98]];
var ro=lathe(ROBE,SILK,bod);ro.scale.z=.86;ro.material.side=T.DoubleSide;
function ring(y,r,t,m){var o=ms(new T.TorusGeometry(r,t,12,64),m,0,y,0,bod);o.rotation.x=Math.PI/2;o.scale.y=.86;return o}
ring(.54,.99,.065,AU);ring(2.93,.36,.085,AU);ms(new T.CylinderGeometry(.26,.28,.4,24),SK,0,3,0,bod);
/* 圍裙貼在袍子前面（彎成一片） */
var AW=1.42,AH=1.76,A0=.78,ag=new T.PlaneGeometry(1,1,36,30),ap=ag.attributes.position;
function rr(y){var R=ROBE;for(var i=1;i<R.length;i++)if(y<=R[i][1]){var t=(y-R[i-1][1])/(R[i][1]-R[i-1][1]);return R[i-1][0]+(R[i][0]-R[i-1][0])*t}return .3}
function front(x,y){var r=Math.max(rr(y),.62)+.05;return Math.sqrt(Math.max(0,r*r-x*x))*.86+.03}
for(i=0;i<ap.count;i++){var ax=ap.getX(i)*AW,ay=A0+(ap.getY(i)+.5)*AH;ap.setXYZ(i,ax,ay,front(ax,ay))}ag.computeVertexNormals();
var at=new T.TextureLoader().load('cny-art/apron.webp?v=20261217a');at.encoding=T.sRGBEncoding;at.anisotropy=8;var am=ms(ag,M('#ffffff',.7,{map:at,alphaTest:.5,side:T.DoubleSide}),0,0,0,bod);am.castShadow=false;
[-1,1].forEach(function(d){var o=ms(new T.TorusGeometry(.065,.02,10,24),AU,.4*d,2.5,front(.4,2.5)+.03,bod);tube([[.4*d,2.55,front(.4,2.55)+.02],[.42*d,2.72,.5],[.42*d,2.84,.22],[.38*d,2.84,-.1],[.3*d,2.6,-.5]],.055,BR,bod).castShadow=false;
  tube([.95,1.3,1.6,2,2.4,2.8,3.14].map(function(a){return[Math.sin(a)*.835*d,1.75,Math.cos(a)*.835*.86]}),.03,BR,bod)});

/* ---- 腳 ---- */
var legs=[-1,1].map(function(d){var g=new T.Group();g.position.set(.4*d,.95,0);bod.add(g);ms(new T.CylinderGeometry(.27,.25,.7,24),INK,0,-.4,0,g);
  var b=ball(.4,BLK,0,-.68,.16,g,.92,.72,1.25);ms(new T.CylinderGeometry(.385,.385,.09,32),M('#151517',.6),0,-.905,.16,g).scale.z=1.28;return g});

/* ---- 手：肩膀、手肘兩個關節，給手掌位置就自己彎 ---- */
var L1=.78,L2=.74,DN=new T.Vector3(0,-1,0);
var arms=[-1,1].map(function(d){var a={d:d,S:new T.Vector3(.6*d,2.6,0),u:new T.Group(),f:new T.Group(),h:new T.Vector3()};bod.add(a.u);bod.add(a.f);a.u.position.copy(a.S);
  lathe([[0,.2],[.2,.14],[.27,-.05],[.27,-.4],[.27,-.78],[.2,-.95],[0,-1.0]],SILK,a.u,32);
  lathe([[0,.2],[.18,.15],[.26,0],[.3,-.3],[.36,-.52]],SILK,a.f,32);var c=ms(new T.TorusGeometry(.34,.055,12,40),AU,0,-.52,0,a.f);c.rotation.x=Math.PI/2;var w=ms(new T.CircleGeometry(.33,32),RD,0,-.5,0,a.f);w.rotation.x=Math.PI/2;
  var h=a.hand=new T.Group();h.position.y=-.74;a.f.add(h);ms(new T.CylinderGeometry(.13,.14,.3,20),SK,0,.16,0,h);ball(.2,SK,0,-.04,0,h,1,1.08,.72);
  [-.12,-.04,.04,.12].forEach(function(x,j){var f=ball(.062,SK,x,-.25+(j==0||j==3?.03:0),0,h,1,1.9,1)});var th=ball(.066,SK,-.19*d,-.06,.06,h,1,1.7,1);th.rotation.z=-.7*d;return a});
var _e=new T.Vector3(),_v=new T.Vector3(),_p=new T.Vector3();
function reach(a,x,y,z,tw){a.h.set(x,y,z);_v.copy(a.h).sub(a.S);var D=Math.min(_v.length(),L1+L2-.01);_v.normalize();var q=(L1*L1-L2*L2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,L1*L1-q*q));
  _p.set(.75*a.d,-1,-.45);_p.addScaledVector(_v,-_p.dot(_v)).normalize();_e.copy(a.S).addScaledVector(_v,q).addScaledVector(_p,hh);
  a.u.quaternion.setFromUnitVectors(DN,_p.copy(_e).sub(a.S).normalize());a.f.position.copy(_e);_p.copy(a.S).addScaledVector(_v,D).sub(_e).normalize();a.f.quaternion.setFromUnitVectors(DN,_p);a.hand.rotation.y=tw||0}

/* ---- 元寶 ---- */
var ing=new T.Group();bod.add(ing);(function(){var g=new T.SphereGeometry(1,48,32),p=g.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),up=Math.pow(Math.abs(x),2.2);p.setXYZ(i,x*.62,(y>0?y*.1:y*.3)+up*.4,z*.3*(1-.35*up))}g.computeVertexNormals();ms(g,AU,0,0,0,ing);ball(.27,AU,0,.1,0,ing,1,.9,.85)})();
/* ---- 撒出去的紅包 ---- */
var et=cv(128,192,function(c){c.fillStyle='#d42a20';c.fillRect(0,0,128,192);c.fillStyle='#e8503e';c.beginPath();c.moveTo(0,0);c.lineTo(128,0);c.lineTo(128,30);c.quadraticCurveTo(64,88,0,30);c.fill();c.fillStyle='#ffc94a';c.font='bold 66px "Otto Play",sans-serif';c.textAlign='center';c.fillText('財',64,150)});
var em=M('#ffffff',.6,{map:et}),env=[];for(i=0;i<9;i++){var o=ms(new T.BoxGeometry(.3,.45,.03),em,0,0,0,root);o.visible=false;env.push({o:o,t:9,v:new T.Vector3(),w:0})}

/* ---- 動作 ---- */
function mix(a,b,k){return a+(b-a)*k}
var cur=[[-.95,1.25,.2,0],[.95,1.25,.2,0]],last=null,beat=-1,bl=1-legs.length;
root.userData.tick=function(t,act){var dt=last==null?1:Math.min(.1,Math.max(0,t-last));last=t;var k=1-Math.exp(-dt*9),tg,hy=0,hz=0,bz=0,by=Math.sin(t*2.2)*.02,l=0,ig=1,bx=0;
  if(act==='wave'){tg=[[-.3,1.68,1.02,0],[1.62+Math.sin(t*9)*.2,3.3,.45,0]];hz=-.07;bz=-.025;ig=2;hy=.12}
  else if(act==='walk'){var s=Math.sin(t*6.5);tg=[[-1.0,1.35,.15-.55*s,0],[1.0,1.35,.15+.55*s,0]];l=s*.55;by=Math.abs(Math.cos(t*6.5))*.13;bz=Math.sin(t*6.5)*.045;hz=-bz*.8;ig=0}
  else if(act==='toss'){var c=(t%1.15)/1.15,u=c<.45?c/.45:1-(c-.45)/.55;u=u*u*(3-2*u);tg=[[-mix(.55,1.35,u),mix(1.7,3.75,u),mix(.95,.5,u),0],[mix(.55,1.35,u),mix(1.7,3.75,u),mix(.95,.5,u),0]];by=u*.16;bx=-u*.08;ig=0;
    var b=Math.floor(t/1.15);if(c>.36&&b!==beat){beat=b;env.forEach(function(e,j){if(e.t>2||1){e.t=0;e.v.set((j-4)*.5+Math.random()*.3-.15,3.3+Math.random()*1.3,1.1+Math.random()*.9);e.o.position.set((j<4.5?-1:1)*1.2,3.7,.6);e.w=3+Math.random()*4}})}}
  else tg=[[-.34,1.62+by*2,1.02,0],[.34,1.62+by*2,1.02,0]],hz=Math.sin(t*1.1)*.035,hy=Math.sin(t*.7)*.14;
  [0,1].forEach(function(j){for(var q=0;q<3;q++)cur[j][q]=mix(cur[j][q],tg[j][q],act==='walk'||act==='toss'?Math.min(1,k*2):k);reach(arms[j],cur[j][0],cur[j][1],cur[j][2])});
  bod.position.y=by;bod.rotation.z=mix(bod.rotation.z,bz,k);bod.rotation.x=mix(bod.rotation.x,bx,k);head.rotation.z=mix(head.rotation.z,hz,k);head.rotation.y=mix(head.rotation.y,hy,k);legs[0].rotation.x=mix(legs[0].rotation.x,l,Math.min(1,k*3));legs[1].rotation.x=mix(legs[1].rotation.x,-l,Math.min(1,k*3));
  ing.visible=ig>0;ing.position.set(ig===2?cur[0][0]+.05:0,(ig===2?cur[0][1]:(cur[0][1]+cur[1][1])/2)+.36,ig===2?1.08:1.12);ing.scale.setScalar(ig===2?.62:1);
  env.forEach(function(e){if(e.t>2.2){e.o.visible=false;return}e.t+=dt;e.v.y-=6*dt;e.o.position.addScaledVector(e.v,dt);if(e.o.position.y<.04){e.o.position.y=.04;e.v.set(0,0,0);e.o.rotation.x=-Math.PI/2}else{e.o.rotation.set(Math.sin(e.t*e.w)*.5,e.t*e.w*.5,Math.sin(e.t*3)*.4)}e.o.visible=e.t<2.2&&act==='toss'||e.t<1.6})};
root.userData.tick(0,'idle');return root}
window.CnyGod={make:make};
})();
