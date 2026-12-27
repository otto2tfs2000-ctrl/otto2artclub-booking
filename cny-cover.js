/* 不要加「已經有就跳過」：cny-park-sketch、cny-art-sketch 會 document.write 換掉整頁，window 還是舊的，要重跑一次 */
/* 過年版每個轉場都用同一張桌布：小鎮開場的大燈籠（12-26 大熊：每個轉場都要是原本的桌布，不要只剩底色一行字）。
   放在 <body> 最前面。data-t＝這一頁載入時要寫的字（有寫才會一打開就蓋著）；data-hold＝什麼時候收由那一頁自己叫 CnyCover.hide()，沒寫就是整頁載好自己收。
   點過年版頁面之間的連結會先蓋上再走；程式自己換頁用 CnyCover.go(網址)，不留上一頁用 go(網址,1) */
(()=>{const me=document.currentScript,d=me.dataset,IMG=new URL('cny-art/open-1.webp',me.src).href,S=document.createElement('style');new Image().src=IMG;
S.textContent=`#cnyCv{position:fixed;inset:0;z-index:9998;background:#3a1638 url("${IMG}") top/cover;color:#fff3d6;text-align:center;font:700 17px "Otto Play","PingFang TC","Noto Sans TC",sans-serif;letter-spacing:.06em;transition:opacity .35s}
#cnyCv:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 70%,rgba(58,14,28,.88) 100%)}#cnyCv.off{opacity:0;pointer-events:none}
#cnyCv div{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 9vh);text-shadow:0 1px 4px rgba(10,12,40,.9)}#cnyCv p{margin:0}
#cnyCv button{min-height:46px;margin:14px 5px 0;padding:0 20px;border:0;border-radius:23px;background:#fdf1cf;color:#3b2a20;font:inherit}`;document.head.append(S);
/* 先把等一下一定會用到的兩個地方連好線，用到時不用再等（12-27 開啟速度） */
['https://www.gstatic.com','https://otto2-notify-production.up.railway.app'].forEach(h=>{const l=document.createElement('link');l.rel='preconnect';l.href=h;l.crossOrigin='';document.head.append(l)});
let c=null,t=0;
const show=(s,ms)=>{if(!c||!c.isConnected||c.classList.contains('off')){if(c)c.remove();c=document.createElement('div');c.id='cnyCv';c.innerHTML='<div role="status"><p></p></div>';document.body.append(c)}
  c.querySelector('p').textContent=s||'出發囉…';clearTimeout(t);
  /* 真的很慢：給兩顆按鈕，不要卡在桌布出不去 */
  t=setTimeout(()=>{const b=c.firstElementChild;if(b.children.length>1)return;b.insertAdjacentHTML('beforeend','<button type="button">重新載入</button><button type="button">回小鎮</button>');const[x,y]=b.querySelectorAll('button');x.onclick=()=>location.reload();y.onclick=()=>location.href=new URL('cny-28.html',me.src)},ms||15000)},
hide=()=>{clearTimeout(t);const o=c;c=null;if(o){o.classList.add('off');setTimeout(()=>o.remove(),400)}},
word=u=>/cny-28/.test(u)?'回小鎮中…':'出發囉…',
go=(u,rep)=>{show(word(u));location[rep?'replace':'assign'](u)};
window.CnyCover={show,hide,go};
if(d.t){show(d.t);if(!('hold' in d))addEventListener('load',()=>requestAnimationFrame(()=>setTimeout(hide,250)))}
addEventListener('pageshow',e=>{if(e.persisted)hide()});   /* 按上一頁回來的，桌布要收掉 */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname&&u.search===location.search||!/\/(cny-|gacha-cny|my-island|newyear|garden|race\/)/.test(u.pathname))return;show(word(u.pathname))});
})();
