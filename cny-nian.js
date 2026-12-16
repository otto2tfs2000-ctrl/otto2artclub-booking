/* 抓貔貅（過年版的「抓搗蛋老師」）。玩法、秒數、出現速度、扣分都照 park.html 的 gElf；12/28 走格子直接用這支。
   CnyNian.play(root,{sfx:(名字)=>{},gone:()=>false}) → Promise<分數|null>（null＝中途關掉） */
window.CnyNian=(()=>{
const K='#2b2320';
/* 冒出來的都是大熊自己畫的貔貅（12-16 從截圖去背，在 cny-art/；有原檔再換同名檔）。不要點的是鞭炮 */
const ART=n=>`cny-art/${n}.webp?v=20261216a`,UP=['fu','deng','ji','lan','yun','fa'].map(ART),PX=ART('lan'),
  BAD='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><path d="M60 22V146" stroke="#8a5a2a" stroke-width="5"/><g stroke="${K}" stroke-width="4" stroke-linejoin="round">${[0,1,2,3].map(i=>[-1,1].map(d=>`<path transform="translate(60 ${44+i*28}) rotate(${d*28})" d="M${d>0?3:-41} -11h38v22h-38Z" fill="${i%2?'#b8261a':'#e8452f'}"/><path transform="translate(60 ${44+i*28}) rotate(${d*28})" d="M${d>0?32:-41} -11h9v22h-9Z" fill="#ffd85e"/>`).join('')).join('')}</g><path d="M60 0l5 13 14-5-6 13 13 6-13 5 5 13-13-6-5 12-5-12-13 6 5-13-13-5 13-6-6-13 14 5Z" fill="#ffd85e" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/></svg>`);
/* 紅包袋口：貔貅從裡面冒出來 */
const BAG=`<svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true"><path d="M4 8H196V92Q196 106 182 106H18Q4 106 4 92Z" fill="#cf4034" stroke="${K}" stroke-width="5"/><path d="M4 8H196L112 58Q100 64 88 58Z" fill="#e0574a" stroke="#f3c95a" stroke-width="5" stroke-linejoin="round"/></svg><i></i>`;
const BOOM=`<svg viewBox="0 0 200 200">${[...Array(12)].map((_,k)=>{const a=k*Math.PI/6,q=(r,o)=>`${(100+Math.cos(a+o)*r).toFixed(1)} ${(100+Math.sin(a+o)*r).toFixed(1)}`;return`<path d="M${q(44,-.17)}L${q(k%2?76:94,0)}L${q(44,.17)}Z" fill="${['#ffd85e','#ff8a3c','#fff3d6'][k%3]}"/>`}).join('')}</svg>`;
const uri=v=>'data:image/svg+xml,'+encodeURIComponent(v);
/* 背景：暗紅錢幣＋盤長結連續花紋（大熊 12-16 選的樣式；他給的圖有別人的浮水印，所以自己重畫，錢幣中間用貔貅胸前的四角星） */
const TILE=(()=>{const A='#a14a3b',pt=(x,y)=>`M150 150A50 50 0 0 1 ${x} ${y}A50 50 0 0 1 150 150`;
  return`  <rect width="200" height="200" fill="#7c1719"/>
  <circle cx="50" cy="50" r="46" fill="${A}"/><path d="M50 10Q58 42 90 50Q58 58 50 90Q42 58 10 50Q42 42 50 10Z" fill="#8f1618" transform="rotate(45 50 50)"/>
  <g fill="none" stroke="${A}" stroke-width="2.6">${['0 0','-200 0','0 -200','-200 -200'].map(v=>`<path transform="translate(${v})" d="${pt(100,100)}${pt(200,100)}${pt(100,200)}${pt(200,200)}"/>`).join('')}</g>
  <g fill="none" stroke="${A}" stroke-width="4.2"><g transform="translate(150 50) rotate(45)"><rect x="-21" y="-12" width="42" height="10" rx="5"/><rect x="-21" y="2" width="42" height="10" rx="5"/><rect x="-12" y="-21" width="10" height="42" rx="5"/><rect x="2" y="-21" width="10" height="42" rx="5"/></g><circle cx="119" cy="50" r="5.5"/><circle cx="181" cy="50" r="5.5"/></g>
  <g fill="${A}">${[12,20,27,73,80,88].map((y,i)=>`<circle cx="150" cy="${y}" r="${[1.6,2.2,3][i<3?i:5-i]}"/>`).join('')}</g>
  <g fill="#8a4526" stroke="${A}" stroke-width="2">${[45,135,225,315].map(a=>`<path d="M50 150Q40 138 50 124Q60 138 50 150Z" transform="rotate(${a} 50 150)"/>`).join('')}</g>`})(),
  BG=`<svg class="nnbg" aria-hidden="true"><defs><pattern id="nnP" width="200" height="200" patternUnits="userSpaceOnUse" patternTransform="scale(.62)">${TILE}  </pattern><radialGradient id="nnV" cx=".5" cy=".5" r=".75"><stop offset=".35" stop-color="#3a0608" stop-opacity="0"/><stop offset="1" stop-color="#3a0608" stop-opacity=".6"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#nnP)"/><rect width="100%" height="100%" fill="url(#nnV)"/></svg>`;
if(!document.getElementById('nnCss'))document.head.insertAdjacentHTML('beforeend',`<style id="nnCss">
.nn{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;overflow:hidden;padding:calc(env(safe-area-inset-top,0px) + 62px) 14px calc(env(safe-area-inset-bottom,0px) + 18px);background:#7c1719;color:#fff3d6;font-family:"Huninn","PingFang TC","Microsoft JhengHei",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.nnbg{position:absolute;inset:0;width:100%;height:100%}
.nn>*:not(.nnbg){position:relative}
.nn>.nnst{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 9px);display:flex;gap:8px;font-size:17px}.nnst span{background:#fffaf2;color:${K};border:2.5px solid ${K};border-radius:99px;padding:4px 13px;box-shadow:0 3px 0 ${K}}.nnst b{font-weight:400;font-size:23px;color:#c23e32;font-variant-numeric:tabular-nums}
.nng{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,minmax(0,1fr));gap:6px;flex:1;min-height:0;width:calc(100% + 16px);max-width:700px;margin:-4px -8px -8px}
.nnh{position:relative;container-type:size;border:0;padding:0;background:none;clip-path:inset(0 -10%);cursor:pointer;-webkit-tap-highlight-color:transparent}
.nnh>img{position:absolute;left:50%;translate:-50% 0;width:min(112cqw,72cqh);height:78cqh;object-fit:contain;object-position:50% 100%;bottom:17%;transform:translateY(130%);transition:transform .12s;pointer-events:none}
.nnh.up>img{transform:none}.nnh.hit>img{transform:translateY(6%) rotate(-7deg);transition:none}
.nnh>svg{position:absolute;left:0;bottom:0;width:100%;height:34%}.nnh>i{position:absolute;left:50%;bottom:7%;width:min(24%,20cqh);aspect-ratio:1;transform:translateX(-50%);border-radius:50%;background:#ffd85e;border:2.5px solid ${K};box-shadow:inset 0 0 0 3px #f0b23e}
.nnb{position:absolute!important;width:44%;z-index:3;pointer-events:none;transform:translate(-50%,-50%);animation:nnb .38s ease-out forwards}@keyframes nnb{0%{scale:.3}60%{opacity:1}100%{scale:1.15;opacity:0}}
.nnp{position:absolute!important;z-index:4;pointer-events:none;font-size:40px;transform:translate(-50%,-50%);color:#ffe27a;-webkit-text-stroke:5px ${K};paint-order:stroke fill;animation:nnp .7s ease-out forwards}.nnp.bad{color:#ff9d8c}@keyframes nnp{100%{translate:0 -46px;opacity:0}}
@media (prefers-reduced-motion:reduce){.nnb{animation-name:nnf}@keyframes nnf{100%{opacity:0}}}
</style>`);
function play(root,{sfx=()=>{},gone=()=>false}={}){return new Promise(res=>{
    root.innerHTML=`<div class="nn">${BG}<div class="nnst"><span>抓到 <b id="nnS">0</b></span><span>剩 <b id="nnT">15</b> 秒</span></div><div class="nng">${Array.from({length:9},(_,i)=>`<button type="button" class="nnh" aria-label="紅包袋 ${i+1}"><img alt="" src="${UP[i%6]}">${BAG}</button>`).join('')}</div></div>`;
  const w=root.firstElementChild,hs=[...w.querySelectorAll('.nnh')],st=Array(9).fill(null),$=q=>w.querySelector(q);let score=0,left=15,done=false;
  const fx=(b,bad)=>{const r=b.getBoundingClientRect(),o=w.getBoundingClientRect(),x=r.left-o.left+r.width/2,y=r.top-o.top+r.height*.4;
    for(const[cl,h]of[bad?null:['nnb',BOOM],['nnp'+(bad?' bad':''),bad?'−2':'+1']].filter(Boolean)){const e=document.createElement('div');e.className=cl;e.innerHTML=h;e.style.left=x+'px';e.style.top=y+'px';w.append(e);setTimeout(()=>e.remove(),700)}};
  const show=()=>{if(done||gone())return;const free=st.map((v,i)=>v||hs[i].classList.contains('hit')?-1:i).filter(i=>i>=0);
    if(free.length){const i=free[Math.floor(Math.random()*free.length)],me={c:Math.random()<.2,k:Math.floor(Math.random()*6)};st[i]=me;hs[i].querySelector('img').src=me.c?BAD:UP[me.k];hs[i].classList.add('up');
      setTimeout(()=>{if(st[i]===me){st[i]=null;hs[i].classList.remove('up')}},Math.max(520,1000-(15-left)*30))}
    setTimeout(show,Math.max(330,700-(15-left)*25))};
  hs.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();const me=st[i];if(done||!me)return;score=Math.max(0,score+(me.c?-2:1));$('#nnS').textContent=score;st[i]=null;fx(b,me.c);sfx(me.c?'thunk':'pop');
    if(!me.c)b.classList.add('hit');setTimeout(()=>b.classList.remove('hit','up'),me.c?60:230)});
  Promise.all([...UP,BAD].map(u=>{const m=new Image();m.src=u;return m.decode().catch(()=>{})})).then(show); /* 圖先備好，第一隻才不會空白 */
  const tm=setInterval(()=>{if(gone()){done=true;clearInterval(tm);return res(null)}$('#nnT').textContent=--left;if(left<=0){done=true;clearInterval(tm);res(score)}},1000);
})}
return{play,art:ART,bad:BAD,pixiu:PX,BG,tile:uri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200">${TILE}</svg>`),
  gift:n=>n>=14?3:n>=9?2:n>=5?1:0}})();
