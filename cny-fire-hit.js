/* 煙火成績單（2026-12-31 大熊：要知道多少人點開來玩）：一支手機一個亂碼，不帶姓名、電話、LINE 帳號。壞了也不能影響放煙火 */
(()=>{try{
 if(!/\.github\.io$|(^|\.)otto2artclub\.com\.tw$/.test(location.hostname)||/[?&]now=/.test(location.search))return;
 let v='';try{v=localStorage.getItem('otto2-fire-vid')||''}catch(e){}
 if(!/^[a-z0-9]{12}$/.test(v)){v='';while(v.length<12)v+=Math.random().toString(36).slice(2);v=v.slice(0,12);try{localStorage.setItem('otto2-fire-vid',v)}catch(e){}}
 const hit=k=>{try{navigator.sendBeacon('https://otto2-notify-production.up.railway.app/cny/fire/hit',JSON.stringify({k,v}))}catch(e){}};
 const c=(location.search.match(/[?&]c=([^&]+)/)||[])[1];
 /* 換瀏覽器存影片、LINE 登入繞回來的，是同一個人，不重複算點開 */
 if(!/^#m=/.test(location.hash)&&!/[?&](code|error|liff\.state)=/.test(location.search))hit(c==='otto2'?'ours':c?'friend':'other');
 /* 看完（vd）或放完自己的（rs）會跳出視窗，算玩完一場 */
 let done=0;const mo=new MutationObserver(l=>{if(!done&&l.some(x=>x.target.open)){done=1;hit('play');mo.disconnect()}});
 for(const id of['vd','rs']){const e=document.getElementById(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['open']})}
}catch(e){}})();
