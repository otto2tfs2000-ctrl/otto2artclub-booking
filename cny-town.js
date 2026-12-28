/* 過年小鎮：圍在走格子外圈的佈景。後面老街、左邊夜市、右邊池塘公園、前面舞獅和圍爐，街上有人走。
   用法：const town=CnyTown(NYRoom.lab(),IslandItems(...),scene)；每一幀叫 step()（還沒蓋完時）和 tick(dt,t,鏡頭轉角)；換日夜叫 night(n)。
   點燈：light(p)，p＝0（整條街暗）～5（全亮），分五段 ZONES；沒叫就是全亮。lampAt(p)＝輪到哪一盞的位置。
   格子佔 x±6.8、z±4.95，外面留一圈 x±7.5、z±5.6 給人走，佈景都放在這圈外面。 */
window.CnyTown=(L,{ITEMS,paperTex,pic},sc,only)=>{const T=THREE,PI=Math.PI,{kit,cyl,sph,rbox,glowMat}=L,Y=.16;let dark=false;
const RED=0xc8362a,DEEP=0x8e2a22,GOLD=0xf2c14e,WOOD=0x7a4a2c,CREAM=0xfbf6ec;
const winT=L.cvs(84,100,(q,W,H)=>{q.fillStyle='#fff';q.fillRect(0,0,W,H);q.fillStyle='#7a4a2c';q.fillRect(W/2-3,0,6,H);[.33,.66].forEach(v=>q.fillRect(0,H*v-2,W,5));[[.25,.16],[.75,.82]].forEach(([x,y])=>{q.beginPath();q.arc(W*x,H*y,7,0,7);q.fill()})}),winM=new T.MeshToonMaterial({map:winT,emissiveMap:winT,color:0xf2c27a,emissive:0xff8c2c,emissiveIntensity:0}),lampM=glowMat(0xdb3a30,0xff5a2a);winM.userData.wglow=1;lampM.userData.gi=.5;
const root=new T.Group();sc.add(root);const wins=[],lamps=[],jobs=[],walkers=[],extra=[];
const add=(g,x,z,ry=0,s=1,y=Y)=>{g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);root.add(g);return g};
const W=(x,z,ry,lx,ly,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),Y+ly,z-lx*Math.sin(ry)+lz*Math.cos(ry)];
/* ── 老街店面：一樓開店、樓上有窗和欄杆、斜瓦屋頂、直招牌、春聯、燈籠 ── */
function roof(w,d,h){const s=new T.Shape(),e=d/2+.28;[[-e,.06],[-e*.5,h*.4],[0,h],[e*.5,h*.4],[e,.06],[e,-.06],[0,h-.18],[-e,-.06]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(PI/2);return g}
function shop(x,z,ry,{w=2.5,fl=2,wall=0xe8b98e,tile=0xb8533a,sign='年貨行',awn=RED}){const g=new T.Group(),k=kit(.018),d=1.7,H=1.12,dk=new T.Color(tile).multiplyScalar(.74).getHex();
  for(let f=0;f<fl;f++){const y=f*H;k.a(rbox(w,H,d,.04),wall,0,y+H/2,0);if(f)k.a(rbox(w+.12,.09,d+.12,.02),CREAM,0,y,0)}
  [-1,1].forEach(v=>k.a(rbox(.14,fl*H,.1,.02),DEEP,v*(w/2-.08),fl*H/2,d/2+.03));
  /* 一樓 */
  k.a(rbox(w-.4,.82,.06,.02),WOOD,0,.45,d/2+.01);k.a(rbox(w*.46,.4,.34,.03),0xb07a4c,-w*.2,.2,d/2+.2);
  for(let i=0;i<6;i++)k.a(sph(.075,7,5),[RED,GOLD,0x7d9444,0xe8843a][i%4],-w*.2-w*.18+i*w*.072,.45,d/2+.2+(i%2)*.08,{line:0});
  const n=Math.round(w/.3);for(let i=0;i<n;i++)k.a(rbox(w/n,.05,.7,.01),i%2?CREAM:awn,-w/2+w/n*(i+.5),1.1,d/2+.32,{r:[.38,0,0],line:0});
  /* 樓上：窗、欄杆、花台 */
  for(let f=1;f<fl;f++){const y=f*H,m=w>2.7?3:2;for(let i=0;i<m;i++){const u=(i-(m-1)/2)*(w/m);k.a(rbox(.52,.6,.05,.02),WOOD,u,y+.62,d/2+.01);wins.push([W(x,z,ry,u,y+.62,d/2+.045),ry])}
    k.a(rbox(w-.2,.05,.05,.01),RED,0,y+.38,d/2+.24,{line:0}).a(rbox(w-.2,.06,.28,.01),DEEP,0,y+.08,d/2+.14);for(let i=0;i<9;i++)k.a(rbox(.035,.3,.035,.01),RED,-w/2+.15+i*(w-.3)/8,y+.23,d/2+.24,{line:0});
    for(let i=0;i<5;i++)k.a(sph(.07,6,5),[0xf06c8e,GOLD,0xf8dfe2][i%3],(i-2)*.14*(f%2?1:-1)+w*.22,y+.46,d/2+.24,{line:0})}
  const t=fl*H;k.a(roof(w+.5,d,.82),tile,0,t+.03,0,{b:dk});for(let i=0;i<Math.round(w/.22);i++)k.a(rbox(.05,.04,d/2+.36,.01),dk,-w/2+i*.22,t+.42,d/4+.12,{r:[.72,0,0],line:0});
  k.a(rbox(w+.6,.12,.14,.03),dk,0,t+.86,0);[-1,1].forEach(v=>k.a(sph(.11,8,6),GOLD,v*(w/2+.28),t+.95,0));
  g.add(k.done());const b=pic(paperTex(sign,0),1.3,.36,0,1.36,d/2+.12);g.add(b);
  const s2=new T.Mesh(rbox(.06,.95,.34,.02),new T.MeshToonMaterial({color:RED}));s2.position.set(w/2-.02,fl>1?H+.75:1.6,d/2+.3);g.add(s2);
  [-1,1].forEach(v=>lamps.push(W(x,z,ry,v*(w/2-.22),.92,d/2+.62)));if(fl>1)[-1,1].forEach(v=>lamps.push(W(x,z,ry,v*(w/2-.2),H*fl-.22,d/2+.3)));
  add(g,x,z,ry)}
/* ── 小人：穿過年衣服的大人小孩 ── */
const COAT=[0xc8362a,0xe2a23a,0x3f7f8c,0xd8708a,0x5f7f3c,0x7a5aa0,0xe07a4a,0x2f4f86],HAIR=[0x3a2a20,0x6b4a36,0x2a2020,0x9a9a9a];let pn=0;
function person(hold){const i=pn++,k=kit(.014),c=COAT[i%8],h=HAIR[i%7===6?3:i%3],kid=i%3===1;
  k.a(cyl(.17,.27,.62,12),c,0,.46,0).a(cyl(.275,.275,.07,12),i%2?CREAM:GOLD,0,.18,0,{line:0}).a(cyl(.18,.18,.08,12),CREAM,0,.78,0,{line:0});[-.09,.09].forEach(x=>k.a(sph(.08,7,5),WOOD,x,.1,.04,{s:[1,.7,1.4],line:0}));
  k.a(sph(.23,14,10),0xf6d6bc,0,1.02,0).a(sph(.245,14,9),h,0,1.1,-.04,{s:[1,.82,1]});if(kid)[-1,1].forEach(v=>k.a(sph(.09,8,6),h,v*.2,1.24,-.02).a(sph(.045,6,4),RED,v*.16,1.18,.02,{line:0}));else if(i%4===0)k.a(cyl(.17,.2,.14,12),RED,0,1.27,-.02).a(sph(.04,6,4),GOLD,0,1.36,-.02,{line:0});
  [-.085,.085].forEach(x=>k.a(sph(.028,6,4),0x3a2a20,x,1.02,.215,{line:0}).a(sph(.035,6,4),0xf0a090,x*1.65,.95,.185,{line:0}));
  const arm=(v,up)=>k.a(cyl(.055,.07,.34,7),c,v*.24,up?.78:.56,.06,{r:[up?-.5:-.3,0,v*(up?2.3:.5)],line:.01}).a(sph(.06,6,5),0xf6d6bc,v*(up?.36:.32),up?.92:.42,up?.14:.12,{line:0});arm(-1,0);arm(1,hold!=null||i%4===2);
  if(hold==='lamp')k.a(cyl(.012,.012,.5,4),WOOD,.46,.98,.22,{r:[1,0,-.3],line:0}).a(sph(.12,9,7),0xff7a3a,.52,.82,.42,{s:[1,1.15,1],line:0});if(hold==='candy')k.a(cyl(.012,.012,.34,4),0xd8b080,.38,1.05,.16,{line:0}).a(sph(.06,7,5),RED,.38,1.12,.16,{line:0}).a(sph(.06,7,5),RED,.38,1.22,.16,{line:0});
  const g=k.done();g.userData.s=kid?.68:.88;return g}
const folk=(x,z,ry,hold)=>jobs.push(()=>{const g=person(hold);add(g,x,z,ry,g.userData.s);extra.push({g,ph:x*3+z,y:Y})});
/* ── 擺設：同一樣東西第二次用就複製，不重做 ── */
const made={};function item(id){if(made[id])return made[id].clone();const g=ITEMS[id].make(),ink=[];g.traverse(o=>{if(o.isMesh&&(o.material===L.G.ink||o.material.side===T.BackSide))ink.push(o)});ink.forEach(o=>o.parent.remove(o));return made[id]=g}   /* 佈景不描邊，少四成的面 */
const it=(id,x,z,ry=0,s=1,y=0)=>jobs.push(()=>add(item(id),x,z,ry,s,Y+y));
const turf=(x,z,r,rz=r,c=0xe6cf98)=>{const m=new T.Mesh(new T.CylinderGeometry(1,1.04,.05,28),new T.MeshToonMaterial({color:c}));m.scale.set(r,1,rz);m.position.set(x,Y+.015,z);root.add(m)};
if(only)return{root,shop,person,item,roof,wins,lamps,winM};   /* 小鎮全景 cny-28.html 只借零件，不蓋整條街 */

/* 後面：過年老街。房子高高低低、有前有後，攤子在街上面對面 */
[[-10.3,-8.3,.62,{w:2.5,fl:2,wall:0xd98f7c,sign:'糕餅鋪',awn:0x3f7f8c}],[-7.5,-10.1,.2,{w:2.7,fl:3,wall:0xeed3a0,sign:'新春布莊',awn:RED,tile:0x3f6f78}],[-4.6,-10.7,.06,{w:2.4,fl:2,wall:0x9fbfae,sign:'南北貨',awn:GOLD,tile:0xa84a36}],[-1.75,-10.8,0,{w:2.7,fl:3,wall:0xe9b48c,sign:'貔貅酒樓',awn:0x5f7f3c,tile:0x4f5d78}],
 [1.35,-10.9,0,{w:2.5,fl:2,wall:0xe6c5c0,sign:'燈籠鋪',awn:RED,tile:0xc4663f}],[4.25,-10.7,-.06,{w:2.6,fl:4,wall:0xf0dcae,sign:'百味茶樓',awn:GOLD,tile:0xa84a36}],[7.2,-10.1,-.2,{w:2.5,fl:2,wall:0x9db7cc,sign:'年貨行',awn:RED,tile:0xc98a3c}],[10.1,-8.5,-.6,{w:2.6,fl:3,wall:0xdca07a,sign:'玩具店',awn:0x3f7f8c,tile:0x3f6f78}]].forEach(a=>jobs.push(()=>shop(...a)));
it('lstall',-8.2,-7,.55);it('lamp',-6.75,-6.5,.3);it('cstall',-5.3,-7.5,.1);it('desk',-4,-6.7,.4,.9);it('tang',-2.6,-7.9,.05);it('arch',0,-7.2,0,1.35);it('moon',0,-8.7,0,1.2);it('nian',2.6,-7.7,-.1);it('candy',6.6,-7.6,-.2);/* 4.25,-6.9 留給撈金魚攤：gacha-cny-sketch.html */it('persiml',7.35,-6.3,-.3,.9);it('toy',8.1,-7,-.55);it('ltree',-11.6,-6.3,.6);it('fu',-10.7,-6.7,.6,.85);it('wind',10.4,-5.9,-.9);it('starl',9,-5.9,-.5);
folk(-7.4,-6,3.6);folk(-3.2,-6.4,3.3,'candy');folk(-1.9,-6.6,2.9);folk(1.5,-6.5,.4,'lamp');
/* 四位老闆（cny-folk.js，大熊的老師公仔）：沿著格子外圈散步，走到前面廣場、後面老街看得到的地方會停下來面向客人揮手或表演，看不到的兩側走快一點。
   整座小鎮蓋好才下載，載不到就沒有他們、不影響別的 */
const KEEP=['lantern','candy','cloth','tea'].sort((a,b)=>(b===window.CnyFirst)-(a===window.CnyFirst)),keepers=[];   /* CnyFirst：客人專程來找的那位先出來，一來就在前面廣場 */
function openShops(){if(window.CnyFolk)KEEP.reduce((p,k,i)=>p.then(()=>CnyFolk.load(T,k)).then(g=>{CnyFolk.flat(T,g);const o={g,k,i,s:i*3.7,at:3+i*TOUR/4,yaw:0};add(g,0,0);keepers.push(o);stroll(o,0,1);lit()}).catch(e=>console.warn('老闆沒載到',k,e)),Promise.resolve())}
/* 晚上自己亮一點，臉才不會灰 */
const lit=()=>keepers.forEach(k=>k.g.traverse(o=>{if(o.isMesh&&o.material.emissiveMap)o.material.emissiveIntensity=dark?.34:.24}));
folk(7.4,-5.9,2.4,'lamp');

/* 左邊：夜市。攤子圍成一個彎，中間有桌椅，大家坐著吃 */
it('flow',-12,-4,1.25);it('sunf',-11.3,-5.2,.9,.8);it('cact',-12.4,-2.7,1.3,.8);it('tea',-12.1,-1.5,1.5);it('bun',-11.9,.6,1.65);it('cotton',-11.3,2.7,2);it('fruit',-9.4,-4,1.2,.95);it('bonsai',-10.1,-5.1,.8,.75);
it('parasol',-9.7,-2.2,0);it('gotab',-9.6,.2,.5,.95);it('yam',-9,2.3,1.2);it('fishl',-8.3,-2.9,.6);it('street',-8.35,.9,0);it('bunny',-8.6,3.6,.7);it('paint',-11.1,4.6,1.9);
folk(-10.8,-3.1,-1.9,'candy');folk(-10.7,-.9,-1.5);folk(-10.8,-1.7,-1.7,'lamp');folk(-10.5,1.2,-1.4);folk(-9.9,2.8,-1.6,'candy');folk(-8.5,-.3,-2.2);folk(-8.4,-3.8,-.4);folk(-9.9,4.1,-1.9);

/* 右邊：池塘公園。水邊有柳樹、小船，沙地上野餐（他不要綠色地板）、盪鞦韆 */
turf(10.4,-.4,2.75,4.9);turf(9.1,2.9,1.2,1.5,0xdcc088);
it('pond',10.4,.9,.4,1.75);it('boat',10.7,1.2,.7,.75,.14);it('lotus',9.8,.4,0,.5,.16);it('willow',12.2,-.5,0,1.15);it('bamboo',12.5,1.3,-.3);it('bamboo',12.1,2.4,.4,.85);it('maple',12.1,3.9,0,1.1);it('easel',8.8,-.5,1.1,.85);it('rock',11.7,2.6,-.4,.9);
it('swing',10.9,-2.5,-.9);it('slide',8.9,-2.7,-.5);it('seesaw',9.8,-4.1,-.2);it('tent',12,-4.3,-.9);it('mush',11.8,-2.9,0,.8);it('hammock',12,-6,-.9,.9);it('picnic',9,3,.25);it('gui',10.6,3.6,0,1.05);it('sheep',8.5,1.5,-.8,.9);it('jar',10,4.6,-.5,.8);it('cloudl',8.4,-4.4,-.6);
folk(8.5,-1.2,2.2);folk(9.6,2.5,-.9);folk(8.4,3.7,2.4,'candy');folk(10.9,-1.5,-.5);folk(9.5,-3.4,-.2,'lamp');folk(10.6,-5.4,1.2);

/* 前面左邊：舞獅團。獅子面對鼓，旁邊圍一圈人 */
it('campf',11.2,-5.1,0,.8);it('coin',-8.9,-6,.75,.9);it('drum',-10.2,5.8,1,1);it('gong',-10.9,4.9,1.1,.8);it('lionh',-8.4,6.3,-.9,1.1);it('lionh',-7.1,7.2,-1.6,.95);it('fire',-11.2,7,.6,.95);it('fwk',-9.6,7.6,.4,.8);
folk(-10.9,6.2,1.2,'up');folk(-6.1,6.9,-1.5,'candy');folk(-6.4,7.8,-2);folk(-8.3,7.9,-2.9,'lamp');
/* 前面中間：小朋友在廣場畫畫、追著羊跑（不要放火堆和桌子，正對著看會像供桌） */
it('easel',-2.3,7.5,2.6,.8);it('easel',.2,8,-2.7,.8);it('easel',2.2,7.3,2.9,.8);it('sheep',-.9,7.3,1.3,.75);it('bed',-4.9,7.7,.5,.9);it('tulip',-4,8.2,.2,.8);it('daff',-3.7,7.3,0,.7);
folk(-2.5,8.2,2.9,'up');folk(-1.7,7.7,-1.9);folk(.1,8.7,-2.8);folk(2.5,8,3,'up');folk(3.2,7.5,-1.6);
/* 前面右邊：年貨大街。貨堆成一堆，噴水池在轉角 */
it('tbox',5.3,7.5,-.2,.95);it('cake',4.2,7.3,0,.8);it('gold',6.4,7,-.3,.9);it('hongbao',6.1,7.7,-.3,.85);it('orange',7.4,7.1,0,.85);it('orange',4.5,7.9,0,.7);it('pine',8.2,6.3,-.4,.85);it('peony',9,7.5,-.2,.85);it('mtree',10.9,5.5,-.6,.95);it('fount',9.6,6.1,0,1);it('well',11.8,6.7,-.7,.85);it('persim',12.2,5.3,0,.9);it('plum',-12.1,5.7,0,.95);it('plum',-6.3,-8.8,0,.95);it('plum',6,-8.7,0,.95);it('stone',-7.9,5.6,0,.8);it('stone',7.9,5.5,0,.8);it('lstring',11.6,7.9,-.6,.8);
folk(5.2,8.2,-2.9);folk(7,8.2,-2.6,'lamp');folk(8.5,5.3,2.4);
[[-7.95,-5.4],[7.95,-5.3],[7.95,1.1],[7.95,-2],[-7.95,-1.6]].forEach(([x,z])=>it('street',x,z,0,.95));

/* 燈籠串：老街和夜市上面來回拉 */
const wireM=new T.MeshBasicMaterial({color:0x5a3a28});
const string=(a,b,n,sag=.45)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),at=t=>A.clone().lerp(B,t).setY(A.y+(B.y-A.y)*t-sag*4*t*(1-t)),p=[];for(let i=0;i<=12;i++)p.push(at(i/12));root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),16,.014,4),wireM));for(let i=1;i<=n;i++){const q=at(i/(n+1));lamps.push([q.x,q.y-.16,q.z])}};
const pole=kit(.012),post=(x,z,h=3)=>pole.a(cyl(.05,.07,h,8),RED,x,h/2,z).a(sph(.09,8,6),GOLD,x,h+.04,z);
[[-8.7,-5.2],[-3.5,-6.8],[5.9,-6.8],[8.7,-5.2],[-8.1,2.2],[-12.7,-3.2],[-12.6,3.6],[-8.1,-3.4]].forEach(p=>post(...p));
[[[-8.7,3,-5.2],[-8,3.3,-9]],[[-8,3.3,-9],[-3.5,3,-6.8]],[[-3.5,3,-6.8],[-1.8,3.6,-9.6]],[[1.6,3.3,-9.8],[5.9,3,-6.8]],[[5.9,3,-6.8],[7.4,3.3,-9]],[[7.4,3.3,-9],[8.7,3,-5.2]],[[-8.1,3,-3.4],[-12.7,3,-3.2]],[[-12.7,3,-3.2],[-8.1,3,2.2]],[[-8.1,3,2.2],[-12.6,3,3.6]]].forEach(([a,b])=>string(a,b,7));
{const g=pole.done();g.position.y=Y;root.add(g)}
/* 點燈分五段：牌樓前→左半條街→右半條街→夜市→池塘公園。亮的和暗的各畫一組，亮幾盞就從暗的那組少畫幾盞 */
const ZONES=['牌樓前','布莊街','茶樓街','熱鬧夜市','池塘公園'],zone=(x,z)=>Math.abs(z)>5&&Math.abs(x)<3.1?0:z<-5?x<0?1:2:x<0?3:4;let lv=5;const duo=[];
const sortZ=(a,f)=>a.sort((p,q)=>{p=f(p);q=f(q);return zone(p[0],p[2])-zone(q[0],q[2])||Math.abs(p[0])-Math.abs(q[0])}),
 upto=(a,f,p)=>{const z=Math.min(4,Math.floor(p)),n=a.filter(o=>zone(f(o)[0],f(o)[2])<z).length,k=a.filter(o=>zone(f(o)[0],f(o)[2])===z).length;return Math.round(n+k*Math.min(1,p-z))};
const pair=(geo,on,off,a,f,mat)=>{sortZ(a,f);const m=new T.Matrix4(),N=a.length,A=new T.InstancedMesh(geo,on,N),B=new T.InstancedMesh(geo,off,N);a.forEach((o,i)=>{mat(m,o);A.setMatrixAt(i,m);B.setMatrixAt(N-1-i,m)});[A,B].forEach(o=>o.frustumCulled=false);root.add(A,B);duo.push(p=>{A.count=upto(a,f,p);B.count=N-A.count})};
function light(p){lv=Math.max(0,Math.min(5,p));duo.forEach(f=>f(lv));night(dark)}
/* 蓋好以後：窗戶和燈籠一次畫完 */
jobs.push(()=>{const m=new T.Matrix4(),own=new Map();
  /* 會發光的擺設按位置分段，同一段共用一份材質 */
  root.children.forEach(c=>{const z=zone(c.position.x,c.position.z);c.traverse(o=>{const u=o.material&&o.material.userData;if(!u||!(u.glow||u.lotus))return;const k=o.material.uuid+z;if(!own.has(k)){const n=o.material.clone();n.userData.z=z;own.set(k,n)}o.material=own.get(k)})});
  pair(new T.PlaneGeometry(.42,.5),winM,new T.MeshToonMaterial({map:winT,color:0x6a5f6e}),wins,o=>o[0],(m,[p,ry])=>m.makeRotationY(ry).setPosition(...p));
  pair(new T.SphereGeometry(.15,10,8),lampM,new T.MeshToonMaterial({color:0x5b4650}),lamps,o=>o,(m,p)=>m.makeScale(1.1,1,1.1).setPosition(...p));
  const c=new T.InstancedMesh(new T.CylinderGeometry(.06,.06,.36,8),new T.MeshToonMaterial({color:GOLD}),lamps.length);lamps.forEach((p,i)=>{m.identity().setPosition(...p);c.setMatrixAt(i,m)});c.frustumCulled=false;root.add(c);duo.forEach(f=>f(lv))});
/* 街上的人：沿著格子外圈散步，有人順著走、有人反著走 */
const PX=7.45,PZ=5.95,LEN=4*(PX+PZ),way=d=>{d=((d%LEN)+LEN)%LEN;const a=2*PX,b=2*PZ;return d<a?[-PX+d,PZ+.35,PI/2]:d<a+b?[PX,PZ-(d-a),PI]:d<2*a+b?[PX-(d-a-b),-PZ,-PI/2]:[-PX,-PZ+(d-2*a-b),0]};
const walk=(g,d,v,off=0)=>{walkers.push({g,d,v,off,ph:d});root.add(g)};
for(let i=0;i<12;i++)jobs.push(()=>{const g=person([null,'lamp','candy'][i%3]);g.scale.setScalar(g.userData.s*.92);walk(g,i*LEN/12+(i%2)*1.2,(i%2?-1:1)*(.5+(i%3)*.12),i%2?.16:-.16)});
/* 老闆的行程表：每 0.1 走一格，記下每個時間點走到哪、在做什麼。四個人走同一張表、各差四分之一圈，不會疊在一起 */
const PLAN=[],STOP=[[PX-2.4,'wave'],[PX+2.1,'show'],[3*PX+2*PZ-4,'show'],[3*PX+2*PZ+4.4,'wave']];let TOUR=0;
for(let d=0,n=0;d<LEN;d+=.1){const[x,z]=way(d),slow=Math.abs(z)>PZ-.1&&Math.abs(x)<4.8;PLAN.push([TOUR,d,'walk',slow?1:1.4]);TOUR+=.1/(slow?.6:1.15);if(n<4&&d+.1>=STOP[n][0]){PLAN.push([TOUR,STOP[n][0],STOP[n][1],1]);TOUR+=6.5;n++}}
let held=null,hold=0,camYaw=0;   /* 被點到的老闆：停下來面向客人；其他三位也等一下，間隔才不會亂掉 */
const greet=k=>{held=k;hold=5};
function stroll(k,dt,snap){if(hold>0&&!snap){if(k===held){let e=(camYaw-k.g.rotation.y)%(2*PI);if(e>PI)e-=2*PI;if(e<-PI)e+=2*PI;k.g.rotation.y+=e*Math.min(1,dt*8)}k.s+=dt;return k.g.userData.tick(k.s,k===held?'show':'idle')}
  k.at=(k.at+dt)%TOUR;let a=0,b=PLAN.length-1;while(a<b){const m=a+b+1>>1;PLAN[m][0]<=k.at?a=m:b=m-1}
  const[t0,d0,act,v]=PLAN[a],nx=PLAN[a+1]||[TOUR,LEN],stay=act!=='walk',[x,z,ry]=way(stay?d0:d0+(nx[1]-d0)*(k.at-t0)/(nx[0]-t0)),q=snap?1:Math.min(1,dt*5),g=k.g,to=stay?0:ry;
  g.position.x+=(x-g.position.x)*q;g.position.z+=(z-g.position.z)*q;g.position.y=Y;g.scale.setScalar(.95+.15*(PZ-g.position.z)/(2*PZ));
  let e=(to-g.rotation.y)%(2*PI);if(e>PI)e-=2*PI;if(e<-PI)e+=2*PI;g.rotation.y+=e*q;k.s+=dt*v;g.userData.tick(k.s,stay&&k.at-t0>5.7?'idle':act)}
/* 煙火：晚上才放 */
const FW=3,FN=70,fp=new Float32Array(FW*FN*3),fc=new Float32Array(FW*FN*3),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3));
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d'),g=q.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();
const fire=new T.Points(fg,new T.PointsMaterial({size:.75,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));fire.frustumCulled=false;fire.visible=false;sc.add(fire);
const bur=[...Array(FW)].map((_,i)=>({t:-i*1.1})),fcol=[0xffc24a,0xff5a4a,0xff8fc0,0x7ad0ff,0xa8e07a].map(c=>new T.Color(c));
function fireworks(dt){bur.forEach((b,i)=>{b.t+=dt;if(b.t<0)return;if(!b.c||b.t>2.4){b.t=b.c?-Math.random()*1.5:0;b.x=(Math.random()-.5)*15;b.y=4.5+Math.random()*2.5;b.z=-17-Math.random()*4;b.c=fcol[Math.random()*5|0];b.r=3+Math.random()*1.8}
  const u=Math.max(0,b.t),r=b.r*(1-Math.exp(-u*2.6)),f=Math.max(0,1-u/2.2);for(let j=0;j<FN;j++){const a=j*2.39996,y=1-2*(j+.5)/FN,q=Math.sqrt(1-y*y),o=(i*FN+j)*3,s=j%3?1:.6;fp[o]=b.x+Math.cos(a)*q*r*s;fp[o+1]=b.y+y*r*s-u*u*.5;fp[o+2]=b.z+Math.sin(a)*q*r*s;fc[o]=b.c.r*f;fc[o+1]=b.c.g*f;fc[o+2]=b.c.b*f}});fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true}
let cheer=0;   /* 剛亮完一段：放幾秒煙火慶祝；五段全亮就整晚放 */
function night(n){dark=n;lit();fire.visible=n&&(lv>=5||cheer>0);const seen=new Set();root.traverse(o=>{const m=o.material;if(!m||seen.has(m)||!m.userData)return;seen.add(m);const u=m.userData,on=u.z==null||lv>=u.z+.5;if(u.glow){if(u.base==null)u.base=m.emissiveIntensity;m.emissiveIntensity=n&&on?(u.gi||1.1):u.base}if(u.lotus){m.emissive.setHex(0xff7a2a);m.color.setHex(n?0xb84a3a:0xf6d8e2);m.emissiveIntensity=n&&on?.75:0}if(u.wglow)m.emissiveIntensity=n?.5:0;if(m.isMeshBasicMaterial&&m.map)m.color.setHex(n&&!u.win?0xa098b0:0xffffff)})}
let q=0;
return{root,night,light,ZONES,lampAt:p=>lamps[Math.max(0,Math.min(lamps.length-1,upto(lamps,o=>o,p)-1))],cheer(s){cheer=s;night(dark)},walk,keepers,greet,get ready(){return q>=jobs.length},
  step(){if(q>=jobs.length)return;for(let k=0;k<3&&q<jobs.length;k++)jobs[q++]();if(q>=jobs.length){night(dark);openShops()}},
  tick(dt,t,yaw){walkers.forEach(w=>{w.d+=w.v*dt;const[x,z,ry]=way(w.d),c=Math.cos(ry),s=Math.sin(ry),r=w.v<0?ry+PI:ry;const near=keepers.some(k=>Math.hypot(k.g.position.x-x,k.g.position.z-z)<1.15);w.o=w.o==null?w.off:w.o+((near?.5:w.off)-w.o)*Math.min(1,dt*4);w.g.position.set(x+c*w.o,Y+Math.abs(Math.sin(t/170+w.ph))*.06,z-s*w.o);let e=(r-w.g.rotation.y)%(2*PI);if(e>PI)e-=2*PI;if(e<-PI)e+=2*PI;w.g.rotation.y+=e*Math.min(1,dt*6);w.g.rotation.z=Math.sin(t/170+w.ph)*.05});
    camYaw=yaw||0;hold-=dt;keepers.forEach(k=>stroll(k,dt));extra.forEach(o=>o.g.position.y=o.y+Math.max(0,Math.sin(t/260+o.ph))*.05);if(cheer>0&&(cheer-=dt)<=0)night(dark);if(fire.visible)fireworks(dt)},
  thin(){extra.forEach((o,i)=>{if(i%2)o.g.visible=false})}}};
