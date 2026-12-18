/* 花信深處（原名過年花園，12-18 大熊）：1/1 開種、初五～初七開花、3 月底前用開的花換小禮物。
   每澆一天就長高一點；隔兩天沒澆葉子變黃、四天沒澆會掉葉子；再澆回來兩天內恢復。不會死。
   sz＝整盆放大縮小（盆子太大的）；rim＝盆口高度（葉子比盆子寬的，自動量會量錯，用小苗那一階量好填進來）
   n＝澆了幾天（一天只算一次，登入的人日期以伺服器為準）；stage＝[第幾天換模型, 說明]
   12-19 大熊：澆水只有一種——花信深處和我的小島是同一盆、同一次，所以規則和模型都放這裡，兩頁共用 */
window.CnyGarden=(()=>{
const PLANTS={
  narc:{nm:'水仙',from:'2027-01-01',need:36,glb:'garden/narc-',stage:[[0,'球根睡得正香'],[6,'冒出綠葉子了'],[17,'花苞冒出來了'],[30,'開花了']]},
  orchid:{nm:'蝴蝶蘭',from:'2027-01-15',need:24,glb:'garden/orchid-',rim:.56,stage:[[0,'小苗剛冒出來'],[5,'葉子又厚又亮'],[12,'抽出花梗、長花苞了'],[20,'開花了']]},
  baosui:{nm:'報歲蘭',from:'2027-02-01',need:12,glb:'garden/baosui-',sz:.55,rim:1.58,stage:[[0,'小苗剛冒出來'],[3,'蘭葉長長了'],[6,'花苞冒出來了'],[10,'開花了，好香']]},
  gui:{nm:'桂花',from:'2027-02-01',need:12,glb:'garden/gui-',rim:.74,stage:[[0,'小樹苗剛種下'],[3,'長成小樹了'],[6,'花苞藏在葉子裡'],[10,'開滿桂花了']]}},
 KEY='otto2-garden',today=CnyBag.today;
const stageOf=(P,n)=>P.stage.filter(s=>n>=s[0]).length-1;
/* 這個階段長到幾成（0～1）：同一個模型每天長高一點 */
const growOf=(P,n)=>{const i=stageOf(P,n),a=P.stage[i][0],b=(P.stage[i+1]||[P.need])[0];return b>a?Math.min(1,(n-a)/(b-a)):1};
/* 錯過幾天沒澆（今天還沒澆不算錯過） */
const daysOff=(s,t)=>s&&s.last?Math.max(0,Math.round((Date.parse(t)-Date.parse(s.last))/864e5)-1):0;
/* 黃了幾成：現在隔了幾天沒澆；剛澆回來的話，上次的黃兩天內慢慢退 */
const sadOf=(s,t)=>{if(!s||!s.last)return 0;const off=daysOff(s,t),f=g=>g<2?0:Math.min(1,(g-1)/4);return Math.max(f(off),f(s.gap||0)*Math.max(0,1-(Date.parse(t)-Date.parse(s.last))/864e5/2))};
const flowersOf=(P,n)=>n<P.stage[P.stage.length-1][0]?0:Math.min(12,3+n-P.stage[P.stage.length-1][0]);
console.assert(stageOf(PLANTS.narc,0)===0&&stageOf(PLANTS.narc,6)===1&&stageOf(PLANTS.narc,36)===3&&growOf(PLANTS.narc,36)===1&&sadOf({last:'2027-01-01',gap:0},'2027-01-02')===0&&sadOf({last:'2027-01-01'},'2027-01-03')===0&&sadOf({last:'2027-01-01'},'2027-01-06')===.75&&sadOf({last:'2027-01-06',gap:5},'2027-01-06')===1&&sadOf({last:'2027-01-06',gap:5},'2027-01-08')===0&&flowersOf(PLANTS.narc,31)===4,'花園算錯');
const local=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const open=(cloud,k)=>!(cloud&&!cloud.sim&&today()<PLANTS[k].from);   /* 試玩、測試的人每盆都能先種 */
/* 澆一盆，回 {s:這盆現在的樣子, gard}；登入的記在伺服器，試玩記在手機 */
async function water(cloud,k){if(cloud)return CnyBag.call('/cny/garden',{plant:k});
  const t=today(),o=local(),s=o[k]||{n:0};if(s.last===t)throw Error('今天澆過了，明天再來');
  o[k]={...s,n:(s.n||0)+1,last:t,gap:s.last?Math.max(0,daysOff(s,t)-1):0};localStorage.setItem(KEY,JSON.stringify(o));return{s:o[k]}}
let L=null;const cache={};
function loader(){if(!L){L=new THREE.GLTFLoader();const dr=new THREE.DRACOLoader();dr.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/');L.setDRACOLoader(dr)}return L}
/* 讀進來的模型：量好高度，記下每個點原本的位置；盆子以上（rim）的點才會被拉高、彎下 */
function load(url,sz=1){return cache[url]||(cache[url]=new Promise((ok,no)=>loader().load(url,g=>{const o=g.scene;o.updateMatrixWorld(true);
  /* 每個階段的模型大小不一樣：用盆底的寬度對齊，盆子才會一樣大 */
  const b=new THREE.Box3().setFromObject(o),v=new THREE.Vector3(),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,w=b.max.x-b.min.x;let r0=0;
  o.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.y<b.min.y+w*.06)r0=Math.max(r0,Math.hypot(v.x-cx,v.z-cz))}});
  const s=.5/r0*sz;o.scale.setScalar(s);o.position.set(-cx*s,-b.min.y*s,-cz*s);o.updateMatrixWorld(true);
  const H=new THREE.Box3().setFromObject(o).max.y,parts=[];
  o.traverse(m=>{if(!m.isMesh)return;m.geometry=m.geometry.clone();const p=m.geometry.attributes.position;parts.push({m,p,o:p.array.slice()});
    m.material=m.material.clone();m.material.onBeforeCompile=sh=>{sh.uniforms.sad={value:m.userData.sad||0};sh.uniforms.rimY={value:m.userData.rimY??-1e9};m.userData.sh=sh;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvY=position.y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float sad;uniform float rimY;varying float vY;').replace('#include <map_fragment>',`#include <map_fragment>
  float gr=diffuseColor.g-max(diffuseColor.r,diffuseColor.b);   // 只有盆口以上綠色的葉子會變黃，花和盆子（青瓷盆也是綠的）不變
  if(gr>0.02&&vY>rimY) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.56,0.22)*(0.6+diffuseColor.g),sad*smoothstep(0.02,0.12,gr));`)}});
  ok({o,parts,H,rim:null})},null,no)))}
/* 盆口高度：從下往上，最寬那一圈（盆子）結束的地方 */
function rimOf(M){const ys=[],v=new THREE.Vector3(),c=M.o.position;M.parts.forEach(({m,o})=>{for(let i=0;i<o.length;i+=3){v.set(o[i],o[i+1],o[i+2]).applyMatrix4(m.matrixWorld);ys.push([v.y,Math.hypot(v.x,v.z)])}});
  const N=40,top=M.H,w=Array(N).fill(0);ys.forEach(([y,r])=>{const k=Math.min(N-1,Math.max(0,y/top*N|0));if(r>w[k])w[k]=r});
  let i=w.indexOf(Math.max(...w.slice(0,N/2)));while(i<N-1&&w[i+1]>w[i]*.82)i++;return(i+1)/N*top}
/* k＝長高的比例；sad＝黃的程度（越黃越往下垂） */
function shape(M,k,sad){if(M.rim==null)M.rim=rimOf(M);M.parts.forEach(({m,p,o})=>{const inv=m.matrixWorld.clone().invert(),rim=new THREE.Vector3(0,M.rim,0).applyMatrix4(inv).y,top=new THREE.Vector3(0,M.H,0).applyMatrix4(inv).y,a=p.array;
  for(let i=0;i<o.length;i+=3){const y=o[i+1];if(y<=rim){a[i]=o[i];a[i+1]=y;a[i+2]=o[i+2];continue}const h=(y-rim)*k,f=h/(top-rim||1);
    a[i+1]=rim+h*(1-.22*sad*f);a[i]=o[i]*(1+.35*sad*f*f);a[i+2]=o[i+2]*(1+.35*sad*f*f)}
  p.needsUpdate=true;m.geometry.computeBoundingSphere();m.userData.sad=sad;m.userData.rimY=rim;if(m.userData.sh){m.userData.sh.uniforms.sad.value=sad;m.userData.sh.uniforms.rimY.value=rim}})}
/* 這盆今天的樣子（已經長高、變黃好的模型） */
async function pot(k,s){const P=PLANTS[k],n=s&&s.n||0,sz=P.sz||1,M=await load(P.glb+(stageOf(P,n)+1)+'.glb',sz);if(P.rim)M.rim=P.rim*sz;shape(M,.72+.28*growOf(P,n),sadOf(s,today()));return M}
return{PLANTS,KEY,stageOf,daysOff,sadOf,flowersOf,local,open,water,pot}})();
