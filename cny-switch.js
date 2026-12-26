/* 時間到自動換成過年小鎮。放在 park.html、art.html 的 <head> 最前面，一行就好。
   2026-12-26 測完打開（OPEN=true）；12/28 00:00（台灣時間）一到，打開舊頁的人會直接到新小鎮。
   預約首頁的「過年小鎮」格子另外看 index.html 的 NY_OPEN，兩邊要一起改。
   要退回聖誕前的版本：OPEN 改回 false。?cny=0 看舊版、?cny=1 提前看新版。
   從小鎮點進來的（帶 isl、shop、hall、jump… 這些）不轉，不然會一直繞回來；LINE 登入回來的（code）也不轉，不然登入會斷。 */
(()=>{if(!/\/(park|art)(\.html)?$/.test(location.pathname))return;   /* cny-park-sketch、cny-art-sketch 會把舊頁讀進去改，那兩頁不能轉 */
const OPEN=true,AT=Date.parse('2026-12-28T00:00:00+08:00'),TO='cny-28.html';
const go=(q,now,open)=>/[?&]cny=0/.test(q)?false:/[?&]cny=1/.test(q)?true:open&&now>=AT&&!/(\?|&|%3F|%26)(isl|shop|hall|hroom|house|album|jump|sled|hw|demo|ticket|jpprize|kiosk|code|liff\.state)(=|%3D)/i.test(q);
window.CnySwitch={go,AT,OPEN};if(go(location.search,Date.now(),OPEN))location.replace(TO)})();
