/* 財神爺當場發紅包（2026-12-26 大熊：小鎮天上、天宮、老街，在哪裡點到就在哪裡直接給，不用跑來跑去）。
   幾點能領、一晚幾次、抽到什麼都由伺服器 /cny/god 決定，三個地方共用同一份次數；沒登入就記在這支手機。
   用法：const gg=CnyGodGift({items:()=>IslandItems(...),cloud:()=>CnyBag.sync() 的結果,say:講一句話,night:()=>試玩算不算晚上});gg.take(收到獎品後怎麼演 open=>…)
   試玩的獎項 P：[名稱,機率,圖]，跟後台預設一樣；沒名稱＝小島擺設 */
window.CnyGodGift=(()=>{const P=[[null,68],['紅利 1 點',18,'coin'],['紅利 2 點',7,'coin'],['帶新朋友來，新朋友折 $100',3,'tkt'],['畫布升級券（限選圖繪畫）',2,'easel'],['8 號畫布一塊（限選圖繪畫）',1,'easel'],['10 號畫布一塊（限選圖繪畫）',1,'easel']],PER=2,K='otto2-cny-god';
const eve=()=>new Date(Date.now()+2*36e5).toISOString().slice(0,10),   /* 台灣早上 6 點換一晚 */
 used=()=>{try{const o=JSON.parse(localStorage.getItem(K));return o&&o.d===eve()?o.n:0}catch(e){return 0}},left=()=>Math.max(0,PER-used()),use=()=>{try{localStorage.setItem(K,JSON.stringify({d:eve(),n:used()+1}))}catch(e){}},
 roll=()=>{let w=Math.random()*P.reduce((a,p)=>a+p[1],0);return P.find(p=>(w-=p[1])<0)||P[0]},isNight=()=>{const h=(new Date().getUTCHours()+8)%24;return h>=17||h<6};
const make=({items,cloud,say,night=isNight})=>{let IT=null,busy=false,d=null;const it=()=>IT||(IT=items());
 function show({title='財神爺送你',nm,img,note,decor}){if(!d){const s=document.createElement('style');s.textContent=`#cnyGg{border:0;margin:auto;padding:0;width:min(290px,calc(100vw - 40px));max-height:calc(100dvh - 40px);overflow:auto;box-sizing:border-box;border-radius:26px;background:linear-gradient(180deg,#d4483a,#b8362c);box-shadow:0 14px 40px rgba(0,0,0,.3),inset 0 0 0 4px #e2a23a;color:#fff3d6;text-align:center;font:16px/1.45 "PingFang TC","Noto Sans TC",sans-serif}#cnyGg::backdrop{background:rgba(29,42,68,.5)}#cnyGg>div{padding:22px 20px 16px}#cnyGg h2{margin:0 0 12px;font:600 20px "Noto Serif TC",serif;color:#fbe7b8;letter-spacing:.08em}#cnyGg .p{padding:12px;border-radius:16px;background:#fffaf2;color:#3b2a20}#cnyGg img{display:block;width:140px;height:140px;margin:0 auto 4px;object-fit:contain}#cnyGg b{display:block;font-size:19px;color:#a5432c;text-wrap:balance}#cnyGg small{display:block;margin-top:4px;font-size:14px;color:#6b5a48}#cnyGg button{width:100%;min-height:48px;margin-top:14px;border:0;border-radius:14px;background:#f2c14e;color:#5a2a10;font:700 17px "PingFang TC","Noto Sans TC",sans-serif}#cnyGg a{display:block;padding:10px 0 2px;color:#fbe7b8;font-weight:700;font-size:15px}#cnyGg :focus-visible{outline:3px solid #fff;outline-offset:2px}`;document.head.append(s);d=document.createElement('dialog');d.id='cnyGg';d.setAttribute('aria-labelledby','cnyGgT');document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='BUTTON'||e.target.closest('[data-todo]'))d.close()})}
  d.innerHTML=`<div><h2 id="cnyGgT">${title}</h2><div class="p"><img alt="" src="${img}"><b>${nm}</b><small>${note}</small></div><button type="button">收下</button>${decor?'<a href="my-island-sketch.html?edit=1">去小島擺擺看</a>':''}<a href="#todo" data-todo>還有哪裡能拿擺設</a></div>`;if(!d.open)d.showModal()}
 const more=n=>n?`今晚還能再領 ${n} 次`:'今晚領完囉，明天晚上再來';
 /* act(open)：先演財神爺撒紅包，演完叫 open()。回傳剩幾次；沒領到回 null */
 async function take(act=o=>o()){if(busy||d&&d.open)return null;busy=true;try{const c=await cloud();let r,n;
  if(c){let j;try{j=await CnyBag.call('/cny/god')}catch(e){say(e.message);return e.code==='DONE'?0:null}const p=j.prize,dec=p.type==='decor';n=j.left;
   r={nm:dec?it().ITEMS[p.id].n:p.nm,img:dec?it().thumbOf(p.id):it().thumbOf(p.type==='bonus'?'coin':/^(up|cv\d+)$/.test(p.id)?'easel':'hongbao'),decor:dec,note:`${j.sim?'測試紅包，不會真的入帳':dec?'已經放進小島背包':p.type==='bonus'?'已經存進你的紅利':'可以用到 '+p.exp.replace(/-/g,'/')}<br>${more(n)}`}}
  else{if(!night()){say('晚上 5 點後再來點我，有紅包！');return null}if(!left()){say('今晚的紅包發完囉，明天見！');return 0}
   const[nm,,k]=roll(),id=nm?null:CnyBag.START[Math.random()*CnyBag.START.length|0];use();n=left();if(id)CnyBag.gain(id);
   r={nm:nm||it().ITEMS[id].n,img:it().thumbOf(id||(k==='tkt'?'hongbao':k)),decor:!!id,note:`${id?'已經放進小島背包':'試玩不會入帳'}<br>${more(n)}`}}
  await new Promise(ok=>act(()=>{show(r);ok()}));return n}finally{busy=false}}
 return{take,get busy(){return busy||!!(d&&d.open)}}};
return Object.assign(make,{P,left,use,isNight})})();
