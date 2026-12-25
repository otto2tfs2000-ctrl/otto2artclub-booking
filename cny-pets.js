/* 會員在作品小屋養的天竺鼠、青蛙，帶進過年小鎮和「我的小島」（2026-12-25 大熊）。造型、裝扮都用 petlife.js 同一套。
   一隻牠原本有幾十個零件，這裡合成一塊再畫，手機才跑得動。
   用法：const p=CnyPets(THREE); p.make('pet'|'frog',資料) → Group；p.list(全部小屋) → 每間小屋今天看得到誰 */
window.CnyPets=T=>{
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
/* 寵物窩：大熊畫的 12 間藝術家紙箱屋（houses/nest0～11.webp，會員在作品小屋挑的）。沒挑過的照小屋順序給一間；作品越多窩越大 */
const NA=[384/265,384/283,384/281,384/299,384/300,384/296,384/286,384/301,384/282,384/305,384/298,384/287],NN=['梵谷','莫內','達利','克林姆','米羅','卡蘿','達文西','畢卡索','林布蘭','草間彌生','馬格利特','葛飾北齋'],
 nestNo=(m,i)=>Number.isInteger(m.pet.nest)&&m.pet.nest>=0&&m.pet.nest<12?m.pet.nest:i%12;
function nest(m,i,s=1){const k=nestNo(m,i),n=(m.works||[]).length,h=(.5+(n<8?0:Math.min(6,1+Math.floor((n-8)/4)))*.05)*s,o=new T.Sprite(new T.SpriteMaterial({map:new T.TextureLoader().load(`houses/nest${k}.webp?v=20261029a`),transparent:true,alphaTest:.35}));o.center.set(.5,.04);o.scale.set(h*NA[k],h,1);return o}
return{make,at,nest,nestName:(m,i)=>NN[nestNo(m,i)]}};
