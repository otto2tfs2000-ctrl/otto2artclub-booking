/* 抓年獸（過年版的「抓搗蛋老師」）。玩法、秒數、出現速度、扣分都照 park.html 的 gElf；12/28 走格子直接用這支。
   CnyNian.play(root,{photos:[六張老師照片或空],sfx:(名字)=>{},gone:()=>false}) → Promise<分數|null>（null＝中途關掉） */
window.CnyNian=(()=>{
const K='#2b2320',esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`);
/* 六位老師：年獸裝毛色、鬃毛色、髮型、髮色、配件 */
const T=[['#d8483a','#f0a63c','bob','#3a2a24',''],['#2f8f95','#f3c95a','bun','#5b3a28','glass'],['#7a5bb0','#f2a0b4','short','#2b2320','beard'],
  ['#e58a2f','#4f9a6a','long','#7a4a2c','beret'],['#3f73b8','#f0b23e','curl','#3a2a24',''],['#d96a8c','#7cc0b4','short','#6a4a38','glass']];
const s=(d,f,w=4,x='')=>`<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const c=(x,y,r,f,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w?` stroke="${K}" stroke-width="${w}"`:''}/>`;
/* 臉洞裡的老師（沒放照片時）：中心 100,134 */
function face(i,hit){const[,,h,hc,ac]=T[i],ink=`fill="none" stroke="${K}" stroke-width="3.6" stroke-linecap="round"`;
  const hair={bob:`<path d="M52 150V118Q54 84 100 84T148 118V150H134V124Q110 120 98 106Q88 120 66 124V150Z"/>`,
    bun:`<path d="M54 130Q50 84 100 84T146 130Q136 112 118 104Q84 112 54 130Z"/>`,
    short:`<path d="M54 126Q52 84 100 84T146 126L136 114L124 118L114 106L100 116L88 106L78 118L66 114Z"/>`,
    long:`<path d="M50 180V120Q52 84 100 84T150 120V180H134V126Q116 116 108 102Q92 120 66 126V180Z"/>`,
    curl:`<g>${[[60,120,13],[68,104,14],[84,96,14],[101,94,14],[118,97,14],[133,106,14],[141,121,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`}[h];
  return`<rect x="46" y="82" width="108" height="104" fill="#ffe3c8"/><g fill="${hc}">${hair}</g>${c(72,150,8,'#f5a08c')}${c(128,150,8,'#f5a08c')}`+
    (hit?`<path d="M76 130l14 12M90 130l-14 12M110 130l14 12M124 130l-14 12" ${ink}/><ellipse cx="100" cy="159" rx="8" ry="9" fill="#8e2a20" stroke="${K}" stroke-width="3"/>`
        :`${c(83,137,5,K)}${c(117,137,5,K)}${c(84.6,135,1.7,'#fff')}${c(118.6,135,1.7,'#fff')}<path d="M86 153Q100 168 114 153Z" fill="#b8362c" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`)+
    (ac==='glass'?`<g fill="none" stroke="${K}" stroke-width="3.4"><circle cx="83" cy="137" r="13"/><circle cx="117" cy="137" r="13"/><path d="M96 136h8"/></g>`:'')+
    (ac==='beard'?`<path d="M78 152Q100 144 122 152Q124 176 100 178T78 152ZM88 156Q100 168 112 156Q100 150 88 156Z" fill="${hc}" fill-rule="evenodd"/>`:'')+
    (ac==='beret'?`<path d="M58 112Q60 84 106 84T146 106Q110 98 58 112Z" fill="#b8362c" stroke="${K}" stroke-width="3"/>`:'')}
/* 年獸裝：老師的臉從年獸嘴巴裡露出來，上下都有牙齒 */
function nian(i,photo,hit){const[b,m]=T[i],id=`nf${i}${hit?'h':''}`,
  mane=[...Array(13)].map((_,k)=>{const a=Math.PI*(.86+k*1.28/12);return c(100+Math.cos(a)*78,122+Math.sin(a)*74,20,m,4)}).join('');
  const horn='M58 46Q34 40 30 12Q46 8 54 20Q62 32 76 36Z',eye=x=>`<ellipse cx="${x}" cy="62" rx="15" ry="16" fill="#fff" stroke="${K}" stroke-width="4"/>`+(hit?`<path d="M${x-8} 62a8 8 0 1 1 8 8a4 4 0 1 1 0-8" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>`:c(x+(x<100?3:-3),64,7.5,K)+c(x+(x<100?5.5:-.5),61,2.6,'#fff'));
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><defs><clipPath id="${id}"><ellipse cx="100" cy="134" rx="47" ry="44"/></clipPath></defs>
  <path d="M44 236V190Q100 168 156 190V236Z" fill="${b}" stroke="${K}" stroke-width="4"/>${mane}
  <g id="h">${s(horn,'#f7d774')}<path d="M36 22l14-2M44 33l12-7" stroke="#c98f2c" stroke-width="3.4" stroke-linecap="round"/></g><g transform="matrix(-1 0 0 1 200 0)">${s(horn,'#f7d774')}<path d="M36 22l14-2M44 33l12-7" stroke="#c98f2c" stroke-width="3.4" stroke-linecap="round"/></g>
  ${s('M100 28Q162 30 164 104Q166 190 100 192T36 104Q38 30 100 28Z',b)}
  <path d="M50 78Q56 46 84 36" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>
  ${s('M100 24l8 14 14 2-9 11 2 14-15-6-15 6 2-14-9-11 14-2Z','#f7d774',3.4)}
  ${eye(70)}${eye(130)}
  ${s('M48 50Q56 32 70 42Q80 34 88 50Q68 46 48 50Z',m,3.4)}${s('M152 50Q144 32 130 42Q120 34 112 50Q132 46 152 50Z',m,3.4)}
  <g clip-path="url(#${id})">${photo?`<image href="${esc(photo)}" x="51" y="88" width="98" height="98" preserveAspectRatio="xMidYMid slice"/>`:face(i,hit)}
    <path d="M60 88l9 17 10-14ZM121 91l10 14 9-17ZM78 180l8-14 9 14ZM105 180l9-14 8 14Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/></g>
  <ellipse cx="100" cy="134" rx="47" ry="44" fill="none" stroke="${K}" stroke-width="5"/><ellipse cx="100" cy="134" rx="51.5" ry="48.5" fill="none" stroke="#fff3d6" stroke-width="4"/>
  ${s('M86 80Q100 70 114 80Q112 92 100 92T86 80Z','#f58f7a',3.4)}${c(95,82,2,K)}${c(105,82,2,K)}</svg>`}
/* 財神：不要點 */
const CAI=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><path d="M34 236Q36 180 100 176T166 236Z" fill="#d8483a" stroke="${K}" stroke-width="4"/>
  ${s('M54 70Q20 58 8 72Q8 88 26 86Q42 84 56 88Z','#f7d774')}${s('M146 70Q180 58 192 72Q192 88 174 86Q158 84 144 88Z','#f7d774')}
  <ellipse cx="100" cy="122" rx="56" ry="54" fill="#ffe3c8" stroke="${K}" stroke-width="4"/>
  ${s('M44 96V58Q46 16 100 14T156 58V96Q100 78 44 96Z','#c23e32')}${s('M44 96Q100 76 156 96V82Q100 62 44 82Z','#f7d774')}
  ${c(100,46,15,'#f7d774',4)}<path d="M100 36q2 8 10 10q-8 2-10 10q-2-8-10-10q8-2 10-10Z" fill="#c23e32"/>
  <path d="M70 122q8-10 16 0M114 122q8-10 16 0" fill="none" stroke="${K}" stroke-width="4.4" stroke-linecap="round"/>${c(64,138,9,'#f5a08c')}${c(136,138,9,'#f5a08c')}
  <path d="M86 152Q100 168 114 152Z" fill="#b8362c" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
  ${s('M100 144Q84 136 70 148Q58 158 50 150Q56 170 76 162Q92 156 100 146Q108 156 124 162Q144 170 150 150Q142 158 130 148Q116 136 100 144Z',K,0)}
  ${s('M60 196Q52 196 48 188Q56 224 100 224T152 188Q148 196 140 196Q128 198 124 192Q122 178 100 178T76 192Q72 198 60 196Z','#ffd85e')}<path d="M82 206Q100 212 118 206" fill="none" stroke="#fff6cf" stroke-width="5" stroke-linecap="round"/></svg>`;
/* 紅包袋口：年獸從裡面冒出來 */
const BAG=`<svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true"><path d="M4 8H196V92Q196 106 182 106H18Q4 106 4 92Z" fill="#cf4034" stroke="${K}" stroke-width="5"/><path d="M4 8H196L112 58Q100 64 88 58Z" fill="#e0574a" stroke="#f3c95a" stroke-width="5" stroke-linejoin="round"/></svg><i></i>`;
const BOOM=`<svg viewBox="0 0 200 200">${[...Array(12)].map((_,k)=>{const a=k*Math.PI/6,q=(r,o)=>`${(100+Math.cos(a+o)*r).toFixed(1)} ${(100+Math.sin(a+o)*r).toFixed(1)}`;return`<path d="M${q(44,-.17)}L${q(k%2?76:94,0)}L${q(44,.17)}Z" fill="${['#ffd85e','#ff8a3c','#fff3d6'][k%3]}"/>`}).join('')}</svg>`;
const uri=v=>'data:image/svg+xml,'+encodeURIComponent(v);
/* 背景：一個點亮的大燈籠（大熊 12-16：老街屋頂太亂、暗紅色那版太醜）。燈籠紙用淺的暖光色，紅包袋和年獸有黑框才清楚 */
const LAN=k=>`M${200-84*k} 128C${200-200*k} 152 ${200-226*k} 280 ${200-226*k} 420S${200-200*k} 688 ${200-84*k} 712H${200+84*k}C${200+200*k} 688 ${200+226*k} 560 ${200+226*k} 420S${200+200*k} 152 ${200+84*k} 128Z`,
  FLW=(x,y,r,o)=>`<g transform="translate(${x} ${y}) scale(${r})" opacity="${o}">${[0,72,144,216,288].map(a=>`<circle cx="0" cy="-12" r="9.5" transform="rotate(${a})" fill="#fff"/>`).join('')}<circle r="5" fill="#f2a65e"/></g>`,
  CAP=(y,f)=>`<g transform="translate(200 ${y}) scale(1 ${f})"><path d="M-104 0Q-104 -20 -86 -22H86Q104 -20 104 0V8H-104Z" fill="url(#nnK)"/><path d="M-70 -22Q-64 -42 -40 -42H40Q64 -42 70 -22Z" fill="#d9912f"/><path d="M-104 4${[...Array(8)].map(()=>'q13 26 26 0').join('')}Z" fill="#c8402f"/><path d="M-104 4H104" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>${[-65,-39,-13,13,39,65].map(x=>`<circle cx="${x}" cy="-9" r="4.5" fill="#fff0bf"/>`).join('')}</g>`;
const BG=`<svg class="nnbg" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <radialGradient id="nnL" gradientUnits="userSpaceOnUse" cx="200" cy="410" r="330"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#ffdda0"/><stop offset=".82" stop-color="#f9b070"/><stop offset="1" stop-color="#ee8757"/></radialGradient>
  <radialGradient id="nnG"><stop offset=".5" stop-color="#e0708f" stop-opacity=".7"/><stop offset="1" stop-color="#e0708f" stop-opacity="0"/></radialGradient>
  <linearGradient id="nnK" x1="0" x2="1"><stop offset="0" stop-color="#e0982f"/><stop offset=".45" stop-color="#ffdc7a"/><stop offset="1" stop-color="#d98c2c"/></linearGradient></defs>
  <ellipse cx="200" cy="420" rx="360" ry="450" fill="url(#nnG)"/><path d="M200 0V88" stroke="#ffd77a" stroke-width="6"/>
  <g stroke="#d8503c" stroke-width="9" stroke-linecap="round">${[-54,-36,-18,0,18,36,54].map(x=>`<path d="M${200+x} 748V${870-Math.abs(x)*.5}"/>`).join('')}</g>
  <path d="${LAN(1)}" fill="url(#nnL)"/>${[.8,.56,.28].map((k,i)=>`<path d="${LAN(k)}" fill="#fff" fill-opacity="${i%2?.0:.16}" stroke="#e58a4e" stroke-opacity=".38" stroke-width="2.5"/>`).join('')}
  ${FLW(60,345,1.5,.55)}${FLW(104,372,.9,.45)}${FLW(345,620,1.5,.5)}${FLW(302,646,.9,.4)}${CAP(124,1)}${CAP(716,-1)}</svg>`;
if(!document.getElementById('nnCss'))document.head.insertAdjacentHTML('beforeend',`<style id="nnCss">
.nn{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;overflow:hidden;padding:calc(env(safe-area-inset-top,0px) + 62px) 14px calc(env(safe-area-inset-bottom,0px) + 18px);background:linear-gradient(#2c2f74,#5a3880);color:#fff3d6;font-family:"Huninn","PingFang TC","Microsoft JhengHei",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.nnbg{position:absolute;inset:0;width:100%;height:100%}
.nn>*:not(.nnbg){position:relative}
.nn>.nnst{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 9px);display:flex;gap:8px;font-size:17px}.nnst span{background:#fffaf2;color:${K};border:2.5px solid ${K};border-radius:99px;padding:4px 13px;box-shadow:0 3px 0 ${K}}.nnst b{font-weight:400;font-size:23px;color:#c23e32;font-variant-numeric:tabular-nums}
.nng{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,minmax(0,1fr));gap:6px;flex:1;min-height:0;width:calc(100% + 16px);max-width:700px;margin:-4px -8px -8px}
.nnh{position:relative;container-type:size;border:0;padding:0;background:none;clip-path:inset(0 -10%);cursor:pointer;-webkit-tap-highlight-color:transparent}
.nnh>img{position:absolute;left:50%;translate:-50% 0;width:min(116cqw,62cqh);bottom:18%;transform:translateY(130%);transition:transform .12s;pointer-events:none}
.nnh.up>img{transform:none}.nnh.hit>img{transform:translateY(6%) rotate(-7deg);transition:none}
.nnh>svg{position:absolute;left:0;bottom:0;width:100%;height:34%}.nnh>i{position:absolute;left:50%;bottom:7%;width:min(24%,20cqh);aspect-ratio:1;transform:translateX(-50%);border-radius:50%;background:#ffd85e;border:2.5px solid ${K};box-shadow:inset 0 0 0 3px #f0b23e}
.nnb{position:absolute!important;width:44%;z-index:3;pointer-events:none;transform:translate(-50%,-50%);animation:nnb .38s ease-out forwards}@keyframes nnb{0%{scale:.3}60%{opacity:1}100%{scale:1.15;opacity:0}}
.nnp{position:absolute!important;z-index:4;pointer-events:none;font-size:40px;transform:translate(-50%,-50%);color:#ffe27a;-webkit-text-stroke:5px ${K};paint-order:stroke fill;animation:nnp .7s ease-out forwards}.nnp.bad{color:#ff9d8c}@keyframes nnp{100%{translate:0 -46px;opacity:0}}
@media (prefers-reduced-motion:reduce){.nnb{animation-name:nnf}@keyframes nnf{100%{opacity:0}}}
</style>`);
function play(root,{photos=[],sfx=()=>{},gone=()=>false}={}){return new Promise(res=>{
  const up=T.map((_,i)=>uri(nian(i,photos[i]))),hit=T.map((_,i)=>uri(nian(i,photos[i],1))),cai=uri(CAI);
  root.innerHTML=`<div class="nn">${BG}<div class="nnst"><span>抓到 <b id="nnS">0</b></span><span>剩 <b id="nnT">15</b> 秒</span></div><div class="nng">${Array.from({length:9},(_,i)=>`<button type="button" class="nnh" aria-label="紅包袋 ${i+1}"><img alt="" src="${up[i%6]}">${BAG}</button>`).join('')}</div></div>`;
  const w=root.firstElementChild,hs=[...w.querySelectorAll('.nnh')],st=Array(9).fill(null),$=q=>w.querySelector(q);let score=0,left=15,done=false;
  const fx=(b,bad)=>{const r=b.getBoundingClientRect(),o=w.getBoundingClientRect(),x=r.left-o.left+r.width/2,y=r.top-o.top+r.height*.4;
    for(const[cl,h]of[bad?null:['nnb',BOOM],['nnp'+(bad?' bad':''),bad?'−2':'+1']].filter(Boolean)){const e=document.createElement('div');e.className=cl;e.innerHTML=h;e.style.left=x+'px';e.style.top=y+'px';w.append(e);setTimeout(()=>e.remove(),700)}};
  const show=()=>{if(done||gone())return;const free=st.map((v,i)=>v||hs[i].classList.contains('hit')?-1:i).filter(i=>i>=0);
    if(free.length){const i=free[Math.floor(Math.random()*free.length)],me={c:Math.random()<.2,k:Math.floor(Math.random()*6)};st[i]=me;hs[i].querySelector('img').src=me.c?cai:up[me.k];hs[i].classList.add('up');
      setTimeout(()=>{if(st[i]===me){st[i]=null;hs[i].classList.remove('up')}},Math.max(520,1000-(15-left)*30))}
    setTimeout(show,Math.max(330,700-(15-left)*25))};
  hs.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();const me=st[i];if(done||!me)return;score=Math.max(0,score+(me.c?-2:1));$('#nnS').textContent=score;st[i]=null;fx(b,me.c);sfx(me.c?'thunk':'pop');
    if(!me.c){b.querySelector('img').src=hit[me.k];b.classList.add('hit')}setTimeout(()=>b.classList.remove('hit','up'),me.c?60:230)});
  Promise.all([...up,...hit,cai].map(u=>{const m=new Image();m.src=u;return m.decode().catch(()=>{})})).then(show); /* 圖先備好，第一隻才不會空白 */
  const tm=setInterval(()=>{if(gone()){done=true;clearInterval(tm);return res(null)}$('#nnT').textContent=--left;if(left<=0){done=true;clearInterval(tm);res(score)}},1000);
})}
return{play,pic:(i,p,h)=>uri(nian(i,p,h)),cai:uri(CAI),BG,
  gift:n=>n>=14?3:n>=9?2:n>=5?1:0}})();
