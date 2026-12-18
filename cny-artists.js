/* 小鎮的藝術家：16 位，平常在大樹廣場畫畫，會沿著橋走到大家的小島逛逛，再走回來。
   人物是從 art.html 的島民轉出來的（artists3d/artists.glb：a0～a15 照下面的順序＋easel 畫架；paint.webp：4×4 張他們正在畫的畫）。
   nodes：每座島 {p:[x,z],r,y,kind:'hub'|'spot'|'home',to:[]}，to 是橋 {n:對面那座島,e:[ax,az,bx,bz]}（a 在自己這邊） */
window.CnyArtistList=[
  {"n":"梵谷","work":"星夜","care":"負責晚上的星星","full":"文森・梵谷 Vincent van Gogh","life":"1853–1890・荷蘭","style":"後印象派","works":"星夜、向日葵、麥田群鴉","fact":"畫畫的時間只有大約十年，卻留下兩千多件作品；生前賣出的畫非常少。"},
  {"n":"莫內","work":"睡蓮","care":"照顧島上的池塘","full":"克勞德・莫內 Claude Monet","life":"1840–1926・法國","style":"印象派","works":"印象・日出、睡蓮、乾草堆","fact":"「印象派」這個名字，就是來自他的《印象・日出》。"},
  {"n":"達利","work":"會融化的時鐘","care":"看管島上的時間","full":"薩爾瓦多・達利 Salvador Dalí","life":"1904–1989・西班牙","style":"超現實主義","works":"記憶的永恆（融化的時鐘）","fact":"招牌是往上翹的八字鬍，喜歡把夢裡的畫面畫出來。"},
  {"n":"克林姆","work":"金色的吻","care":"替大樹鍍上金光","full":"古斯塔夫・克林姆 Gustav Klimt","life":"1862–1918・奧地利","style":"維也納分離派","works":"吻、生命之樹","fact":"爸爸是金雕工匠，所以他的畫裡常用真的金箔。"},
  {"n":"米羅","work":"星星與符號","care":"在天空畫星星","full":"胡安・米羅 Joan Miró","life":"1893–1983・西班牙","style":"超現實主義","works":"星座系列、哈勒昆的狂歡","fact":"用紅、藍、黃、黑和簡單符號作畫，看起來像小朋友的塗鴉，其實非常講究。"},
  {"n":"卡蘿","work":"花冠自畫像","care":"和獼猴們一起照顧花園","full":"芙烈達・卡蘿 Frida Kahlo","life":"1907–1954・墨西哥","style":"自畫像、超現實","works":"兩個芙烈達、戴荊棘項鍊的自畫像","fact":"18 歲車禍後躺在床上養傷，家人在床頂裝了鏡子，她就開始畫自己。"},
  {"n":"達文西","work":"神秘的微笑","care":"研究島上的飛行機器","full":"李奧納多・達文西 Leonardo da Vinci","life":"1452–1519・義大利","style":"文藝復興","works":"蒙娜麗莎、最後的晚餐、維特魯威人","fact":"習慣用左手寫左右相反的「鏡像字」，筆記本裡畫滿了飛行機器和人體研究。"},
  {"n":"畢卡索","work":"立體派肖像","care":"把石頭排成新的形狀","full":"巴勃羅・畢卡索 Pablo Picasso","life":"1881–1973・西班牙","style":"立體派創始人之一","works":"亞維農的少女、格爾尼卡、和平鴿","fact":"頭上的白鴿就是他 1949 年畫的《和平鴿》，後來成為世界和平的象徵；他一生的作品據說超過五萬件。"},
  {"n":"林布蘭","work":"光影自畫像","care":"點亮傍晚的燈","full":"林布蘭・范・萊因 Rembrandt van Rijn","life":"1606–1669・荷蘭","style":"巴洛克","works":"夜巡、自畫像系列","fact":"光影大師，一生畫了將近百幅自畫像，像在記錄自己慢慢變老。"},
  {"n":"草間彌生","work":"點點南瓜","care":"把島上的蘑菇點上點點","full":"草間彌生 Yayoi Kusama","life":"1929–・日本","style":"當代藝術","works":"南瓜、無限鏡屋","fact":"從小就看見滿滿的圓點，後來把圓點變成一輩子的創作。"},
  {"n":"馬格利特","work":"藍天與蘋果","care":"把白雲掛到天上","full":"雷內・馬格利特 René Magritte","life":"1898–1967・比利時","style":"超現實主義","works":"人子、這不是一根菸斗、戈爾孔達","fact":"總是戴著圓頂禮帽、穿西裝作畫，最有名的畫是一顆青蘋果擋在臉前面。"},
  {"n":"葛飾北齋","work":"大浪","care":"看守島邊的雲海","full":"葛飾北齋 Katsushika Hokusai","life":"1760–1849・日本","style":"浮世繪","works":"神奈川沖浪裏、富嶽三十六景","fact":"一生搬家九十多次、換了三十多個名字，到九十歲還在畫。"},
  {"n":"康丁斯基","work":"點線面的音樂","care":"替島上的風配上顏色","full":"瓦西里・康丁斯基 Wassily Kandinsky","life":"1866–1944・俄羅斯","style":"抽象藝術","works":"構成第八號、黃・紅・藍、同心圓","fact":"本來是學法律的，三十歲才決定去學畫；他覺得顏色就像音樂，是最早畫純抽象畫的畫家之一。"},
  {"n":"保羅克利","work":"城堡與太陽","care":"帶著一條線在島上散步","full":"保羅・克利 Paul Klee","life":"1879–1940・瑞士出生","style":"抽象、符號與童趣","works":"城堡與太陽、金魚、塞內西歐","fact":"從小拉小提琴，差點去當音樂家；他說畫畫就像「帶著一條線去散步」。"},
  {"n":"馬諦斯","work":"剪紙的葉子","care":"幫島上的葉子剪出新形狀","full":"亨利・馬諦斯 Henri Matisse","life":"1869–1954・法國","style":"野獸派","works":"舞蹈、紅色的和諧、藍色裸女（剪紙）","fact":"二十歲生病躺在床上，媽媽送他一盒顏料才開始畫畫；晚年坐輪椅，改用剪刀剪色紙來「畫畫」。"},
  {"n":"孟克","work":"晚霞下的吶喊","care":"每天傍晚看著晚霞","full":"愛德華・孟克 Edvard Munch","life":"1863–1944・挪威","style":"表現主義","works":"吶喊、生命之舞、病童","fact":"《吶喊》不只一張：他用蛋彩、粉彩畫了好幾個版本，還做成版畫。"}
];
window.CnyArtists=({T,sc,gl,nodes,homeY=.17})=>{const PI=Math.PI,TAU=PI*2,LIST=window.CnyArtistList,SZ=.72,hub=nodes[0],homes=nodes.filter(n=>n.kind==='home'),rnd=(a,b)=>a+Math.random()*(b-a),pickOne=l=>l[Math.random()*l.length|0];
const ground=n=>n.kind==='spot'?n.y+.42:n.kind==='hub'?.2:homeY,walkR=n=>n.kind==='hub'?7.65:n.r*(n.kind==='spot'?.9:.84),at=(n,a,q)=>[n.p[0]+Math.sin(a)*q,ground(n),n.p[1]+Math.cos(a)*q],angOf=(n,x,z)=>Math.atan2(x-n.p[0],z-n.p[1]);
/* 畫架：樹下 6 個、廣場外圈草地 10 個，避開攤位、長椅和橋頭 */
const SPOT=[[5.75,3.3],[.15,3.3],[2.1,3.3],[3.1,3.3],[4.1,3.3],[4.95,3.3],...[1.47,1.89,2.72,3.14,3.98,4.4,5.24,5.65,.21,.63].map(a=>[a,8.45])],
 /* 攤位中間的空隙：樹下的人要從這裡走出來 */
 GAP=[...Array(12)].map((_,i)=>{const st=k=>k/12*TAU+.35+(k%3)*.06;return(st(i)+(i===11?st(0)+TAU:st(i+1)))/2}),near=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function arc(out,n,a,b,q){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a)),k=Math.ceil(Math.abs(d)/.22);for(let i=1;i<=k;i++)out.push(at(n,a+d*i/k,q))}
/* 最少座橋的走法 */
function route(a,b){const from=new Map([[a,null]]),q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const l of n.to)if(!from.has(l.n)){from.set(l.n,{n,l});q.push(l.n)}}if(!from.has(b))return null;const out=[];for(let c=b;from.get(c);c=from.get(c).n)out.unshift(from.get(c).l);return out}
/* 在一座島上從現在的位置走到外圈的某個角度 */
function rim(out,n,x,z,a1){const q=Math.hypot(x-n.p[0],z-n.p[1]);let a=angOf(n,x,z);if(n===hub&&q<5){const g=GAP.reduce((m,v)=>near(v,a)<near(m,a)?v:m);arc(out,n,a,g,q);a=g}out.push(at(n,a,walkR(n)));arc(out,n,a,a1,walkR(n))}
function path(o,dst,a1,q1){const r=route(o.n,dst);if(!r)return null;const out=[];let n=o.n,[x,,z]=o.pos;
 for(const{n:m,e:[ax,az,bx,bz]}of r){rim(out,n,x,z,angOf(n,ax,az));const l=Math.hypot(bx-ax,bz-az),up=Math.min(.8,l*.15),y0=n.y||0,y1=m.y||0;
  for(let i=0;i<=10;i++){const t=i/10;out.push([ax+(bx-ax)*t,y0+(y1-y0)*t+Math.sin(t*PI)*up+.17,az+(bz-az)*t])}n=m;[x,,z]=out[out.length-1]}
 if(n===hub&&q1<5){const g=GAP.reduce((m,v)=>near(v,a1)<near(m,a1)?v:m);rim(out,n,x,z,g);out.push(at(n,g,q1));arc(out,n,g,a1,q1)}else{rim(out,n,x,z,a1);out.push(at(n,a1,q1))}return out}
const goHome=o=>{const p=path(o,hub,o.home[0],o.home[1]);if(p)Object.assign(o,{dst:hub,way:p,next:'paint'})};
/* 去某一家：每家門前（朝外那面）停一下；同一家最多兩位 */
const doorA=n=>Math.atan2(n.p[0],n.p[1]),busy=n=>ppl.filter(o=>(o.dst||o.n)===n).length;
const goVisit=o=>{const l=homes.filter(n=>n!==o.n&&busy(n)<2);if(!l.length)return goHome(o);const near3=l.map(n=>[route(o.n,n),n]).filter(v=>v[0]).sort((a,b)=>a[0].length-b[0].length).slice(0,Math.random()<.3?99:14),c=pickOne(near3);if(!c)return goHome(o);const d=c[1],p=path(o,d,doorA(d)+(busy(d)?-.42:.3),d.r*.72);if(p)Object.assign(o,{dst:d,way:p,next:'look',trips:o.trips-1})};
const ppl=LIST.map((d,i)=>{const home=SPOT[i],o={d,i,home,n:hub,pos:at(hub,...home),ry:home[0],st:'paint',t:rnd(3,22),trips:2,g:new T.Group(),ph:i*1.7,way:null};
 /* 一半的人一開始就在別人家的島上 */
 if(i%2&&homes.length){const h=homes[(i*7+(Date.now()/864e5|0))%homes.length];o.n=h;o.pos=at(h,doorA(h)+.3,h.r*.72);o.ry=doorA(h);o.st='look';o.t=rnd(4,16);o.trips=1}
 o.g.scale.setScalar(SZ);o.g.visible=false;sc.add(o.g);const hit=new T.Mesh(new T.CylinderGeometry(.75,.75,2.1,8),new T.MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.artist=i;o.g.add(hit);o.hit=hit;return o});
gl.load('artists3d/artists.glb?v=20261219a',g=>{const lam=m=>{const t=m.map;if(t)t.encoding=T.LinearEncoding;return new T.MeshLambertMaterial({vertexColors:true,map:t||null,side:m.side})};
 ppl.forEach(o=>{const m=g.scene.getObjectByName('a'+o.i);m.traverse(q=>{if(q.isMesh)q.material=lam(q.material)});o.g.add(m);o.g.visible=true});
 let ez=null;g.scene.getObjectByName('easel').traverse(q=>{if(q.isMesh)ez=q});
 const I=new T.InstancedMesh(ez.geometry,lam(ez.material),ppl.length),P=[],U=[],N=[],ix=[],M=new T.Object3D(),B=new T.Matrix4().set(1,0,0,0,0,.993,.12,1.023,0,-.12,.993,-.028,0,0,0,1),v=new T.Vector3();
 ppl.forEach(({home:[a,q],i})=>{const[x,y,z]=at(hub,a-.75/q,q);M.position.set(x,y,z);M.rotation.y=a+.3;M.scale.setScalar(SZ);M.updateMatrix();I.setMatrixAt(i,M.matrix);const b=P.length/3;
  [[-.36,-.36],[.36,-.36],[.36,.36],[-.36,.36]].forEach(([px,py])=>{v.set(px,py,0).applyMatrix4(B).applyMatrix4(M.matrix);P.push(v.x,v.y,v.z);N.push(Math.sin(a+.3),.12,Math.cos(a+.3));U.push((i%4+.5+px/.73)/4,1-((i>>2)+.5-py/.73)/4)});ix.push(b,b+1,b+2,b,b+2,b+3)});
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(ix);
 sc.add(I,new T.Mesh(G,new T.MeshLambertMaterial({map:new T.TextureLoader().load('artists3d/paint.webp?v=20261219a')})))},undefined,e=>console.warn('藝術家沒載到',e));
let hold=null;
function tick(dt,t,cam){for(const o of ppl){let hop=0,sway=0;
 if(o===hold)o.want=Math.atan2(cam.position.x-o.pos[0],cam.position.z-o.pos[2]);
 else if(o.way){let s=1.05*dt;while(s>0&&o.way.length){const[x,y,z]=o.way[0],dx=x-o.pos[0],dy=y-o.pos[1],dz=z-o.pos[2],l=Math.hypot(dx,dy,dz);if(Math.hypot(dx,dz)>.02)o.want=Math.atan2(dx,dz);if(l<=s){o.pos=[x,y,z];o.way.shift();s-=l}else{o.pos=[o.pos[0]+dx/l*s,o.pos[1]+dy/l*s,o.pos[2]+dz/l*s];s=0}}
  hop=Math.abs(Math.sin(t/150+o.ph))*.07;sway=Math.sin(t/150+o.ph)*.06;
  if(!o.way.length){o.n=o.dst;o.way=o.dst=null;o.st=o.next;o.t=o.st==='paint'?rnd(14,34):rnd(8,16);o.want=o.st==='paint'?o.home[0]-.35:doorA(o.n);if(o.st==='paint')o.trips=1+(Math.random()*3|0)}}
 else{sway=Math.sin(t/(o.st==='paint'?420:900)+o.ph)*.03;if((o.t-=dt)<=0){if(o.st==='paint'){if(ppl.filter(p=>p.st!=='paint'||p.way).length<9)goVisit(o)}/* 樹下至少留一半的人 */else o.trips>0?goVisit(o):goHome(o)}if(!o.way&&o.t<=0)o.t=5}
 if(o.want!=null){const d=o.want-o.ry;o.ry+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7)}
 o.g.position.set(o.pos[0],o.pos[1]+hop,o.pos[2]);o.g.rotation.set(0,o.ry,sway)}}
return{ppl,tick,hold:o=>{hold=o},hits:ppl.map(o=>o.hit),path,route}};
