/* 字體先到再開始畫：3D 裡的字是畫成圖的，畫了就不會自己換（12-19）。最多等 4 秒，等不到就用手機的字。
   主程式是 <script type="text/cny"> 的頁面，字到了由這裡接著跑；用 async 的頁面自己 await cnyFont */
window.cnyFont=Promise.race([document.fonts.load('40px "Otto Play"','春').catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);
addEventListener('DOMContentLoaded',()=>cnyFont.then(()=>document.querySelectorAll('script[type="text/cny"]').forEach(o=>{const s=document.createElement('script');s.textContent=o.textContent;o.replaceWith(s)})));
