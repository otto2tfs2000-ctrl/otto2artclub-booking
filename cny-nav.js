/* 過年版每一頁左上角的「回小鎮」：全部回到小鎮全景 cny-28.html。data-left、data-top 可以換位置 */
(()=>{const d=document.currentScript.dataset,a=document.createElement('a');a.href='cny-28.html';a.textContent='🏘️ 回小鎮';
a.style.cssText=`position:fixed;left:${d.left||14}px;top:calc(env(safe-area-inset-top,0px) + ${d.top||74}px);z-index:4;display:flex;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:#c4553b;color:#fff;font:700 14px "PingFang TC","Noto Sans TC",sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(40,20,10,.25)`;
document.body.append(a)})();
