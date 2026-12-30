/* 「今天還能拿」清單（2026-12-26 大熊：佈置拿裝飾，要把客人能自己操作的事全部串在一起）。
   哪裡能拿小島擺設、今天拿過沒、按下去直接過去。每頁都由 cny-nav.js 載入；任何按鈕加 data-todo（或連結 href="#todo"）就會打開。
   登入的看 /cny/state，沒登入看這支手機。要多一個地方能拿擺設，就在 list() 多一行 */
window.CnyTodo=(()=>{const BASE=new URL('.',document.currentScript.src).href,B=window.CnyBag;if(!B)return null;
const ROW=(img,n,t,u,done,rank=0)=>({img,n,t,u,done:!!done,rank});
function list(c){const L=B.get(),day=L.day||{},t=B.today(),gf=c&&c.gift||{n:{},game:1,boss:1},tri=c&&c.tri||B.triView(),
  got=(k,who=k.replace('game_',''))=>c?(gf.n[k]||0)>=(k.startsWith('game_')?gf.game:gf.boss):day[k]===t,G=k=>got('game_'+k),
  bosses=Object.keys(B.BOSS).filter(k=>!got(k)),sp=c&&c.spin,god=c&&c.god,lamp=c&&c.lamp,cars=(tri.race.cars||[]).length,ready=lamp?lamp.ready.length:0,A='cny-art/',g=k=>'cny-games.html?g='+k,
  rid=c&&c.riddle?c.riddle.open!==false&&c.riddle.from<=t:t>='2027-02-14',out=[
  ROW(A+'up4.webp','扭蛋',sp?sp.left?`還能扭 ${sp.left} 次`:sp.web||!sp.book?'明天再來扭':'今天線上約課，還能再多扭':'去老街扭一顆','gacha-cny-sketch.html',sp&&!sp.left),
  ROW(A+'run.webp?v=3','走格子','在老街擲骰子，走完一圈就送','gacha-cny-sketch.html',G('walk')),
  ROW(A+'lot-t.webp?v=5','上天宮求籤','跟虎爺求一支籤就送','cny-sky-sketch.html',G('lot')),
  ROW(A+'race.webp?v=3','畫框大賽車',cars>=B.CARS.length?'六台車都收齊了':`開哪台跑完就送哪台（${cars}／${B.CARS.length}）`,g('race'),cars>=B.CARS.length||(c?tri.race.car===t:((L.tri||{}).race||{}).car===t)),
  ROW(A+'dye.webp?v=1','貔貅跳跳','過關就送',g('jump'),G('jump')),
  t<='2027-02-10'&&ROW(A+'loto.webp?v=3','貔貅開好運',t<'2027-02-05'?'先選號，除夕到初五每晚開獎':'今晚 8 點開獎，中一色就送','cny-lotto.html',c&&c.loto&&c.loto.used),
  ROW(A+'brick.webp?v=3','打磚頭','過關就送',g('brick'),G('brick')),
  ROW(A+'fish.webp?v=1','撈金魚','玩一場就送',g('scoop'),G('scoop')),
  ROW(A+'tiles.webp','麻將發財旺','過關就送',g('mj'),G('mj')),
  ROW(A+'blue.webp','抓貔貅','過關就送',g('nian'),G('nian')),
  ROW(A+'gold.webp','接發財旺','過關就送',g('catch'),G('catch')),
  rid&&ROW('','猜燈謎','過關就送',g('riddle'),G('riddle')),
  ROW('','四位老闆',bosses.length?`在老街散步，點他就送（還有 ${bosses.length} 位）`:'四位都送過了','gacha-cny-sketch.html'+(bosses.length?'?boss='+bosses[0]:''),!bosses.length),
  (!c||god&&god.on)&&ROW('','財神爺',god&&god.night&&god.left?`天上飛過、天宮裡，點他就給（還有 ${god.left} 次）`:god&&god.night?'明天晚上再來':'晚上 5 點後，到天宮點他就給','cny-sky-sketch.html',god&&god.night&&!god.left),
  lamp&&ROW('','點燈籠',ready?`有 ${ready} 份燈籠禮可以領`:lamp.left?'大家一起點亮老街，亮了就送':'今天點過了，明天再來','gacha-cny-sketch.html',!ready&&!lamp.left)
 ].filter(Boolean);return out.sort((a,b)=>a.done-b.done)}
const left=c=>list(c).filter(x=>!x.done).length;
const S=document.createElement('style');S.textContent=`#cnyTd{border:0;padding:0;margin:auto;width:min(370px,calc(100vw - 24px));max-height:calc(100dvh - 48px);overflow:hidden;border-radius:22px;background:#fbf6ec;color:#3b2a20;font:16px/1.4 "PingFang TC","Noto Sans TC",sans-serif;box-sizing:border-box;box-shadow:0 14px 40px rgba(20,24,50,.4)}#cnyTd[open]{display:flex;flex-direction:column}#cnyTd::backdrop{background:rgba(20,24,50,.55)}
#cnyTd header{padding:16px 60px 10px 18px;position:relative;background:none}#cnyTd h2{margin:0;font:600 21px "Noto Serif TC",serif;color:#1d2a44}#cnyTd header p{margin:2px 0 0;font-size:14px;color:#6b5a48}#cnyTd header button{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;font-size:20px;color:#6b5a48}
#cnyTd ul{list-style:none;margin:0;padding:0 12px 14px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}#cnyTd li+li{margin-top:7px}#cnyTd a{display:flex;align-items:center;gap:10px;min-height:58px;padding:6px 12px 6px 8px;border-radius:14px;background:#fff;box-shadow:0 1px 0 #e4d9c6,0 2px 8px rgba(60,40,10,.07);color:inherit;text-decoration:none}
#cnyTd a>span:first-child{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;background:#f7e3b4;color:#9a3422;font:700 20px "Noto Serif TC",serif;overflow:hidden}#cnyTd a img{width:42px;height:42px;object-fit:contain}#cnyTd a div{flex:1;min-width:0}#cnyTd b{display:block;color:#1d2a44;font-size:17px}#cnyTd small{display:block;font-size:14px;color:#6b5a48}#cnyTd em{flex:none;font-style:normal;font-weight:700;font-size:15px;color:#c4553b}
#cnyTd .ok a{background:#f1eadd;box-shadow:none}#cnyTd .ok img,#cnyTd .ok a>span:first-child{opacity:.55}#cnyTd .ok em{color:#4e7a45}#cnyTd a:focus-visible,#cnyTd button:focus-visible{outline:3px solid #1f5fa8;outline-offset:-2px}`;document.head.append(S);
let busy=false;async function open(){if(busy)return;busy=true;let d=document.getElementById('cnyTd');if(!d){d=document.createElement('dialog');d.id='cnyTd';d.setAttribute('aria-labelledby','cnyTdT');document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('header button'))return d.close();const a=e.target.closest('a');if(a&&window.CnyCover&&CnyCover.go){e.preventDefault();CnyCover.go(a.href)}})}
 const draw=(c,msg)=>{const l=list(c),n=l.filter(x=>!x.done).length;d.innerHTML=`<header><h2 id="cnyTdT">${n?`今天還能拿 ${n} 樣`:'今天都拿完了'}</h2><p>${msg||'每天都能再拿一次小島擺設。'}</p><button type="button" aria-label="關閉">✕</button></header><ul>${l.map(x=>`<li${x.done?' class="ok"':''}><a href="${BASE+x.u}"><span>${x.img?`<img alt="" src="${BASE+x.img}">`:x.n==='猜燈謎'?'謎':x.n==='四位老闆'?'老':x.n==='財神爺'?'財':'燈'}</span><div><b>${x.n}</b><small>${x.t}</small></div><em>${x.done?'拿到了':'去拿'}</em></a></li>`).join('')}</ul>`};
 if(B.tok()){d.innerHTML='<header><h2 id="cnyTdT">看看今天還能拿什麼…</h2><button type="button" aria-label="關閉">✕</button></header>';if(!d.open)d.showModal()}
 try{const c=await B.sync();if(c&&c.err)draw(null,'現在連不上，拿過沒有可能不準。');else draw(c);if(!d.open)d.showModal()}finally{busy=false}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-todo],a[href="#todo"]');if(b){e.preventDefault();open()}});
return{list,left,open}})();
