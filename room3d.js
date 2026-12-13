/* 2026-12-13 過年房間（A1 試玩版）：固定視角的角落房間，左牆、右牆、地板三面，手機直拿要整間看得到。
   不做搖桿、不做拖曳：點發亮圓點 → 下方出現物件選單 → 點了就擺上；還沒拿到的上鎖、寫哪裡拿。
   試玩版只做 ①左牆春聯 ③右牆作品 3 幅 ④燈籠 ⑤花盆。物件全部用程式建模，不載入模型檔。
   之後併進 art.html 時傳入共用的 renderer（跟 hall3d.js 一樣不開第二個 3D 畫布）。
   用法：Room3D.open({renderer, host, works:[{id,img,title}], state:{couplet,lamp,plant,art:[id,id,id]}, owned:{id:true}, lowmem, onChange})
         Room3D.close() 釋放這間房的幾何、材質、貼圖。 */
(function(){
/* 物件清單：where＝還沒拿到時告訴學員去哪裡拿。誰拿到什麼之後由伺服器決定（owned），試玩版先寫死 */
const CAT={
  couplet:{t:'左牆春聯',items:[
    {id:'fu',nm:'福字斗方',ic:'福'},
    {id:'pair',nm:'春聯一副',ic:'春'},
    {id:'gold',nm:'金字大吉',ic:'吉',where:'走格子大羊的開運格'}]},
  lamp:{t:'燈籠',items:[
    {id:'red',nm:'大紅燈籠',ic:'🏮'},
    {id:'palace',nm:'六角宮燈',ic:'宮',where:'柑仔店戳戳樂'},
    {id:'sheep',nm:'小羊燈籠',ic:'🐑',where:'大白羊塗滿身體'}]},
  plant:{t:'花盆',items:[
    {id:'narcissus',nm:'水仙',ic:'🌼'},
    {id:'kumquat',nm:'金桔',ic:'🍊'},
    {id:'willow',nm:'銀柳',ic:'🌿',where:'1/6 養花活動種出來'},
    {id:'orchid',nm:'蝴蝶蘭',ic:'🌸',where:'1/6 養花活動種出來'}]}
};
const DEMO_OWNED={fu:1,pair:1,red:1,narcissus:1,kumquat:1};
/* 房間尺寸：角落在原點，左牆是 x=0（往 +z 延伸），右牆是 z=0（往 +x 延伸） */
const S=4,H=2.9;
const SPOT={couplet:[0.02,1.7,2.0],lamp:[1.25,2.15,1.25],plant:[3.0,0.9,1.2],art0:[0.9,1.65,0.02],art1:[2.0,1.65,0.02],art2:[3.1,1.65,0.02]};

let R=null,sc=null,cam=null,root=null,raf=0,opt=null,st=null,owned=null,dots=[],slots={},texs=[],sheet=null,ownR=false,t0=0,onRs=null,onUp=null,onDn=null,downAt=null;
const V=(a)=>new THREE.Vector3(a[0],a[1],a[2]);
function mat(c,o){const m=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));return m}
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){const t=new THREE.CanvasTexture(c);texs.push(t);return t}
function box(w,h,d,m){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m)}

/* ── 房間本體 ── */
function buildRoom(){
  const g=new THREE.Group();
  const fc=cvs(256,256),x=fc.getContext('2d');   // 木地板
  for(let i=0;i<8;i++){x.fillStyle=i%2?'#b98a5a':'#c79866';x.fillRect(0,i*32,256,32);x.fillStyle='rgba(80,50,20,.35)';x.fillRect(0,i*32,256,2);x.fillRect((i*97)%256,i*32,2,32)}
  const ft=tex(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(2,2);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(S,S),mat(0xffffff,{map:ft}));floor.rotation.x=-Math.PI/2;floor.position.set(S/2,0,S/2);g.add(floor);
  const wc=0xf3e6cf;
  const lw=new THREE.Mesh(new THREE.PlaneGeometry(S,H),mat(wc));lw.rotation.y=Math.PI/2;lw.position.set(0,H/2,S/2);g.add(lw);
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(S,H),mat(0xeedcbf));rw.position.set(S/2,H/2,0);g.add(rw);
  const sk=mat(0x8a5a35);   // 踢腳板
  const b1=box(0.04,0.16,S,sk);b1.position.set(0.02,0.08,S/2);g.add(b1);
  const b2=box(S,0.16,0.04,sk);b2.position.set(S/2,0.08,0.02);g.add(b2);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1.1,40),mat(0xb8323a));rug.rotation.x=-Math.PI/2;rug.position.set(2.1,0.01,2.1);g.add(rug);
  const rug2=new THREE.Mesh(new THREE.RingGeometry(0.85,0.95,40),mat(0xe8c46a));rug2.rotation.x=-Math.PI/2;rug2.position.set(2.1,0.012,2.1);g.add(rug2);
  return g;
}

/* ── ① 春聯（貼左牆，面向 +x）── */
function strip(words,w,h,bg,fg){const c=cvs(w,h),x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';const vert=h>w,n=words.length,sz=vert?Math.min(w*.7,h/n*.8):Math.min(h*.6,w/n*.8);x.font=`700 ${sz}px "Noto Serif TC","PingFang TC",serif`;
  for(let i=0;i<n;i++)x.fillText(words[i],vert?w/2:w*(i+.5)/n,vert?h*(i+.5)/n:h/2);return tex(c)}
function diamond(ch,bg,fg){const c=cvs(256,256),x=c.getContext('2d');x.translate(128,128);x.rotate(Math.PI/4);x.fillStyle=bg;x.fillRect(-88,-88,176,176);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(-78,-78,156,156);
  x.rotate(-Math.PI/4);x.fillStyle=fg;x.font='700 120px "Noto Serif TC","PingFang TC",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,0,6);return tex(c)}
function plane(t,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:true}))}
function makeCouplet(id){const g=new THREE.Group();
  if(id==='pair'){const a=plane(strip('春風送暖',96,384,'#c8202a','#f6d36b'),.36,1.44),b=plane(strip('福氣滿堂',96,384,'#c8202a','#f6d36b'),.36,1.44),c=plane(strip('新年快樂',384,96,'#c8202a','#f6d36b'),1.3,.32);
    a.position.set(.75,-.15,0);b.position.set(-.75,-.15,0);c.position.set(0,.85,0);g.add(a,b,c)}   // 整組轉 90° 貼左牆，本地 x 會變成牆上的左右
  else{const m=plane(id==='gold'?diamond('吉','#e7b53c','#a3141d'):diamond('福','#c8202a','#f6d36b'),1.05,1.05);g.add(m)}
  g.rotation.y=Math.PI/2;return g}

/* ── ③ 作品畫框（掛右牆，面向 +z）── */
function makeFrame(w){const g=new THREE.Group(),fw=.78;
  const fr=box(fw+.1,fw+.1,.05,mat(0x6b3f22));g.add(fr);
  let m;
  if(w&&w.img){m=new THREE.Mesh(new THREE.PlaneGeometry(fw,fw),mat(0xffffff));m.position.z=.03;
    const ld=new THREE.TextureLoader();ld.crossOrigin='anonymous';
    ld.load(w.img,t=>{if(!root){t.dispose();return}texs.push(t);m.material.map=t;m.material.needsUpdate=true;const a=t.image.width/t.image.height;   // 照圖片比例縮，長邊塞滿框
      m.scale.set(a>=1?1:a,a>=1?1/a:1,1);fr.scale.set(a>=1?1:(a*fw+.1)/(fw+.1),a>=1?(fw/a+.1)/(fw+.1):1,1)});}
  else{const c=cvs(128,128),x=c.getContext('2d');x.fillStyle='#e9dcc4';x.fillRect(0,0,128,128);x.fillStyle='#b79c78';x.font='700 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('＋',64,66);
    m=new THREE.Mesh(new THREE.PlaneGeometry(fw,fw),mat(0xffffff,{map:tex(c)}));m.position.z=.03}
  g.add(m);return g}

/* ── ④ 燈籠（從上面垂下來）── */
function makeLamp(id){const g=new THREE.Group(),gold=mat(0xe2b048),red=mat(0xd2232f,{emissive:0x5a0a0a});
  const rope=box(.015,.75,.015,mat(0x5a3a20));rope.position.y=.62;g.add(rope);
  if(id==='palace'){const b=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.46,6),red);g.add(b);const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,.08,6),gold);t.position.y=.27;g.add(t);const u=t.clone();u.rotation.x=Math.PI;u.position.y=-.27;g.add(u)}
  else if(id==='sheep'){const w=mat(0xfaf6ee,{emissive:0x3a3428});const b=new THREE.Mesh(new THREE.SphereGeometry(.3,20,14),w);b.scale.set(1.15,.9,1);g.add(b);
    const h=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),w);h.position.set(.3,.05,0);g.add(h);[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.TorusGeometry(.06,.022,6,12),gold);e.position.set(.3,.15,s*.1);g.add(e)})}
  else{const b=new THREE.Mesh(new THREE.SphereGeometry(.3,20,14),red);b.scale.y=.82;g.add(b);
    const t=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.07,16),gold);t.position.y=.26;g.add(t);const u=t.clone();u.position.y=-.26;g.add(u)}
  const ts=new THREE.Mesh(new THREE.CylinderGeometry(.025,.06,.25,8),mat(0xe8b94a));ts.position.y=-.42;g.add(ts);
  return g}

/* ── ⑤ 花盆（擺地上）── */
function makePlant(id){const g=new THREE.Group();
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.32,.24,.42,20),mat(id==='orchid'?0xf4efe6:0x9c4a2e));pot.position.y=.21;g.add(pot);
  const soil=new THREE.Mesh(new THREE.CircleGeometry(.3,20),mat(0x4a3020));soil.rotation.x=-Math.PI/2;soil.position.y=.41;g.add(soil);
  const green=mat(0x4f8a3a),add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
  if(id==='narcissus'){for(let i=0;i<9;i++){const a=i*0.7,l=add(box(.05,.55+(i%3)*.12,.015,green),Math.cos(a)*.1,.7,Math.sin(a)*.1);l.rotation.set(Math.sin(a)*.25,a,Math.cos(a)*.25)}
    for(let i=0;i<6;i++){const a=i*1.05,x=Math.cos(a)*.16,z=Math.sin(a)*.16,y=1.0+(i%2)*.1;add(new THREE.Mesh(new THREE.CircleGeometry(.07,6),mat(0xffffff,{side:THREE.DoubleSide})),x,y,z).lookAt(x*3,y+.3,z*3);add(new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),mat(0xf5c400)),x*1.05,y+.02,z*1.05)}}
  else if(id==='kumquat'){const bush=add(new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),green),0,.95,0);bush.scale.y=.9;
    for(let i=0;i<14;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/14);add(new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),mat(0xf39a1c)),Math.sin(b)*Math.cos(a)*.42,.95+Math.cos(b)*.38,Math.sin(b)*Math.sin(a)*.42)}}
  else if(id==='willow'){for(let i=0;i<5;i++){const a=i*1.3,s=add(new THREE.Mesh(new THREE.CylinderGeometry(.012,.018,1.5,5),mat(0x6b3b22)),Math.cos(a)*.05,1.15,Math.sin(a)*.05);s.rotation.set(Math.sin(a)*.18,0,Math.cos(a)*.18);
    for(let k=0;k<7;k++)add(new THREE.Mesh(new THREE.SphereGeometry(.04,6,5),mat(0xeeeeee)),Math.cos(a)*.05+Math.cos(a)*.18*(k*.2),.6+k*.19,Math.sin(a)*.05+Math.sin(a)*.18*(k*.2)).scale.y=1.4}}
  else{const sm=mat(0x3d6b2a);add(box(.025,.8,.025,sm),0,.8,0);[[-.15,.6],[.15,.6]].forEach(([x,y])=>{const l=add(new THREE.Mesh(new THREE.SphereGeometry(.18,10,6),green),x,y-.1,0);l.scale.set(1,.2,.5)});
    for(let i=0;i<5;i++){const x=.05+i*.07,y=1.2-i*.07;const f=add(new THREE.Group(),x,y,.02);[0,1.25,2.5,3.75,5].forEach(a=>{const p=new THREE.Mesh(new THREE.CircleGeometry(.07,10),mat(0xe85b9a,{side:THREE.DoubleSide}));p.position.set(Math.cos(a)*.06,Math.sin(a)*.06,0);f.add(p)});f.lookAt(x+1,y,1)}}
  return g}

/* ── 擺上／拿掉 ── */
function put(slot,obj,pos){if(slots[slot]){root.remove(slots[slot]);disposeTree(slots[slot])}slots[slot]=obj||null;if(obj){obj.position.copy(V(pos));root.add(obj)}}
function apply(){
  put('couplet',st.couplet?makeCouplet(st.couplet):null,SPOT.couplet);
  put('lamp',st.lamp?makeLamp(st.lamp):null,[SPOT.lamp[0],SPOT.lamp[1],SPOT.lamp[2]]);
  put('plant',st.plant?makePlant(st.plant):null,[SPOT.plant[0],0,SPOT.plant[2]]);
  for(let i=0;i<3;i++){const w=(opt.works||[]).find(x=>x.id===st.art[i]);put('art'+i,makeFrame(w),SPOT['art'+i])}
}

/* ── 發亮圓點 ── */
function dotTex(){const c=cvs(128,128),x=c.getContext('2d'),gr=x.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.35,'rgba(255,214,90,.95)');gr.addColorStop(1,'rgba(255,170,40,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return tex(c)}
function buildDots(){const t=dotTex();
  [['couplet',[.15,SPOT.couplet[1]-.75,SPOT.couplet[2]+.75]],['lamp',[SPOT.lamp[0],SPOT.lamp[1]-.75,SPOT.lamp[2]]],['plant',[SPOT.plant[0]-.25,.55,SPOT.plant[2]+.45]],['art0',[SPOT.art0[0],SPOT.art0[1]-.6,.15]],['art1',[SPOT.art1[0],SPOT.art1[1]-.6,.15]],['art2',[SPOT.art2[0],SPOT.art2[1]-.6,.15]]]
  .forEach(([k,p])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.renderOrder=10;s.position.copy(V(p));s.userData.slot=k;s.scale.set(.6,.6,1);root.add(s);dots.push(s)})}

/* ── 下方選單 ── */
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function openSheet(slot){
  const isArt=/^art/.test(slot),i=isArt?+slot[3]:-1,cur=isArt?st.art[i]:st[slot];
  let title,cards;
  if(isArt){title=`右牆作品（第 ${i+1} 幅）`;
    cards=(opt.works||[]).map(w=>`<button class="rm-c${w.id===cur?' on':''}" data-v="${esc(w.id)}"><img src="${esc(w.img)}" alt=""><span>${esc(w.title||'作品')}</span></button>`).join('')||'<div class="rm-e">這間小屋還沒有作品</div>'}
  else{const C=CAT[slot];title=C.t;
    cards=C.items.map(it=>{const ok=owned[it.id];return `<button class="rm-c${it.id===cur?' on':''}${ok?'':' lock'}" data-v="${it.id}"${ok?'':' data-lock="1"'}><b>${it.ic}</b><span>${esc(it.nm)}</span>${ok?'':`<i>🔒 ${esc(it.where)}</i>`}</button>`}).join('')}
  sheet.innerHTML=`<div class="rm-h"><b>${esc(title)}</b><button class="rm-x" type="button">關閉</button></div><div class="rm-row">${cards}</div>${cur?'<button class="rm-off" type="button">拿掉</button>':''}`;
  sheet.hidden=false;
  sheet.querySelector('.rm-x').onclick=closeSheet;
  const off=sheet.querySelector('.rm-off');if(off)off.onclick=()=>choose(slot,null);
  sheet.querySelectorAll('.rm-c').forEach(b=>b.onclick=()=>{if(b.dataset.lock){const it=CAT[slot].items.find(x=>x.id===b.dataset.v);say(`${it.nm}還沒拿到：${it.where}`);return}choose(slot,b.dataset.v)});
}
function closeSheet(){if(sheet)sheet.hidden=true}
function choose(slot,v){if(/^art/.test(slot)){const i=+slot[3];st.art[i]=v;for(let k=0;k<3;k++)if(k!==i&&v&&st.art[k]===v)st.art[k]=null}else st[slot]=v;   // 同一件作品不掛兩次
  apply();closeSheet();if(opt.onChange)opt.onChange(JSON.parse(JSON.stringify(st)))}
function say(m){if(opt.toast)opt.toast(m);else{const t=document.createElement('div');t.className='rm-t';t.textContent=m;opt.host.appendChild(t);setTimeout(()=>t.remove(),2200)}}

/* ── 鏡頭：固定斜角，算出剛好塞得下整間房的距離（直拿手機也完整）── */
const DIR=new THREE.Vector3(1,.62,1).normalize(),AIM=new THREE.Vector3(1.6,1.15,1.6);
function fit(){const w=R.domElement.clientWidth||innerWidth,h=R.domElement.clientHeight||innerHeight;cam.aspect=w/Math.max(1,h);cam.fov=cam.aspect<.8?42:36;
  const P=[];for(const x of[0,S])for(const y of[0,H])for(const z of[0,S])P.push(new THREE.Vector3(x,y,z));
  let lo=2,hi=60;for(let k=0;k<24;k++){const d=(lo+hi)/2;cam.position.copy(AIM).addScaledVector(DIR,d);cam.lookAt(AIM);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const ok=P.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.94&&q.y<.9&&q.y>-.55});if(ok)hi=d;else lo=d}
  cam.position.copy(AIM).addScaledVector(DIR,hi);cam.lookAt(AIM);cam.updateProjectionMatrix();
  cam.setViewOffset(w,h,0,h*.12,w,h);   // 房間往上挪一點，下方留給選單
  if(ownR)R.setSize(w,h,false)}

function tick(t){raf=requestAnimationFrame(tick);const s=(t-t0)/1000;
  dots.forEach((d,i)=>{const k=.58+Math.sin(s*3+i)*.08;d.scale.set(k,k,1)});
  if(slots.lamp)slots.lamp.rotation.z=Math.sin(s*1.3)*.04;
  R.render(sc,cam)}

function tap(e){const r=R.domElement.getBoundingClientRect(),m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(m,cam);
  const hit=rc.intersectObjects(dots)[0];if(hit)openSheet(hit.object.userData.slot);else closeSheet()}

function disposeTree(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];ms.forEach(m=>{if(m.map&&!texs.includes(m.map))m.map.dispose();m.dispose()})})}

function open(o){
  close();opt=o;owned=o.owned||DEMO_OWNED;
  st=Object.assign({couplet:null,lamp:null,plant:null},o.state||{});st.art=Array.isArray(st.art)?st.art.slice(0,3):[];while(st.art.length<3)st.art.push(null);
  ownR=!o.renderer;R=o.renderer||new THREE.WebGLRenderer({antialias:!o.lowmem});
  if(ownR){R.setPixelRatio(Math.min(devicePixelRatio||1,o.lowmem?1:2));o.host.appendChild(R.domElement);R.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:manipulation'}
  sc=new THREE.Scene();sc.background=new THREE.Color(0xfff6e8);
  sc.add(new THREE.HemisphereLight(0xfff4e0,0x9a7a5a,.9));const dl=new THREE.DirectionalLight(0xffffff,.55);dl.position.set(6,8,4);sc.add(dl);
  const pl=new THREE.PointLight(0xff8a50,.5,5);pl.position.set(SPOT.lamp[0],SPOT.lamp[1],SPOT.lamp[2]);sc.add(pl);   // 燈籠附近暖光
  root=new THREE.Group();sc.add(root);root.add(buildRoom());buildDots();
  cam=new THREE.PerspectiveCamera(40,1,.1,100);
  sheet=document.createElement('div');sheet.className='rm-s';sheet.hidden=true;o.host.appendChild(sheet);
  apply();fit();
  onRs=()=>fit();addEventListener('resize',onRs);
  onDn=e=>{downAt=[e.clientX,e.clientY]};onUp=e=>{if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<12)tap(e);downAt=null};   // 只認「點」，手指滑過去不算
  R.domElement.addEventListener('pointerdown',onDn);R.domElement.addEventListener('pointerup',onUp);
  t0=performance.now();raf=requestAnimationFrame(tick);
}
function close(){
  if(!root)return;cancelAnimationFrame(raf);removeEventListener('resize',onRs);
  R.domElement.removeEventListener('pointerdown',onDn);R.domElement.removeEventListener('pointerup',onUp);
  cam.clearViewOffset();
  disposeTree(sc);texs.forEach(t=>t.dispose());texs=[];dots=[];slots={};
  if(sheet)sheet.remove();sheet=null;
  if(ownR){R.dispose();R.domElement.remove()}
  root=sc=cam=null;R=null;
}
window.Room3D={open,close,CAT};
})();
