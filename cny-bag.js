/* 過年小島的「背包」：有哪些擺設、怎麼拿到。小島、扭蛋台（小鎮）、小遊戲三頁共用，不需要 3D。
   登入的人：全部由伺服器決定、存在雲端（cloud）。沒登入（試玩）：記在這支手機（have），不會帶進雲端 */
window.CnyBag=(()=>{const KEY='otto2_cny_gifts',START=['hill1','lamp','orange','bed','bench','sheep'],   /* 一開始就有：小山丘＋大熊 12-16 選的五樣 */
 OPEN='hill2 hill3 candy lstall cstall gui plum maple gold fire lionh stone persiml swing pond'.split(' '),   /* 開局禮（12-28 大熊）：每個類別前三款各一個，跟伺服器 CNY_OPEN 一致；不放進 START，財神爺和扭蛋的名單才不會變 */
 GAME={jump:['lionh','貔貅跳跳'],nian:['fire','抓貔貅'],catch:['gold','接發財旺'],brick:['fwk','打磚頭'],mj:['mjt','麻將發財旺'],riddle:['ridl','猜燈謎'],scoop:['fish','撈金魚'],fire27:['fw27','島上放煙火']},
 BOSS={cloth:['g_cloth1','g_cloth2','g_cloth3'],tea:['g_tea1','g_tea2','g_tea3'],lantern:['g_lan1','g_lan2','g_lan3'],candy:['g_candy1','g_candy2','g_candy3']};
/* 加碼遊戲的過年限定（12-25 大熊）：三樣＋最大獎，一人一個，扭蛋、老闆都沒有。順序、天數跟伺服器 CNY_TRIO 一致；要多一款遊戲就多一行 */
const TRIO={jump:{n:'貔貅跳跳',ids:['gx_jump1','gx_jump2','gx_jump3','gx_jumpz'],nm:['貔貅騎元寶','天燈許願樹','沖天炮木馬','貔貅小戲台'],how:['第一次過關','玩滿 5 天','第一個咬到春聯','三樣集滿']},
 brick:{n:'打磚頭',ids:['gx_brick1','gx_brick2','gx_brick3','gx_brickz'],nm:['祥龍抱龍珠','金磚花窗牆','元寶寶船','祥龍紅磚門'],how:['第一次過關','玩滿 5 天','整疊敲光','三樣集滿']},
 race:{n:'畫框大賽車',ids:['gx_race1','gx_race2','gx_race3','rc_garage'],nm:['年獸搖搖車','鞭炮火箭車','燈籠熱氣球','小車庫'],how:['跑完年獸山路','玩滿 5 天','年獸山路第一名','六台車集滿'],cars:['月亮車','綠橋車','方塊車','蜜蜂車','飛機車','貔貅車']}},TDAYS=5,CARS=TRIO.race.cars.map((n,i)=>'rc_car'+i);
const today=()=>new Date().toLocaleDateString('sv');
function raw(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}o=o||{};o.have=o.have||{};o.day=o.day||{};if(!o.start){START.forEach(i=>o.have[i]=(o.have[i]||0)+1);o.start=1}if(!o.open){OPEN.forEach(i=>o.have[i]=(o.have[i]||0)+1);o.open=1}return o}
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}};
/* 拿到一個；who 有給的話，同一個 who 一天只給一次 */
function gain(id,who){const o=raw();if(who&&o.day[who]===today())return null;o.have[id]=(o.have[id]||0)+1;if(who)o.day[who]=today();return put(o)?id:null}
/* 連上雲端後只看雲端的，試玩拿到的不混進來 */
function get(){const o=raw();if(tok()&&o.cloud)o.have={...o.cloud};return o}
function setCloud(have){const o=raw();o.cloud=have;put(o)}
/* 連雲端：身分從預約頁帶過來（跟走格子同一把）；網址有 ?login=1 時、或 12/28 開始後，自己登入 LINE。沒登入就照舊當試玩 */
const LIVE=()=>Date.now()>=Date.parse('2026-12-27T00:00:00+08:00');
const TK='otto2-liff-tk',tok=()=>{try{return sessionStorage.getItem(TK)||''}catch(e){return ''}};
async function call(path,body,keep){const q=keepalive=>fetch('https://otto2-notify-production.up.railway.app'+path,{method:'POST',keepalive,headers:{'Content-Type':'application/json'},body:JSON.stringify({accessToken:tok(),...body})}),r=await(keep?q(true).catch(()=>q(false)):q(false)),j=await r.json().catch(()=>null);
  if(!j||!j.ok){if(j&&j.code==='BAD_TOKEN')try{sessionStorage.removeItem(TK)}catch(e){}throw Object.assign(Error(j&&j.error||'網路不太穩，請再試一次'),{code:j&&j.code})}if(j.have)setCloud(j.have);return j}
async function login(){if(tok()||/[?&]error=/.test(location.search)/* 在 LINE 按了取消：當試玩，不再跳一次登入 */||!LIVE()&&!/[?&]login=1/.test(location.search))return;
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://static.line-scdn.net/liff/edge/2/sdk.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  await liff.init({liffId:'2010906803-FMDYktUN'});if(!liff.isLoggedIn()){liff.login({redirectUri:location.href});await new Promise(()=>{})}sessionStorage.setItem(TK,liff.getAccessToken()||'')}
/* 第一次來的人要先留電話，獎品才知道要給誰；按「先逛逛」就當試玩 */
const askPhone=guess=>new Promise(ok=>{const d=document.createElement('dialog');d.style.cssText='border:0;border-radius:20px;padding:22px 20px;width:min(330px,88vw);background:#fbf6ec;color:#3b2a20;font:16px/1.55 "PingFang TC","Noto Sans TC",sans-serif;text-align:center';
  d.innerHTML='<form method="dialog"><b style="font-size:20px;color:#1d2a44">先留一下手機號碼</b><p style="margin:6px 0 12px">拿到的獎品才會存到你的帳上</p><input type="tel" inputmode="numeric" autocomplete="tel" aria-label="手機號碼" placeholder="09 開頭 10 碼" style="width:100%;box-sizing:border-box;font:700 20px sans-serif;text-align:center;padding:10px;border:2px solid #d9a545;border-radius:12px;background:#fff;color:#3b2a20"><div data-nm hidden style="margin-top:10px;padding:0"><input type="text" autocomplete="name" maxlength="20" aria-label="你的名字" placeholder="你的名字" style="width:100%;box-sizing:border-box;font:700 20px sans-serif;text-align:center;padding:10px;border:2px solid #d9a545;border-radius:12px;background:#fff;color:#3b2a20"></div><p role="alert" style="margin:8px 0 0;color:#b3261e;min-height:1.5em"></p><button type="submit" style="width:100%;min-height:48px;border:0;border-radius:14px;background:#c4553b;color:#fff;font:700 17px sans-serif">好了</button><button type="button" style="width:100%;min-height:44px;border:0;background:none;color:#6b5a48;font:16px sans-serif">先逛逛</button></form>';
  const i=d.querySelector('input'),nb=d.querySelector('[data-nm]'),ni=nb.firstChild,m=d.querySelector('[role=alert]'),[go,no]=d.querySelectorAll('button'),end=v=>{d.close();d.remove();ok(v)};i.value=guess||'';no.onclick=()=>end(null);let sure='';i.oninput=()=>{sure='';m.textContent='';go.textContent='好了';nb.hidden=true};   /* sure：會員名單對不到、客人看過要用的那支 */
  d.oncancel=e=>{e.preventDefault();end(null)};
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(sure&&!ni.value.trim()){m.textContent='再留一下名字，老師才知道是你';ni.focus();return}const ph=i.value;go.disabled=i.readOnly=true;m.textContent='';try{const j=await call('/cny/state',{phone:ph,ask:1,phoneOk:sure,...(sure?{name:ni.value.trim()}:{})});if(!j.needPhone)return end(j);m.textContent='請輸入手機號碼'}catch(x){if(x.code==='BAD_TOKEN'||x.code==='NO_LINE'){/* LINE 登入過期：在這裡重按沒有用，關掉重新登入再問 */d.close();d.remove();return sync().then(ok)}if(x.code==='PHONE_CHECK'){sure=ph;/* 2027-01-01 大熊：系統不認得的人（含更早來過、沒匯入的舊生）留電話＋名字就能玩，資產一樣存起來 */nb.hidden=false;m.textContent='第一次在這裡玩對吧？號碼沒打錯的話，留個名字就能繼續。';go.textContent='號碼沒錯，繼續玩';ni.focus()}else m.textContent=/[\u4e00-\u9fff]/.test(x.message||'')?x.message:'網路不太穩，再按一次'}go.disabled=i.readOnly=false};document.body.append(d);d.showModal()});
/* 有登入回 {status,sim,god…}；沒登入、還沒開放、不留電話回 null（試玩）；連不上回 {err}，點了會告訴他原因，不會假裝送出 */
const sync=()=>login().then(()=>tok()?call('/cny/state'):null).then(j=>j&&j.needPhone?askPhone(j.guess):j).then(j=>j&&(j.sim||j.status!=='soon')?j:null).catch(e=>{console.warn('過年雲端沒連上',e);return{err:e.message}});
/* 試玩的肥料：一開始送 3 包，扭蛋、小遊戲兩成機率多一包；登入的由伺服器發（後台「花園」分頁） */
const fert=(d=0)=>{const o=raw();o.fert=Math.max(0,(o.fert??3)+d);if(d)put(o);return o.fert},tryFert=()=>Math.random()<.2?(fert(1),1):0;
const boss=who=>{const h=get().have;return gain([...BOSS[who]].sort((a,b)=>(h[a]||0)-(h[b]||0))[0],who)};   /* 先送還沒有的 */
const SKY=['lotb','sky1','sky2','sky3','sky4'],sky=()=>{const h=get().have;return gain([...SKY].sort((a,b)=>(h[a]||0)-(h[b]||0))[0],'game_lot')};   /* 天宮求籤送的，一天一樣，先送還沒有的；跟伺服器 CNY_SKYID 一致 */
/* 試玩的過年限定：規則跟伺服器一樣，只記在這支手機。回這次新拿到的 */
const triView=()=>{const o=raw(),h=get().have;return Object.fromEntries(Object.keys(TRIO).map(k=>[k,{n:((o.tri||{})[k]||{}).n||0,got:TRIO[k].ids.filter(i=>h[i]>0),...(k==='race'?{cars:CARS.filter(i=>h[i]>0),un:((o.tri||{}).race||{}).un}:{})}]))};
const trio=(k,win,ace,car)=>{const o=raw(),t={n:0,d:'',...((o.tri||{})[k]||{})},[a,b,x,z]=TRIO[k].ids,add=[],give=(i,ok)=>{if(ok&&!o.have[i]){o.have[i]=1;add.push(i)}};if(t.d!==today()){t.d=today();t.n++}give(a,win);give(b,t.n>=TDAYS);give(x,win&&ace);if(k==='race'&&CARS[car]&&t.car!==today()&&!o.have[CARS[car]]){give(CARS[car],1);t.car=today()}give(z,k==='race'?CARS.every(i=>o.have[i]):o.have[a]&&o.have[b]&&o.have[x]);o.tri={...o.tri,[k]:t};put(o);return{add,tri:triView()}};
const game=k=>GAME[k]?gain(GAME[k][0],'game_'+k):null;
/* 怎麼拿到：start 一開始就有｜game 玩遊戲｜trio 遊戲的過年限定｜boss 老闆送｜gacha 扭蛋｜sky 天宮求籤 */
const how=id=>{if(START.includes(id))return{t:'start'};if(SKY.includes(id))return{t:'sky'};const cn=CARS.indexOf(id);if(cn>=0)return{t:'trio',k:'race',n:TRIO.race.n,how:`開「${TRIO.race.cars[cn]}」跑完`};const tk=Object.keys(TRIO).find(k=>TRIO[k].ids.includes(id));if(tk)return{t:'trio',k:tk,n:TRIO[tk].n,how:TRIO[tk].how[TRIO[tk].ids.indexOf(id)]};const g=Object.keys(GAME).find(k=>GAME[k][0]===id);return g?{t:'game',k:g,n:GAME[g][1]}:Object.values(BOSS).some(a=>a.includes(id))?{t:'boss'}:{t:'gacha'}};
/* 還沒有的東西去哪裡拿（12-26 大熊：鎖起來的要講清楚，還要能直接過去）。小島佈置、我的資產共用。cloud＝/cny/state 的回傳，沒登入就不給 */
const KEEPER={cloth:'布莊老闆',tea:'茶樓掌櫃',lantern:'燈籠師傅',candy:'年貨行老闆'},md2=d=>{const[,m,a]=d.split('-');return`${+m} 月 ${+a} 日`};
const way=(id,cloud)=>{const h=how(id),g=k=>'cny-games.html?g='+k;
  if(h.t==='trio')return{tag:'遊戲限定',text:`玩<b>${h.n}</b>，${h.how}就送你。<br>這是過年限定，扭蛋沒有。`,btn:'去玩'+h.n,url:g(h.k)};
  if(id==='fw27')return{tag:'放煙火拿',text:'到<b>島上放煙火</b>，做一場「我的煙火」傳給朋友就送你。<br>元宵前限定，一人一座。',btn:'去放煙火',url:'cny-fire.html'};
  if(h.t==='game'){const from=h.k==='riddle'&&(cloud&&cloud.riddle?cloud.riddle.from:'2027-02-14'),soon=from&&today()<from;return{tag:soon?md2(from):'玩遊戲拿',text:`玩<b>${h.n}</b>拿到紅包，就會送你。${soon?`<br>元宵才有的遊戲，<b>${md2(from)}</b>開始。`:''}`,btn:soon?'先去遊戲島':'去玩'+h.n,url:soon?'cny-games.html':g(h.k)}}
  if(h.t==='boss'){const k=Object.keys(BOSS).find(k=>BOSS[k].includes(id));return{tag:'老闆送',text:`<b>${KEEPER[k]}</b>會送你。<br>他在過年老街散步，點他一下就有。`,btn:'去老街找他',url:'gacha-cny-sketch.html?boss='+k}}
  /* 天宮誰都能上（12-26 大熊：拿掉預約限制和走格子），求一支籤送一樣 */
  if(h.t==='sky')return{tag:'天宮拿',text:'上<b>天宮</b>跟虎爺求一支籤，就會送你。<br>一天一支，不用預約。',btn:'上天宮求籤',url:'cny-sky-sketch.html'};
  return{tag:'扭蛋拿',text:'去過年老街的<b>扭蛋台</b>，扭到就有。<br>走格子、財神爺、開好運也會送到。',btn:'去扭蛋',url:'gacha-cny-sketch.html',alt:['看今天還能去哪裡拿','#todo']}};
/* 佈置存雲端：停手 1 秒才送。急著離開（按連結、切到別的 App）就先送完，不會少存一步。send(keep) 回傳 promise */
const saver=send=>{let t=0,dirty=false,busy=null;const flush=keep=>{clearTimeout(t);if(!dirty)return busy||Promise.resolve();dirty=false;const p=busy=(keep?Promise.resolve():Promise.resolve(busy)).then(()=>send(keep)).finally(()=>{if(busy===p)busy=null});return p};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true)});
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||e.defaultPrevented||!dirty&&!busy)return;e.preventDefault();Promise.race([flush(),new Promise(r=>setTimeout(r,2000))]).then(()=>location.href=a.href)});
  return{flush,save(){dirty=true;clearTimeout(t);t=setTimeout(flush,1000)}}};
/* 小島保存（2026-12-24 大熊）：不是會員的人，小島上掛「體驗小島」木牌；第一次進來說明一次，2/10 起每天提醒一次；
   2/28 過後先收起來（資料留著，非會員半年、點數用完的老會員一年），買方案就恢復。身分和日期都由伺服器給（/cny/state 的 life、home）。
   回 true＝收起來了，頁面不要再往下做。sign：木牌要不要掛（只有小島頁掛）。看樣子用 ?life=new｜rest｜shut｜shut2｜late，只換畫面 */
const md=d=>{const[y,m,a]=d.split('-');return`${+m} 月 ${+a} 日`},ymd=d=>`${d.slice(0,4)} 年 ${md(d)}`;
function life(j,sign){const q=(location.search.match(/[?&]life=(\w+)/)||[])[1],F=q&&{tier:/rest|shut2/.test(q)?'rest':'new',end:'2027-02-28',keep:/rest|shut2/.test(q)?'2028-02-28':'2027-08-28',remind:q==='late',left:q==='late'?5:60},f=F||j&&j.life,shut=F?/^shut/.test(q):!!(j&&j.home===false&&f&&f.open===false);
  if(!f||f.tier==='mem')return false;
  const rest=f.tier==='rest',ask='<a href="https://line.me/R/ti/p/@otto2artclub" style="display:block;min-height:48px;line-height:48px;border-radius:14px;background:#c4553b;color:#fff;font-weight:700;font-size:17px;text-decoration:none">問小編怎麼成為會員</a>';
  const box=(h,p,btn,lock)=>{const d=document.createElement('dialog');d.className='cnylife';d.setAttribute('aria-label',h);d.style.cssText='border:0;border-radius:20px;padding:22px 20px 16px;width:min(330px,88vw);box-sizing:border-box;background:#fbf6ec;color:#3b2a20;font:16px/1.6 "PingFang TC","Noto Sans TC",sans-serif;text-align:center';
    d.innerHTML=`<b style="font-size:21px;color:#1d2a44">${h}</b><p style="margin:8px 0 14px">${p}</p>${ask}${btn}`;if(lock)d.oncancel=e=>e.preventDefault();const b=d.querySelector('button');if(b)b.onclick=()=>{d.close();d.remove()};document.body.append(d);d.showModal()};
  const ok='<button type="button" style="width:100%;min-height:44px;margin-top:4px;border:0;background:none;color:#6b5a48;font:16px sans-serif">知道了</button>',back='<a href="cny-28.html" style="display:block;min-height:44px;line-height:44px;margin-top:4px;color:#6b5a48;text-decoration:none">回小鎮</a>';
  if(shut){box('你的小島先收起來了',f.over?'保存的時間已經過了。想找回小島，請問問小編。':`佈置都還在，我們幫你保存到<br><b style="color:#c4553b">${ymd(f.keep)}</b>。<br>${rest?'這之前再儲值，小島馬上回來。':'這之前成為會員，小島馬上回來。'}`,back,true);return true}
  if(!sign)return false;
  const why=()=>box(f.remind?f.left?`小島還剩 ${f.left} 天`:'小島今天最後一天':'這是你的體驗小島',`可以盡情佈置到 <b style="color:#c4553b">${md(f.end)}</b>。<br>${rest?'你的點數用完了，再儲值就能一直保留。':'成為會員，小島就能一直保留。'}<br>時間到了會先收起來，幫你保存${rest?'一年':'半年'}。`,ok);
  const b=document.createElement('button');b.type='button';b.id='cnySign';b.setAttribute('aria-label',`體驗小島，開放到 ${md(f.end)}，按一下看說明`);
  b.style.cssText='position:fixed;z-index:3;left:14px;top:calc(max(12px,env(safe-area-inset-top)) + 44px);padding:9px 14px 8px;border:2px solid #5a3219;border-radius:9px;background:repeating-linear-gradient(2deg,#b98250 0 9px,#ad7545 9px 11px);color:#fff8e6;font:700 15px/1.3 "PingFang TC","Noto Sans TC",sans-serif;text-align:center;text-shadow:0 1px 2px #4a2812;box-shadow:0 3px 0 #5a3219,0 6px 14px rgba(29,42,68,.3);transform:rotate(-2deg)';
  b.innerHTML=`體驗小島<br><span style="font-size:13px">${f.remind?f.left?`還剩 ${f.left} 天`:'今天最後一天':`開放到 ${f.end.slice(5).split('-').map(Number).join('/')}`}</span>`;b.onclick=why;document.body.append(b);
  let seen='';try{seen=localStorage.getItem('otto2_cny_life')||''}catch(e){}const now=f.remind?today():'first';if(F||(f.remind?seen!==now:!seen)){try{F||localStorage.setItem('otto2_cny_life',now)}catch(e){}why()}
  return false}
const GARDEN=false;   /* 花信深處先收起來（12-19 大熊要再想想）：改 true，小鎮入口、小遊戲捷徑、肥料訊息就全部回來 */
return{TRIO,CARS,TDAYS,trio,triView,life,GARDEN,fert,tryFert,get,gain,call,sync,login,tok,boss,game,sky,SKY,how,way,KEEPER,saver,today,BOSS,GAME,START}})();
