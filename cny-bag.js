/* 過年小島的「背包」：有哪些擺設、怎麼拿到。小島、扭蛋台（小鎮）、小遊戲三頁共用，不需要 3D。
   登入的人：全部由伺服器決定、存在雲端（cloud）。沒登入（試玩）：記在這支手機（have），不會帶進雲端 */
window.CnyBag=(()=>{const KEY='otto2_cny_gifts',START=['hill1','lamp','orange','bed','bench','sheep'],   /* 一開始就有：小山丘＋大熊 12-16 選的五樣 */
 GAME={jump:['lionh','貔貅跳跳'],stack:['drum','貔貅疊疊樂'],nian:['fire','抓貔貅'],catch:['gold','接發財旺'],memo:['coin','貔貅對對碰'],simon:['lstring','記燈籠'],stairs:['fwk','小熊下樓梯'],mix:['easel','調色挑戰'],hue:['peony','眼力辨色'],mj:['mjt','麻將發財旺'],lot:['lotb','開運籤'],riddle:['ridl','猜燈謎']},
 BOSS={cloth:['g_cloth1','g_cloth2','g_cloth3'],tea:['g_tea1','g_tea2','g_tea3'],lantern:['g_lan1','g_lan2','g_lan3'],candy:['g_candy1','g_candy2','g_candy3'],find:['gold','fire','coin','lionh']};
const today=()=>new Date().toLocaleDateString('sv');
function raw(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}o=o||{};o.have=o.have||{};o.day=o.day||{};if(!o.start){START.forEach(i=>o.have[i]=(o.have[i]||0)+1);o.start=1}return o}
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}};
/* 拿到一個；who 有給的話，同一個 who 一天只給一次 */
function gain(id,who){const o=raw();if(who&&o.day[who]===today())return null;o.have[id]=(o.have[id]||0)+1;if(who)o.day[who]=today();return put(o)?id:null}
/* 連上雲端後只看雲端的，試玩拿到的不混進來 */
function get(){const o=raw();if(tok()&&o.cloud)o.have={...o.cloud};return o}
function setCloud(have){const o=raw();o.cloud=have;put(o)}
/* 連雲端：身分從預約頁帶過來（跟走格子同一把）；網址有 ?login=1 時、或 12/28 開始後，自己登入 LINE。沒登入就照舊當試玩 */
const LIVE=()=>Date.now()>=Date.parse('2026-12-28T00:00:00+08:00');
const TK='otto2-liff-tk',tok=()=>{try{return sessionStorage.getItem(TK)||''}catch(e){return ''}};
async function call(path,body){const r=await fetch('https://otto2-notify-production.up.railway.app'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accessToken:tok(),...body})}),j=await r.json().catch(()=>null);
  if(!j||!j.ok){if(j&&j.code==='BAD_TOKEN')try{sessionStorage.removeItem(TK)}catch(e){}throw Object.assign(Error(j&&j.error||'網路不太穩，請再試一次'),{code:j&&j.code})}if(j.have)setCloud(j.have);return j}
async function login(){if(tok()||!LIVE()&&!/[?&]login=1/.test(location.search))return;
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://static.line-scdn.net/liff/edge/2/sdk.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  await liff.init({liffId:'2010906803-FMDYktUN'});if(!liff.isLoggedIn()){liff.login({redirectUri:location.href});await new Promise(()=>{})}sessionStorage.setItem(TK,liff.getAccessToken()||'')}
/* 第一次來的人要先留電話，獎品才知道要給誰；按「先逛逛」就當試玩 */
const askPhone=guess=>new Promise(ok=>{const d=document.createElement('dialog');d.style.cssText='border:0;border-radius:20px;padding:22px 20px;width:min(330px,88vw);background:#fbf6ec;color:#3b2a20;font:16px/1.55 "PingFang TC","Noto Sans TC",sans-serif;text-align:center';
  d.innerHTML='<form method="dialog"><b style="font-size:20px;color:#1d2a44">先留一下手機號碼</b><p style="margin:6px 0 12px">拿到的獎品才會存到你的帳上</p><input type="tel" inputmode="numeric" autocomplete="tel" aria-label="手機號碼" placeholder="09 開頭 10 碼" style="width:100%;box-sizing:border-box;font:700 20px sans-serif;text-align:center;padding:10px;border:2px solid #d9a545;border-radius:12px;background:#fff;color:#3b2a20"><p role="alert" style="margin:8px 0 0;color:#b3261e;min-height:1.5em"></p><button type="submit" style="width:100%;min-height:48px;border:0;border-radius:14px;background:#c4553b;color:#fff;font:700 17px sans-serif">好了</button><button type="button" style="width:100%;min-height:44px;border:0;background:none;color:#6b5a48;font:16px sans-serif">先逛逛</button></form>';
  const i=d.querySelector('input'),m=d.querySelector('[role=alert]'),[go,no]=d.querySelectorAll('button'),end=v=>{d.close();d.remove();ok(v)};i.value=guess||'';no.onclick=()=>end(null);let sure='';i.oninput=()=>{sure='';m.textContent='';go.textContent='好了'};   /* sure：會員名單對不到、客人看過要用的那支 */
  d.oncancel=e=>{e.preventDefault();end(null)};
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();go.disabled=true;m.textContent='';try{const j=await call('/cny/state',{phone:i.value,ask:1,phoneOk:sure});if(!j.needPhone)return end(j);m.textContent='請輸入手機號碼'}catch(x){if(x.code==='PHONE_CHECK'){sure=i.value;m.textContent='這支號碼還不是會員，再看一眼有沒有打錯。號碼沒錯就再按一次。';go.textContent='號碼沒錯'}else m.textContent=x.message}go.disabled=false};document.body.append(d);d.showModal()});
/* 有登入回 {status,sim,god…}；沒登入、還沒開放、不留電話回 null（試玩）；連不上回 {err}，點了會告訴他原因，不會假裝送出 */
const sync=()=>login().then(()=>tok()?call('/cny/state'):null).then(j=>j&&j.needPhone?askPhone(j.guess):j).then(j=>j&&(j.sim||j.status!=='soon')?j:null).catch(e=>{console.warn('過年雲端沒連上',e);return{err:e.message}});
/* 試玩的肥料：一開始送 3 包，扭蛋、小遊戲兩成機率多一包；登入的由伺服器發（後台「花園」分頁） */
const fert=(d=0)=>{const o=raw();o.fert=Math.max(0,(o.fert??3)+d);if(d)put(o);return o.fert},tryFert=()=>Math.random()<.2?(fert(1),1):0;
const boss=who=>{const h=get().have;return gain([...BOSS[who]].sort((a,b)=>(h[a]||0)-(h[b]||0))[0],who)};   /* 先送還沒有的 */
const SKY=['sky1','sky2','sky3','sky4'],sky=()=>{const h=get().have;return gain([...SKY].sort((a,b)=>(h[a]||0)-(h[b]||0))[0])};   /* 天宮走完一圈 */
const game=k=>GAME[k]?gain(GAME[k][0],'game_'+k):null;
/* 怎麼拿到：start 一開始就有｜game 玩遊戲｜boss 老闆送｜gacha 扭蛋｜sky 天宮走一圈 */
const how=id=>{if(START.includes(id))return{t:'start'};if(SKY.includes(id))return{t:'sky'};const g=Object.keys(GAME).find(k=>GAME[k][0]===id);return g?{t:'game',k:g,n:GAME[g][1]}:Object.values(BOSS).some(a=>a.includes(id))?{t:'boss'}:{t:'gacha'}};
const GARDEN=false;   /* 花信深處先收起來（12-19 大熊要再想想）：改 true，小鎮入口、小遊戲捷徑、肥料訊息就全部回來 */
return{GARDEN,fert,tryFert,get,gain,call,sync,tok,boss,game,sky,SKY,how,today,BOSS,GAME,START}})();
