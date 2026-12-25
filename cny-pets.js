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
/* 過年佈置：每間窩站在自己的小平台上（木頭色圓台、一階小台階），草才不會從門口長出來。平台一角是一大一小兩盞燈籠，另一角一樣小東西四種輪流（年桔盆栽／元寶／梅花瓶／紅包） */
function decor(b,k){const{kit,cyl,sph,tor,rbox}=L,q=kit(.006),N={line:0},R=0xd63a2c,D=0xa8261d,Y=0xf0bd4e,W=0x8a5a30,G=0x4f8f45,z0=b.max.z,X=b.max.x,Z=z0+.05,ax=X+.09,az=z0+.17,E={line:0};
 q.a(cyl(1,1.03,.05,48),0x8d5c36,0,-.045,.06,{s:[ax,1,az],line:0}).a(cyl(1,1,.05,48),0xc79a63,0,-.025,.06,{s:[ax*.965,1,az*.965],line:0}).a(cyl(.24,.25,.045,28),0xb0824f,0,-.05,az+.08,{s:[1.2,1,.7],line:0});
 const sd=k%2?-1:1;for(const[u,v,z]of[[.62,.02,1.75],[.36,.13,1.2]])q.at(-sd*X*u,0,Z+v,0,z,p=>{p.a(cyl(.04,.046,.022,14),W,0,.011,0,N).a(sph(.062,18,12),0xee5138,0,.078,0,{s:[1,.88,1]}).a(cyl(.03,.034,.014,12),Y,0,.026,0,N).a(cyl(.034,.03,.014,12),Y,0,.132,0,N).a(tor(.024,.004,6,14),W,0,.152,0,N);for(let i=0;i<4;i++)p.a(tor(.0625,.0022,5,28),D,0,.078,0,{r:[0,i*PI/4,0],s:[1,.88,1],line:0})});
 const x=sd*X*.6;
 if(k%4===0)q.at(x,0,Z+.06,0,1.6,p=>{p.a(cyl(.062,.046,.08,14),0x3f7fc4,0,.04,0).a(cyl(.068,.068,.014,14),0xf4ead6,0,.082,0,N).a(sph(.085,14,10),G,0,.17,0,{s:[1,1.05,1]}).a(sph(.055,12,8),0x5fa552,0,.265,0);for(let i=0;i<11;i++){const a=i*2.4,h=.115+i*.0165,r=.088*Math.sqrt(Math.max(.12,1-((h-.17)/.13)**2));p.a(sph(.017,8,6),0xf39a2b,Math.cos(a)*r,h,Math.sin(a)*r,N)}});
 if(k%4===1)q.at(x,0,Z+.06,0,1.6,p=>{for(const[u,y,v]of[[-.055,.03,0],[.055,.03,0],[0,.08,0]])p.a(sph(.055,14,8),Y,u,y,v,{s:[1.2,.45,.7]}).a(sph(.03,10,8),0xffdf80,u,y+.02,v,{s:[1,.8,.85],line:0})});
 if(k%4===2)q.at(x,0,Z+.06,0,1.6,p=>{p.a(sph(.052,14,10),0xf3ede0,0,.05,0).a(cyl(.02,.028,.05,12),0xf3ede0,0,.11,0,N).a(tor(.021,.005,6,14),0x3f7fc4,0,.135,0,{r:[PI/2,0,0],line:0});for(const[r,h]of[[-.5,.2],[.12,.27],[.6,.17]]){p.a(cyl(.004,.007,h,5),0x5b3a24,-Math.sin(r)*h/2,.13+Math.cos(r)*h/2,0,{r:[0,0,r],line:0});for(let i=1;i<5;i++){const u=h*(.3+i*.18);p.a(sph(.016,8,6),i%2?0xf07f9c:0xf9b9c6,-Math.sin(r)*u+(i%2?.012:-.012),.13+Math.cos(r)*u,.012,N)}}});
 if(k%4===3)q.at(x,0,Z+.06,0,1.6,p=>{for(const[u,a,c]of[[-.05,.16,0xe4574a],[.045,-.12,R]])p.a(rbox(.09,.14,.012,.004),c,u,.072,0,{r:[-.2,a,-a*.5]}).a(sph(.018,10,8),Y,u,.078,.012,{s:[1,1,.3],line:0})});
 return q.done()}
/* 先回空的，載好才長出來，載好會呼叫 done */
function nest(m,i,s=1,done){const k=nestNo(m,i),n=(m.works||[]).length,h=(.5+(n<8?0:Math.min(6,1+Math.floor((n-8)/4)))*.05)*s,o=new T.Group();o.scale.setScalar(h*.74);load(k).then(({g,b,m})=>{const e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;o.add(e);if(L&&NY_DECOR){const d=decor(b,k);o.add(d);o.children.forEach(c=>c.position.y+=.07)}if(done)done()}).catch(e=>console.warn('寵物窩沒載到',e));return o}
return{make,at,nest,nestName:(m,i)=>NN[nestNo(m,i)]}};
