/* 過年新遊戲三個：麻將發財旺 mj、開運籤 lot、元宵猜燈謎 riddle。要先載 cny-mini.js（共用外框）。
   回傳格式跟 CnyMini 一樣 {s,lbl,g,msg}，多的：h 標題、big 大圖、plain 不記最高分、more 多的按鈕、again:false 不顯示再玩一次 */
(()=>{const{shell,chip,K,A,sleep}=CnyMini._;
document.head.insertAdjacentHTML('beforeend',`<style>
.fj{position:relative;flex:1;min-height:0;width:100%;max-width:560px}
.fj button,.fjt i{position:absolute;border:2.5px solid ${K};border-radius:9px;background:#fffdf8;box-shadow:3px 4px 0 #35a84a,3px 4px 0 2.5px ${K};padding:0;display:grid;place-items:center;font-family:inherit;font-style:normal;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:left .16s,top .16s,opacity .16s,filter .12s}
.fj .lock{filter:brightness(.58);cursor:default}.fj b,.fjt b{font-weight:400;line-height:1}.fj img,.fjt img{width:84%;height:80%;object-fit:contain;pointer-events:none}
.fjt{position:relative;flex:none;border:3px solid ${K};border-radius:16px;background:#8e3826;box-shadow:inset 0 4px 0 #5f2318,0 5px 0 ${K}}.fjt i{box-shadow:2px 3px 0 #35a84a,2px 3px 0 2px ${K};animation:fjin .16s}.fjt .ok{animation:fjok .28s forwards}@keyframes fjin{from{transform:scale(.6)}}@keyframes fjok{50%{transform:scale(1.18)}to{transform:scale(0)}}
.fb{flex:none;min-height:48px;padding:0 24px;border:2.5px solid ${K};border-radius:99px;background:#fffaf2;color:${K};font:17px "Otto Play","PingFang TC",sans-serif;box-shadow:0 4px 0 ${K};cursor:pointer}.fb:disabled{opacity:.45}.fb:active{transform:translateY(2px);box-shadow:0 2px 0 ${K}}
.fl{border:0;background:none;padding:0;width:min(74vw,300px);flex:0 1 430px;min-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.fl svg{width:100%;height:100%;overflow:visible;display:block}.fl .all{transform-origin:150px 400px}.fl.sh .all{animation:flsh .34s}@keyframes flsh{20%{transform:rotate(-9deg)}50%{transform:rotate(8deg)}80%{transform:rotate(-5deg)}}
.fl .me{transition:transform .25s}.fl.out .me{transition:transform .7s cubic-bezier(.3,1.4,.6,1);transform:translateY(-150px)!important}
.ftip{margin:0;font-size:18px;line-height:1.5;text-align:center;color:#ffe9c4;text-wrap:balance}
.slip{display:flex;justify-content:center;align-items:stretch;gap:14px;height:100%;color:${K}}.slip div{writing-mode:vertical-rl;background:#fffdf8;border:3px solid #cf4034;outline:2px solid #f3c95a;outline-offset:-8px;border-radius:8px;padding:16px 12px;text-align:center;letter-spacing:.1em;font-size:19px;line-height:1.7}.slip div b{font-size:27px;color:#c23e32}
.box .big:has(.slip){height:232px}.slip i{align-self:center;width:54px;height:54px;border-radius:50%;border:3px solid ${K};display:block;margin:0 auto 4px}.slip p{align-self:center;margin:0;font-size:15px;line-height:1.35}
.fr{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px;width:100%;max-width:560px;flex:none;align-items:start}.fr button{border:0;background:none;padding:0;cursor:pointer;color:#ffe9c4;font:16px/1.4 "Otto Play","PingFang TC",sans-serif;transform-origin:50% 0;animation:frs 3.4s ease-in-out infinite alternate;-webkit-tap-highlight-color:transparent}.fr button:nth-child(even){animation-delay:-1.7s}.fr svg{width:100%;max-height:190px;display:block}.fr button:disabled{opacity:1;cursor:default}.fr .done svg{filter:saturate(.35) brightness(.72)}@keyframes frs{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.fq{width:min(440px,100%);min-height:270px;background:#fffaf2;color:${K};border:3px solid ${K};border-radius:24px;box-shadow:0 8px 0 ${K};padding:18px;text-align:center;font-size:19px;line-height:1.6;touch-action:auto}.fq p{margin:0 0 12px;text-wrap:balance}.fq small{display:block;font-size:15px;color:#a3402f;margin-bottom:4px}
.fa{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fa button{min-height:54px;border:2.5px solid ${K};border-radius:16px;background:#fff;color:${K};font:18px/1.3 "Otto Play","PingFang TC",sans-serif;box-shadow:0 4px 0 ${K};padding:6px;cursor:pointer}.fa .y{background:#bfe3b4}.fa .n{background:#f6c4ba}
.fq input{width:100%;min-height:50px;font:20px "Otto Play","PingFang TC",sans-serif;text-align:center;color:${K};background:#fff;border:2.5px solid ${K};border-radius:14px;margin-bottom:10px;user-select:text;-webkit-user-select:text}
@media(prefers-reduced-motion:reduce){.fr button,.fl.sh .all,.fjt i{animation:none}}
</style>`);
const rnd=n=>Math.floor(Math.random()*n),mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},
 get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ── 麻將「發財旺」：點沒被壓住的牌放進下面 7 格，湊滿三張一樣的就消掉 ── */
const FACE=[['發','#2c9a41'],['財','#d0342a'],['旺','#e08416'],['福','#2f6fd6'],['春','#d4508a'],['t1',0,'藍貔貅'],['t2',0,'橘貔貅'],['gold',0,'元寶'],['shi',0,'柿子']];
const LAY=(()=>{const a=[],add=(c,r,ox,oy,z)=>{for(let j=0;j<r;j++)for(let i=0;i<c;i++)a.push({x:ox+i,y:oy+j,z})};add(5,4,0,0,0);add(4,3,.5,.5,1);add(3,2,1,1,2);add(2,1,1.5,1.5,3);add(1,1,1,4.15,0);add(1,1,3,4.15,0);return a})();   /* 20＋12＋6＋2＋2＝42 張 */
const over=(a,b)=>a.z>b.z&&Math.abs(a.x-b.x)<.99&&Math.abs(a.y-b.y)<.99;
/* 發牌：倒著想——每次從拿得到的牌裡隨便拿，連拿三張給同一個花色，所以照這個順序一定清得完 */
function deal(){const left=LAY.map((p,i)=>i),kind=[],ks=mix([...FACE.keys(),...mix([...FACE.keys()]).slice(0,LAY.length/3-FACE.length)]);
  for(let n=0;left.length;n++){const ok=left.filter(i=>!left.some(j=>over(LAY[j],LAY[i]))),i=ok[rnd(ok.length)];kind[i]=ks[Math.floor(n/3)];left.splice(left.indexOf(i),1)}return kind}
console.assert(LAY.length===42&&(k=>FACE.every((f,i)=>k.filter(x=>x===i).length%3===0))(deal()),'麻將發牌：每一種要是三的倍數');
const face=k=>FACE[k][1]?`<b style="color:${FACE[k][1]}">${FACE[k][0]}</b>`:`<img alt="" src="${A(FACE[k][0])}">`,nameOf=k=>FACE[k][2]||FACE[k][0];
function mj(root,{sfx,gone}){return new Promise(res=>{
  const w=shell(root,chip('剩','n',42,' 張'),`<div class="fj"></div><div class="fjt" role="status"></div><button type="button" class="fb">洗牌（剩 1 次）</button>`),bd=w.querySelector('.fj'),tr=w.querySelector('.fjt'),sh=w.querySelector('.fb'),t0=Date.now();
  const kind=deal(),on=new Set(LAY.keys());let tray=[],busy=false,end=false;
  const bw=bd.clientWidth,bh=bd.clientHeight-64,W=Math.min((bw-10)/5,bh/(5.15*1.2),84),H=W*1.2,ox=(bw-W*5)/2,oy=Math.max(0,(bh-H*5.15)/2),tw=Math.min((bw-26)/7,58);
  tr.style.cssText=`width:${tw*7+18}px;height:${tw*1.2+20}px;margin-top:-64px`;
  const bs=LAY.map((p,i)=>{const b=document.createElement('button');b.type='button';b.style.cssText=`left:${ox+p.x*W}px;top:${oy+p.y*H}px;width:${W-5}px;height:${H-6}px;z-index:${p.z*10+Math.round(p.y*2)};font-size:${W*.62}px`;b.onclick=()=>take(i);bd.append(b);return b});
  const free=i=>![...on].some(j=>over(LAY[j],LAY[i]));
  const paint=()=>{on.forEach(i=>{const f=free(i);bs[i].innerHTML=face(kind[i]);bs[i].className=f?'':'lock';bs[i].disabled=!f;bs[i].setAttribute('aria-label',nameOf(kind[i])+(f?'':'，被壓住'))});w.querySelector('[data-n]').textContent=on.size};
  const trayUI=ok=>{tr.innerHTML=tray.map((k,i)=>`<i class="${k===ok?'ok':''}" style="left:${8+i*tw}px;top:8px;width:${tw-6}px;height:${tw*1.2-4}px;font-size:${tw*.6}px">${face(k)}</i>`).join('');tr.setAttribute('aria-label','手上：'+(tray.map(nameOf).join('、')||'空的'))};
  const finish=win=>{end=true;setTimeout(()=>{if(gone())return res(null);const sec=Math.round((Date.now()-t0)/1000),n=(42-on.size-tray.length)/3;res(win?{s:1000-Math.min(900,sec),lbl:`${sec} 秒清光`,g:3,msg:`全部清光，用了 ${sec} 秒。發財旺！`}:{s:n,lbl:`湊成 ${n} 組`,g:n>=7?1:0,msg:`格子滿了。你湊成 ${n} 組${n>=7?'，很不錯！':'，湊到 7 組就有獎勵。'}`})},win?500:800)};
  async function take(i){if(busy||end||!on.has(i)||!free(i))return;busy=true;on.delete(i);bs[i].style.opacity=0;bs[i].style.pointerEvents='none';const k=kind[i];
    const at=tray.lastIndexOf(k);tray.splice(at<0?tray.length:at+1,0,k);sfx('tick');paint();trayUI();   /* 一樣的排在一起 */
    if(tray.filter(x=>x===k).length===3){await sleep(160);trayUI(k);sfx('chime');await sleep(260);tray=tray.filter(x=>x!==k);trayUI()}
    busy=false;if(gone())return res(null);if(!on.size&&!tray.length)return finish(true);if(tray.length>=7){sfx('thunk');sh.disabled=true;finish(false)}}
  /* 洗牌：桌上還剩的花色重新換位置 */
  sh.onclick=()=>{if(end||busy)return;sh.disabled=true;sh.textContent='洗過牌了';const l=[...on],ks=mix(l.map(i=>kind[i]));l.forEach((i,n)=>kind[i]=ks[n]);sfx('sparkle');paint()};
  const tm=setInterval(()=>{if(gone()){clearInterval(tm);res(null)}else if(end)clearInterval(tm)},300);paint();trayUI()})}

/* ── 開運籤：一天一支，同一天再抽還是同一支。全部都是好籤 ── */
const LOTS=[['大吉','一筆落下去，好運跟著來','大大的太陽','太陽黃','#f5b52e'],['大吉','紅紅火火，心想事成','一整面的紅燈籠','燈籠紅','#d63a2f'],['大吉','貔貅進門，好事成雙','兩隻貔貅','寶石藍','#2f6fd6'],['大吉','柿子紅了，事事如意','一籃柿子','柿子橘','#ee7a2b'],['大吉','花開滿樹，人也開心','盛開的梅花','梅花粉','#ee8fb0'],
 ['大吉','舉頭見月，抬腳見財','海上的月亮','月光白','#f4ecd0'],['中吉','慢慢畫，慢慢旺','一棵正在長大的樹','嫩葉綠','#8dbb4a'],['中吉','先打草稿，再發大財','家裡的貓狗','奶茶色','#c9a27c'],['中吉','顏色混一混，驚喜就出現','沒有名字的抽象畫','葡萄紫','#7a55b0'],['中吉','多看一眼，多一分福','窗外的風景','天空藍','#7fbfe6'],
 ['中吉','有朋友一起，福氣加倍','好朋友的臉','珊瑚色','#f2836f'],['中吉','吃飽了，靈感就來了','年夜飯裡最愛的那道菜','醬油咖啡','#6b4126'],['中吉','風來了，把煩惱吹走','隨風飄的麥田','麥子黃','#dcae4c'],['中吉','今天的你，比昨天更會畫','自畫像','蜜桃色','#f7b995'],['小吉','小小一筆，也算數','一朵小花','櫻花粉','#f6c1d1'],
 ['小吉','畫錯也沒關係，剛好變特色','隨手的塗鴉','灰藍色','#7d97ad'],['小吉','靜下來，好事聽得見','安靜的湖面','湖水綠','#5fb0a5'],['小吉','收一收桌子，財神好進門','桌上的小東西','木頭色','#b78552'],['小吉','多喝水，顏料也是','水彩的雲','雲朵白','#eef3f6'],['小吉','轉個彎，路更漂亮','回家的那條路','夕陽橘','#f29a5c'],
 ['上吉','金元寶在路上了','閃閃發亮的東西','金色','#e6b422'],['上吉','星星都站在你這邊','夜晚的星空','午夜藍','#27346b'],['上吉','魚兒游來，年年有餘','兩條金魚','金魚紅','#e4572e'],['上吉','放膽畫大一點','比你還大的一隻動物','草地綠','#4f9a4a']];
const day=()=>CnyBag.today();
function lotOf(){let o=get('otto2-cny-lot')||{};if(o.d!==day()){const seen=(o.seen||[]).slice(-LOTS.length+4),l=LOTS.map((x,i)=>i).filter(i=>!seen.includes(i)),i=l[rnd(l.length)];o={d:day(),i,seen:[...seen,i]};put('otto2-cny-lot',o)}return LOTS[o.i]||LOTS[0]}
/* 籤筒＝大熊的貔貅石雕（金箔眼睛，背上一個石筒），籤是畫筆。後半圈筒口 lot-b、前面整隻 lot-f，畫筆夾在中間 */
const tube=()=>{const st=(x,c,r,y,cls='')=>`<g class="${cls}"><g transform="rotate(${r} ${x} 250)"><rect x="${x-8}" y="${y}" width="16" height="150" rx="5" fill="#eec58c" stroke="${K}" stroke-width="3.5"/><rect x="${x-9}" y="${y-12}" width="18" height="23" rx="3" fill="#cfd3d6" stroke="${K}" stroke-width="3.5"/><path d="M${x-9} ${y-11}C${x-16} ${y-35} ${x-4} ${y-46} ${x} ${y-60}C${x+4} ${y-46} ${x+16} ${y-35} ${x+9} ${y-11}Z" fill="${c}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/></g></g>`,im=n=>`<image href="cny-art/lot-${n}.webp?v=1" x="0" y="100" width="300" height="320"/>`;
  return `<svg viewBox="0 0 300 420" aria-hidden="true"><g class="all">${im('b')}${st(126,'#2f6fd6',-9,100)}${st(174,'#3f9e5a',9,102)}${st(138,'#f5b52e',-4,84)}${st(163,'#7a55b0',5,88)}${st(150,'#d63a2f',0,96,'me')}${im('f')}</g></svg>`};
function lot(root,{sfx,gone}){return new Promise(res=>{const DM=window.DeviceMotionEvent,ask=DM&&DM.requestPermission,touch=matchMedia('(pointer:coarse)').matches,NEED=5;let n=0,end=false,last=0;
  const w=shell(root,'',`<button type="button" class="fl" aria-label="搖籤筒">${tube()}</button><p class="ftip" role="status">點籤筒 ${NEED} 下${touch&&DM&&!ask?'，或搖一搖手機':''}</p>${touch&&ask?'<button type="button" class="fb">改用搖手機</button>':''}`),b=w.querySelector('.fl'),me=w.querySelector('.me'),tip=w.querySelector('.ftip'),mo=w.querySelector('.fb');
  const off=()=>removeEventListener('devicemotion',move),hit=()=>{if(end)return;n++;sfx('drum');b.classList.remove('sh');void b.getBoundingClientRect();b.classList.add('sh');me.style.transform=`translateY(${-n*13}px)`;if(n<NEED){tip.textContent=['再搖…','有一支動了…','快出來了…','最後一下！'][n-1];return}
    end=true;off();clearInterval(tm);setTimeout(()=>{b.classList.add('out');sfx('chime');tip.textContent='抽到了！'},300);setTimeout(()=>{if(gone())return res(null);const[t,p,d,c,h]=lotOf();
      res({plain:1,again:false,s:0,g:1,h:'今天的開運籤',big:`<div class="slip"><div><b>${t}</b><br>${p.replace('，','<br>')}</div><p><i style="background:${h}"></i>幸運色<br>${c}</p></div>`,msg:`今天適合畫<b>${d}</b>。`,more:'<a class="red" href="index.html">約一堂課來畫</a>'})},1400)};
  const move=e=>{const a=e.acceleration&&e.acceleration.x!=null?e.acceleration:null,g=e.accelerationIncludingGravity,v=a?Math.hypot(a.x,a.y,a.z):g?Math.abs(Math.hypot(g.x,g.y,g.z)-9.8):0;if(v>11&&Date.now()-last>260){last=Date.now();hit()}};
  b.onclick=hit;if(DM&&!ask)addEventListener('devicemotion',move);if(mo)mo.onclick=()=>DM.requestPermission().then(r=>{if(r==='granted'){addEventListener('devicemotion',move);mo.hidden=true;tip.textContent='搖一搖手機！'}else tip.textContent='手機沒有開放，點籤筒也可以。'}).catch(()=>{tip.textContent='這支手機不能搖，點籤筒也可以。'});
  const tm=setInterval(()=>{if(gone()){clearInterval(tm);off();res(null)}},300)})}

/* ── 元宵猜燈謎：每天 3 題（同一天大家一樣），答對 2 題過關；多一盞「店裡的題目」由大熊在後台出，答案伺服器對 ── */
const RID=[['猜一位畫家','星空在他畫裡轉啊轉','梵谷','莫內','畢卡索','達文西'],['猜一位畫家','一池睡蓮，畫了一年又一年','莫內','梵谷','達利','畢卡索'],['猜一位畫家','正面和側面，放在同一張臉上','畢卡索','莫內','梵谷','達文西'],['猜一幅畫','她的微笑，大家猜了五百年','蒙娜麗莎','吶喊','星夜','睡蓮'],['猜一幅畫','站在橋上，摀著臉大叫','吶喊','蒙娜麗莎','向日葵','星夜'],
 ['猜一幅畫','包著頭巾回頭看，耳朵下面亮亮的','戴珍珠耳環的少女','蒙娜麗莎','吶喊','吻'],['猜一位畫家','金光閃閃，兩個人抱在一起','克林姆','孟克','莫內','梵谷'],['猜一位畫家','時鐘軟趴趴，掛在樹枝上','達利','畢卡索','克林姆','莫內'],['猜一幅畫','大大的浪，小小的富士山','神奈川沖浪裏','睡蓮','星夜','吶喊'],['猜一位畫家','戴帽子的先生，臉被青蘋果擋住','馬格利特','達利','孟克','梵谷'],
 ['猜一種花','梵谷把它插在花瓶裡，畫了好多次','向日葵','玫瑰','鬱金香','睡蓮'],['猜一個顏色','紅加黃，變成一顆水果','橘色','紫色','綠色','咖啡色'],['猜一個顏色','黃加藍，變成一片草地','綠色','橘色','紫色','粉紅色'],['猜一個顏色','紅加藍，變成一串葡萄','紫色','綠色','橘色','咖啡色'],['猜一個顏色','紅色遇到白色，臉就害羞了','粉紅色','橘色','紫色','黃色'],
 ['猜畫室的東西','頭髮站得直，喝了顏料才做事','畫筆','畫架','調色盤','圍裙'],['猜畫室的東西','站好好不會累，整天抱著畫','畫架','畫筆','畫布','水桶'],['猜畫室的東西','一個洞給大拇指，身上五顏六色','調色盤','水桶','畫布','畫架'],['猜畫室的東西','白白一片像雪地，等你來上色','畫布','調色盤','畫筆','水桶'],['猜畫室的東西','沾到顏料沒關係，有它幫你擋','圍裙','畫架','水桶','畫筆'],['猜畫室的東西','筆在裡面洗澡，水越洗越彩色','水桶','調色盤','圍裙','畫布']];
console.assert(RID.every(r=>r.length===6&&new Set(r).size===6),'燈謎選項重複');
const ridDay=d=>{const n=Math.round(Date.parse(d+'T00:00:00Z')/864e5),L=RID.length;return[0,1,2].map(i=>(n*3+i)%L*8%L)};   /* 一天三題，一個禮拜輪完 21 題 */
console.assert(new Set([...Array(7).keys()].flatMap(i=>ridDay(`2027-02-${14+i}`))).size===21,'燈謎 7 天內不要重複');
const rl=(c,t)=>`<svg viewBox="0 0 160 215" aria-hidden="true"><g stroke="${K}" stroke-width="5" stroke-linejoin="round"><path d="M80 0V22M80 156V176M66 154V172M94 154V172" stroke="#f0b23e" stroke-width="6"/><ellipse cx="80" cy="88" rx="70" ry="62" fill="${c}"/><ellipse cx="80" cy="88" rx="42" ry="62" fill="none" stroke-opacity=".3"/><rect x="48" y="18" width="64" height="15" rx="5" fill="#ffd85e"/><rect x="48" y="143" width="64" height="15" rx="5" fill="#ffd85e"/><rect x="58" y="172" width="44" height="40" rx="3" fill="#fffaf2" stroke-width="4"/></g><text x="80" y="110" text-anchor="middle" font-size="62" fill="#fff3c4">${t}</text><path d="M68 186H92M68 198H86" stroke="#c23e32" stroke-width="4" stroke-linecap="round"/></svg>`;
function riddle(root,{sfx,gone,shop}){return new Promise(res=>{const q=ridDay(day()),C=['#e23c2a','#3f7fc4','#3f9e5a'],E=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);let right=0,done=0,lock=false;
  const w=shell(root,chip('猜對','r',0,' / 3'),`<div class="fr" style="--n:${shop?4:3}">${q.map((x,i)=>`<button type="button" data-i="${i}">${rl(C[i],'謎')}第 ${i+1} 題</button>`).join('')}${shop?`<button type="button" data-i="s" class="${shop.done?'done':''}">${rl('#e0982f','店')}${shop.done?'答對了':'店裡題'}</button>`:''}</div><div class="fq" aria-live="polite"><p style="padding-top:60px">點一盞燈籠，看看寫了什麼。<br>答對 2 題就過關。</p></div>`),box=w.querySelector('.fq'),bs=w.querySelectorAll('.fr button');
  const finish=()=>{if(gone())return res(null);res({plain:1,s:0,g:right>=2?1:0,h:right===3?'三題全對！':right===2?'答對 2 題！':`答對 ${right} 題`,big:rl('#e23c2a',right>=2?'讚':'謎'),msg:right>=2?'明天還有新的燈謎。':'答對 2 題就過關，再猜一次吧。'})};
  const show=i=>{const[t,x,...a]=RID[q[i]];box.innerHTML=`<small>${t}</small><p>${x}</p><div class="fa">${mix([...a]).map(v=>`<button type="button">${v}</button>`).join('')}</div>`;
    box.querySelectorAll('.fa button').forEach(b=>b.onclick=()=>{if(lock)return;lock=true;const ok=b.textContent===a[0];b.className=ok?'y':'n';box.querySelectorAll('.fa button').forEach(v=>{if(v.textContent===a[0])v.className='y'});sfx(ok?'chime':'thunk');if(ok)w.querySelector('[data-r]').textContent=++right;bs[i].classList.add('done');bs[i].disabled=true;bs[i].lastChild.textContent=ok?'答對了':'答案：'+a[0];done++;
      setTimeout(()=>{lock=false;if(gone())return res(null);if(done===3)return finish();box.innerHTML=`<p style="padding-top:60px">${ok?'答對了！':'答案是<b style="font-weight:400;color:#c23e32">'+a[0]+'</b>。'}<br>再點下一盞。</p>`},1300)})};
  const store=()=>{box.innerHTML=`<small>答案在店裡，來上課時找找看</small><p>${E(shop.q)}</p>${shop.done?'<p>你已經答對了！</p>':'<form><input aria-label="你的答案" maxlength="30" autocomplete="off" placeholder="寫下答案"><p role="status" style="font-size:16px;margin:0 0 10px;min-height:1.6em"></p><button class="fb">送出</button></form>'}`;const f=box.querySelector('form');if(!f)return;
    f.onsubmit=async e=>{e.preventDefault();const v=f.querySelector('input').value.trim(),m=f.querySelector('p'),b=f.querySelector('button');if(!v||b.disabled)return;b.disabled=true;m.textContent='對答案中…';try{const r=await shop.ask(v);if(r.right){shop.done=true;sfx('chime');bs[3].classList.add('done');bs[3].lastChild.textContent='答對了';box.innerHTML=`<p style="padding-top:50px">答對了！<br>${E(r.text)}</p>`;return}sfx('thunk');m.textContent=r.text}catch(x){m.textContent=x.message}b.disabled=false}};
  bs.forEach(b=>b.onclick=()=>{if(lock)return;sfx('tick');b.dataset.i==='s'?store():show(+b.dataset.i)});
  const tm=setInterval(()=>{if(gone()){clearInterval(tm);res(null)}},300)})}
Object.assign(CnyMini,{mj,lot,riddle,rl,tube,face,_t:{deal,LAY,over,ridDay,LOTS,RID}})})();
