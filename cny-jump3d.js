/* 貔貅跳跳（過年老街・立體版小熊跳跳）。玩法、速度、機率、分數、操作全部是 jump3d.js（11/12 雪地跳跳 3D）原樣，只換外觀；聖誕那支不動。
   CnyJump3D({ov,gone,sfx,bcap,jumps,santaEvery,tutorial,hard}) → {sc,b,crashed,sec}，介面跟 JumpPlay3D 一樣，12/28 走格子可以直接換。
   2026-12-26 大熊：① 踩大鼓跳上屋頂，跑大約 8 秒；沒跳好掉回街上，不會結束（搜「屋頂」）② 揪朋友一起跑：O.net（cny-jumpnet.js）有給才會連線。
   連線時所有人同一個亂數種子、同一個速度（加速道具只給雙倍、不變快），所以大家永遠在同一段路，朋友直接畫在旁邊。
   改產生東西的地方：亂數一律用傳進來的 r()，不要用 Math.random，不然朋友看到的街會不一樣。
   ③ 對戰丟東西（搜「丟東西」）：只有連線才有。路上撿福袋拿一樣，按右下角丟；只干擾、不會直接淘汰人。有沒有中由被丟的那支手機判斷。
   ④ 選角色（搜「角色」）：O.who、每個朋友的 p.w；0＝貔貅，1～5＝五位老闆（cny-folk.js）。只換外觀，跑跳和碰撞都一樣；載不到就用貔貅。
   要先載 three r128、GLTFLoader、DRACOLoader、cny-nian.js、cny-jump.js（飛到分數列的小圖共用）。WebGL 開不了就 reject，呼叫的人改開平面版。 */
(function(){
  var st=document.createElement('style');st.textContent=".cj3{position:absolute;inset:0;overflow:hidden;background:#2a2459;color:#fff;font-family:\"Otto Play\",\"PingFang TC\",sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}\n\n/* 版面：整個畫面是 3D 雪地跑道（後面一張極光夜空），分數列釘在上方，開始／結算視窗疊在中間 */\n#j3sky,#j3gl{position:absolute;inset:0;width:100%;height:100%;display:block}\n#j3gl{touch-action:none}\n#j3hud{position:absolute;top:0;left:0;right:0;display:flex;gap:6px;align-items:center;pointer-events:none;flex-wrap:wrap;\n  padding-block:calc(env(safe-area-inset-top,0px) + 9px) 0;padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:112px}\n.j3chip{background:#fffaf2;color:#2b2320;border:2.5px solid #2b2320;box-shadow:0 3px 0 #2b2320;border-radius:999px;padding:4px 11px;font-size:15px;white-space:nowrap;font-variant-numeric:tabular-nums}\n.j3chip b{color:#c23e32;font-weight:400;font-size:19px}\n.j3chip.y{background:#ffd85e}\n.j3chip.c{background:#9be7ff}.cj3 [hidden]{display:none!important}\n#j3toast{position:absolute;left:0;right:0;top:28%;text-align:center;-webkit-text-stroke:5px #2b2320;paint-order:stroke fill;font-family:\"Otto Play\",\"PingFang TC\",sans-serif;font-size:26px;color:#ffd447;text-shadow:0 2px 0 #5a1a10,0 0 12px rgba(0,0,0,.6);pointer-events:none;transition:opacity .3s}\n#j3tip{position:absolute;left:0;right:0;bottom:0;margin:0;padding:6px 16px calc(env(safe-area-inset-bottom,0px) + 10px);text-align:center;color:#ffe9c8;text-shadow:0 1px 3px #1a1440;font-size:15px;pointer-events:none}\n#j3tut{position:absolute;left:0;right:0;top:34%;display:flex;justify-content:center;pointer-events:none;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n#j3tut .j3tbox{background:#fffaf2;border:3px solid #2b2320;box-shadow:0 5px 0 #2b2320;border-radius:22px;padding:14px 22px 12px;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:220px}\n#j3tut b{display:block;text-align:center;font-size:22px;font-weight:400;color:#c23e32}#j3tut small{text-align:center;font-size:15px;color:#2b2320}\n#j3tut .j3hand{font-size:44px;line-height:1}\n#j3tut .j3hand.lr{animation:handlr 1.2s ease-in-out infinite}#j3tut .j3hand.up{animation:handup 1s ease-in-out infinite}\n@keyframes handlr{0%,100%{transform:translateX(-46px)}50%{transform:translateX(46px)}}\n@keyframes handup{0%{transform:translateY(24px);opacity:.3}60%{transform:translateY(-24px);opacity:1}100%{transform:translateY(-24px);opacity:0}}\n#j3tut.ok b{color:#3f9e5a}\n#j3thr{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 40px);width:84px;height:84px;padding:0;border:3px solid #2b2320;border-radius:50%;background:#ffd85e;color:#2b2320;box-shadow:0 5px 0 #2b2320;font:14px/1 \"Otto Play\",\"PingFang TC\",sans-serif;touch-action:none;animation:j3in .25s ease-out}#j3thr:active{transform:translateY(3px);box-shadow:0 2px 0 #2b2320}#j3thr i{display:block;width:44px;height:44px;margin:0 auto 2px}#j3thr svg{width:100%;height:100%;display:block}@keyframes j3in{from{transform:scale(.3)}}\n#j3splat{position:absolute;inset:0;pointer-events:none;transition:opacity .5s}#j3splat svg{width:100%;height:100%;display:block}\n#j3rev{position:absolute;left:50%;top:41%;transform:translateX(-50%);padding:8px 20px;border:3px solid #2b2320;border-radius:99px;background:#c9a6ff;color:#2b2320;font-size:21px;white-space:nowrap;pointer-events:none}\n#j3spec{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 44px);display:flex;flex-direction:column;align-items:center;gap:8px}#j3spec b{font-weight:400;font-size:20px;text-shadow:0 1px 4px #1a1440}#j3spec button{min-height:48px;padding:0 24px;border:2.5px solid #2b2320;border-radius:99px;background:#fffaf2;color:#2b2320;font:18px \"Otto Play\",\"PingFang TC\",sans-serif;box-shadow:0 4px 0 #2b2320}\n.j3fly{position:fixed;left:0;top:0;z-index:65;width:40px;height:40px;pointer-events:none;transform:translate(-50%,-50%);transition:transform .55s cubic-bezier(.5,-0.3,.7,1),opacity .55s}\n.j3pop{position:fixed;left:0;top:0;z-index:66;-webkit-text-stroke:5px #2b2320;paint-order:stroke fill;font-family:\"Otto Play\",\"PingFang TC\",sans-serif;font-size:30px;pointer-events:none;transform:translate(-50%,-50%);text-shadow:0 2px 0 #5a1a10,0 0 8px rgba(0,0,0,.5);animation:popup .8s ease-out forwards}\n@keyframes popup{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-60%) scale(1.25)}100%{opacity:0;transform:translate(-50%,-180%) scale(1)}}\n.j3chip.j3bump{animation:bump .3s ease-out}\n@keyframes bump{40%{transform:scale(1.25)}}\n#j3jc{position:absolute;left:0;right:0;bottom:33%;text-align:center;-webkit-text-stroke:5px #2b2320;paint-order:stroke fill;font-family:\"Otto Play\",\"PingFang TC\",sans-serif;font-size:34px;color:#ffd447;text-shadow:0 2px 0 #5a1a10,0 0 12px rgba(0,0,0,.6);pointer-events:none;animation:jcb .4s ease-in-out infinite alternate}\n@keyframes jcb{to{transform:translateY(-8px) scale(1.1)}}\n#j3ring{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 0 rgba(255,212,71,0);transition:box-shadow .25s}\n#j3ring.on{box-shadow:inset 0 0 40px 10px rgba(255,212,71,.55);transition:none}\n@media (prefers-reduced-motion: reduce){.j3fly{transition:none}.j3pop{animation-duration:.01s}}\n";document.head.appendChild(st);
  window.CnyJump3D=function(O){return new Promise(function(RES,REJ){
    var RR=null,dead=0;
    O.ov.innerHTML='<canvas id="j3sky" aria-hidden="true"></canvas><canvas id="j3gl" aria-label="貔貅跳跳立體遊戲畫面"></canvas><div id="j3hud" hidden><div class="j3chip"><b id="j3hT">0</b> 秒</div><div class="j3chip" id="j3hGB">紅包 <b id="j3hG">0</b></div><div class="j3chip">紅利 <b id="j3hB">0</b></div><div class="j3chip y" id="j3hD" hidden>雙倍 <b id="j3hDt">5.0</b></div><div class="j3chip c" id="j3hBo" hidden>加速×2 <b id="j3hBot">5.0</b></div></div><div id="j3ring"></div><div id="j3jc" hidden>往上滑，跳！</div><div id="j3tut" hidden><div class="j3tbox"><div class="j3hand" id="j3tHand"></div><b id="j3tTxt"></b><small id="j3tSub"></small></div></div><div id="j3toast" style="opacity:0"></div><div id="j3splat" hidden></div><div id="j3rev" hidden>左右顛倒！</div><button type="button" id="j3thr" hidden aria-label="丟東西"><i></i><span></span></button><div id="j3spec" hidden><b>從天上丟朋友！</b><button type="button" id="j3sgo">不等了，看成績</button></div><p id="j3tip" hidden>左右滑換跑道，往上滑跳起來</p>';
    try{

var $=function(id){return document.getElementById('j3'+id)};
var T=THREE;

/* ---------- 天空：極光、星星、月亮（畫在 3D 後面） ---------- */
var sky=$('sky'),sx=sky.getContext('2d');
function vw(){return sky.clientWidth||innerWidth}function vh(){return sky.clientHeight||innerHeight}
function paintSky(){var dp=Math.min(2,devicePixelRatio||1),W=vw(),H=vh();sky.width=W*dp;sky.height=H*dp;sx.setTransform(dp,0,0,dp,0,0);
  /* 12-24 大熊：左右和天空太空 → 改成晚上，星星、月亮、遠山；天燈是 3D 的（見 SKYL） */
  var U=Math.min(W,560)/400,HZ=H*.4,gr=sx.createLinearGradient(0,0,0,HZ),k,x;gr.addColorStop(0,'#141a45');gr.addColorStop(.55,'#3a2f72');gr.addColorStop(1,'#b0587a');sx.fillStyle=gr;sx.fillRect(0,0,W,H);
  for(k=0;k<90;k++){sx.globalAlpha=.35+(k*37%60)/100;sx.fillStyle=k%5?'#fff':'#ffe6a8';var ra=Math.sin(k*127.1)*43758.5,rb=Math.sin(k*311.7)*24634.6;x=(ra-Math.floor(ra))*W;sx.beginPath();sx.arc(x,(rb-Math.floor(rb))*HZ*.8,(k%4?.8:1.5)*Math.max(1,U*.9),0,7);sx.fill()}sx.globalAlpha=1;
  var mx=W*.72,my=H*.13,mg=sx.createRadialGradient(mx,my,20*U,mx,my,95*U);mg.addColorStop(0,'rgba(255,236,180,.55)');mg.addColorStop(1,'rgba(255,236,180,0)');sx.fillStyle=mg;sx.fillRect(mx-100*U,my-100*U,200*U,200*U);sx.fillStyle='#fff0c2';sx.beginPath();sx.arc(mx,my,34*U,0,7);sx.fill();
  [['#4a3a78',.30,.055,.011],['#352c62',.335,.04,.017]].forEach(function(a){sx.fillStyle=a[0];sx.beginPath();sx.moveTo(0,H);for(x=0;x<=W+8;x+=8)sx.lineTo(x,H*(a[1]-a[2]*(.5+.5*Math.sin(x*a[3]+a[1]*40))*(.7+.3*Math.sin(x*a[3]*.37))));sx.lineTo(W,H);sx.fill()})}
/* ---------- 3D：遊樂島的模型（從 park.html 搬來） ---------- */
var gradMap=(function(){var t=new T.DataTexture(new Uint8Array([90,170,255]),3,1,T.LuminanceFormat);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
function toon(c,ex){return new T.MeshToonMaterial(Object.assign({color:c,gradientMap:gradMap},ex||{}))}
function mesh(geo,mat,x,y,z,p){var m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m}
/* 2026-11-12 效能（客人說會停頓、當機）：一個模型裡同一種材質的零件併成一塊、顏色寫進頂點（一棵聖誕樹 34 次繪製 → 3 次）。
   併完的模型用 clone() 重複利用（共用同一份形狀和材質），所以玩再久也不會一直吃記憶體。會動的零件（小熊的腳）不要丟進來。 */
function bake(g){if(g.isMesh)return g;g.updateMatrixWorld(true);var inv=new T.Matrix4().copy(g.matrixWorld).invert(),B={},keep=[],c=new T.Color();
  g.traverse(function(o){if(o===g)return;var rel=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
    if(o.isSprite||(o.isMesh&&(o.material.map||o.material.transparent))){keep.push([o,rel]);return}
    if(!o.isMesh)return;
    var m=o.material,k=[m.type,m.flatShading?1:0,m.side,m.emissive?m.emissive.getHexString()+'_'+m.emissiveIntensity:''].join('|'),b=B[k]||(B[k]={m:m,p:[],n:[],c:[]});
    var ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();ge.applyMatrix4(rel);
    var P=ge.attributes.position.array,N=ge.attributes.normal.array;c.copy(m.color);
    for(var i=0;i<P.length;i+=3){b.p.push(P[i],P[i+1],P[i+2]);b.n.push(N[i],N[i+1],N[i+2]);b.c.push(c.r,c.g,c.b)}
    ge.dispose();o.geometry.dispose()});
  while(g.children.length)g.remove(g.children[0]);
  Object.keys(B).forEach(function(k){var b=B[k],ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(b.p,3));ge.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));ge.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    var m=b.m.clone();m.color.set('#ffffff');m.vertexColors=true;g.add(new T.Mesh(ge,m))});
  keep.forEach(function(a){var o=a[0];a[1].decompose(o.position,o.quaternion,o.scale);g.add(o)});return g}
var FONT='"Otto Play","PingFang TC",sans-serif';
function tex(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.anisotropy=4;return t}
function word(x,s,z,a,b,col){x.font=z+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(s,a,b)}
var GOLD=toon('#f0b53a',{emissive:new T.Color('#6a4408'),emissiveIntensity:.5});
var INK='#38302f',RED='#d63a2a',AU='#e9ab34',em=function(c,e,k){return toon(c,{emissive:new T.Color(e),emissiveIntensity:k})};
/* 主角：大熊的藍貔貅模型（跟扭蛋台同一支），看到的是背面。等模型載好才開跑（見最下面 boot） */
function makeBear(){var g=new T.Group(),px=new T.Group();g.add(px);g.userData={px:px,feet:[new T.Object3D(),new T.Object3D()]};return g}
function loadPixiu(done){var gl=new T.GLTFLoader();gl.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))));
  gl.load('nian3d/gacha-blue-s.glb?v=1',function(o){if(dead)return;var m=o.scene,bx=new T.Box3().setFromObject(m),c=bx.getCenter(new T.Vector3());m.position.x-=c.x;m.position.z-=c.z;m.position.y-=bx.min.y;
    m.traverse(function(n){if(n.isMesh){var tx=n.material.map;tx.encoding=T.LinearEncoding;n.material=new T.MeshLambertMaterial({map:tx,emissive:new T.Color('#ffffff'),emissiveMap:tx,emissiveIntensity:.06})}});PX0=new T.Group();PX0.add(m);bear.userData.px.scale.setScalar(.8);done()},undefined,function(e){done(e||1)})}
/* 角色：回 {o:模型, tick:會動的才有}。老闆有骨架，一個人要各載一份，不能用複製的 */
var PX0=null,WK=['','cloth','tea','candy','lantern','god'];
function body(w){var px=function(){return{o:PX0.clone(true),tick:null}},k=WK[w];if(!k||!window.CnyFolk)return Promise.resolve(px());
  return Promise.race([CnyFolk.load(T,k).then(function(g){CnyFolk.flat(T,g,{R:R,fog:false});g.userData.quiet=true;return{o:g,tick:g.userData.tick}}),new Promise(function(_,no){setTimeout(function(){no(Error('太久'))},9000)})]).catch(function(e){console.warn('角色沒載到，改用貔貅',e);return px()})}
/* 老闆跑步：腳步跟著速度，跳起來腳就放慢 */
function stride(b,dt,air){if(!b||!b.tick)return;b.t=(b.t||0)+dt*(air?.35:on?1.9+ramp()*.8:1);b.tick(b.t,on?'walk':'idle')}
/* 財神爺：小黑熊扮的，財神帽、大紅袍、捧大元寶 */
function makeGod(){var g=new T.Group(),m=toon(INK),red=toon(RED),au=toon(AU),dk=toon('#a82418');
  var body=mesh(new T.SphereGeometry(.4,24,18),red,0,.4,0,g);body.scale.set(1.12,1.05,.95);var hem=mesh(new T.TorusGeometry(.4,.045,8,28),au,0,.16,0,g);hem.rotation.x=Math.PI/2;hem.scale.y=.9;
  mesh(new T.SphereGeometry(.31,24,18),m,0,.98,.02,g);var col=mesh(new T.TorusGeometry(.24,.055,8,24),au,0,.75,.02,g);col.rotation.x=Math.PI/2;
  [-1,1].forEach(function(d){mesh(new T.SphereGeometry(.115,14,10),m,.25*d,1.17,-.02,g);mesh(new T.SphereGeometry(.065,10,8),toon('#b9806a'),.25*d,1.17,.06,g);
    var a=mesh(new T.SphereGeometry(.16,14,10),red,.38*d,.52,.16,g);a.scale.set(.85,1.15,1.1);a.rotation.z=.5*d;var cu=mesh(new T.TorusGeometry(.105,.035,8,16),au,.33*d,.44,.31,g);mesh(new T.SphereGeometry(.095,12,10),m,.31*d,.43,.37,g);
    mesh(new T.SphereGeometry(.05,10,8),toon('#fff'),.115*d,1.05,.285,g);mesh(new T.SphereGeometry(.03,8,6),m,.115*d,1.055,.322,g);mesh(new T.SphereGeometry(.045,10,8),toon('#f08a74'),.2*d,.93,.265,g).scale.z=.4;
    /* 帽翅 */
    var w=mesh(new T.BoxGeometry(.36,.1,.05),au,.43*d,1.3,-.03,g);w.rotation.z=.12*d;mesh(new T.CylinderGeometry(.085,.085,.055,16),au,.62*d,1.32,-.03,g).rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(.045,.045,.07,12),dk,.62*d,1.32,-.03,g).rotation.x=Math.PI/2});
  var sn=mesh(new T.SphereGeometry(.125,16,12),toon('#f7e3cb'),0,.91,.275,g);sn.scale.set(1.15,.82,.75);mesh(new T.SphereGeometry(.05,10,8),m,0,.955,.37,g);
  mesh(new T.CylinderGeometry(.25,.27,.15,20),au,0,1.25,0,g);mesh(new T.CylinderGeometry(.2,.24,.26,20),dk,0,1.42,-.02,g);var tp=mesh(new T.SphereGeometry(.2,18,10,0,Math.PI*2,0,Math.PI/2),dk,0,1.55,-.02,g);tp.scale.y=.7;mesh(new T.SphereGeometry(.06,10,8),au,0,1.72,-.02,g);mesh(new T.SphereGeometry(.065,12,10),toon('#3f9e5a'),0,1.27,.265,g);
  var n=ingot();n.position.set(0,.47,.46);n.scale.setScalar(.95);g.add(n);return g}
/* 老街店面：面向 +z，寬 5.6 */
function roofOn(g,w,d,y,h,c,ov){var s=new T.Shape(),D=d/2+ov;s.moveTo(-D,0);s.quadraticCurveTo(-D*.45,h*.28,0,h);s.quadraticCurveTo(D*.45,h*.28,D,0);s.lineTo(D,-.14);s.lineTo(-D,-.14);s.lineTo(-D,0);
  var ge=new T.ExtrudeGeometry(s,{depth:w+.5,bevelEnabled:false,curveSegments:5});ge.translate(0,0,-(w+.5)/2);ge.rotateY(Math.PI/2);mesh(ge,toon(c),0,y,-d/2,g);
  mesh(new T.BoxGeometry(w+.6,.16,.22),toon('#7b4a3a'),0,y+h,-d/2,g)}
function lantern(g,x,y,z,s){mesh(new T.CylinderGeometry(.02*s,.02*s,.4*s,5),toon('#8a5a2a'),x,y+.42*s,z,g);var b=mesh(new T.SphereGeometry(.3*s,14,10),em('#ff6a40','#ff4a18',.75),x,y,z,g);b.scale.y=.84;
  [.25,-.25].forEach(function(v){mesh(new T.CylinderGeometry(.13*s,.13*s,.08*s,12),toon(AU),x,y+v*s,z,g)});mesh(new T.CylinderGeometry(.04*s,.07*s,.22*s,6),toon('#f0a838'),x,y-.4*s,z,g)}
function makeShop(a){var g=new T.Group(),w=5.6,d=3,h=a[3]?4.5:2.7,wall=toon(a[1]),wood=toon('#7a4636'),i;
  mesh(new T.BoxGeometry(w,h,d),wall,0,h/2,-d/2,g);roofOn(g,w,d,h,1.25,a[2],.55);
  [-1.2,1.2].forEach(function(x){mesh(new T.BoxGeometry(1.5,1.75,.08),wood,x*.66,.88,.03,g);mesh(new T.BoxGeometry(1.1,.75,.1),em('#ffe3a0','#ffb84a',.95),x*.66,1.15,.04,g);mesh(new T.BoxGeometry(.07,.8,.12),wood,x*.66,1.15,.05,g)});
  for(i=0;i<8;i++){var s=mesh(new T.BoxGeometry(w/8,.07,1.0),toon(i%2?'#fff3e0':a[2]),-w/2+w/16+i*w/8,2.1,.42,g);s.rotation.x=.42;mesh(new T.BoxGeometry(w/8,.2,.05),toon(i%2?'#fff3e0':a[2]),-w/2+w/16+i*w/8,1.82,.87,g)}
  if(a[3]){roofOn(g,w,.5,2.75,.3,a[2],.35);[-1.5,1.5].forEach(function(x){mesh(new T.BoxGeometry(1.3,1,.08),wood,x,3.7,.03,g);mesh(new T.BoxGeometry(1.1,.82,.1),em('#ffe3a0','#ffb84a',1),x,3.7,.04,g);mesh(new T.BoxGeometry(.06,.9,.13),wood,x,3.7,.05,g);mesh(new T.BoxGeometry(1.2,.06,.13),wood,x,3.7,.05,g)})}
  var sg=mesh(new T.PlaneGeometry(2.7,.82),new T.MeshBasicMaterial({map:tex(330,100,function(x){x.fillStyle='#ffd05a';x.fillRect(0,0,330,100);x.fillStyle='#9c2a1e';x.fillRect(8,8,314,84);word(x,a[0],62,165,54,'#ffe08a')})}),0,a[3]?2.62:2.5,.98,g);
  lantern(g,-2.45,h-.75,.75,1.15);lantern(g,2.45,h-.75,.75,1.15);return g}
/* 路邊的盆栽：年桔、梅花 */
function makePot(plum){var g=new T.Group();mesh(new T.CylinderGeometry(.3,.22,.4,12),toon('#b5452f'),0,.2,0,g);mesh(new T.CylinderGeometry(.33,.33,.08,12),toon(AU),0,.4,0,g);var k,a;
  if(plum){mesh(new T.CylinderGeometry(.04,.06,.6,6),toon('#6a4230'),0,.7,0,g);for(k=0;k<11;k++){a=k*2.4;mesh(new T.SphereGeometry(.12,8,6),toon(['#ff9db0','#ffc4cf','#f27a92'][k%3]),Math.cos(a)*.26,.85+k*.06,Math.sin(a)*.24,g)}}
  else{var b=mesh(new T.SphereGeometry(.4,12,9),toon('#4f8f4a'),0,.82,0,g);b.scale.y=1.1;for(k=0;k<12;k++){a=k*2.4;var y=-.8+k/6.5,q=Math.sqrt(Math.max(0,1-y*y));mesh(new T.SphereGeometry(.085,8,6),toon('#ff9a2e'),Math.cos(a)*q*.41,.82+y*.44,Math.sin(a)*q*.41,g)}}return g}
/* 障礙：木頭和陶缸，顏色跟紅包分開。矮的跳過，高的貨架要閃開 */
function crate(g,x,y,z,s){var d=toon('#5e3a22');mesh(new T.BoxGeometry(s,s*.8,s*.9),toon('#a9703c'),x,y+s*.4,z,g);[-.5,.5].forEach(function(e){mesh(new T.BoxGeometry(s*1.06,s*.12,s*.96),d,x,y+s*(.4+e*.68),z,g);mesh(new T.BoxGeometry(s*.12,s*.8,s*.96),d,x+e*s*.94,y+s*.4,z,g)});var c=mesh(new T.BoxGeometry(s*1.1,s*.1,s*.92),d,x,y+s*.4,z,g);c.rotation.z=.62}
function makeCrates(){var g=new T.Group();crate(g,0,0,0,1.05);crate(g,.08,.86,0,.42);return g}
function makeJar(){var g=new T.Group(),p=[[0,0],[.34,0],[.52,.2],[.58,.5],[.5,.82],[.34,.95],[.36,1.02]].map(function(a){return new T.Vector2(a[0],a[1])});mesh(new T.LatheGeometry(p,18),toon('#51697c',{side:T.DoubleSide}),0,0,0,g);
  mesh(new T.SphereGeometry(.36,14,8,0,Math.PI*2,0,Math.PI/2),toon('#e9d3a6'),0,1.0,0,g).scale.y=.5;var r1=mesh(new T.TorusGeometry(.35,.04,6,18),toon('#8a5a2a'),0,1.0,0,g);r1.rotation.x=Math.PI/2;
  mesh(new T.CircleGeometry(.27,20),new T.MeshBasicMaterial({map:tex(96,96,function(x){x.fillStyle='#e9d3a6';x.fillRect(0,0,96,96);word(x,'酒',60,48,51,'#3a3a44')})}),0,.5,.6,g);return g}
function makeRack(){var g=new T.Group(),w=toon('#6b4530'),top=toon('#3f7d78'),cr=toon('#fff3e0'),i;
  [[-.62,.3],[.62,.3],[-.62,-.3],[.62,-.3]].forEach(function(p){mesh(new T.BoxGeometry(.1,2.6,.1),w,p[0],1.3,p[1],g)});[.12,.95,1.75].forEach(function(y){mesh(new T.BoxGeometry(1.4,.1,.75),w,0,y,0,g)});
  for(i=0;i<6;i++){var s=mesh(new T.BoxGeometry(.27,.07,1.15),i%2?cr:top,-.675+i*.27,2.62,.05,g);s.rotation.x=.35}
  for(i=0;i<3;i++){mesh(new T.CylinderGeometry(.17,.15,.42,10),toon(['#51697c','#8f7a5a','#51697c'][i]),-.42+i*.42,.4,.05,g);mesh(new T.CylinderGeometry(.16,.16,.36,10),toon(['#c98a4a','#7d93a3','#c98a4a'][i]),-.42+i*.42,1.2,.05,g);mesh(new T.SphereGeometry(.17,10,8),toon('#b78a56'),-.42+i*.42,1.95,.05,g)}return g}
/* 大鼓：踩了彈上屋頂。底下一圈金色，跟紅圈的障礙分得開 */
function makeDrum(){var g=new T.Group(),au=toon(AU),i,a;mesh(new T.CylinderGeometry(.66,.58,.62,22),toon(RED),0,.36,0,g);mesh(new T.CylinderGeometry(.68,.68,.08,22),au,0,.66,0,g);mesh(new T.CylinderGeometry(.6,.6,.08,22),au,0,.06,0,g);mesh(new T.CylinderGeometry(.6,.6,.06,22),toon('#fff3e0'),0,.7,0,g);mesh(new T.CylinderGeometry(.24,.24,.02,18),toon('#f0b53a'),0,.735,0,g);
  for(i=0;i<12;i++){a=i*Math.PI/6;mesh(new T.SphereGeometry(.045,8,6),au,Math.cos(a)*.66,.54,Math.sin(a)*.66,g)}return g}
/* 騎雲送財的財神爺 */
function makeSanta(){var g=new T.Group(),c=toon('#fff6e6'),b=new T.Group();[[-1.1,0,.55],[-.5,-.12,.75],[.25,-.15,.8],[.95,0,.6],[-.1,.1,.7],[1.45,-.1,.35],[-1.6,-.1,.35]].forEach(function(p){mesh(new T.SphereGeometry(p[2],14,10),c,p[0],p[1],p[0]%1*.2,b).scale.y=.72});g.add(bake(b));
  var px=new T.Group();px.scale.setScalar(1.35);px.add(bake(makeGod()));g.add(px);g.userData.px=px;return g}
/* ---------- 3D 場景 ---------- */
var cv=$('gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});RR=R;R.setClearColor(0,0);
var scene=new T.Scene();scene.fog=new T.Fog('#4a3470',38,96);
var cam=new T.PerspectiveCamera(55,1,.1,200);
scene.add(new T.AmbientLight('#d9ccff',.62));var sun=new T.DirectionalLight('#ffd9a8',.55);sun.position.set(4,9,6);scene.add(sun);
var camH=7.2,QD=Math.min(2,devicePixelRatio||1),qa=0,qn=0;
function fit(){var dp=QD,W=cv.clientWidth||innerWidth,H=cv.clientHeight||innerHeight;R.setPixelRatio(dp);R.setSize(W,H,false);cam.aspect=W/H;
  var portrait=cam.aspect<1;cam.fov=portrait?64:50;camH=portrait?7.2:6;cam.position.set(0,camH,portrait?8.6:7.5);cam.lookAt(0,0,-12);cam.updateProjectionMatrix();paintSky()}
addEventListener('resize',fit);var KD=null;function cleanup(){if(dead)return;dead=1;window.HW_ON=false;try{removeEventListener('resize',fit);document.removeEventListener('visibilitychange',hid);if(KD)removeEventListener('keydown',KD)}catch(e){}try{R.dispose();R.forceContextLoss()}catch(e){}if(O.ov.isConnected&&O.gone&&O.gone())O.ov.remove()}
/* 石板街：一張花磚貼圖往後捲 */
var GT=tex(256,256,function(x){[['#eac69a',0,0],['#e4bd8e',128,0],['#e2ba8a',0,128],['#edcba1',128,128]].forEach(function(a){x.fillStyle=a[0];x.fillRect(a[1],a[2],128,128)});x.strokeStyle='#d3a577';x.lineWidth=5;x.strokeRect(0,0,128,128);x.strokeRect(128,0,128,128);x.strokeRect(0,128,128,128);x.strokeRect(128,128,128,128)});GT.wrapS=GT.wrapT=T.RepeatWrapping;GT.repeat.set(80/3.4,160/3.4);GT.offset.x=.27;
var ground=mesh(new T.PlaneGeometry(80,160),new T.MeshBasicMaterial({map:GT,color:'#a58fb4'}),0,0,-60,scene);ground.rotation.x=-Math.PI/2;
var LX=[-1.7,0,1.7],i,dashes=[],SPK=[],POT=[bake(makePot(0)),bake(makePot(1))];
for(i=0;i<22;i++){var dr=POT[i%2].clone();dr.position.set((i%4<2?-1:1)*(3.05+Math.random()*.25),0,-i*4.7-Math.random()*1.5);scene.add(dr);dashes.push(dr)}
/* 兩排店面往後退 */
var scenery=[],proto={rack:bake(makeRack()),crate:bake(makeCrates()),jar:bake(makeJar()),drum:bake(makeDrum())},
  SHOPS=[['年貨行','#f6dcab','#b8503c',0],['茶樓','#eabf9c','#4f7a78',1],['餅舖','#f8e6c6','#c9803a',0],['布莊','#dfcad0','#5d5a86',1],['燈籠店','#f4cfa6','#a8443a',0]].map(function(a){return bake(makeShop(a))}),NS=15,SW=6.2;
for(i=0;i<NS*2;i++){var sd=i%2?1:-1,hs=SHOPS[(i*3+(i%2)+(i>>1))%5].clone();hs.position.set(sd*4.15,0,8-(i>>1)*SW);hs.rotation.y=-sd*Math.PI/2;hs.userData.row=sd;scene.add(hs);scenery.push(hs)}
/* 後面兩排房子和樹：把店面後面的空地填滿（電腦寬螢幕最明顯）。每棟併成一塊，手機不會變卡 */
function makeBack(a){var g=new T.Group(),w=a[2],h=a[3],x,y;mesh(new T.BoxGeometry(w,h,4),toon(a[0]),0,h/2,-2,g);roofOn(g,w,4,h,1.5,a[1],.5);
  for(y=1.5;y<h-.6;y+=1.7)for(x=-w/2+1.1;x<w/2-.6;x+=1.6)mesh(new T.BoxGeometry(.8,.85,.1),em('#ffdf95','#ffb040',1),x,y,.03,g);return g}
function makeTree(){var g=new T.Group();mesh(new T.CylinderGeometry(.16,.26,2.4,7),toon('#5a3b34'),0,1.2,0,g);[[0,3.1,0,1.25],[.8,2.7,.2,.85],[-.8,2.75,-.1,.9]].forEach(function(p){mesh(new T.SphereGeometry(p[3],10,8),toon('#3f6b62'),p[0],p[1],p[2],g)});
  [[.5,2.2,.9],[-.6,2.3,.8],[0,3,1.25]].forEach(function(p){mesh(new T.SphereGeometry(.17,8,6),em('#ff7a48','#ff5a20',.9),p[0],p[1],p[2],g)});return g}
var BK=[['#d9b48f','#5d5a86',6.4,5.6],['#c99a86','#4f7a78',5.6,7.4],['#d8c0a0','#a8443a',7,6.3]].map(function(a){return bake(makeBack(a))}),TR=bake(makeTree());
for(i=0;i<20;i++){var bs=i%2?1:-1,bb=BK[(i*2+(i>>1))%3].clone();bb.position.set(bs*11.2,0,6-(i>>1)*9.3);bb.rotation.y=-bs*Math.PI/2;scene.add(bb);scenery.push(bb);
  var b2=BK[(i+1+(i>>1))%3].clone();b2.scale.setScalar(1.35);b2.position.set(bs*21,0,2-(i>>1)*9.3);b2.rotation.y=-bs*Math.PI/2;scene.add(b2);scenery.push(b2);
  var t2=TR.clone();t2.position.set(bs*(8.6+i%3*.3),0,1.5-(i>>1)*9.3);t2.userData.row=bs;scene.add(t2);scenery.push(t2)}
/* 天燈：一直慢慢往上飄；每撿 20 個紅包，貔貅這邊也會放一盞上去 */
var SLT=['福','旺','安'].map(function(ch){return new T.SpriteMaterial({map:tex(128,160,function(x){var g=x.createRadialGradient(64,96,8,64,84,78);g.addColorStop(0,'rgba(255,190,90,.6)');g.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=g;x.fillRect(0,0,128,160);
  g=x.createLinearGradient(0,28,0,132);g.addColorStop(0,'#ff8a3a');g.addColorStop(.6,'#ffb347');g.addColorStop(1,'#fff0b0');x.fillStyle=g;x.beginPath();x.moveTo(40,128);x.lineTo(30,58);x.quadraticCurveTo(34,28,64,26);x.quadraticCurveTo(94,28,98,58);x.lineTo(88,128);x.closePath();x.fill();x.fillStyle='#c8501e';x.fillRect(39,126,50,5);word(x,ch,44,64,80,'#a8321a')}),transparent:true,depthWrite:false,fog:false})}),SKYL=[];
function skyL(m,x,y,z,k,v){var sp=new T.Sprite(m);sp.position.set(x,y,z);sp.scale.set(1.6*k,2*k,1);sp.userData={v:v,p:Math.random()*6,x:x};scene.add(sp);SKYL.push(sp);return sp}
for(i=0;i<46;i++)skyL(SLT[i%3],(i%2?1:-1)*(2+Math.random()*34),5+Math.random()*24,-24-Math.random()*46,1.2+Math.random()*1.1,.35+Math.random()*.45);
function skyTick(dt,t){for(var q=SKYL.length-1;q>=0;q--){var o=SKYL[q],u=o.userData;o.position.y+=u.v*dt;o.position.x=u.x+Math.sin(t*.4+u.p)*.7;if(u.free){o.position.z-=9*dt;u.v=Math.min(4.2,u.v+dt*2);if(o.position.y>26){scene.remove(o);SKYL.splice(q,1)}}else if(o.position.y>32)o.position.y=3}}
var skyN=0;function skyGift(){var n=Math.floor(gift/20);if(n>skyN){var o=skyL(SLT[n%3],bx+(bx>0?-1.5:1.5),2.2,-2,.75,1.6);o.userData.free=1;toast('放天燈，許個願！','#ffd98a')}skyN=n}
var bear=makeBear();bear.rotation.y=Math.PI;bear.scale.setScalar(1.1);scene.add(bear);
var shadow=mesh(new T.CircleGeometry(.42,20),new T.MeshBasicMaterial({color:'#6a3420',transparent:true,opacity:.2}),0,.03,0,scene);shadow.rotation.x=-Math.PI/2;
var me=mesh(new T.RingGeometry(.5,.62,32),new T.MeshBasicMaterial({color:'#ffc93a',transparent:true,opacity:.95,depthWrite:false}),0,.04,0,scene);me.rotation.x=-Math.PI/2;
var santa=makeSanta();santa.scale.setScalar(1.5);santa.visible=false;scene.add(santa);
/* 真的財神爺（cny-folk.js）在背景下載，好了就換掉小熊扮的；下載失敗就留小熊 */
var god=null;if(window.CnyFolk)CnyFolk.load(T,'god').then(function(g){if(dead)return;var px=santa.userData.px;
  CnyFolk.flat(T,g,{R:R,fog:false});
  while(px.children.length)px.remove(px.children[0]);g.userData.quiet=true;px.scale.setScalar(1.5);px.add(g);god=g;R.compile(scene,cam)}).catch(function(e){console.warn('財神爺沒載到，用小熊代替',e)});

/* 掉落物：真的 3D 物件＋上面一張分數小標籤 */
var glowTex=(function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function glow(col,s){var sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.scale.setScalar(s);return sp}
var glowM={};function glowS(col,s){var sp=new T.Sprite(glowM[col]||(glowM[col]=new T.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));sp.scale.setScalar(s);return sp}
var labCache={};
function label(t,bg,fg){var k=t+bg;if(!labCache[k]){var c=document.createElement('canvas');c.width=160;c.height=56;var x=c.getContext('2d');x.font='32px '+FONT;var w=Math.min(150,x.measureText(t).width+28);
  x.fillStyle=bg;x.strokeStyle='#2b2320';x.lineWidth=4;x.beginPath();if(x.roundRect)x.roundRect((160-w)/2,6,w,44,22);else x.rect((160-w)/2,6,w,44);x.fill();x.stroke();x.fillStyle=fg||'#2b2320';x.textAlign='center';x.textBaseline='middle';x.fillText(t,80,29);labCache[k]=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})}
  var sp=new T.Sprite(labCache[k]);sp.scale.set(.9,.315,1);return sp}
/* 紅包正面的字用貼圖（發、財、旺輪流） */
function packetMesh(s,ch,big){var g=new T.Group();mesh(new T.BoxGeometry(.46,.62,.09),toon(RED),0,0,0,g);var m=new T.MeshBasicMaterial({map:tex(138,186,function(x,w,h){x.fillStyle='#dc4430';x.fillRect(0,0,w,h);x.fillStyle='#ee6a4e';x.beginPath();x.moveTo(0,0);x.lineTo(w,0);x.quadraticCurveTo(w*.8,62,w/2,64);x.quadraticCurveTo(w*.2,62,0,0);x.fill();x.strokeStyle='#ffd85e';x.lineWidth=7;x.stroke();if(big){x.fillStyle='#ffd85e';x.fillRect(0,h-34,w,14)}word(x,ch,big?84:78,w/2,h*.64-(big?8:0),'#ffe27a')})});
  mesh(new T.PlaneGeometry(.46,.62),m,0,0,.047,g);mesh(new T.PlaneGeometry(.46,.62),m,0,0,-.047,g).rotation.y=Math.PI;g.scale.setScalar(s);return g}
function coinMesh(r){var g=new T.Group(),c=mesh(new T.CylinderGeometry(r,r,.09,24),GOLD,0,0,0,g);c.rotation.x=Math.PI/2;var s=new T.Shape(),k,a,q;for(k=0;k<8;k++){a=k*Math.PI/4;q=k%2?r*.2:r*.62;k?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)}[1,-1].forEach(function(d){var m=mesh(new T.ShapeGeometry(s),toon('#b5561c',{side:T.DoubleSide}),0,0,d*.05,g)});var e=mesh(new T.TorusGeometry(r*.86,.025,6,24),toon('#c98a24'),0,0,0,g);e.scale.z=2.2;return g}
function ingot(){var g=new T.Group(),s=new T.Shape();s.moveTo(-.46,.16);s.quadraticCurveTo(-.2,-.02,0,-.02);s.quadraticCurveTo(.2,-.02,.46,.16);s.quadraticCurveTo(.4,-.26,.2,-.28);s.lineTo(-.2,-.28);s.quadraticCurveTo(-.4,-.26,-.46,.16);var e=new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelThickness:.07,bevelSize:.04,bevelSegments:3});e.translate(0,0,-.11);mesh(e,GOLD,0,0,0,g);var b=mesh(new T.SphereGeometry(.2,16,12),toon('#ffd968',{emissive:new T.Color('#7a5410'),emissiveIntensity:.6}),0,.02,0,g);b.scale.y=.95;return g}
function tileMesh(){var g=new T.Group();mesh(new T.BoxGeometry(.46,.62,.2),toon('#fffdf4'),0,0,.04,g);mesh(new T.BoxGeometry(.46,.62,.12),toon('#3f9e5a'),0,0,-.12,g);mesh(new T.PlaneGeometry(.44,.6),new T.MeshBasicMaterial({map:tex(120,164,function(x){x.fillStyle='#fffdf4';x.fillRect(0,0,120,164);word(x,'發',92,60,88,'#2f8f4e')})}),0,0,.145,g);return g}
/* 會扣一半的鞭炮用深紫色，跟一整排紅包才分得開 */
function cracker(){var g=new T.Group(),k;mesh(new T.CylinderGeometry(.02,.02,.9,5),toon('#8a5a2a'),0,0,0,g);for(k=0;k<4;k++)[-1,1].forEach(function(d){var p=new T.Group();p.position.set(d*.14,.24-k*.19,(k%2?.07:-.07));p.rotation.z=d*1.05;mesh(new T.CylinderGeometry(.085,.085,.28,10),toon(k%2?'#3d2b52':'#5b3f78'),0,0,0,p);mesh(new T.CylinderGeometry(.088,.088,.05,10),toon(AU),0,.13,0,p);g.add(p)});var s=glow('#ff9a3a',.7);s.position.y=.5;g.add(s);mesh(new T.OctahedronGeometry(.12),new T.MeshBasicMaterial({color:'#fff0a0'}),0,.48,0,g);return g}
function rocket(){var g=new T.Group();mesh(new T.CylinderGeometry(.14,.14,.46,14),toon('#3f8fd0'),0,0,0,g);mesh(new T.ConeGeometry(.2,.28,14),toon(AU),0,.36,0,g);mesh(new T.CylinderGeometry(.145,.145,.08,14),toon('#fff'),0,.02,0,g);var f=mesh(new T.ConeGeometry(.12,.3,10),new T.MeshBasicMaterial({color:'#ffb03a'}),0,-.38,0,g);f.rotation.x=Math.PI;g.rotation.z=-.4;var w=new T.Group();w.add(g);return w}
var KIND={
  g1:{g:1,lab:['+1','#ffffff'],w:44,mks:['發','財','旺'].map(function(c){return function(){return packetMesh(1,c)}})},
  g2:{g:2,lab:['+2','#ffe0b0'],w:14,mk:function(){var g=new T.Group();var o=mesh(new T.SphereGeometry(.29,16,12),toon('#ff922e'),0,0,0,g);o.scale.y=.88;mesh(new T.CylinderGeometry(.02,.025,.12,5),toon('#6a4a2a'),0,.28,0,g);var l=mesh(new T.SphereGeometry(.13,10,6),toon('#4f9a4a'),.13,.32,0,g);l.scale.set(1,.28,.55);l.rotation.z=.35;return g}},
  g5:{g:5,lab:['+5','#ffd85e'],w:6,high:1,glow:'#ffe066',mk:ingot},
  c1:{b:1,lab:['紅利 1','#ffd85e'],w:7,mk:function(){return coinMesh(.28)}},
  c3:{b:3,lab:['紅利 3','#ffd85e'],w:2.5,glow:'#ffe066',mk:function(){return coinMesh(.38)}},
  c5:{b:5,lab:['紅利 5','#b6f0c4'],w:1,high:1,glow:'#b6f0c4',mk:tileMesh},
  bell:{dbl:1,lab:['雙倍','#ffd85e'],w:6,glow:'#ffd0a0',big:1,mk:function(){var g=new T.Group();lantern(g,0,0,0,1.05);return g}},
  xg:{g:10,lab:['+10','#ffd85e'],w:0,glow:'#ffe066',mk:function(){return packetMesh(1.6,'福',1)}},
  xb:{bomb:1,lab:['扣一半','#3a3034','#fff'],w:0,mk:cracker},
  fb:{bag:1,lab:['福袋','#ffb7d0'],w:0,glow:'#ff9ac0',mk:function(){var g=new T.Group(),p=toon('#e8528a'),b=mesh(new T.SphereGeometry(.34,18,14),p,0,-.03,0,g);b.scale.set(1.05,.95,.85);mesh(new T.ConeGeometry(.24,.26,14,1,true),toon('#e8528a',{side:T.DoubleSide}),0,.38,0,g).rotation.x=Math.PI;var r=mesh(new T.TorusGeometry(.14,.045,8,18),toon(AU),0,.27,0,g);r.rotation.x=Math.PI/2;[1,-1].forEach(function(d){var q=mesh(new T.CircleGeometry(.17,20),new T.MeshBasicMaterial({map:tex(80,80,function(x){x.fillStyle='#ffd85e';x.fillRect(0,0,80,80);word(x,'福',54,40,43,'#a8321a')})}),0,-.02,d*.3,g);if(d<0)q.rotation.y=Math.PI});return g}},
  xs:{boost:1,lab:['加速×2','#9be7ff'],w:0,glow:'#9be7ff',mk:rocket}
};
var IK=Object.keys(KIND).filter(function(k){return KIND[k].w>0}),IW=IK.reduce(function(a,k){return a+KIND[k].w},0);
var VN=0;function protoOf(I){if(I.mks){I.prs=I.prs||I.mks.map(function(f){return bake(f())});return I.prs[VN++%I.prs.length]}return I.pr||(I.pr=bake(I.mk()))}

/* ---------- 遊戲 ---------- */
/* 2026-11-12 大熊：同一個人今天已經拿過 700 以上，之後每局都是困難模式（一開始就比較快、更早加速、障礙更多）。試玩頁用 ?hard=1 看 */
var HARD=!!O.hard;
var LV=[.6,2.0,3.3],JUMPS=O.jumps||3,G=-30,V0=11.2,DBLT=5,BOOST=5,SANTA_FIRST=O.santaEvery,SANTA_EVERY=O.santaEvery,SANTA_PASS=6;
var on=false,el=0,last=0,gift=0,bon=0,dbl=0,boost=0,things=[],ni=.6,no=2.6,coins=0,by=0,vy=0,jumps=0,run=0,fastShown=0,sn=SANTA_FIRST,sOn=false,sT=0,sDrop=0,sStars=0,sWarn=false,shake=0,AC=null;
/* 亂數：每生一樣東西就用（種子、哪一類、第幾個）重新起頭，手機快慢不同也不會越差越多。自己玩就是一般亂數 */
var NET=O.net||null,cnt={i:0,o:0,s:0,n:0,m:0};
function rng(kind){var n=cnt[kind]++;if(!NET)return Math.random;var a=(NET.seed^Math.imul(kind.charCodeAt(0),2654435761)^Math.imul(n+1,1597334677))>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------- 屋頂 ----------
   up：0＝在街上，-1／1＝在左／右邊的屋頂。跑道還是三條，中間那條是屋脊。by 是離街面的高度，兩邊共用。
   課程 CS：一串屋頂 pf（a～b，用 dist 路程算）和它們的店面；那一段本來的店面和樹先藏起來 */
var RX=5.65,RL=1.2,RH=2.7,dist=0,up=0,grd=0,safe=0,out=0,tEnd=0,CS=[],camX=0,camY=0,
  RY=(function(){for(var a=[],i=0;i<=40;i++){var t=i/40,D=2.05;a.push([D*(1-t)*(1-t)+.9*D*t*(1-t),1.25*(.56*t*(1-t)+t*t)])}return a})();
function roofY(o){o=Math.abs(o);for(var i=1;i<RY.length;i++)if(RY[i][0]<=o){var a=RY[i-1],b=RY[i],u=(a[0]-o)/(a[0]-b[0]);return RH+a[1]+(b[1]-a[1])*u+.05}return RH+1.33}
function lx(l){return up?up*RX+(l-1)*RL:LX[l]}
function plat(){for(var i=0;i<CS.length;i++)if(CS[i].s===up)for(var j=0;j<CS[i].pf.length;j++){var p=CS[i].pf[j];if(dist>=p.a&&dist<=p.b)return p}return null}
function covered(sd,a,h){for(var i=0;i<CS.length;i++)if(CS[i].s===sd&&a+h>CS[i].a&&a-h<CS[i].b)return true;return false}
function spawnDrum(r){var s=r()<.5?-1:1,g=new T.Group(),q;g.add(proto.drum.clone());q=new T.Mesh(DRING,JRM);q.rotation.x=-Math.PI/2;q.position.y=.04;q.scale.setScalar(1.25);g.add(q);q=glowS('#ffe066',2.6);q.position.y=.9;g.add(q);q=label('上屋頂','#ffd85e');q.scale.set(1.8,.63,1);q.position.y=1.75;g.add(q);
  g.position.set(LX[s+1],0,-80);scene.add(g);things.push({type:'drum',g:g,s:s});
  var sp=cruise(),gap=Math.max(6,sp*.42),n=Math.ceil(3*sp/14),a=dist+80+Math.max(8,sp*.5),c={s:s,a:a,pf:[],sh:[]},i,j,ln,z;
  for(i=0;i<4;i++){var m=i?n:n+2,b=a+m*6.1;c.pf.push({a:a,b:b,last:i===3});
    for(j=0;j<m;j++){var h=SHOPS[((i+j)%3)*2].clone();h.rotation.y=-s*Math.PI/2;h.position.set(s*4.15,0,dist-(a+3.05+j*6.1));h.userData.at=a+3.05+j*6.1;scene.add(h);c.sh.push(h)}
    ln=Math.floor(r()*3);for(j=0;j<(i?3:4);j++){z=a+(i?m*3.05+(j-1)*1.7:m*6.1-9+j*1.7);roofItem('g1',s,ln,.55,z)}
    if(!c.pf[i].last)for(j=0;j<2;j++)roofItem('g1',s,1,1.9,b+gap/2-.9+j*1.8);else roofItem('g5',s,1,1.5,b-3);
    a=b+gap}
  c.b=a-gap;CS.push(c)}
function roofItem(k,s,ln,h,at){var o=(ln-1)*RL,y=roofY(o);add({type:'item',fy:y+.04},k,s*RX+o,y+h,dist-at)}
function offRoof(){var done=false;CS.forEach(function(c){if(c.s===up&&dist>=c.b)done=true});li=up+1;up=0;grd=0;safe=1.6;toast(done?'屋頂跑完了！':'掉下來了，繼續跑！',done?'#ffd447':'#ffd98a');if(done)beep(1320,.2)}
function roofTick(){for(var i=CS.length-1;i>=0;i--){var c=CS[i];c.sh.forEach(function(h){h.position.z=dist-h.userData.at});if(dist>c.b+14){c.sh.forEach(function(h){scene.remove(h)});CS.splice(i,1)}}}
function beep(f,d,ty,v){try{var s=O.sfx;if(!s)return;if(ty==='sawtooth')s('thunk');else if(f>=1500)s('sparkle');else if(f>=1300)s('chime');else if(f===990)s('toot');else if(f>=1100)s('sparkle');else if(ty==='triangle')s('tick');else s('pop')}catch(e){}}
var toastT=0;function toast(t,c){var e=$('toast');e.textContent=t;e.style.color=c||'#ffd447';e.style.opacity=1;toastT=1.4}
function ramp(){return HARD?Math.max(0,Math.min(1,(el-20)/30)):Math.max(0,Math.min(1,(el-40)/30))}
function cruise(){return (HARD?15:14)*(1+ramp()*(HARD?.7:.6))}
function speed(){return cruise()*(boost>0&&!NET?1.35:1)}
var SHG=new T.CircleGeometry(.32,16),SHM=new T.MeshBasicMaterial({color:'#6a3420',transparent:true,opacity:.22,depthWrite:false});
/* 2026-11-12 大熊：大家不知道什麼時候跳 → 天上的東西，地上對應位置畫金色圈圈；快到時畫面跳出「↑ 跳！」 */
var JRING=new T.RingGeometry(.45,.62,28),JRM=new T.MeshBasicMaterial({color:'#ffc93a',transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
function add(o,k,x,y,z){var I=KIND[k],obj=protoOf(I).clone();var fy=o.fy||0;if((o.fall?o.ty:y)-fy>1&&!fy){var jr=new T.Mesh(JRING,JRM);jr.rotation.x=-Math.PI/2;jr.position.set(x,.03,z);scene.add(jr);o.jr=jr}var g=new T.Group();g.add(obj);var sh=new T.Mesh(SHG,SHM);sh.rotation.x=-Math.PI/2;scene.add(sh);o.sh=sh;if(I.glow){var gl=glowS(I.glow,1.5);g.add(gl)}var lb=label(I.lab[0],I.lab[1],I.lab[2]);lb.position.y=-.55;g.add(lb);
  g.position.set(x,y,z);scene.add(g);o.g=g;o.spin=obj;o.k=k;things.push(o);return o}
function pick(R0){for(var n=0;n<6;n++){var r=R0()*IW,k=IK[0];for(var i=0;i<IK.length;i++){r-=KIND[IK[i]].w;if(r<=0){k=IK[i];break}}if(KIND[k].b&&coins>=6)continue;return k}return 'g1'}
/* 2026-11-12 傍晚 大熊：炸彈多一點、不要太快拿到 888 → 平常路上也會有鞭炮（原本只有財神爺會丟），禮物越多出得越多；教學中不出 */
function bombRate(){if(NET)return el>60?.16:el>15?.08:0;return (tut&&tut<3)?0:gift>=600?.24:gift>=300?.16:el>15?.08:0}
function spawnItem(){var n0=cnt.i,R0=rng('i');var ln=Math.floor(R0()*3);if(NET&&n0%7===4){add({type:'item'},'fb',LX[ln],.55,-80);return}   /* 對戰才有福袋，大約 5 秒一個 */
  if(R0()<bombRate()){add({type:'item'},'xb',LX[ln],.55,-80);return}
  var k=pick(R0),I=KIND[k];if(I.b)coins++;
  if(I.high){var nh=I.g?3:1;for(var h3=0;h3<nh;h3++)add({type:'item'},k,LX[ln],3.3,-80-h3*1.6);return}   /* 2026-11-12 大熊：天上的禮物一次三個 */                      /* 星星、鑽石：高處，要連跳 */
  if(k==='g1'&&R0()<.75){var n=4+Math.floor(R0()*3),bi=((NET?el>45:gift>=300)&&R0()<.3)?1+Math.floor(R0()*(n-2)):-1;for(var j=0;j<n;j++)add({type:'item'},j===bi?'xb':k,LX[ln],.55,-80-j*1.6);return}   /* 地上一排禮物；300 個以後，一排禮物中間有時夾一顆炸彈（要跳過去） */   /* 地上一排禮物 */
  var yy0=R0()<.5?.55:2.1,n3=(yy0>1&&I.g)?3:1;for(var j3=0;j3<n3;j3++)add({type:'item'},k,LX[ln],yy0,-80-j3*1.6)}                    /* 其他：地上或半空 */
/* 障礙：一次佔 1～2 條跑道（不會三條全擋）。矮的（木箱、酒甕）可以跳；高的貨架只能閃 */
var DANGER=new T.MeshBasicMaterial({color:'#ff3b2f',transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}),DRING=new T.RingGeometry(.62,.86,32),DFILL=new T.CircleGeometry(.62,32),DFM=new T.MeshBasicMaterial({color:'#ff3b2f',transparent:true,opacity:.18,depthWrite:false});
function obsWrap(model,lx,h,txt,ly){var w=new T.Group();w.add(model);var r=new T.Mesh(DRING,DANGER);r.rotation.x=-Math.PI/2;r.position.y=.04;w.add(r);var f=new T.Mesh(DFILL,DFM);f.rotation.x=-Math.PI/2;f.position.y=.035;w.add(f);
  var lb=label(txt,'#ff3b2f','#ffffff');lb.scale.set(1.8,.63,1);lb.position.y=ly;w.add(lb);w.position.set(lx,0,-80);scene.add(w);things.push({type:'obs',g:w,h:h,tall:h>50?1:0})}
function spawnObs(){var n=cnt.o,R0=rng('o'),lanes=[0,1,2],i,j,t;if(n%10===2&&!(tut&&tut<3)){spawnDrum(R0);return}   /* 第 3 個障礙換成大鼓（跑大約 14 秒會遇到），之後每 10 個一次 */
  for(i=2;i>0;i--){j=Math.floor(R0()*(i+1));t=lanes[i];lanes[i]=lanes[j];lanes[j]=t}var two=R0(),k=HARD?(el>12&&two<.5?2:1):(el>20&&two<.45?2:1);
  lanes.slice(0,k).forEach(function(ln){var a=R0(),b=R0(),c=R0();if(el>8&&a<.35)obsWrap(proto.rack.clone(),LX[ln],99,'閃開',3.3);else oneObs(LX[ln],b,c)})}
function oneObs(lx,b,c){var big=HARD?(el>25&&b<.3):(el>40&&b<.25),g=(c<.5?proto.crate:proto.jar).clone(),h=big?1.4:1.15;
  g.scale.setScalar(big?1.22:1);obsWrap(g,lx,h,'跳過',h+.75)}
/* 2026-11-12 大熊：3D 看不出有沒有真的碰到 → 碰到時：東西飛向右上角分數、原地閃一圈金光、跳出 +N、分數跳一下、畫面邊緣亮一下 */
var EMO=function(k){var A=CnyJump.ART;return CnyJump.spr(60,60,2,k==='g1'||!A[k]?function(x){CnyJump.packet(x,'發')}:A[k])},bursts=[];
function scr(v){var p=v.clone().project(cam);return{x:(p.x+1)/2*cv.clientWidth,y:(1-p.y)/2*cv.clientHeight}}
function pop(t,c,pt){var e=document.createElement('div');e.className='j3pop';e.textContent=t;e.style.color=c;e.style.left=pt.x+'px';e.style.top=pt.y+'px';document.body.appendChild(e);setTimeout(function(){e.remove()},850)}
function flyTo(k,pt){var e=document.createElement('div');e.className='j3fly';var ic=EMO(k);ic.style.cssText='width:100%;height:100%';e.appendChild(ic);e.style.left=pt.x+'px';e.style.top=pt.y+'px';document.body.appendChild(e);
  var r=$('hGB').getBoundingClientRect();requestAnimationFrame(function(){requestAnimationFrame(function(){e.style.transform='translate('+(r.left+r.width*.3-pt.x)+'px,'+(r.top+r.height/2-pt.y)+'px) translate(-50%,-50%) scale(.5)';e.style.opacity='.2'})});
  setTimeout(function(){e.remove();var c=$('hGB');c.classList.remove('j3bump');void c.offsetWidth;c.classList.add('j3bump')},560)}
function burst(pos,col){for(var i=0;i<10;i++){var sp=glow(col,.35);sp.position.copy(pos);var a=i/10*Math.PI*2;sp.userData.v=new T.Vector3(Math.cos(a)*3,Math.sin(a)*3+1.5,0);sp.userData.t=0;scene.add(sp);bursts.push(sp)}
  var big=glow(col,.4);big.position.copy(pos);big.userData.grow=1;big.userData.t=0;scene.add(big);bursts.push(big);
  var rg=$('ring');rg.classList.add('on');setTimeout(function(){rg.classList.remove('on')},60)}
function eat(o){o.done=1;var I=KIND[o.k],m=(dbl>0||boost>0)?2:1;var wp=o.g.getWorldPosition(new T.Vector3()),pt=scr(wp);
  burst(wp,I.bomb?'#ff5a3a':I.boost?'#9be7ff':'#ffe066');
  if(I.g)pop('+'+I.g*m,m>1||I.g>=5?'#ffd447':'#ffffff',pt);else if(I.b)pop('紅利 +'+I.b*m,'#ffd447',pt);
  if(I.g||I.b)flyTo(o.k,pt);
  if(I.bag){if(hand){gift+=2;pop('+2','#ffffff',pt);beep(880,.07)}else{give();toast('拿到'+TH[hand].n+'，按右下角丟！','#ffb7d0');beep(1320,.12)}return}
  if(I.bomb){var lost=gift-Math.floor(gift/2);gift=Math.floor(gift/2);shake=.35;toast(lost?'紅包少一半！-'+lost:'碰！','#ff6a5a');beep(110,.4,'sawtooth',.15);return}
  if(I.boost){boost=BOOST;toast(NET?'紅包雙倍 5 秒！':'加速！紅包雙倍 5 秒','#9be7ff');beep(990,.2,'triangle');return}
  if(I.dbl){dbl=DBLT;toast('雙倍 5 秒！');beep(1320,.15);return}
  if(I.g){gift+=I.g*m;skyGift();beep(I.g>=5?1175:880,.07)}
  if(I.b){var b0=bon;bon=Math.min(O.bcap,bon+I.b*m);if(bon>=O.bcap&&b0<O.bcap)toast('紅利滿 '+O.bcap+' 點了');beep(1568,.12)}}
var li=1,bx=0,tut=0,tutT=0;   /* tut：0 沒有、1 教左右滑、2 教往上滑、3 教完 */
var HAND='<svg width="44" height="44" viewBox="0 0 44 44"><path d="M17 40Q8 31 6 25Q6 20 11 22L15 26V7Q15 3 18.500 3Q22 3 22 7V18L34 21Q39 23 38 28L36 40Z" fill="#ffd85e" stroke="#2b2320" stroke-width="3" stroke-linejoin="round"/></svg>';
function tutShow(step){tut=step;tutT=0;var b=$('tut'),h=$('tHand');b.classList.remove('ok');
  if(step===1){b.hidden=false;h.className='j3hand lr';h.innerHTML=HAND;$('tTxt').textContent='左右滑，換跑道';$('tSub').textContent='試試看往左或往右滑'}
  else if(step===2){b.hidden=false;h.className='j3hand up';h.innerHTML=HAND;$('tTxt').textContent='往上滑，跳起來';$('tSub').textContent='空中再滑一次可以連跳，最多 3 下'}
  else if(step===3){b.hidden=false;h.className='j3hand';h.innerHTML='';$('tTxt').textContent='地上有紅圈的要小心';$('tSub').textContent='寫「跳過」就跳過去，寫「閃開」就換跑道';setTimeout(function(){if(tut===3)tutShow(4)},3200)}
  else{b.hidden=true}}
function tutDone(step){if(tut!==step)return;var b=$('tut');b.classList.add('ok');$('tSub').textContent='很好！';tut=step+.5;setTimeout(function(){tutShow(step+1);if(step===2)no=1.2},700)}
function move(d){if(!on||out)return;if(rev>0)d=-d;var n=Math.max(0,Math.min(2,li+d));if(n!==li){li=n;beep(520,.05,'triangle',.06)}tutDone(1)}
function jump(e){if(e&&e.preventDefault)e.preventDefault();if(!on||out)return;if(jumps<JUMPS){grd=0;vy=jumps?V0*.8:V0;jumps++;beep(jumps>1?880:660,.06,'triangle',.08)}tutDone(2)}
var ptr=null;
cv.addEventListener('pointerdown',function(e){e.preventDefault();ptr={x:e.clientX,y:e.clientY,done:false}});
cv.addEventListener('pointermove',function(e){if(!ptr||ptr.done)return;var dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;
  if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy)){move(dx>0?1:-1);ptr.done=true}else if(dy<-28&&-dy>Math.abs(dx)){jump();ptr.done=true}});
cv.addEventListener('pointerup',function(e){if(!ptr)return;if(!ptr.done){var W=cv.clientWidth,x=e.clientX;if(x<W*.3)move(-1);else if(x>W*.7)move(1);else jump()}ptr=null});
addEventListener('keydown',KD=function(e){if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();jump()}else if(NET&&(e.code==='KeyX'||e.code==='Enter')){e.preventDefault();toss()}else if(e.code==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.code==='ArrowRight'){e.preventDefault();move(1)}});

function santaTick(dt){
  if(!sOn){if(!sWarn&&el>=sn-2){sWarn=true;toast('財神爺送財來了！')}if(el>=sn){sOn=true;sT=0;sDrop=.4;sStars=0;santa.visible=true}return}
  sT+=dt;var p=sT/SANTA_PASS;santa.position.set(14-28*p,7.7+Math.sin(sT*3)*.3,-28);santa.rotation.set(0,0,Math.sin(sT*2)*.05);santa.userData.px.rotation.y=.35*Math.sin(sT*1.6);if(god)god.userData.tick(sT,'show');santa.userData.px.position.y=.3+Math.abs(Math.sin(sT*4))*.2;
  if(p>.12&&p<.82){sDrop-=dt;if(sDrop<=0){sDrop=.45;var R0=rng('s'),r=R0(),k=r<.5?'xg':r<.85?'xb':'xs';if(k==='xs'&&sStars++>=1)k='xg';
    add({type:'item',fall:1,tx:LX[Math.floor(R0()*3)],ty:R0()<.6?.55:2.1},k,santa.position.x,santa.position.y-.8,-30)}}
  if(p>=1){sOn=false;sWarn=false;sn+=SANTA_EVERY;santa.visible=false}}

function frame(now){if(!O.ov.isConnected||(O.gone&&O.gone())){cleanup();return}var raw=now-last;if(on&&raw>0&&raw<250){qa+=raw;qn++;if(qn>=90){var av=qa/qn;qa=qn=0;if(av>30&&QD>1){QD=QD>1.5?1.5:Math.max(1,QD-.25);R.setPixelRatio(QD);R.setSize(cv.clientWidth||innerWidth,cv.clientHeight||innerHeight,false)}}}
  var dt=Math.min(.05,(now-last)/1000||0);last=now;
  var sp=on?speed():3;
  if(on){el+=dt;
    var k=el>=40?1+Math.floor((el-40)/15):0;if(k>fastShown&&k<=3){fastShown=k;toast('加速！')}
    var pf=up?plat():null;
    if(!out){vy+=G*dt;by+=vy*dt;
    if(!up){if(by<=0){by=0;vy=0;jumps=0}}
    else{var F=roofY(bx-up*RX);if(pf&&vy<=0&&by<=F+(grd?.7:0)&&by>F-1.3){if(!grd)beep(520,.05,'triangle');by=F;vy=0;jumps=0;grd=1}else{grd=0;if(vy<0&&by<2.6)offRoof()}}
    if(safe>0)safe-=dt}
    if(dbl>0)dbl=Math.max(0,dbl-dt);if(boost>0)boost=Math.max(0,boost-dt);
    if(tut===1||tut===2){tutT+=dt;if(tutT>5)tutDone(tut)}
    if(tut&&tut<3)no=Math.max(no,1);   /* 教學中不出障礙 */
    dist+=sp*dt;roofTick();santaTick(dt);
    ni-=dt;if(ni<=0){var rA=NET?rng('n'):Math.random;spawnItem();ni+=(.75/Math.sqrt(1+ramp()*.6))*(.7+rA()*.6)}
    no-=dt;if(no<=0){var rB=NET?rng('m'):Math.random;spawnObs();no+=(HARD?2.1-ramp()*.85:2.4-ramp()*.9)*(.8+rB()*.6)}
    for(var i=0;i<things.length;i++){var o=things[i];o.g.position.z+=sp*dt;
      if(o.fall){o.g.position.x+=(o.tx-o.g.position.x)*Math.min(1,dt*2.5);o.g.position.y=Math.max(o.ty,o.g.position.y-9*dt);if(o.g.position.y<=o.ty&&Math.abs(o.g.position.x-o.tx)<.05)o.fall=0}
      if(o.spin){if(/^(g1|xg|c5)$/.test(o.k))o.spin.rotation.y=.75*Math.sin(el*3.2+(o.ph=o.ph||Math.random()*6));else o.spin.rotation.y+=dt*2.4}   /* 紅包、麻將左右擺就好，轉到側面會看不到字 */
      if(o.jr){if(o.fall)o.jr.position.x=o.tx;else o.jr.position.x=o.g.position.x;o.jr.position.z=o.g.position.z}
      if(o.sh){o.sh.position.set(o.g.position.x,(o.fy||0)+.025,o.g.position.z);var hh=o.g.position.y-(o.fy||0);o.sh.scale.setScalar(Math.max(.35,1-hh*.15))}
      if(o.done||out)continue;var z=o.g.position.z;
      if(o.type==='drum'){if(!o.said&&z>-34){o.said=1;if(!up)toast('踩大鼓，跳上屋頂！')}
        if(!up&&z>-.7&&z<.7&&Math.abs(o.g.position.x-bx)<.95&&by<1.3){o.done=1;up=o.s;li=1;grd=0;jumps=1;vy=19.7;by=Math.max(by,.7);beep(990,.2,'triangle');if(O.sfx)O.sfx('drum');burst(new T.Vector3(bx,1,0),'#ffe066');toast('跳上屋頂！')}continue}
      if(o.type==='obs'){if(!up&&safe<=0&&z>-.45&&z<.45&&Math.abs(o.g.position.x-bx)<.8&&by<o.h*.85)crash('撞到了！')}
      else if(z>-.8&&z<.8&&Math.abs(o.g.position.x-bx)<.85){var bt=by+.2,tp=by+1.25,yy=o.g.position.y;if(yy>bt-.55&&yy<tp+.55)eat(o)}}
    things=things.filter(function(o){if((o.done&&o.type==='item')||o.g.position.z>9){scene.remove(o.g);if(o.sh)scene.remove(o.sh);if(o.jr)scene.remove(o.jr);return false}return true});
    {var need=false;if(up){if(grd&&pf&&!pf.last&&(pf.b-dist)/sp<.42)need=true}else if(by<.4&&!out)for(var q2=0;q2<things.length;q2++){var o2=things[q2];if(o2.done||o2.type!=='item'||!o2.jr||KIND[o2.k].bomb)continue;var tt2=-o2.g.position.z/sp;if(Math.abs(o2.g.position.x-LX[li])<.3&&tt2>.08&&tt2<.6){need=true;break}}if($('jc').hidden===need)$('jc').hidden=!need}
    run+=dt*12*(1+ramp()*.6)}
  /* 跑步時上下彈；空中往前傾 */
  if(!out)bx+=(lx(li)-bx)*Math.min(1,dt*(up&&!grd&&vy>8?9:14));bear.position.x=bx;shadow.position.x=bx;bear.rotation.z=(bx-lx(li))*.25;
  var air=up?!grd:by>0,fl=up?(on&&plat()?roofY(bx-up*RX):-9):0;   /* 腳下的高度：影子和金圈貼著它；屋頂空隙沒有地，就收到地底下 */
  bear.visible=!out&&!(safe>0&&Math.floor(safe*9)%2);shadow.visible=me.visible=!out;shadow.position.y=fl+.05;me.position.y=fl+.06;
  var tilt=up?-Math.max(-.55,Math.min(.55,(bx-up*RX)*.62)):0;shadow.rotation.y=me.rotation.y=-tilt;
  var bo=ME&&ME.tick;bear.position.y=by+(air||bo?0:Math.abs(Math.sin(run))*.12);bear.rotation.x=bo?(air?-.1:.05):air?-.25:Math.sin(run)*.06;if(bo&&!out)stride(ME,dt,air);
  bear.userData.px.rotation.x=air||bo?0:Math.sin(run*.5)*.13;   /* 一蹬一蹬往前跳著跑 */
  var f=bear.userData.feet;f[0].position.z=.12+Math.sin(run)*.12;f[1].position.z=.12-Math.sin(run)*.12;
  shadow.scale.setScalar(Math.max(.4,1-(by-fl)*.15));if(NET)ghostTick(dt,sp,now);
  /* 場景往後捲 */GT.offset.y=(GT.offset.y+sp*dt/3.4)%1;skyTick(dt,now/1000);
  for(var j=0;j<scenery.length;j++){var s=scenery[j];s.position.z+=sp*dt;if(s.position.z>14){s.position.z-=93;if(s.userData.row)s.visible=!covered(s.userData.row,dist-s.position.z,s.userData.row&&j<NS*2?3.05:1.4)}}
  for(j=0;j<dashes.length;j++){var d=dashes[j];d.position.z+=sp*dt;if(d.position.z>8)d.position.z-=104}
  for(j=0;j<SPK.length;j++){var k2=SPK[j];k2.position.z+=sp*dt;if(k2.position.z>8){k2.position.z-=100;k2.position.x=(Math.random()-.5)*14}k2.material.opacity=.35+.5*Math.abs(Math.sin(el*3+j))}
  for(var b=bursts.length-1;b>=0;b--){var q=bursts[b];q.userData.t+=dt;if(q.userData.grow){q.scale.setScalar(.4+q.userData.t*6);q.material.opacity=Math.max(0,1-q.userData.t*3.5)}else{q.position.addScaledVector(q.userData.v,dt);q.userData.v.y-=6*dt;q.material.opacity=Math.max(0,1-q.userData.t*2)}
    if(q.material.opacity<=0){scene.remove(q);q.material.dispose();bursts.splice(b,1)}}
  DANGER.opacity=.55+.4*Math.abs(Math.sin(last/1000*5));me.position.x=bx;
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
  var wt=out&&NET?NET.watch():null,wx=wt?wt.x:up?bx:0,wy=wt?wt.y:up?by:0,hi=Math.abs(wx)>3.2;
  camX+=((hi?wx*.94:0)-camX)*Math.min(1,dt*5);camY+=((hi?Math.max(3.1,Math.min(5,wy)):0)-camY)*Math.min(1,dt*4);cam.position.y=camH+camY;
  cam.position.x=camX;if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*.25}
  R.render(scene,cam);
  if(on){$('hT').textContent=Math.floor(out?tEnd:el);$('hG').textContent=gift;$('hB').textContent=bon;$('hD').hidden=!(dbl>0);if(dbl>0)$('hDt').textContent=dbl.toFixed(1);$('hBo').hidden=!(boost>0);if(NET)$('hBo').firstChild.textContent='雙倍 ';if(boost>0)$('hBot').textContent=boost.toFixed(1)}
  requestAnimationFrame(frame)}

function start(){
  things.forEach(function(o){scene.remove(o.g);if(o.sh)scene.remove(o.sh);if(o.jr)scene.remove(o.jr)});$('jc').hidden=true;things=[];el=0;gift=0;bon=0;dbl=0;boost=0;ni=.6;no=2.6;coins=0;by=0;vy=0;jumps=0;fastShown=0;li=1;bx=0;up=grd=safe=out=dist=0;cnt={i:0,o:0,s:0,n:0,m:0};CS.forEach(function(c){c.sh.forEach(function(h){scene.remove(h)})});CS=[];sn=SANTA_FIRST;sOn=false;sWarn=false;santa.visible=false;
  if(HARD)setTimeout(function(){toast('困難模式：你已經破 700，更快、障礙更多！','#ff8a5c');toastT=3},300);
  on=true;$('hud').hidden=false;$('tip').hidden=false;if(O.tutorial)tutShow(1);else{tut=0;$('tut').hidden=true}}
/* 撞到：自己玩就結束；連線時留下來看朋友跑，全部的人都撞到（或按「不等了」）才看成績 */
function crash(t){if(!on||out)return;shake=.4;beep(110,.45,'sawtooth',.18);toast(t,'#ff6a5a');tEnd=el;if(!NET){on=false;setTimeout(finish,900);return}
  out=1;hand='';rev=0;ptT=0;nextG=1.5;$('thr').hidden=$('splat').hidden=$('rev').hidden=true;$('jc').hidden=true;$('tip').hidden=true;NET.crash(el,gift);setTimeout(function(){if(!dead&&on&&!NET.over())$('spec').hidden=false},900)}
$('sgo').onclick=function(){if(out&&on){on=false;finish()}};
function hid(){if(NET&&document.hidden&&on&&!out)crash('你切出去了')}
/* 朋友的貔貅：半透明、不會互相撞，頭上有名字 */
var GH=[];function nameTag(t,col){var c=document.createElement('canvas');c.width=320;c.height=64;var x=c.getContext('2d');x.font='34px '+FONT;var w=Math.min(312,x.measureText(t).width+36);x.fillStyle='#fffaf2';x.strokeStyle=col;x.lineWidth=6;x.beginPath();if(x.roundRect)x.roundRect((320-w)/2,6,w,50,25);else x.rect((320-w)/2,6,w,50);x.fill();x.stroke();x.fillStyle='#2b2320';x.textAlign='center';x.textBaseline='middle';x.fillText(t,160,32,280);var sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,depthTest:false}));sp.scale.set(2,.4,1);sp.position.y=1.75;return sp}
function makeGhosts(){NET.ghosts.forEach(function(p){var g=new T.Group(),b=new T.Group(),bd=p.body;b.scale.setScalar(.8);b.add(bd.o);b.traverse(function(n){if(n.isMesh){n.material=n.material.clone();n.material.transparent=true;n.material.opacity=.6;if(!bd.tick)n.material.color.set(p.col).lerp(new T.Color('#fff'),.35)}});g.add(b);b.rotation.y=Math.PI;b.scale.multiplyScalar(1.1);
    var q=new T.Mesh(JRING,new T.MeshBasicMaterial({color:p.col,transparent:true,opacity:.8,depthWrite:false}));q.rotation.x=-Math.PI/2;q.position.y=.05;g.add(q);var nt=nameTag(p.name,p.col);if(bd.tick)nt.position.y=1.95;g.add(nt);g.visible=false;scene.add(g);GH.push({p:p,g:g,b:b})})}
function ghostTick(dt,sp,now){if(on&&!out)NET.tick({d:dist,x:bx,y:by,g:gift,a:(up?!grd:by>0)?1:0,el:el},now);
  GH.forEach(function(h){var p=h.p,g=h.g;if(!p.at||p.dead){g.visible=false;return}
    var z=Math.max(-14,Math.min(5,dist-(p.d+sp*Math.max(0,Math.min(.5,(performance.now()-p.at)/1000))))),n=!g.visible,k=n?1:Math.min(1,dt*11);if(Math.abs(z)<1.2)z*=.3;g.visible=true;
    g.position.x+=(p.x-g.position.x)*k;g.position.y+=(p.y-g.position.y)*(n?1:Math.min(1,dt*14));g.position.z+=(z-g.position.z)*(n?1:Math.min(1,dt*4));
    var near=!out&&Math.abs(g.position.x-bx)<.7&&Math.abs(g.position.y-by)<1.5;h.b.traverse(function(m){if(m.isMesh)m.material.opacity=out?.95:near?.28:.6});if(p.body.tick){stride(p.body,dt,p.a);h.b.rotation.x=p.a?-.12:.05}else h.b.rotation.x=p.a?-.25:Math.sin(now/90)*.08});
  throwTick(dt);
  if(out&&on&&el>tEnd+1.4&&NET.over()){on=false;finish()}}
/* ---------- 丟東西（連線才有） ----------
   鞭炮：腳下亮紅圈 1.3 秒，換跑道就躲掉，中了掉最多 5 個紅包給丟的人。顏料：迎面飛來，跳起來躲，中了畫面被潑 2 秒。大鑼：躲不掉，左右顛倒 3 秒。
   被丟過 6 秒內不會再被丟（p.sh）。先撞到的人每 5 秒拿到一樣，從天上丟 */
var hand='',rev=0,inc=null,FX=[],nextG=0,ptT=0,
 TH={fire:{n:'鞭炮',w:5,c:'#ff9a3a',s:'<svg viewBox="0 0 60 60"><g stroke="#2b2320" stroke-width="3"><path d="M30 4V56" stroke="#8a5a2a"/><g fill="#e8452f"><rect x="9" y="14" width="19" height="11" rx="3" transform="rotate(24 18 20)"/><rect x="32" y="14" width="19" height="11" rx="3" transform="rotate(-24 42 20)"/><rect x="9" y="34" width="19" height="11" rx="3" transform="rotate(24 18 40)"/><rect x="32" y="34" width="19" height="11" rx="3" transform="rotate(-24 42 40)"/></g><circle cx="30" cy="7" r="5" fill="#fff0a0"/></g></svg>'},
  ink:{n:'顏料',w:3,c:'#3f8fd0',s:'<svg viewBox="0 0 60 60"><g stroke="#2b2320" stroke-width="3" stroke-linejoin="round"><path d="M30 5C40 20 50 28 50 39A20 17 0 0 1 10 39C10 28 20 20 30 5Z" fill="#3f8fd0"/><path d="M19 40Q20 49 29 50" fill="none" stroke="#fff"/></g></svg>'},
  gong:{n:'大鑼',w:2,c:'#c9a6ff',s:'<svg viewBox="0 0 60 60"><g stroke="#2b2320" stroke-width="3"><path d="M8 54V8H52V54" fill="none" stroke="#a03a2a" stroke-width="6"/><circle cx="30" cy="33" r="18" fill="#f0b53a"/><circle cx="30" cy="33" r="7" fill="#ffe08a"/></g></svg>'}};
function give(k){if(!k){var r=Math.random()*10;k=r<5?'fire':r<8?'ink':'gong'}hand=k;var b=$('thr');b.hidden=true;void b.offsetWidth;b.hidden=false;b.firstChild.innerHTML=TH[k].s;b.lastChild.textContent='丟'+TH[k].n}
function floorY(){return up?roofY(bx-up*RX):0}
/* 自動挑紅包最多的；剛被丟過的先放過 */
function toss(){if(!hand||!on)return;var now=performance.now(),live=GH.filter(function(h){return h.p.at&&!h.p.dead}),c=live.filter(function(h){return!(h.p.sh>now)}).sort(function(a,b){return b.p.g-a.p.g})[0];
  if(!live.length)return;if(!c){toast('朋友剛被丟過，等一下','#ffd98a');return}
  var k=hand;hand='';$('thr').hidden=true;c.p.sh=now+6e3;NET.ev({k:'t',i:k,to:c.p.id});tossFx(k,out?null:bear.position,c.g);toast('丟向'+c.p.name+'！',TH[k].c);beep(700,.08)}
$('thr').addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();toss()});
var PM={};function pmesh(k){if(!PM[k]){var g=new T.Group();if(k==='fire')g.add(protoOf(KIND.xb).clone());else if(k==='ink'){[[0,0,0,.3],[.22,.12,.05,.16],[-.2,.15,0,.14],[.05,-.24,.05,.15]].forEach(function(a){mesh(new T.SphereGeometry(a[3],12,9),toon('#3f8fd0'),a[0],a[1],a[2],g)})}else{var d=mesh(new T.CylinderGeometry(.42,.42,.1,24),toon(AU),0,0,0,g);d.rotation.x=Math.PI/2;d=mesh(new T.SphereGeometry(.15,14,10),toon('#ffd968'),0,0,.05,g);d.scale.z=.5}PM[k]=g}return PM[k].clone()}
/* 丟出去的樣子：從丟的人（撞到的人＝天上）飛到對方身上，純裝飾 */
function tossFx(k,from,to){var m=pmesh(k),a=from?new T.Vector3(from.x,from.y+1.2,from.z):new T.Vector3(to.position.x,to.position.y+8,to.position.z-5);m.position.copy(a);scene.add(m);FX.push({m:m,a:a,to:to,t:0})}
/* 收到丟東西的消息。p＝誰送來的 */
function onEv(p,e){var now=performance.now(),h=GH.filter(function(q){return q.p.id===e.to})[0],s=GH.filter(function(q){return q.p===p})[0],from=s&&s.g.visible?s.g.position:null;
  if(e.k==='t'&&TH[e.i]){if(e.to!==NET.me.id){if(h){h.p.sh=now+6e3;if(h.g.visible)tossFx(e.i,from,h.g)}return}
    if(!on||out||inc||NET.me.sh>now)return;NET.me.sh=now+6e3;inc={k:e.i,by:p,t:0,d:e.i==='gong'?.7:1.3};
    var m=pmesh(e.i);scene.add(m);inc.m=m;if(e.i==='fire'){inc.x=lx(li);inc.y=floorY();inc.r=new T.Group();var r=new T.Mesh(DRING,DANGER),f=new T.Mesh(DFILL,DFM);inc.r.add(r,f);inc.r.rotation.x=-Math.PI/2;inc.r.position.set(inc.x,inc.y+.07,0);scene.add(inc.r)}
    toast(p.name+(e.i==='fire'?'丟鞭炮，快閃開！':e.i==='ink'?'丟顏料，快跳！':'敲大鑼！'),TH[e.i].c);beep(990,.2,'triangle');return}
  if(e.to!==NET.me.id)return;
  if(e.k==='h'){var g=Math.max(0,Math.min(5,Math.floor(+e.g)||0));if(on&&!out&&g){gift+=g;pop('+'+g,'#ffd447',scr(new T.Vector3(bx,by+1.4,0)))}toast('丟中'+p.name+(on&&!out&&g?'，搶到 '+g+' 個！':'！'));beep(1320,.12);if(s&&s.g.visible)burst(s.g.position.clone().setY(s.g.position.y+.7),'#ffb03a')}
  else if(e.k==='d')toast(p.name+'躲掉了！','#ffd98a')}
function clearInc(){if(!inc)return;scene.remove(inc.m);if(inc.r)scene.remove(inc.r);inc=null}
function land(){var i=inc,F=floorY(),hit=i.k==='gong'||(i.k==='fire'?Math.abs(i.x-bx)<.8&&by-i.y<1.8&&by-i.y>-1:by-F<.75),g=0;clearInc();
  if(hit&&i.k==='fire'){g=Math.min(5,gift);gift-=g;shake=.3;beep(110,.4,'sawtooth',.15);burst(new T.Vector3(bx,by+.6,0),'#ff5a3a');toast(g?'被炸到，掉了 '+g+' 個紅包！':'被炸到！','#ff6a5a')}
  else if(hit&&i.k==='ink'){splat();beep(520,.1);toast('被潑到了！','#9be7ff')}
  else if(hit){rev=3;$('rev').hidden=false;shake=.2;if(O.sfx)O.sfx('drum')}
  else{toast('躲掉了！','#9bffb0');beep(1320,.12)}
  NET.ev(hit?{k:'h',i:i.k,to:i.by.id,g:g}:{k:'d',to:i.by.id})}
/* 顏料潑在畫面上：邊邊多、中間留縫，看得到但不清楚 */
function splat(){var C=['#3f8fd0','#e8528a','#f2b632','#46a866'],h='',i,j;for(i=0;i<9;i++){var x=8+(i%3)*42+(Math.random()-.5)*18,y=22+Math.floor(i/3)*28+(Math.random()-.5)*16,r=10+Math.random()*6,c=C[Math.floor(Math.random()*4)];h+='<g fill="'+c+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';for(j=0;j<6;j++){var a=j*1.05+Math.random(),q=r*(1+Math.random()*.45);h+='<circle cx="'+(x+Math.cos(a)*q)+'" cy="'+(y+Math.sin(a)*q)+'" r="'+(1.5+Math.random()*3.5)+'"/>'}h+='<rect x="'+(x-1.6)+'" y="'+y+'" width="3.2" height="'+(r+8+Math.random()*10)+'" rx="1.6"/></g>'}
  var e=$('splat');e.innerHTML='<svg viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice" opacity=".93">'+h+'</svg>';e.hidden=false;e.style.opacity=1;ptT=2.2}
function throwTick(dt){for(var i=FX.length-1;i>=0;i--){var f=FX[i];f.t+=dt/.55;if(f.t>=1||!f.to.visible){scene.remove(f.m);FX.splice(i,1);continue}f.m.position.lerpVectors(f.a,f.to.position,f.t);f.m.position.y+=Math.sin(f.t*Math.PI)*1.8+.6*f.t;f.m.rotation.x+=dt*9}
  if(ptT>0){ptT-=dt;if(ptT<.5)$('splat').style.opacity=0;if(ptT<=0)$('splat').hidden=true}
  if(rev>0){rev-=dt;if(rev<=0)$('rev').hidden=true}
  if(out){clearInc();if(on&&!hand&&!NET.over()&&(nextG-=dt)<=0){give();nextG=5}if($('spec').hidden!==true&&NET.over())$('thr').hidden=true;return}
  if(!on||!inc)return;inc.t+=dt;var u=Math.min(1,inc.t/inc.d),m=inc.m;m.rotation.y+=dt*6;
  if(inc.k==='fire'){m.position.set(inc.x,inc.y+.5+7*(1-u*u),0);inc.r.scale.setScalar(1.5-u*.5)}else if(inc.k==='ink'){m.scale.setScalar(1.5);m.position.set(bx*u,floorY()+.7+Math.sin(u*Math.PI)*1.6,-34*(1-u))}else m.position.set(bx,by+2.6,-.2);
  if(inc.t>=inc.d)land()}
if(NET)NET.on=onEv;
/* 大家都載好 → 3、2、1 一起出發 */
function netStart(){$('toast').style.opacity=1;$('toast').textContent='等大家準備好…';toastT=99;makeGhosts();document.addEventListener('visibilitychange',hid);
  NET.ready(function(){var n=3;(function f(){if(dead)return;if(!n){start();toast('出發！');hid();return}toast(String(n));beep(660,.1,'triangle');n--;setTimeout(f,800)})()})}
function finish(){$('spec').hidden=$('thr').hidden=$('splat').hidden=$('rev').hidden=true;$('jc').hidden=true;$('tut').hidden=true;tut=0;$('tip').hidden=true;RES({sc:gift,b:bon,crashed:true,sec:tEnd})}
function prewarm(){try{var i=0;Object.keys(KIND).forEach(function(k){add({type:'item'},k,LX[i%3],i%2?2.1:.55,-6-i*2);i++});
    obsWrap(proto.crate.clone(),LX[0],1,'跳過',1.9);obsWrap(proto.jar.clone(),LX[2],1,'跳過',1.9);obsWrap(proto.rack.clone(),LX[1],99,'閃開',3.3);
    spawnDrum(Math.random);CS.forEach(function(c){c.sh.forEach(function(h){scene.remove(h)})});CS=[];
    things.forEach(function(o){if(o.type!=='item')o.g.position.z=-30});
    for(var b=0;b<2;b++){var sp=glow('#ffe066',.35);sp.position.set(0,1,-8);scene.add(sp);bursts.push(sp)}
    santa.visible=true;santa.position.set(0,6,-28);R.render(scene,cam);santa.visible=false;
    things.forEach(function(o){scene.remove(o.g);if(o.sh)scene.remove(o.sh);if(o.jr)scene.remove(o.jr)});things=[];cnt={i:0,o:0,s:0,n:0,m:0};
    bursts.forEach(function(q){scene.remove(q);q.material.dispose()});bursts=[]}catch(e){santa.visible=false}}
function boot(e){if(dead)return;if(e){cleanup();REJ(e);return}fit();prewarm();if(NET)netStart();else start();if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__c3={step:function(n){on&&frame(last+n)},get things(){return things},get st(){return{el:el,gift:gift,bon:bon,on:on,li:li,by:by,bx:bx,up:up,grd:grd,dist:dist,out:out,safe:safe,cs:CS,vy:vy,sp:speed(),jumps:jumps}},move:move,jump:jump,give:give,toss:toss,pay:function(n){gift+=n},bear:bear,get who(){return !!(ME&&ME.tick)},get th(){return{hand:hand,rev:rev,inc:inc&&inc.k,ink:ptT>0}},info:R.info,R:R}; /* 本機測試用 */requestAnimationFrame(function(n){last=n;frame(n)})}
var ME=null;
loadPixiu(function(e){if(e||dead){boot(e);return}var gs=NET?NET.ghosts:[];
  Promise.all([body(NET?NET.me.w:O.who||0)].concat(gs.map(function(p){return body(p.w)}))).then(function(a){if(dead)return;ME=a[0];bear.userData.px.add(ME.o);gs.forEach(function(p,i){p.body=a[i+1]});boot()}).catch(boot)});
    }catch(e){try{if(RR){RR.dispose();RR.forceContextLoss()}}catch(_){}REJ(e)}
  })};
})();
