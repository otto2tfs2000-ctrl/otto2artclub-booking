/* 過年版每一頁：左上「回小鎮」＋最下面一排固定七顆（12-18 大熊：怕大家不習慣，到哪座島都要有那一排；同日加最左「小鎮」，不然點出去回不了主島）。
   data-left、data-top 換回小鎮的位置；data-home="0" 不要回小鎮（小鎮本身）；data-bar="0" 不要下面那排 */
(()=>{const d=document.currentScript.dataset,S=document.createElement('style');
if(d.home!=='0'){const a=document.createElement('a');a.href='cny-28.html';a.textContent='🏘️ 回小鎮';
a.style.cssText=`position:fixed;left:${d.left||14}px;top:calc(env(safe-area-inset-top,0px) + ${d.top||74}px);z-index:4;display:flex;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:#c4553b;color:#fff;font:700 14px "PingFang TC","Noto Sans TC",sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(40,20,10,.25)`;
document.body.append(a)}
if(d.bar==='0')return;
const K='stroke="#1d2a44" stroke-width="1.6" stroke-linejoin="round"',
P=location.pathname+location.search,
T=[['小鎮','cny-28.html',/cny-28/,`<ellipse cx="16" cy="26" rx="13" ry="3.5" fill="#9cc7c9" ${K}/><path d="M4 25v-8l5-4 5 4v8z" fill="#fffaf2" ${K}/><path d="M18 25V14l5-5 5 5v11z" fill="#fffaf2" ${K}/><path d="M3 17.5l6-5 6 5M17 14.5l6-6 6 6" fill="none" stroke="#c4553b" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 25v-5l4-3 4 3v5z" fill="#f2c14e" ${K}/>`],
['遊戲島','gacha-cny-sketch.html',/gacha-cny|cny-games|nian-demo/,`<rect x="5" y="5" width="22" height="22" rx="5" fill="#fffaf2" ${K}/><circle cx="11.5" cy="11.5" r="2" fill="#c4553b"/><circle cx="20.5" cy="11.5" r="2" fill="#c4553b"/><circle cx="16" cy="16" r="2" fill="#c4553b"/><circle cx="11.5" cy="20.5" r="2" fill="#c4553b"/><circle cx="20.5" cy="20.5" r="2" fill="#c4553b"/>`],
['選品館','park.html?isl=oct&shop=1&xmas=0',/isl=oct/,`<rect x="6" y="13" width="20" height="15" rx="1.5" fill="#fffaf2" ${K}/><rect x="13" y="18.5" width="6" height="9.5" fill="#2f5d9a" ${K}/><path d="M4 8.5h24l-1.6 5.5H5.6z" fill="#c4553b" ${K}/><rect x="8.5" y="3.5" width="15" height="5" rx="1.2" fill="#1e2b4f" ${K}/>`],
['吉祥物島','park.html?isl=mascot&xmas=0',/isl=mascot/,`<circle cx="9" cy="9" r="4" fill="#e2b24a" ${K}/><circle cx="23" cy="9" r="4" fill="#e2b24a" ${K}/><circle cx="16" cy="17" r="10" fill="#f2c14e" ${K}/><circle cx="12.5" cy="16" r="1.4" fill="#1d2a44"/><circle cx="19.5" cy="16" r="1.4" fill="#1d2a44"/><ellipse cx="16" cy="21" rx="3" ry="2.2" fill="#fffaf2" ${K}/>`],
['萬神殿','cny-art-sketch.html?hall=1',/hall=1/,`<path d="M16 4l12 7H4z" fill="#c9a24f" stroke="#f4e4b8" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 13v10M13 13v10M19 13v10M24 13v10" stroke="#f4e4b8" stroke-width="2.4"/><path d="M4 25h24v3H4z" fill="#c9a24f" stroke="#f4e4b8" stroke-width="1.2"/>`],
['我的小島','my-island-sketch.html',/my-island/,`<ellipse cx="16" cy="25" rx="12" ry="4" fill="#e9d8b4" ${K}/><path d="M9 24V15l7-6 7 6v9z" fill="#fffaf2" ${K}/><path d="M7 16l9-8 9 8" fill="none" stroke="#c4553b" stroke-width="2.6" stroke-linejoin="round"/><rect x="14" y="18" width="4" height="6" fill="#c4553b"/>`],
['我的資產','cny-assets.html',/cny-assets/,`<rect x="7" y="4" width="18" height="24" rx="3" fill="#c4553b" ${K}/><path d="M7 11q9 6 18 0" fill="none" stroke="#1d2a44" stroke-width="1.4"/><circle cx="16" cy="14" r="3.4" fill="#f2c14e" ${K}/>`]],
n=document.createElement('nav');n.id='cnyNav';
n.innerHTML=T.map(([t,h,r,s],i)=>`<a href="${h}"${r.test(P)?' class="on" aria-current="page"':''}${i===4?' id="cnyHall"':''}><svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg>${t}</a>`).join('');
S.textContent=`#cnyNav{position:fixed;left:0;right:0;bottom:0;z-index:6;display:flex;gap:1px;padding:5px 4px calc(5px + env(safe-area-inset-bottom,0px));background:#fffaf2;border-top:2px solid #e4d9c6;box-shadow:0 -4px 14px rgba(29,42,68,.12);font:700 11px "PingFang TC","Noto Sans TC",sans-serif}
#cnyNav a{flex:1 1 0;min-width:0;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:12px;color:#1d2a44;text-decoration:none;white-space:nowrap;position:relative}
#cnyNav svg{width:22px;height:22px}
#cnyNav a.on{background:#f6ead0}#cnyNav a.on:after{content:"";position:absolute;left:22%;right:22%;bottom:3px;height:3px;border-radius:2px;background:#e2b24a}
#cnyNav #cnyHall{background:linear-gradient(160deg,#2f4a56,#3f6266);color:#f4e4b8}
#card,#bar{bottom:var(--cnb,0px)!important}.hnav{bottom:calc(46px + var(--cnb,0px))!important}.hh{bottom:calc(18px + var(--cnb,0px))!important}body{padding-bottom:var(--cnb,0px)}
#x:not([hidden])~#cnyNav{display:none}`;
document.head.append(S);document.body.append(n);
const fit=()=>document.documentElement.style.setProperty('--cnb',n.offsetHeight+'px');fit();addEventListener('resize',fit)})();
