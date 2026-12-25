/* 會員在作品小屋養的天竺鼠、青蛙，帶進過年小鎮和「我的小島」（2026-12-25 大熊）。造型、裝扮都用 petlife.js 同一套。
   一隻牠原本有幾十個零件，這裡合成一塊再畫，手機才跑得動。
   用法：const p=CnyPets(THREE, NYRoom.lab()); p.make('pet'|'frog',資料) → Group；p.list(全部小屋) → 每間小屋今天看得到誰 */
window.CnyPets=(T,L)=>{const PI=Math.PI;
const M=new T.MeshLambertMaterial({vertexColors:true}),mc={},mat=c=>mc[c]||(mc[c]=new T.MeshLambertMaterial({color:c}));
function fuse(src){src.updateMatrixWorld(true);const out=new T.Group(),gs=[];let n=0;
  src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(o.material.map){const m=new T.Mesh(g,o.material);m.castShadow=true;out.add(m);return}gs.push([g,o.material.color]);n+=g.attributes.position.count});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let i=0;gs.forEach(([g,c])=>{const k=g.attributes.position.count;P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);for(let j=0;j<k;j++)C.set([c.r,c.g,c.b],(i+j)*3);i+=k;g.dispose()});
  const g=new T.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([k,a])=>g.setAttribute(k,new T.BufferAttribute(a,3)));const m=new T.Mesh(g,M);m.castShadow=true;out.add(m);return out}
function make(kind,p){const g=kind==='pet'?PetLife.makeGP(T,mat,p.b,p.c):PetLife.makeFrogPet(T,mat,p.b,p.c);if(kind==='pet'&&p.wear&&PetLife.dress)PetLife.dress(T,mat,g,p.wear,'gp');const o=fuse(g);o.scale.setScalar(kind==='pet'?1:.86);const w=new T.Group();w.add(o);w.userData.kind=kind;return w}
const both=m=>['pet','frog'].filter(k=>m[k]).map(k=>[k,m[k]]),names=m=>both(m).map(([,p])=>p.n).filter(Boolean).join('和');
/* 出門旅行的不在家；去作客的出現在別人家 */
function at(m,all){const home=!m.away||m.away.s==='hungry',guest=all.filter(x=>x!==m&&x.away&&x.away.s==='visit'&&x.away.at===m.id&&both(x).length);
  return{home:home?both(m):[],guest:guest.slice(0,1).flatMap(both),txt:[names(m)?names(m)+(home?'在家':m.away.s==='visit'?`去${(all.find(x=>x.id===m.away.at)||{name:'朋友'}).name}家作客了`:'出門旅行了'):'',...guest.slice(0,2).map(x=>`${names(x)}（${x.name}家）來作客`)].filter(Boolean).join('，')}}
/* 寵物窩：大熊畫的 12 間藝術家紙箱屋（會員在作品小屋挑的），用 Meshy 做成立體 houses3d/nest0～11.glb，每間約 100KB，用到才下載。
   沒挑過的照小屋順序給一間；作品越多窩越大。過年佈置是另外擺的（NY_DECOR 換成 false 就收起來，窩照用） */
const NN=['梵谷','莫內','達利','克林姆','米羅','卡蘿','達文西','畢卡索','林布蘭','草間彌生','馬格利特','葛飾北齋'],NY_DECOR=true,nc={},
 nestNo=(m,i)=>Number.isInteger(m.pet.nest)&&m.pet.nest>=0&&m.pet.nest<12?m.pet.nest:i%12;
let gl=null;const load=k=>nc[k]||(nc[k]=new Promise((ok,no)=>{if(!gl){gl=new T.GLTFLoader();gl.setDRACOLoader((T._dr||(T._dr=new T.DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'))))}
  gl.load(`houses3d/nest${k}.glb?v=20261225a`,o=>{let g,t;o.scene.updateMatrixWorld(true);o.scene.traverse(m=>{if(m.isMesh){g=m.geometry;g.applyMatrix4(m.matrixWorld);t=m.material.map}});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox();t.encoding=T.LinearEncoding;t.needsUpdate=true;
   ok({g,b:g.boundingBox,m:new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.1})})},undefined,e=>{delete nc[k];no(e)})}));
/* 過年佈置：門口兩根竹竿掛燈籠，中間一串紅金彩球和吉祥結，地上紅毯；旁邊的小東西四種輪流 */
function decor(b,k){const{kit,cyl,sph,tor,rbox}=L,q=kit(.012),N={line:0},R=0xd8362b,Y=0xf5c04a,G=0x4f8f45,x=b.max.x+.1,z0=b.max.z+.16,H=b.max.y+.42,z=0;
 for(const s of[-1,1]){q.a(cyl(.024,.032,H,8),0x9a6a35,s*x,H/2,z).a(sph(.05,10,8),Y,s*x,H+.03,z,N).a(cyl(.02,.02,.2,6),0x9a6a35,s*(x+.08),H-.05,z,{r:[0,0,PI/2],line:0}).a(sph(.15,16,12),R,s*(x+.17),H-.3,z,{s:[1,.86,1]}).a(cyl(.06,.06,.04,12),Y,s*(x+.17),H-.185,z,N).a(cyl(.06,.06,.04,12),Y,s*(x+.17),H-.415,z,N).a(cyl(.014,.03,.13,6),R,s*(x+.17),H-.5,z,N)}
 const n=13;for(let i=1;i<n;i++){const u=i/n*2-1,y=H-.05-(1-u*u)*.13;if(Math.abs(u)<.1)continue;q.a(sph(i%2?.045:.055,10,8),i%2?Y:R,u*x,y,z,N)}
 q.at(0,H-.27,z+.02,0,1,p=>{p.a(rbox(.2,.2,.05,.02),R,0,0,0,{r:[0,0,PI/4]}).a(rbox(.1,.1,.06,.01),Y,0,0,0,{r:[0,0,PI/4],line:0}).a(cyl(.012,.03,.2,6),R,0,-.23,0,N)});
 q.a(rbox(.62,.025,.42,.01),0xc4352b,0,.012,z0+.02,N).a(rbox(.68,.018,.48,.01),Y,0,.006,z0+.02,N);
 const X=x-.1,Z=z0+.3;
 if(k%4===0)for(const[a,y,c]of[[-.1,.09,0],[.1,.09,0],[0,.09,.15],[0,.23,.05]])q.a(sph(.1,14,10),0xf39a2b,X+a,y,Z+c-.05).a(sph(.025,6,5),G,X+a,y+.1,Z+c-.05,N);
 if(k%4===1)q.a(sph(.2,18,10),Y,X,.1,Z,{s:[1.25,.5,.75]}).a(sph(.12,14,10),0xffdc74,X,.17,Z,{s:[1,.75,.9],line:0});
 if(k%4===2)for(let i=0;i<8;i++)q.a(cyl(.035,.035,.14,8),R,X+(i%2?.05:-.05),.72-i*.08,Z-.1,{r:[0,0,i%2?.6:-.6]});
 if(k%4===2)q.a(cyl(.02,.026,.86,7),0x9a6a35,X,.43,Z-.14).a(sph(.045,8,6),Y,X,.88,Z-.14,N);
 if(k%4===3)q.a(rbox(.24,.32,.03,.01),R,X,.17,Z,{r:[-.25,.3,0]}).a(sph(.05,12,8),Y,X+.01,.2,Z+.03,{s:[1,1,.3],line:0}).a(rbox(.2,.28,.03,.01),0xe8574a,X-.2,.15,Z+.06,{r:[-.25,-.25,.12]});
 return q.done()}
/* 先回空的，載好才長出來，載好會呼叫 done */
function nest(m,i,s=1,done){const k=nestNo(m,i),n=(m.works||[]).length,h=(.5+(n<8?0:Math.min(6,1+Math.floor((n-8)/4)))*.05)*s,o=new T.Group();o.scale.setScalar(h*.74);load(k).then(({g,b,m})=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;o.add(e);if(L&&NY_DECOR)o.add(decor(b,k));if(done)done()}).catch(e=>console.warn('寵物窩沒載到',e));return o}
return{make,at,nest,nestName:(m,i)=>NN[nestNo(m,i)]}};
