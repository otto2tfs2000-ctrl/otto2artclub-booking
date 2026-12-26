/* 過年老街五位老闆手上拿的道具。CnyProps.make(THREE) → {cloth,tea,candy,lantern,brush,ingot}，每個都是 Group，原點在中心，寬或高約 2 */
(function(){window.CnyProps={
/* 把一個道具的上百個小零件合成幾個，手機才跑得動：沒貼圖的全部併成一個（顏色寫進頂點），有貼圖的照貼圖分 */
bake:function(T,g){g.updateMatrixWorld(true);var inv=g.matrixWorld.clone().invert(),by={},out=new T.Group();g.traverse(function(o){if(o.isMesh){var k=o.material.map?o.material.uuid:'c';(by[k]=by[k]||[]).push(o)}});
  for(var k in by){var P=[],N=[],U=[],C=[],I=[],n=0;by[k].forEach(function(o){var e=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),p=e.attributes.position,c=o.material.color,i;for(i=0;i<p.count*3;i++){P.push(p.array[i]);N.push(e.attributes.normal.array[i])}for(i=0;i<p.count;i++){U.push(e.attributes.uv.getX(i),e.attributes.uv.getY(i));C.push(c.r,c.g,c.b)}
      if(e.index)for(i=0;i<e.index.count;i++)I.push(e.index.array[i]+n);else for(i=0;i<p.count;i++)I.push(i+n);n+=p.count});
    var b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(k==='c')b.setAttribute('color',new T.Float32BufferAttribute(C,3));b.setIndex(I);
    out.add(new T.Mesh(b,k==='c'?new T.MeshStandardMaterial({vertexColors:true,roughness:.38,side:T.DoubleSide}):by[k][0].material))}return out},
/* lite：拿在老闆手上很小，圓的東西少切幾刀（一盤糖果原本 10 萬面，手機會卡），看起來一樣 */
make:function(T,lite){var Q=function(n,m){return lite?m:n};
function M(c,r,o){return new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:r==null?.6:r},o||{}))}
var AU=M('#ffbe3a',.3,{metalness:.22}),RED=M('#cf2018',.5),RD=M('#8f130e',.6),WH=M('#fffaf0',.22),WOOD=M('#9c5a2c',.6),CR=M('#fff3dc',.7);
function ms(g,m,x,y,z,p){var o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function ball(r,m,x,y,z,p,a,b,c){var o=ms(new T.SphereGeometry(r,Q(28,12),Q(20,8)),m,x,y,z,p);o.scale.set(a||1,b||1,c||1);return o}
function cyl(a,b,h,m,x,y,z,p){return ms(new T.CylinderGeometry(a,b,h,Q(48,20)),m,x,y,z,p)}
function ring(r,t,m,y,p){var o=ms(new T.TorusGeometry(r,t,Q(12,6),Q(64,28)),m,0,y,0,p);o.rotation.x=Math.PI/2;return o}
function lathe(a,m,p,s){var v=a.map(function(q){return new T.Vector2(q[0],q[1])});if(s)v=new T.SplineCurve(v).getPoints(Q(48,18));var o=ms(new T.LatheGeometry(v,Q(72,28)),m,0,0,0,p);m.side=T.DoubleSide;return o}
function tube(a,r,m,p){return ms(new T.TubeGeometry(new T.CatmullRomCurve3(a.map(function(q){return new T.Vector3(q[0],q[1],q[2])})),Q(40,16),r,Q(10,6)),m,0,0,0,p)}
function tex(w,h,f,rx,ry){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return M('#ffffff',.65,{map:t})}
function flower(c,x,y,r,f,s,ctr){for(var i=0;i<5;i++){var a=i*Math.PI*2/5-1.57;c.beginPath();c.arc(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.5,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.stroke()}}if(ctr){c.fillStyle=ctr;c.beginPath();c.arc(x,y,r*.3,0,7);c.fill()}}
var P={};

/* 一捲花布：捲起來的布＋垂下來的布頭 */
(function(){var g=P.cloth=new T.Group(),f=tex(512,512,function(c){c.fillStyle='#d3261d';c.fillRect(0,0,512,512);[[128,128],[384,384]].forEach(function(p){c.fillStyle='#2f7d5b';[.5,2.2,3.9,5.5].forEach(function(a){c.save();c.translate(p[0],p[1]);c.rotate(a);c.beginPath();c.ellipse(92,0,40,17,0,0,7);c.fill();c.restore()});flower(c,p[0],p[1],82,'#ffb3ba',0,0);flower(c,p[0],p[1],50,'#f26c7c',0,'#ffc94a')});[[384,128],[128,384]].forEach(function(p){flower(c,p[0],p[1],44,'#ffd36b',0,'#d3261d')});c.fillStyle='#fff0d8';[[256,40],[256,256],[40,256],[470,250],[256,470]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],9,0,7);c.fill()})},2,2);
 var r=cyl(.46,.46,2.1,f,0,.25,0,g);r.rotation.z=Math.PI/2;
 [-1,1].forEach(function(d){var s=tex(256,256,function(c){c.fillStyle='#b81f18';c.fillRect(0,0,256,256);c.strokeStyle='#ffd9a0';c.lineWidth=6;c.beginPath();for(var a=0;a<31;a+=.1){var q=22+a*3.2;c.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q)}c.stroke()}),e=ms(new T.CircleGeometry(.46,48),s,1.051*d,.25,0,g);e.rotation.y=Math.PI/2*d;var k=cyl(.1,.1,.16,WOOD,1.08*d,.25,0,g);k.rotation.z=Math.PI/2});
 var fg=new T.PlaneGeometry(2.1,1.25,1,30),p=fg.attributes.position;for(var i=0;i<p.count;i++){var t=.5-p.getY(i)/1.25;p.setXYZ(i,p.getX(i),.25-t*1.2,.475+Math.sin(t*5)*.05+t*.06)}fg.computeVertexNormals();f.side=T.DoubleSide;ms(fg,f,0,0,0,g);var b=ms(new T.BoxGeometry(2.1,.05,.03),AU,0,-.94,.49,g);
 [-.55,.55].forEach(function(x){var o=ms(new T.TorusGeometry(.475,.03,10,48),AU,x,.25,0,g);o.rotation.y=Math.PI/2})})();

/* 蓋碗茶 */
(function(){var g=P.tea=new T.Group();g.position.y=0;var b=tex(1024,256,function(c,w,h){c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#b3202a';c.fillRect(0,0,w,20);c.fillRect(0,h-34,w,34);c.lineWidth=7;for(var i=0;i<4;i++){var x=i*256+128;c.strokeStyle='#7a3b25';c.beginPath();c.moveTo(x-95,175);c.quadraticCurveTo(x-10,150,x+80,70);c.moveTo(x-5,142);c.lineTo(x+18,185);c.stroke();flower(c,x-60,150,30,'#d8343c',0,'#ffc94a');flower(c,x+18,112,36,'#d8343c',0,'#ffc94a');flower(c,x+80,66,24,'#ef7b80',0,'#ffc94a')}});b.roughness=.2;
 lathe([[0,-.82],[.55,-.82],[.6,-.76],[.95,-.62],[1.12,-.5],[1.1,-.46],[.9,-.55],[.5,-.68],[0,-.68]],WH,g);ring(1.11,.03,AU,-.48,g);
 lathe([[.36,-.68],[.4,-.55],[.58,-.4],[.76,-.1],[.86,.25],[.93,.4]],b,g,1);ring(.93,.028,AU,.4,g);ring(.37,.035,AU,-.62,g);cyl(.84,.8,.02,M('#b8651d',.12),0,.26,0,g);
 var l=new T.Group();g.add(l);l.position.set(.1,.5,-.04);l.rotation.z=-.16;lathe([[.82,0],[.8,.05],[.62,.2],[.35,.31],[0,.34]],WH,l,1);ring(.81,.026,AU,.02,l);ring(.5,.02,M('#b3202a',.4),.262,l);cyl(.17,.12,.13,WH,0,.4,0,l);ring(.17,.025,AU,.46,l)})();

/* 糖果盒：打開的紅漆盒 */
(function(){var g=P.candy=new T.Group(),seed=11;function rnd(){return(seed=seed*16807%2147483647)/2147483647}
 lathe([[0,-.5],[1.02,-.5],[1.08,-.44],[1.08,.02],[1,.02],[1,-.2],[0,-.2]],RED,g);ring(1.04,.045,AU,.03,g);ring(1.08,.04,AU,-.42,g);
 for(var i=0;i<18;i++){var a=i*Math.PI/9;ball(.045,AU,Math.sin(a)*1.08,-.2,Math.cos(a)*1.08,g)}
 cyl(.34,.34,.24,RD,0,-.1,0,g);ring(.34,.025,AU,.03,g);for(i=0;i<5;i++){a=i*Math.PI*2/5+.63;var w=ms(new T.BoxGeometry(.045,.22,.68),RD,Math.sin(a)*.67,-.1,Math.cos(a)*.67,g);w.rotation.y=a}
 /* 中間：金元寶巧克力 */ball(.24,AU,0,.08,0,g,1,.75,1);ball(.1,RED,0,.27,0,g);
 var cols=['#e8323a','#ff9d2e','#33a06a','#f2699a','#ffd23f'];
 for(i=0;i<5;i++){a=i*Math.PI*2/5;for(var k=0;k<(i%2?9:6);k++){var r=.5+rnd()*.34,b=a+(rnd()-.5)*.72/r*.62,x=Math.sin(b)*r,z=Math.cos(b)*r,y=-.08+k*.018+rnd()*.05,o=new T.Group();o.position.set(x,y,z);o.rotation.set(rnd()*.5,rnd()*6,rnd()*.5);g.add(o);
  if(i%2){var pn=M('#dfa765',.8);ball(.085,pn,-.065,0,0,o,1.05,.95,.95);ball(.085,pn,.065,0,0,o,1.05,.95,.95);ball(.07,pn,0,0,0,o)}
  else{var m=M(cols[(i+k)%5],.3);ball(.125,m,0,0,0,o,1.15,.85,.9);[-1,1].forEach(function(d){var t=ms(new T.ConeGeometry(.095,.13,14,1,true),m,.185*d,0,0,o);m.side=T.DoubleSide;t.rotation.z=d*Math.PI/2})}}}
 /* 蓋子靠在後面 */
 var l=new T.Group();g.add(l);l.position.set(0,.48,-1.12);l.rotation.x=1.2;lathe([[1.08,-.1],[1.08,.1],[1,.16],[0,.2]],RED,l);ring(1.08,.04,AU,-.08,l);ring(.82,.025,AU,.185,l);
 var ft=tex(512,512,function(c){c.fillStyle='#cf2018';c.fillRect(0,0,512,512);c.fillStyle='#ffc53f';c.font='900 330px "Kaiti TC","BiauKai","Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('福',256,270)});var d=ms(new T.CircleGeometry(.74,48),ft,0,.205,0,l);d.rotation.x=-Math.PI/2})();

/* 畫到一半的燈籠 */
(function(){var g=P.lantern=new T.Group(),m=tex(1024,512,function(c,w,h){var q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d3261d');q.addColorStop(.5,'#ee4030');q.addColorStop(1,'#c9211a');c.fillStyle=q;c.fillRect(0,0,w,h);c.lineCap='round';
  /* 左半上好色、右半還是鉛筆線 */[0,512].forEach(function(o){c.save();c.translate(o,0);c.lineWidth=13;c.strokeStyle='#4a2216';c.beginPath();c.moveTo(70,400);c.quadraticCurveTo(150,330,250,262);c.moveTo(150,338);c.quadraticCurveTo(150,250,185,170);c.stroke();c.lineWidth=4;c.strokeStyle='rgba(255,236,205,.9)';c.beginPath();c.moveTo(250,262);c.quadraticCurveTo(330,205,420,140);c.moveTo(325,208);c.quadraticCurveTo(350,270,410,300);c.stroke();
  flower(c,180,165,50,'#fff1e6',0,'#ffc13a');flower(c,130,290,42,'#ffc3c8',0,'#ffc13a');flower(c,238,262,54,'#fff1e6',0,'#ffc13a');c.lineWidth=4;flower(c,335,205,46,0,'rgba(255,236,205,.9)');flower(c,418,140,38,0,'rgba(255,236,205,.9)');flower(c,408,302,40,0,'rgba(255,236,205,.9)');c.restore()})});
 m.emissive=new T.Color('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.16;var sg=new T.SphereGeometry(.86,96,48),p=sg.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1-.035*Math.abs(Math.cos(a*9));p.setXYZ(i,x*k*1.08,y*.86,z*k*1.08)}sg.computeVertexNormals();ms(sg,m,0,0,0,g);
 [-1,1].forEach(function(d){cyl(.36,.36,.15,AU,0,.74*d,0,g);ring(.37,.03,RD,.74*d,g)});tube([[-.3,.8,0],[-.2,1.02,0],[0,1.1,0],[.2,1.02,0],[.3,.8,0]],.02,AU,g);ball(.07,AU,0,1.12,0,g);
 ball(.1,AU,0,-.9,0,g);cyl(.1,.13,.12,RED,0,-1,0,g);for(i=0;i<16;i++){var b=i*Math.PI/8,r=i%2?.1:.05;var t=cyl(.018,.014,.5,RED,Math.sin(b)*r,-1.28,Math.cos(b)*r,g);t.rotation.set(Math.cos(b)*-.12,0,Math.sin(b)*.12)}})();

/* 畫筆 */
(function(){var g=P.brush=new T.Group();lathe([[0,1.25],[.05,1.22],[.075,1],[.1,.2],[.085,-.35],[0,-.36]],M('#e0a35c',.45),g);cyl(.088,.1,.1,RED,0,.85,0,g).scale.set(.85,1,.85);lathe([[.09,-.32],[.125,-.42],[.125,-.68],[.11,-.72]],AU,g);ring(.125,.014,AU,-.46,g);ring(.125,.014,AU,-.62,g);
 lathe([[.108,-.68],[.15,-.85],[.13,-1.02],[.07,-1.15]],M('#5a3a2a',.8),g,1);lathe([[.148,-.9],[.137,-1.02],[.08,-1.16],[0,-1.3]],M('#ffbe3a',.35),g,1);ball(.035,M('#e8323a',.4),.1,.45,.04,g);ball(.028,M('#3f9bd8',.4),-.02,.3,.1,g);ball(.03,M('#3fa66b',.4),.06,.05,.085,g)})();

/* 大元寶 */
(function(){var g=P.ingot=new T.Group(),s=new T.SphereGeometry(1,72,48),p=s.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.pow(Math.abs(x),2.2);p.setXYZ(i,x*1.1,(y>0?y*.16:y*.55)+u*.62-.15,z*.56*(1-.38*u))}s.computeVertexNormals();ms(s,AU,0,0,0,g);ball(.48,AU,0,.02,0,g,1,.95,.88);
 var f=tex(256,256,function(c){c.fillStyle='#c9241b';c.beginPath();c.arc(128,128,120,0,7);c.fill();c.strokeStyle='#ffe08a';c.lineWidth=9;c.beginPath();c.arc(128,128,106,0,7);c.stroke();c.fillStyle='#ffe08a';c.font='900 140px "Kaiti TC","BiauKai","Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('財',128,134)});f.transparent=true;f.alphaTest=.5;var d=ms(new T.CircleGeometry(.23,40),f,0,-.36,.532,g);d.rotation.x=.42;d.castShadow=false;ball(.06,M('#fff6d8',.1),-.17,.28,.3,g,1.6,.7,.5)})();
return P}}})();
