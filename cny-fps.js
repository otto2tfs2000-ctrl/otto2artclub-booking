/* 小鎮和我的小島共用的省力開關（2026-12-26 大熊：會卡）。
   const go=CnyFps(R,resize); 每一格 if(!go(t,busy))return;
   busy＝手指在動或鏡頭在飛 → 全速；沒人碰就每秒 30 格，手機比較不燙。
   連續 50 格都跟不上（不到 38 格）就把解析度降一階，最低 1.1；剛載模型、切回畫面的停頓不算。
   降到底還是慢，就叫一次 worse()（老街拿它來少畫幾個路人）。 */
window.CnyFps=(R,resize,min=1.1,worse)=>{let last=0,prev=0,n=0,sum=0,hot=0;const start=performance.now();
 return(t,busy)=>{const raw=t-prev;prev=t;if(busy)hot=t+700;const full=t<hot;
  if(raw<250&&t-start>6000&&!document.hidden){n++;sum+=raw;if(n>=50){if(sum/n>26){if(R.getPixelRatio()>min){R.setPixelRatio(Math.max(min,R.getPixelRatio()*.84));resize()}else if(worse){worse();worse=null}}n=sum=0}}
  if(!full&&t-last<30)return false;last=t;return true}};
