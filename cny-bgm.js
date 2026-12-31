/* 過年小鎮場景音樂（2026-12-27 大熊）：五首原創，cny-bgm/ 裡的 m4a。由 cny-nav.js 帶進每一頁，不用一頁一頁加。
   town 小鎮地圖、我的小島、花園、房間、資產｜street 老街、開好運｜sky 天宮｜fire 放煙火（日式，12-31；施放時另外播 fire-show，由 cny-fire.js 管）｜play 遊戲島、打磚頭和小遊戲｜run 貔貅跳跳
   換頁時同一首會接著播；第一次點畫面才下載（約 1MB）；開關記在 otto2-cny-music（0＝關，賽車也看這個）。
   吉祥物島、萬神殿、選品館有自己的配樂（bgm.js），這裡不管。
   換曲：CnyBgm.scene('run')。檔案前後各多 0.25 秒，循環點設在裡面，各家瀏覽器解碼差幾毫秒也接得平 */
(()=>{if(window.CnyBgm)return;
const P=location.pathname,FIRST=/cny-28|my-island|garden|newyear-room|cny-assets/.test(P)?'town':/gacha-cny|cny-lotto/.test(P)?'street':/cny-fire/.test(P)?'fire':/cny-sky/.test(P)?'sky':/cny-games/.test(P)?'play':'';if(!FIRST)return;
const DIR=new URL('cny-bgm/',document.currentScript.src).href,LEN={town:75.78948,street:68.57143,sky:68.57143,run:68.57143,play:64,fire:32},PAD=.25,VOL=/cny-fire/.test(P)?.36:.5,FIRE=/cny-fire/.test(P),KEY=FIRE?'otto2-fire-music':'otto2-cny-music',POS='otto2-cny-music-pos';
/* 放煙火：每次進來聲音都是開的，別頁關過也一樣；在這頁關掉只管這一次（12-31 大熊） */if(FIRE)try{localStorage.removeItem(KEY)}catch(e){}
let on=true;try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
let quiet=false,ac=null,want=FIRST,cur=null,seq=0,touched=false;
const buf={};   /* 只留正在播的那首，手機記憶體才夠 */
const pend={};   /* 同一首只抓一次：還在載的時候一直點，不會重抓重解 */
const load=k=>buf[k]?Promise.resolve(buf[k]):pend[k]=pend[k]||grab(k).finally(()=>{delete pend[k]});
const grab=async k=>{const r=await fetch(DIR+k+'.m4a?v='+(k==='fire'?2:1));if(!r.ok)throw Error(r.status);const a=await r.arrayBuffer();
  /* 解成 32k：音樂聽不出差別，記憶體省三成 */
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let d;try{d=new O(2,1,32000)}catch(e){d=ac}
  const b=await new Promise((ok,no)=>{const p=d.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)});if(k===want){for(const x in buf)delete buf[x];buf[k]=b}return b};
const at=()=>cur?(cur.off+ac.currentTime-cur.t)%LEN[cur.k]:0;
const keep=()=>{if(cur&&ac)try{sessionStorage.setItem(POS,JSON.stringify([cur.k,at(),Date.now()]))}catch(e){}};
const drop=(s=.8)=>{const c=cur;cur=null;if(!c)return;const t=ac.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+s);try{c.s.stop(t+s+.05)}catch(e){}};
async function go(){
  if(!on||document.hidden||!ac||ac.state!=='running')return;
  if(cur&&cur.k===want)return;
  const k=want,n=++seq;let b;try{b=await load(k)}catch(e){console.warn('場景音樂沒載到',k,e);return}
  if(n!==seq||!on||k!==want||document.hidden||cur&&cur.k===k)return;
  let off=0;try{const[p,o,d]=JSON.parse(sessionStorage.getItem(POS))||[];if(p===k&&Date.now()-d<2e4)off=o%LEN[k]||0;sessionStorage.removeItem(POS)}catch(e){}
  drop();const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.05;s.buffer=b;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+LEN[k];
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(quiet?0:VOL,t+(FIRE?.15:1.2));s.connect(g).connect(ac.destination);s.start(t,PAD+off);cur={k,s,g,t,off}}
/* iPhone 只認 touchend、click；每一頁都要點一下才解得開聲音 */
const wake=()=>{if(!on)return;touched=true;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='running')go();else{const p=ac.resume();if(p&&p.then)p.then(go,()=>{})}}catch(e){}};
['touchend','click','keydown'].forEach(v=>addEventListener(v,wake,{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){keep();ac.suspend().catch(()=>{})}else back()});
addEventListener('pagehide',keep);
/* 切回來、按上一頁回來：別頁可能已經把音樂關掉，重看一次開關 */
const back=()=>{try{const v=localStorage.getItem(KEY)!=='0';if(v!==on){on=v;look()}}catch(e){}if(!ac)return;if(on)ac.resume().then(go,()=>{});else{seq++;ac.resume().then(()=>drop(.05),()=>{})}};
addEventListener('pageshow',e=>{if(e.persisted)back()});
/* 開關：右上角「資產」下面一顆 */
const b=document.createElement('button'),st=document.createElement('style');b.type='button';b.id='cnyMu';
const I=x=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17V5.500l10-2V15"/><circle cx="6.500" cy="17" r="2.500" fill="currentColor"/><circle cx="16.500" cy="15" r="2.500" fill="currentColor"/>${x?'':'<path d="M3 3l18 18" stroke="#ff8f7a" stroke-width="2.600"/>'}</svg>`;
const look=()=>{b.innerHTML=I(on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'音樂開著，按一下關掉':'音樂關著，按一下打開');b.style.opacity=on?1:.75};look();
b.onclick=e=>{e.stopPropagation();on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch(x){}look();if(on)wake();else{seq++;if(ac)drop(.25)}};
st.textContent=`#cnyMu{position:fixed;right:10px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 42px);z-index:5;box-sizing:border-box;width:38px;height:38px;padding:0;display:grid;place-items:center;border-radius:50%;border:1.5px solid #c9a24f;background:#1e2b4f;color:#f4e4b8;box-shadow:0 2px 8px rgba(29,42,68,.25);cursor:pointer;touch-action:manipulation}${/my-island/.test(P)?'#cnyMu{margin-top:26px}':''}/* 過年紅包的按鈕也在右上角時，往下讓 */body:has(#nyBag) #cnyMu{margin-top:94px}/* 遊戲中：排到「不玩了」左邊，不蓋到牌和洞 */body:has(#x:not([hidden])) #cnyMu{top:calc(env(safe-area-inset-top,0px) + 14px);right:96px;width:34px;height:34px}#cnyMu:focus-visible{outline:2px solid #f4e4b8;outline-offset:2px}`;
document.head.append(st);document.body.append(b);
window.CnyBgm={/* 頁面自己放配樂時，場景音樂先安靜 */hush(v){quiet=!!v;if(!cur||!ac)return;const t=ac.currentTime,p=cur.g.gain;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(quiet?0:VOL,t+(quiet?.35:1.5))},scene(k){if(!LEN[k]||k===want)return;want=k;seq++;go()},get state(){return{on,want,playing:cur&&cur.k,at:cur?at():0,ctx:ac&&ac.state}}};
/* Chrome 有時不用點就准播；准了才下載 */
try{if(on&&navigator.userActivation&&navigator.userActivation.hasBeenActive)wake()}catch(e){}
})();
