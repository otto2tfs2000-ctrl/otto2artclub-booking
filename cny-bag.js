/* 過年小島的「背包」：有哪些擺設、怎麼拿到。小島、扭蛋台（小鎮）、小遊戲三頁共用，不需要 3D。
   財神爺送的已經由伺服器決定、存在雲端（cloud）；shortcut: 其他來源還記在這支手機（have），之後一樣一樣搬上去 */
window.CnyBag=(()=>{const KEY='otto2_cny_gifts',START=['hill1','lamp','orange','bed','bench','sheep'],   /* 一開始就有：小山丘＋大熊 12-16 選的五樣 */
 GAME={jump:['lionh','貔貅跳跳'],stack:['drum','貔貅疊疊樂'],nian:['fire','抓貔貅'],catch:['gold','接發財旺'],memo:['coin','貔貅對對碰'],simon:['lstring','記燈籠'],stairs:['fwk','小熊下樓梯'],mix:['easel','調色挑戰'],hue:['peony','眼力辨色']},
 BOSS={cloth:['g_cloth1','g_cloth2','g_cloth3'],tea:['g_tea1','g_tea2','g_tea3'],lantern:['g_lan1','g_lan2','g_lan3'],candy:['g_candy1','g_candy2','g_candy3']};
const today=()=>new Date().toLocaleDateString('sv');
function raw(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}o=o||{};o.have=o.have||{};o.day=o.day||{};if(!o.start){START.forEach(i=>o.have[i]=(o.have[i]||0)+1);o.start=1}return o}
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}};
/* 拿到一個；who 有給的話，同一個 who 一天只給一次 */
function gain(id,who){const o=raw();if(who&&o.day[who]===today())return null;o.have[id]=(o.have[id]||0)+1;if(who)o.day[who]=today();return put(o)?id:null}
/* 畫面看到的＝這支手機的＋雲端的 */
function get(){const o=raw(),c=o.cloud||{};for(const i in c)o.have[i]=(o.have[i]||0)+c[i];return o}
function setCloud(have){const o=raw(),c={...have};START.forEach(i=>{c[i]=(c[i]||0)-1});o.cloud=Object.fromEntries(Object.entries(c).filter(e=>e[1]>0));put(o)}   /* 一開始就有的六樣手機那份已經算過 */
/* 連雲端：身分從預約頁帶過來（跟走格子同一把）；網址有 ?login=1 時自己登入 LINE。沒登入就照舊當試玩 */
const TK='otto2-liff-tk',tok=()=>{try{return sessionStorage.getItem(TK)||''}catch(e){return ''}};
async function call(path,body){const r=await fetch('https://otto2-notify-production.up.railway.app'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accessToken:tok(),...body})}),j=await r.json().catch(()=>null);
  if(!j||!j.ok){if(j&&j.code==='BAD_TOKEN')try{sessionStorage.removeItem(TK)}catch(e){}throw Object.assign(Error(j&&j.error||'網路不太穩，請再試一次'),{code:j&&j.code})}if(j.have)setCloud(j.have);return j}
async function login(){if(tok()||!/[?&]login=1/.test(location.search))return;
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://static.line-scdn.net/liff/edge/2/sdk.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  await liff.init({liffId:'2010906803-FMDYktUN'});if(!liff.isLoggedIn()){liff.login({redirectUri:location.href});await new Promise(()=>{})}sessionStorage.setItem(TK,liff.getAccessToken()||'')}
/* 有登入回 {status,sim,god…}，沒登入或還沒開放回 null */
const sync=()=>login().then(()=>tok()?call('/cny/state'):null).then(j=>j&&(j.sim||j.status!=='soon')?j:null).catch(e=>{console.warn('過年雲端沒連上',e);return null});
const boss=who=>{const h=get().have;return gain([...BOSS[who]].sort((a,b)=>(h[a]||0)-(h[b]||0))[0],who)};   /* 先送還沒有的 */
const SKY=['sky1','sky2','sky3','sky4'],sky=()=>{const h=get().have;return gain([...SKY].sort((a,b)=>(h[a]||0)-(h[b]||0))[0])};   /* 天宮走完一圈 */
const game=k=>GAME[k]?gain(GAME[k][0],'game_'+k):null;
/* 怎麼拿到：start 一開始就有｜game 玩遊戲｜boss 老闆送｜gacha 扭蛋｜sky 天宮走一圈 */
const how=id=>{if(START.includes(id))return{t:'start'};if(SKY.includes(id))return{t:'sky'};const g=Object.keys(GAME).find(k=>GAME[k][0]===id);return g?{t:'game',k:g,n:GAME[g][1]}:Object.values(BOSS).some(a=>a.includes(id))?{t:'boss'}:{t:'gacha'}};
return{get,gain,call,sync,boss,game,sky,SKY,how,today,BOSS,GAME,START}})();
