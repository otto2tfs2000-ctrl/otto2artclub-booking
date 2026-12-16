/* 小島擺設：小島頁（my-island-sketch）和過年扭蛋台（gacha-cny-sketch）共用，扭到什麼、擺到島上就長什麼樣。
   用法：const {ITEMS,thumbOf}=IslandItems(NYRoom.lab(),圖的邊長) */
window.IslandItems=(L,px=124)=>{const T=THREE,PI=Math.PI,{kit,C,cyl,sph,tor,rbox,cvs,KAI,oneLamp}=L;
const paperTex=(txt,v)=>cvs(v?96:320,v?320:96,(q,W,H)=>{q.fillStyle='#d9382c';q.fillRect(0,0,W,H);q.strokeStyle='#f0c25c';q.lineWidth=5;q.strokeRect(6,6,W-12,H-12);q.fillStyle='#2a1512';q.font=`700 66px ${KAI}`;q.textAlign='center';q.textBaseline='middle';[...txt].forEach((c,i)=>v?q.fillText(c,W/2,46+i*76):q.fillText(c,48+i*75,H/2+4))});
const pic=(tex,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);return m};
/* 樹：大小看養成階段 */
function treeK(k,kind){k.a(kind==='plum'?cyl(.06,.12,1,8):cyl(.09,.16,1,8),0x7a4a2c,0,.5,0,{b:0x5a3520});
  const br=(x,y,z,w=.04)=>{const dy=y-.85,l=Math.hypot(x,dy,z);k.a(cyl(w*.6,w,l,6),kind==='plum'?0x4a2e22:0x7a4a2c,x/2,.85+dy/2,z/2,{r:[Math.atan2(z,dy),0,-Math.atan2(x,dy)],line:.01})};
  if(kind==='plum'){const tips=[[.55,1.5,.1],[-.5,1.6,.2],[.1,1.85,-.4],[-.25,1.3,-.5],[.42,1.3,.45],[-.35,1.95,-.1],[.25,2,.25]];tips.forEach(t=>br(...t));
    tips.forEach(([x,y,z],j)=>{for(let q=0;q<18;q++){const a=q*2.4+j,f=.4+q/18*.65,w=.1+(q%3)*.05;k.a(sph(.06+(q%4)*.014,8,6),[0xe58a9c,0xf0aebb,0xe9b7bf,0xf8dfe2][q%4],x*f+Math.cos(a)*w,.85+(y-.85)*f+Math.sin(q*1.7)*.12,z*f+Math.sin(a)*w,{line:0})}});return}
  [[.4,1.4,.15],[-.4,1.45,-.1],[.1,1.6,-.4]].forEach(t=>br(...t,.06));
  const P={gui:[0x6c843a,0x7d9444,0x5f7734],maple:[0xc4553b,0xcf7448,0xa9773f]}[kind];
  [[0,1.5,0,.55],[.45,1.3,.15,.42],[-.42,1.32,-.08,.44],[.1,1.92,.05,.4],[-.15,1.45,.45,.4],[.2,1.42,-.45,.4],[-.32,1.82,-.25,.32],[.36,1.78,.3,.3]].forEach(([x,y,z,r],j)=>k.a(sph(r,12,9),P[j%3],x,y,z,{line:.012}));
  if(kind==='gui')for(let i=0;i<30;i++){const a=i*2.39,h=1.1+(i%7)*.13,rr=.5+(i%3)*.1;k.a(sph(.05,6,5),i%4?0xf3c04a:0xfbe08a,Math.cos(a)*rr,h,Math.sin(a)*rr,{line:0})}
  if(kind==='maple')for(let i=0;i<9;i++){const a=i*.75;k.a(sph(.08,6,4),[0xc96e48,0xd9956a,0xb8553e][i%3],Math.cos(a)*(.6+i%3*.2),.23,Math.sin(a)*(.6+i%3*.2),{s:[1,.2,1],line:0})}}
/* 可以擺的東西 */
/* 小攤子共用的底：木桌＋桌巾＋四根柱子＋條紋布棚 */
function stallBase(k,cloth,awn){k.a(rbox(1.3,.08,.7,.02),0xb07a4c,0,.62,0).a(rbox(1.34,.3,.04,.01),cloth,0,.48,.36,{line:0});[[-.6,-.3],[.6,-.3],[-.6,.3],[.6,.3]].forEach(([x,z])=>k.a(rbox(.07,1.7,.07,.02),0x7a4a2c,x,.85,z));
  for(let i=0;i<6;i++)k.a(rbox(.24,.05,.95,.01),i%2?0xfbf6ec:awn,-.6+i*.24,1.78-0,.05,{r:[.22,0,0]});for(let i=0;i<6;i++)k.a(new T.ConeGeometry(.12,.16,3),i%2?0xfbf6ec:awn,-.6+i*.24,1.62,.53,{r:[PI,0,0],line:0})}
const ITEMS={
  candy:{n:'糖葫蘆攤',make(){const k=kit(.02);stallBase(k,0xc4553b,0xc4553b);k.a(cyl(.18,.2,.5,10),0xd9b86a,.35,.92,-.05,{b:0xb08a3c});
    for(let s2=0;s2<7;s2++){const a=s2*.9,x=.35+Math.cos(a)*.12,z=-.05+Math.sin(a)*.12,tilt=[Math.sin(a)*.35,0,-Math.cos(a)*.35];k.a(cyl(.012,.012,.7,4),0xe2cfae,x,1.3,z,{r:tilt,line:0});for(let b=0;b<4;b++)k.a(sph(.06,8,6),0xc8362a,x+Math.cos(a)*b*.04,1.38+b*.11,z+Math.sin(a)*b*.04,{line:.008})}
    k.a(rbox(.5,.2,.3,.03),0xfbf6ec,-.3,.76,0).a(sph(.05,8,6),0xc8362a,-.35,.9,0).a(sph(.05,8,6),0xc8362a,-.25,.9,.05);return k.done()}},
  lstall:{n:'燈籠攤',make(){const g=new T.Group(),k=kit(.02);stallBase(k,0x1d2a44,0xf2c14e);k.a(rbox(1.2,.04,.04,.01),0x7a4a2c,0,1.5,.3);[0,1,2].forEach(i=>k.a(sph(.1,10,8),[0xc8362a,0xf2982f,0xc8362a][i],-.35+i*.35,.78,-.1,{s:[1,1.2,1]}));g.add(k.done());
    [-.45,0,.45].forEach((x,i)=>{const l=oneLamp(i%2?'orange':'red',.32);l.position.set(x,1.32,.3);g.add(l)});return g}},
  cstall:{n:'春聯攤',make(){const g=new T.Group(),k=kit(.02);stallBase(k,0xc4553b,0x587538);k.a(rbox(1.1,.9,.05,.02),0xb07a4c,0,1.12,-.32);for(let i=0;i<4;i++)k.a(rbox(.5,.015,.3,.005),0xc8362a,-.3,.67+i*.016,.05,{r:[0,i*.08,0],line:0});k.a(cyl(.03,.03,.3,6),0x3a2a20,.35,.72,.1,{r:[0,0,1.3],line:0});g.add(k.done());
    g.add(pic(paperTex('福星高照',1),.16,.6,-.38,1.12,-.29),pic(paperTex('五福臨門',1),.16,.6,.38,1.12,-.29));const f=pic(cvs(128,128,(q,W,H)=>{q.fillStyle='#d9382c';q.fillRect(0,0,W,H);q.fillStyle='#2a1512';q.font=`700 92px ${KAI}`;q.textAlign='center';q.textBaseline='middle';q.fillText('春',W/2,H/2+6)}),.3,.3,0,1.15,-.29);f.rotation.z=PI/4;g.add(f);return g}},
  bed:{n:'花圃',make(){const k=kit(.015);[[0,.42],[0,-.42],[.42,0],[-.42,0]].forEach(([x,z])=>k.a(rbox(x?.08:.92,.2,x?.92:.08,.02),0xb07a4c,x,.1,z));k.a(rbox(.78,.12,.78,.02),0x6b4a36,0,.12,0,{line:0});
    for(let i=0;i<16;i++){const x=-.3+(i%4)*.2,z=-.3+Math.floor(i/4)*.2;k.a(cyl(.012,.012,.22,4),0x557238,x,.28,z,{line:0}).a(sph(.07,8,6),[0xd8afb5,0xf2c14e,0xefece2,0xc4553b][(i+Math.floor(i/4))%4],x,.4,z,{line:.008})}return k.done()}},
  swing:{n:'鞦韆',make(){const k=kit(.02);[-.6,.6].forEach(x=>{k.a(cyl(.05,.06,1.9,8),0x7a4a2c,x,.92,-.25,{r:[-.22,0,0]}).a(cyl(.05,.06,1.9,8),0x7a4a2c,x,.92,.25,{r:[.22,0,0]})});k.a(cyl(.05,.05,1.35,8),0x7a4a2c,0,1.8,0,{r:[0,0,PI/2]});
    [-.25,.25].forEach(x=>k.a(cyl(.012,.012,1.25,4),0xd9cbab,x,1.18,0,{line:0}));k.a(rbox(.62,.05,.24,.02),0xc4553b,0,.56,0);[-.6,.6].forEach(x=>k.a(sph(.06,8,6),0xf2c14e,x,1.8,0,{line:0}));return k.done()}},
  pond:{n:'小池塘',make(){const k=kit(.015);k.a(cyl(.62,.62,.06,20),0x6aaab4,0,.06,0,{line:0});for(let i=0;i<11;i++){const a=i/11*PI*2;k.a(sph(.13+(i%3)*.03,8,6),[0xd9cbab,0xc9b994,0xd2c3a3][i%3],Math.cos(a)*.66,.08,Math.sin(a)*.66,{s:[1.2,.6,1]})}
    k.a(cyl(.16,.16,.02,12),0x587538,.15,.1,.1,{line:0}).a(cyl(.12,.12,.02,12),0x587538,-.2,.1,-.15,{line:0}).a(new T.ConeGeometry(.08,.12,6),0xf6d8e2,.15,.17,.1,{r:[PI,0,0],line:0});return k.done()}},
  orange:{n:'年桔盆栽',make(){const k=kit(.02);k.a(cyl(.28,.2,.38,12),0xc4553b,0,.19,0,{b:0x8e3826}).a(cyl(.3,.3,.06,12),0xb8613b,0,.4,0).a(cyl(.04,.05,.35,6),0x7a4a2c,0,.6,0);[[0,1,0,.4,0x557238],[.2,1.12,.1,.27,0x617e3e],[-.2,1.1,.08,.26,0x5c793b],[.02,1.3,-.02,.28,0x6c843a],[0,.92,.2,.26,0x617e3e]].forEach(([x,y,z,q,c])=>k.a(sph(q,14,10),c,x,y,z,{line:.012}));
    for(let i=0;i<26;i++){const v=1-(i+.5)/26*1.75,q=Math.sqrt(1-v*v),a=i*2.4;k.a(sph(.075,10,8),i%4?0xf2982f:0xf7b04a,Math.cos(a)*q*.45,1.06+v*.5,Math.sin(a)*q*.45,{line:.008})}k.a(rbox(.14,.2,.02,.01),0xc8362a,.3,.62,.25,{r:[0,.6,0]});return k.done()}},
  drum:{n:'大鼓',make(){const k=kit(.02);[[-.35,-.2],[.35,-.2],[-.35,.2],[.35,.2]].forEach(([x,z])=>k.a(cyl(.04,.05,.75,6),0x7a4a2c,x,.38,z,{r:[z*.6,0,-x*.5]}));k.a(cyl(.42,.42,.6,20),0xc8362a,0,.95,0,{r:[PI/2,0,0],b:0x8e3826}).a(cyl(.43,.43,.04,20),0xefe4cc,0,.95,.3,{r:[PI/2,0,0]}).a(cyl(.43,.43,.04,20),0xefe4cc,0,.95,-.3,{r:[PI/2,0,0]});
    for(let i=0;i<14;i++){const a=i/14*PI*2;k.a(sph(.025,6,4),0xf2c14e,Math.cos(a)*.43,.95+Math.sin(a)*.43,.27,{line:0})}k.a(cyl(.02,.02,.5,6),0x7a4a2c,.3,1.45,.35,{r:[0,0,.6]}).a(sph(.05,8,6),0xc8362a,.45,1.66,.35);return k.done()}},
  lionh:{n:'舞獅頭',make(){const g=new T.Group(),k=kit(.02);k.a(rbox(.6,.4,.6,.04),0xb07a4c,0,.2,0).a(rbox(.66,.06,.66,.02),0xc4553b,0,.42,0);g.add(k.done());const h=L.lion(C.red,C.deep,C.gold);h.scale.setScalar(.6);h.position.y=.42;g.add(h);return g}},
  lamp:{n:'燈籠',make(){const g=new T.Group(),k=kit(.02);k.a(cyl(.22,.26,.14,8),0xa9a49a,0,.07,0).a(cyl(.05,.065,1.8,8),0x7a4a2c,0,.95,0,{b:0x5a3520}).a(rbox(.8,.07,.07,.02),0x7a4a2c,.32,1.8,0).a(tor(.08,.025,6,10,PI*1.3),0x7a4a2c,.75,1.86,0).a(rbox(.06,.3,.05,.02),0x7a4a2c,.08,1.65,0,{r:[0,0,.7]}).a(sph(.06,8,6),0xf3c04a,0,1.9,0,{line:0});g.add(k.done());const l=oneLamp('red',.75);l.position.set(.6,1.22,0);l.traverse(n=>{if(n.material&&n.material.userData&&n.material.userData.glow)n.material.emissiveIntensity=.45});g.add(l);return g}},
  gui:{n:'桂花樹',make(){const k=kit(.02);treeK(k,'gui');return k.done()}},
  plum:{n:'梅花樹',make(){const k=kit(.02);treeK(k,'plum');return k.done()}},
  maple:{n:'紅楓',make(){const k=kit(.02);treeK(k,'maple');return k.done()}},
  daff:{n:'水仙',make(){const k=kit(.015);k.a(cyl(.32,.26,.26,16),0x35608c,0,.13,0,{b:0x24476c});for(let i=0;i<7;i++){const a=i*.9;k.a(new T.ConeGeometry(.05,.7,5),0x4f8b4a,Math.cos(a)*.12,.55,Math.sin(a)*.12,{r:[Math.sin(a)*.2,0,Math.cos(a)*.2]})}
    for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a)*.18,z=Math.sin(a)*.18;k.a(sph(.09,8,6),0xfffaf0,x,.85+(i%2)*.1,z,{s:[1,.4,1]}).a(cyl(.035,.04,.06,8),0xf3c04a,x,.89+(i%2)*.1,z,{line:0})}return k.done()}},
  stone:{n:'石燈',make(){const k=kit(.02);k.a(rbox(.45,.12,.45,.04),0xa9a49a,0,.06,0).a(cyl(.1,.12,.5,8),0xb3aea4,0,.37,0).a(rbox(.42,.3,.42,.05),0xbdb8ae,0,.77,0).a(rbox(.2,.16,.44,.02),0xffd27a,0,.77,0,{line:0}).a(new T.ConeGeometry(.42,.28,4),0x9c978d,0,1.06,0,{r:[0,PI/4,0]});return k.done()}},
  gold:{n:'元寶',make(){const k=kit(.02);k.a(rbox(.7,.1,.55,.04),C.red,0,.05,0,{b:C.deep});const b=new T.Shape();b.moveTo(-.24,0);b.lineTo(.24,0);b.bezierCurveTo(.4,.06,.54,.16,.56,.35);b.bezierCurveTo(.42,.26,.28,.22,.14,.22);b.lineTo(-.14,.22);b.bezierCurveTo(-.28,.22,-.42,.26,-.56,.35);b.bezierCurveTo(-.54,.16,-.4,.06,-.24,0);
    const g=new T.ExtrudeGeometry(b,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.12,bevelSegments:4,curveSegments:10});g.translate(0,0,-.07);k.a(g,0xf3c04a,0,.16,0,{s:[.72,1,1],b:0xd9952a}).a(sph(.21,20,14),0xf7d36a,0,.4,0,{s:[1,.95,.8],b:0xe9ad3c});for(let i=0;i<3;i++)k.a(cyl(.08,.08,.025,12),0xf3c04a,.42,.12+i*.03,.18,{line:0});return k.done()}},
  fire:{n:'鞭炮',make(){const k=kit(.015);k.a(cyl(.18,.22,.1,8),0xa9a49a,0,.05,0).a(cyl(.04,.05,1.6,6),0x7a4a2c,0,.8,0).a(rbox(.42,.05,.05,.02),0x7a4a2c,.19,1.58,0).a(cyl(.012,.012,.12,4),0xf3c04a,.36,1.5,0,{line:0});for(let i=0;i<10;i++){const y=1.4-i*.11;[-1,1].forEach(v=>k.a(cyl(.035,.035,.13,8),C.red,.36+v*.06,y,0,{r:[0,0,v*.9],b:0x9d1f22}).a(cyl(.036,.036,.02,8),0xf3c04a,.36+v*.1,y+.045,0,{r:[0,0,v*.9],line:0}))}k.a(new T.ConeGeometry(.07,.22,8),0xf3c04a,.36,.2,0,{r:[PI,0,0]});for(let i=0;i<6;i++)k.a(rbox(.07,.01,.05,.005),C.red,.1+i*.13,.22,.2-(i%2)*.3,{r:[0,i,0],line:0});return k.done()}},
  bench:{n:'長椅',make(){const k=kit(.02);for(let i=0;i<3;i++)k.a(rbox(1.3,.06,.12,.02),i%2?0xb07a4c:0xa36d42,0,.44,-.13+i*.13);for(let i=0;i<2;i++)k.a(rbox(1.3,.1,.05,.02),0xb07a4c,0,.66+i*.16,-.22,{r:[-.12,0,0]});[-.55,.55].forEach(x=>k.a(rbox(.08,.44,.4,.02),0x5a3520,x,.22,0).a(rbox(.08,.36,.06,.02),0x5a3520,x,.64,-.24));k.a(sph(.08,8,6),C.red,.4,.55,0,{s:[1,.6,1]});return k.done()}}};
/* 把 3D 東西拍成小圖 */
const thumbs={};let tR=null;
function thumbOf(id){if(thumbs[id])return thumbs[id];if(!tR){tR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tR.setSize(px,px)}
  const s2=new T.Scene(),o=ITEMS[id].make();o.rotation.y=-.5;s2.add(o,new T.HemisphereLight(0xffffff,0xb9a98a,.64));const d=new T.DirectionalLight(0xfff0d4,.5);d.position.set(3,6,5);s2.add(d);o.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(o),c=bb.getCenter(new T.Vector3()),r=bb.getSize(new T.Vector3()).length()*.48,q=new T.OrthographicCamera(-r,r,r,-r,.1,60);q.position.copy(c).add(new T.Vector3(5,6,12));q.lookAt(c);
  tR.render(s2,q);return thumbs[id]=tR.domElement.toDataURL()}
return{ITEMS,thumbOf,paperTex,pic}};
