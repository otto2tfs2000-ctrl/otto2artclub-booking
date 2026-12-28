/* 過年版每一頁：左上「回小鎮」＋最下面固定一排（12-18 大熊：怕大家不習慣，到哪座島都要有那一排；最左一定要能回小鎮）。
   data-left、data-top 換回小鎮的位置；data-home="0" 不要回小鎮（小鎮本身）；data-bar="0" 不要下面那排 */
(()=>{const d=document.currentScript.dataset,S=document.createElement('style');
if(d.home!=='0'){const a=document.createElement('a');const ed=/my-island-sketch\.html\?(.*&)?edit=1/.test(document.referrer);const st=/goldfish\.html|cny-games\.html\?g=scoop/.test(location.pathname+location.search)&&/gacha-cny-sketch\.html/.test(document.referrer);a.href=ed?document.referrer:st?'gacha-cny-sketch.html':'cny-28.html';a.textContent=ed?'🪴 回去佈置':st?'🏮 回老街':'🏘️ 回小鎮';/* 從老街撈金魚過去的，回老街 */   /* 12-26：佈置到一半出來拿東西的，一按就回去（最下面那排還是能回小鎮） */
a.style.cssText=`position:fixed;left:${d.left||14}px;top:calc(env(safe-area-inset-top,0px) + ${d.top||74}px);z-index:4;display:flex;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:#c4553b;color:#fff;font:700 14px "PingFang TC","Noto Sans TC",sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(40,20,10,.25)`;
document.body.append(a)}
/* 「今天還能拿」清單：每一頁都有 */
if(window.CnyBag){const t=document.createElement('script');t.src=new URL('cny-todo.js?v=20261228a',document.currentScript.src).href;document.head.append(t)}
/* 場景音樂：每一頁都有（12-27） */
{const t=document.createElement('script');t.src=new URL('cny-bgm.js?v=20261227a',document.currentScript.src).href;document.head.append(t)}
if(d.bar==='0')return;
/* 12-22 大熊嫌下面太高：這排壓矮；上面那塊（#card、#bar）已經墊在這排上面，不用再留一次手機底部的空白 */
/* 五顆（12-24 加了遊戲島；12-26 大熊：我的資產移到右上角「白天／晚上」旁邊，每一頁同一個位置）：下面只放「去哪裡」，過年老街、我的小島、大樹相簿從小鎮裡的卡片進去（12-18 大熊）。全部深藍底金字，跟 Logo 同色 */
const A='fill="#c9a24f" stroke="#f4e4b8" stroke-width="1.4" stroke-linejoin="round"',O='fill="none" stroke="#f4e4b8" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"',B='#1e2b4f',
P=location.pathname+location.search,
T=[['小鎮地圖','cny-28.html',/cny-28/,`<path d="M3 10l8-3 10 3 8-3v18l-8 3-10-3-8 3z" ${O}/><path d="M11 7v18M21 20v8" ${O}/><path d="M21 3a6 6 0 0 1 6 6c0 4-6 10-6 10s-6-6-6-10a6 6 0 0 1 6-6z" ${A}/><circle cx="21" cy="9" r="2.2" fill="${B}"/>`],
['遊戲島','cny-games.html',/cny-games|cny-lotto/,`<rect x="3" y="10" width="26" height="15" rx="7.5" ${A}/><path d="M10.500 14v7M7 17.500h7" stroke="${B}" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="19.500" r="1.7" fill="${B}"/><circle cx="24" cy="15.500" r="1.7" fill="${B}"/>`],
['選品館','cny-park-sketch.html?isl=oct&shop=1',/isl=oct/,`<path d="M6 14v14h20V14" ${O}/><path d="M13 28v-8h6v8" ${O}/><path d="M7 5h18l4 9H3z" ${A}/><path d="M11.5 5l-1.7 9M20.5 5l1.7 9M16 5v9" stroke="${B}" stroke-width="1.3"/>`],
['吉祥物島','cny-park-sketch.html?isl=mascot',/isl=mascot/,`<circle cx="8.5" cy="9" r="4" ${A}/><circle cx="23.5" cy="9" r="4" ${A}/><circle cx="16" cy="17" r="10.5" ${A}/><circle cx="12.2" cy="15.5" r="1.5" fill="${B}"/><circle cx="19.8" cy="15.5" r="1.5" fill="${B}"/><ellipse cx="16" cy="21" rx="3.4" ry="2.4" fill="#f4e4b8"/><circle cx="16" cy="20.2" r="1" fill="${B}"/>`],
['萬神殿','cny-art-sketch.html?hall=1',/hall=1/,`<path d="M16 4l12 7H4z" ${A}/><path d="M8 13v10M13 13v10M19 13v10M24 13v10" stroke="#f4e4b8" stroke-width="2.4"/><path d="M4 25h24v3H4z" ${A}/>`]],
n=document.createElement('nav'),as=document.createElement('a');n.id='cnyNav';
/* 我的資產：每一頁都釘在最右上角；那一頁原本在右上角的按鈕，下面的樣式會往左（或往下）讓一格 */
as.id='cnyAs';as.href='cny-assets.html';as.textContent='資產';as.setAttribute('aria-label','我的資產');
n.innerHTML=T.map(([t,h,r,s])=>`<a href="${h}"${r.test(P)?' class="on" aria-current="page"':''}><svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg>${t}</a>`).join('');
S.textContent=`:root{color-scheme:only light}#cnyNav{position:fixed;left:0;right:0;bottom:0;z-index:6;display:flex;gap:1px;padding:3px 4px max(4px,calc(env(safe-area-inset-bottom,0px) - 16px));background:linear-gradient(160deg,#1a2547,#263a6b);border-top:2px solid #c9a24f;box-shadow:0 -4px 14px rgba(29,42,68,.22);font:700 13px "PingFang TC","Noto Sans TC",sans-serif}
#cnyNav a{flex:1 1 0;min-width:0;min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:12px;color:#f4e4b8;text-decoration:none;white-space:nowrap;position:relative}
#cnyNav svg{width:23px;height:23px}#cnyNav a:focus-visible{outline:2px solid #f4e4b8;outline-offset:-2px}
#cnyNav a.on{background:rgba(244,228,184,.17)}#cnyNav a.on:after{content:"";position:absolute;left:22%;right:22%;top:-3px;height:3px;border-radius:0 0 2px 2px;background:#e2b24a}
#card,#bar{bottom:var(--cnb,0px)!important;padding-bottom:8px!important}.hnav{bottom:calc(46px + var(--cnb,0px))!important}.hh{bottom:calc(18px + var(--cnb,0px))!important}body{padding-bottom:var(--cnb,0px)}
#x:not([hidden])~#cnyNav{display:none}
/* 右上角三顆（12-26 大熊：太大、不要圖示）：晚上／公告／資產，同樣大小排成一列 */
#cnyAs{position:fixed;right:10px;top:max(12px,env(safe-area-inset-top,0px));z-index:4;box-sizing:border-box;width:52px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:17px;border:1.5px solid #c9a24f;background:${B};color:#f4e4b8;font:700 14px "PingFang TC","Noto Sans TC",sans-serif;letter-spacing:0;text-shadow:none;text-decoration:none;white-space:nowrap;box-shadow:0 2px 8px rgba(29,42,68,.25)}#cnyAs:focus-visible{outline:2px solid #f4e4b8;outline-offset:2px}
#cnyAs:after,#nt:after,#nwB:after{content:"";position:absolute;inset:-6px -3px}   /* 看起來小，手指還是好按 */
#nt,#nwB{box-sizing:border-box;width:52px;height:34px;min-height:0!important;padding:0!important;border-width:1.5px!important;border-radius:17px!important;font-size:14px!important;white-space:nowrap}
#nwB{top:max(12px,env(safe-area-inset-top,0px))!important;right:68px!important}body:has(#nwB) #nt{right:126px!important}
#x:not([hidden])~#cnyAs,body.show #cnyAs{display:none}
#nt,#back{right:68px!important}#back{min-height:34px!important;border-radius:17px!important;padding:0 12px!important;font-size:14px!important}#nt{top:max(12px,env(safe-area-inset-top,0px))!important}#top{right:130px!important}body:has(#nwB) #top{right:186px!important}#top:has(#lv){right:14px!important}#lv{margin-top:38px}#top:has(#mood){right:68px!important}#top:has(#mood) *{white-space:nowrap}
#shopGate .sg-x,#shopPage .sp-x{right:70px!important}#miUI .mitop .oh-r{margin-top:50px}
body:has(#shopGate:not([hidden]),#shopPage:not([hidden])) #cnyAs{z-index:72}`;
document.head.append(S);document.body.append(n);if(!/cny-assets/.test(P))document.body.append(as);
const fit=()=>document.documentElement.style.setProperty('--cnb',n.offsetHeight+'px');fit();addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(n,{box:'border-box'})   /* iPhone 底部的空白會晚一點才算進來，高度變了要重量，不然會蓋到上面的字 */})();
/* 手機（LINE 內建瀏覽器）常留著舊頁面：打開時問一下正式網站的檔案時間，比較新就重新載入一次。只在剛打開的 5 秒內做，不會打斷玩到一半的人 */
(()=>{const chk=async()=>{const t=Date.now();try{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store'}),v=r.headers.get('last-modified');if(!r.ok||!v||Date.now()-t>5000)return;if(Date.parse(v)-Date.parse(document.lastModified)<2000||sessionStorage.getItem('otto2-fresh')===location.pathname+v)return;sessionStorage.setItem('otto2-fresh',location.pathname+v);location.reload()}catch(e){}};
addEventListener('pageshow',chk)})();
