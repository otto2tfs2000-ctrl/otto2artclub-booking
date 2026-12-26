/* 過年新遊戲三個：麻將發財旺 mj、開運籤 lot、元宵猜燈謎 riddle。要先載 cny-mini.js（共用外框）。
   回傳格式跟 CnyMini 一樣 {s,lbl,g,msg}，多的：h 標題、big 大圖、plain 不記最高分、more 多的按鈕、again:false 不顯示再玩一次 */
(()=>{const{shell,chip,K,A,sleep}=CnyMini._;
document.head.insertAdjacentHTML('beforeend',`<style>
.fj{position:relative;flex:1;min-height:0;width:100%;max-width:560px}
.fj button,.fjt i{position:absolute;border:2.5px solid ${K};border-radius:9px;background:#fffdf8;box-shadow:3px 4px 0 #35a84a,3px 4px 0 2.5px ${K};padding:0;display:grid;place-items:center;font-family:inherit;font-style:normal;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:left .16s,top .16s,opacity .16s,filter .12s}
.fj .lock{filter:brightness(.58);cursor:default}.fj b,.fjt b{font-weight:400;line-height:1}.fj img,.fjt img{width:84%;height:80%;object-fit:contain;pointer-events:none}
.fjt{position:relative;flex:none;border:3px solid ${K};border-radius:16px;background:#8e3826;box-shadow:inset 0 4px 0 #5f2318,0 5px 0 ${K}}.fjt i{box-shadow:2px 3px 0 #35a84a,2px 3px 0 2px ${K};animation:fjin .16s}.fjt .ok{animation:fjok .28s forwards}@keyframes fjin{from{transform:scale(.6)}}@keyframes fjok{50%{transform:scale(1.18)}to{transform:scale(0)}}
.fb{flex:none;min-height:48px;padding:0 24px;border:2.5px solid ${K};border-radius:99px;background:#fffaf2;color:${K};font:17px "Otto Play","PingFang TC",sans-serif;box-shadow:0 4px 0 ${K};cursor:pointer}.fb:disabled{opacity:.45}.fb:active{transform:translateY(2px);box-shadow:0 2px 0 ${K}}
.fl{border:0;background:none;padding:0;width:min(74vw,300px);flex:0 1 430px;min-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.fl svg{width:100%;height:100%;overflow:visible;display:block}@keyframes flsh{20%{transform:rotate(-9deg)}50%{transform:rotate(8deg)}80%{transform:rotate(-5deg)}}
.nn>.fl.d3{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;touch-action:none;z-index:1}.nn>.fl.d3~.ftip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);margin:0;z-index:2;white-space:nowrap;background:#fffaf2;color:#2b2320;border:2.5px solid #2b2320;border-radius:99px;padding:9px 22px;box-shadow:0 3px 0 #2b2320;pointer-events:none}.fl.d3 canvas{pointer-events:none}.fl .flat{display:block;position:relative;height:100%}.fl .flat img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.fl .flat img+img{opacity:0}.fl.out .flat img+img{opacity:1}.fl.out .flat img:first-child{opacity:0}.fl.sh .flat{animation:flsh .34s;transform-origin:50% 90%}
.ftip{margin:0;font-size:18px;line-height:1.5;text-align:center;color:#ffe9c4;text-wrap:balance}
.slip{display:flex;flex-direction:row-reverse;justify-content:center;align-items:stretch;gap:0;height:100%;width:236px;margin:0 auto;color:${K};background:#fdeee0;border:2px solid #c23e32;outline:1px solid #c23e32;outline-offset:-7px;border-radius:4px;padding:12px;box-sizing:border-box;font-family:"Kaiti TC","BiauKai","DFKai-SB","Songti TC","Noto Serif TC",serif}
.slip>div{writing-mode:vertical-rl;text-align:center}.slip .hd{display:flex;align-items:center;justify-content:space-between;width:46px;padding:4px 0 4px 8px;border-left:1px solid #d98a7c;color:#c23e32;font-size:17px;letter-spacing:.08em}.slip .hd b{font-size:26px}.slip .hd small{font-size:13px}
.slip .po{flex:1;display:flex;flex-direction:column;justify-content:space-around;padding:0 6px;font-size:22px;letter-spacing:.14em;line-height:1.2}.slip .ft{border-right:1px solid #d98a7c;padding-right:6px;font-size:13px;letter-spacing:.08em;color:#8a4a3c}
.box .big:has(.slip){height:236px;margin-bottom:12px}.box .lk{display:block;margin-top:6px}.box .lk i{display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid ${K};vertical-align:-3px;margin-right:6px}.box .src{display:block;margin-top:6px;font-size:13px;color:#8a7466}
.fr{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px;width:100%;max-width:560px;flex:none;align-items:start}.fr button{border:0;background:none;padding:0;cursor:pointer;color:#ffe9c4;font:16px/1.4 "Otto Play","PingFang TC",sans-serif;transform-origin:50% 0;animation:frs 3.4s ease-in-out infinite alternate;-webkit-tap-highlight-color:transparent}.fr button:nth-child(even){animation-delay:-1.7s}.fr svg{width:100%;max-height:190px;display:block}.fr button:disabled{opacity:1;cursor:default}.fr .done svg{filter:saturate(.35) brightness(.72)}@keyframes frs{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.fq{width:min(440px,100%);min-height:270px;background:#fffaf2;color:${K};border:3px solid ${K};border-radius:24px;box-shadow:0 8px 0 ${K};padding:18px;text-align:center;font-size:19px;line-height:1.6;touch-action:auto}.fq p{margin:0 0 12px;text-wrap:balance}.fq small{display:block;font-size:15px;color:#a3402f;margin-bottom:4px}
.fa{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fa button{min-height:54px;border:2.5px solid ${K};border-radius:16px;background:#fff;color:${K};font:18px/1.3 "Otto Play","PingFang TC",sans-serif;box-shadow:0 4px 0 ${K};padding:6px;cursor:pointer}.fa .y{background:#bfe3b4}.fa .n{background:#f6c4ba}
.fq input{width:100%;min-height:50px;font:20px "Otto Play","PingFang TC",sans-serif;text-align:center;color:${K};background:#fff;border:2.5px solid ${K};border-radius:14px;margin-bottom:10px;user-select:text;-webkit-user-select:text}
@media(prefers-reduced-motion:reduce){.fr button,.fl.sh .flat,.fjt i{animation:none}}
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

/* ── 開運籤：一天一支，同一天再抽還是同一支。
   籤詩是《關聖帝君靈籤》一百首（又叫雷雨師籤，武財神關公的籤）裡的 24 支吉籤，過年只放吉籤。
   原文對過兩個來源：柿子文化《關聖帝君萬應靈籤 古籍新勘》目錄、通行百籤本（吉凶等級也照這本）。白話、畫什麼、幸運色是 Otto2 自己寫的。
   [第幾籤, 籤頭, 吉凶, 典故, 四句, 白話, 適合畫, 幸運色, 色碼] ── */
const LOTS=[[1,'甲甲','大吉','漢高祖入關','巍巍獨步向雲間','玉殿千官第一班','富貴榮華天付汝','福如東海壽如山','好運正旺，想做的事放手去做','大大的太陽','太陽黃','#f5b52e'],
 [2,'甲乙','上吉','張子房遊赤松','盈虛消息總天時','自此君當百事宜','若問前程歸縮地','須憑方寸好修為','運氣來了，把心顧好就會更順','遠遠的山','松樹綠','#4f8a5b'],
 [3,'甲丙','中吉','賈誼遇漢文帝','衣食自然生處有','勸君不用苦勞心','但能孝悌存忠信','福祿來時禍不侵','不用太操心，對家人好，福氣自己來','年夜飯裡最愛的菜','醬油咖啡','#6b4126'],
 [8,'甲辛','上上','大舜耕歷山','年來耕稼苦無收','今歲田疇定有秋','況遇太平無事日','士農工賈百無憂','前幾年辛苦了，今年輪到收成','金黃的稻田','稻穗金','#e0ae3c'],
 [9,'甲壬','大吉','宋太祖陳橋即位','望渠消息向長安','常把菱花仔細看','見說文書將入境','今朝喜色上眉端','等很久的好消息，快要到了','笑著的自己','蜜桃色','#f7b995'],
 [19,'乙壬','上吉','劉智遠得岳氏','嗟子從來未得時','今年星運頗相宜','營求動作都如意','和合婚姻誕貴兒','以前時機沒到，今年換你順','滿天的星星','午夜藍','#27346b'],
 [22,'丙乙','上吉','李太白遇唐明皇','碧玉池中開白蓮','莊嚴色相自天然','生來骨格超凡俗','正是人間第一仙','你本來就很好，做自己最亮眼','池裡的白蓮花','湖水綠','#5fb0a5'],
 [28,'丙辛','上吉','相如題橋','公侯將相本無種','好把勤勞契上天','人事盡從天理見','才高豈得困林泉','肯努力的人，不會一直被埋沒','一座漂亮的橋','晴空藍','#7fbfe6'],
 [30,'丙癸','中吉','柳毅傳書','奉公謹守莫欺心','自有亨通吉利臨','目下營求且休矣','秋期與子定佳音','先不急，老老實實走，秋天有好消息','海裡的龍宮','深海藍','#2f6f9e'],
 [31,'丁甲','中吉','蘇卿負信','秋冬作事只尋常','春到門庭漸吉昌','千里信音符遠望','萱堂快樂未渠央','春天一到，家裡就熱鬧起來','送給媽媽的花','康乃馨粉','#ee8fb0'],
 [36,'丁己','上吉','羅隱求官','功名富貴自能為','偶著仙鞭莫問伊','萬里鵬程君有分','吳山頂上好鑽龜','路很遠，但有你的份，儘管飛','展開翅膀的大鳥','雲朵白','#eef3f6'],
 [40,'丁癸','上吉','漢光武陷昆陽','新來換得好規模','何用隨他步與趨','只聽耳邊消息到','崎嶇歷盡見亨衢','不用跟別人一樣，難走的路快走完了','彎彎的山路','夕陽橘','#f29a5c'],
 [41,'戊甲','中吉','劉文龍求官','自南自北自東西','欲到天涯誰作梯','遇鼠逢牛三弄笛','好將名姓榜頭題','到處走走看看，時候到了就上榜','一隻小牛','奶茶色','#c9a27c'],
 [51,'己甲','上吉','御溝流紅葉','君今百事且隨緣','水到渠成聽自然','莫嘆年來不如意','喜逢新運稱心田','順其自然就好，新的好運來了','飄在水上的紅葉','楓葉紅','#d2552f'],
 [52,'己乙','上吉','匡衡夜讀書','兀坐幽居嘆寂寥','孤燈掩映度清宵','黃金忽報秋光好','活計扁舟渡北朝','安靜努力的人，會等到發亮的那天','夜裡的一盞燈','燈火黃','#f0b23e'],
 [58,'己辛','上吉','蘇秦背劍','蘇秦三寸足平生','富貴功名在此行','更好修為陰騭事','前程萬里自通亨','開口說話就有機會，順手多做好事','正在說話的人','珊瑚色','#f2836f'],
 [64,'庚丁','上上','管鮑分金','吉人相遇本和同','況有持謀天水翁','人力不勞公論協','事成功倍笑談中','遇到對的人，說說笑笑事情就成了','你最好的朋友','向日葵黃','#f3c02f'],
 [65,'庚戊','上上','蒙正木蘭和詩','朔風凜凜正窮冬','多羨門庭喜氣濃','更入新春人事後','衷言方得信先容','外面冷，家裡暖，過完年話就說得通','雪地裡的紅梅','梅花紅','#cf3f57'],
 [66,'庚己','上上','杜甫遊春','耕耘只可在鄉邦','何用求謀向外方','見說今年新運好','門闌喜氣事雙雙','不用跑遠，好事就在家附近，還成雙','兩隻貔貅','寶石藍','#2f6fd6'],
 [74,'辛丁','上吉','崔武求官','崔巍崔巍復崔巍','履險如夷去復來','身似菩提心似鏡','長安一道放春回','再高的山也過得去，心靜路就平','一層一層的高山','灰藍色','#7d97ad'],
 [75,'辛戊','中吉','劉小姐愛蒙正','生前結得好緣姻','一笑相逢情自親','相當人物無高下','得意休論富與貧','笑一個，好緣分就靠過來','兩個人牽著手','櫻花粉','#f6c1d1'],
 [82,'壬乙','上吉','宋仁宗認母','彼亦儔中一輩賢','勸君特達與周旋','此時賓主歡相會','他日王侯卻並肩','今天多認識一個人，以後多一個貴人','熱鬧的一桌人','葡萄紫','#7a55b0'],
 [86,'壬己','上上','管鮑為賈','一般行貨好招邀','積少成多自富饒','常把他人比自己','管須日後勝今朝','一點一點存，今年會比去年好','一整串銅錢','元寶金','#e6b422'],
 [88,'壬辛','上吉','高文定守困','從前作事總徒勞','纔見新春時漸遭','百計營求都得意','更須守己莫心高','過完年就開始順，得意時別飄','剛冒出來的新芽','嫩葉綠','#8dbb4a']];
/* 每支籤配一堂課：第幾籤:[課名（要跟後台課程管理一字不差）, 按鈕上的字]。課名改了或下架，預約頁會當作沒指定，照常選課 */
const WANT={1:['選圖繪畫','畫一顆大大的太陽'],
 2:['選圖繪畫','畫一座遠遠的山'],
 3:['創作繪畫','畫下年夜飯那道菜'],
 8:['奢華水晶金箔流動畫','用金箔做一片金黃'],
 9:['透明框-似顏繪','畫一張笑著的自己'],
 19:['Crystal Night 水晶星辰','把滿天星星帶回家'],
 22:['透明框-觀葉植物、花卉','畫一朵白蓮花'],
 28:['選圖繪畫','畫一座漂亮的橋'],
 30:['透明框-海洋動物','畫一片深深的海'],
 31:['油畫浮雕花藝','做一幅花送媽媽'],
 36:['選圖繪畫','畫一隻展翅的大鳥'],
 40:['創作繪畫','畫一條夕陽下的山路'],
 41:['選圖繪畫','畫一隻小牛'],
 51:['壓花托盤','把花葉留在托盤裡'],
 52:['邏輯素描課程','用素描畫一盞燈'],
 58:['創作繪畫','畫一個正在說話的人'],
 64:['透明框-似顏繪','和好朋友畫在一起'],
 65:['選圖繪畫','畫一枝雪地裡的紅梅'],
 66:['馥桂雙魚','好事成雙，畫一對魚'],
 74:['黃金雪山擴香流動石','做一座會香的雪山'],
 75:['透明框-似顏繪','畫下牽手的兩個人'],
 82:['創作繪畫','畫熱鬧的一桌人'],
 86:['黃金樹','種一棵黃金樹'],
 88:['透明框-觀葉植物、花卉','畫一株剛冒的新芽']};
console.assert(LOTS.every(l=>WANT[l[0]]),'有籤沒配到課程');
const num=n=>{const D='〇一二三四五六七八九',a=Math.floor(n/10),b=n%10;return(a?(a>1?D[a]:'')+'十':'')+(b?D[b]:'')};
const day=()=>CnyBag.today();
function lotOf(){let o=get('otto2-cny-lot')||{};if(o.d!==day()){const seen=(o.seen||[]).slice(-LOTS.length+4),l=LOTS.map((x,i)=>i).filter(i=>!seen.includes(i)),i=l[rnd(l.length)];o={d:day(),i,seen:[...seen,i]};put('otto2-cny-lot',o)}return LOTS[o.i]||LOTS[0]}
/* 平面圖（cny-lot3d.js 拍下來的）：0＝選單用，虎爺咬著籤；1＝玩的時候，立體的載不到才看得到，一開始桌子蓋著、抽到換成虎爺 */
const tube=n=>n?`<span class="flat"><img src="cny-art/lot-t0.webp?v=4" alt=""><img src="cny-art/lot-t1.webp?v=5" alt=""></span>`:'<img src="cny-art/lot-t.webp?v=5" alt="">';
/* 籤詩那張紙；lotDone＝今天抽過了，回同一張（不用再搖一次） */
const lotCard=L=>{const[n,g,t,o,a,b2,c2,d2,m,d,c,h]=L;return {plain:1,again:false,s:0,g:1,h:'今天的開運籤',big:`<div class="slip"><div class="hd"><b>${t}</b><span>第${num(n)}籤</span><small>${g}</small></div><div class="po">${[a,b2,c2,d2].map(x=>`<span>${x}</span>`).join('')}</div><div class="ft">典故　${o}</div></div>`,msg:`${m}。<span class="lk"><i style="background:${h}"></i>幸運色${c}，適合畫<b>${d}</b></span><small class="src">籤詩出自《關聖帝君靈籤》，武財神關公的籤</small>`,more:`<a class="red" href="index.html?go=book&want=${encodeURIComponent(WANT[n][0])}">${WANT[n][1]}</a><small class="src">這堂課是「${WANT[n][0].replace('Crystal Night ','')}」，按下去可以直接約</small>`}},lotDone=()=>(get('otto2-cny-lot')||{}).done===day()?lotCard(lotOf()):null;
/* head＝立體虎爺（cny-lot3d.js，promise），載好就換掉平面圖。按「開始」那一下就要晃動權限（iPhone 規定要在點按當下要） */
function lot(root,{sfx,gone,head}){return new Promise(res=>{const DM=window.DeviceMotionEvent,touch=matchMedia('(pointer:coarse)').matches,NEED=5,L=lotOf(),nm='第'+num(L[0])+'籤';let n=0,end=false,last=0,d3=null;
  let perm=null;if(touch&&DM&&DM.requestPermission)try{perm=DM.requestPermission()}catch(e){perm=Promise.reject(e)}
  const w=shell(root,'',`<button type="button" class="fl" aria-label="搖一搖桌子">${tube(1)}</button><p class="ftip" role="status">${touch&&DM&&!perm?'拿起手機搖一搖':'點桌子 5 下'}</p>`),b=w.querySelector('.fl'),tip=w.querySelector('.ftip');
  if(head)head.then(H=>gone()||n||end?null:H.open(b,nm)).then(o=>{if(!o)return;if(gone())return o.stop();d3=o;if(n)o.hit(n)}).catch(e=>console.warn('立體虎爺開不了，用平面圖',e));
  const off=()=>{removeEventListener('devicemotion',move);removeEventListener('pointermove',look)},hit=()=>{if(end)return;n++;sfx('drum');try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}if(d3)d3.hit(n);b.classList.add('on');b.classList.remove('sh');void b.getBoundingClientRect();b.classList.add('sh');if(n<NEED){tip.textContent=['布簾後面有聲音…','有爪子伸出來了…','虎爺在偷看你…','最後一下！'][n-1];return}
    end=true;removeEventListener('devicemotion',move);clearInterval(tm);if(d3)d3.out();setTimeout(()=>{b.classList.add('out');sfx('chime');tip.textContent=d3?'虎爺出來了！':'虎爺咬籤來！';if(d3)setTimeout(()=>{if(!gone()){sfx('chime');tip.textContent='這支給你'}},3500)},300);setTimeout(()=>{off();if(d3)d3.stop();if(gone())return res(null);put('otto2-cny-lot',{...get('otto2-cny-lot'),done:day()});res(lotCard(L))},d3?6000:1900)};
  /* 手機斜，頭就跟著轉；晃得夠大力才算一下。iPhone 和 Android 的重力方向相反，所以看機種換正負 */
  const move=e=>{const a=e.acceleration&&e.acceleration.x!=null?e.acceleration:null,g=e.accelerationIncludingGravity,v=a?Math.hypot(a.x,a.y,a.z):g?Math.abs(Math.hypot(g.x,g.y,g.z)-9.8):0;if(d3){if(a&&v>2.5)d3.acc(a.x,a.y);if(g&&g.x!=null&&v<4){const k=(/iP(hone|ad|od)/.test(navigator.userAgent)?-1:1)/9.8;d3.tilt(-g.x*k*.9,(.55-g.z*k)*.35)}}if(v>10&&Date.now()-last>280){last=Date.now();hit()}},
   look=e=>{if(d3&&px!=null&&e.buttons){d3.turn(e.clientX-px);far+=Math.abs(e.clientX-px);px=e.clientX}else if(d3&&e.pointerType==='mouse')d3.tilt((e.clientX/innerWidth-.5)*1.1,(e.clientY/innerHeight-.5)*.4)};
  let px=null,far=0;b.onpointerdown=e=>{px=e.clientX;far=0};b.onclick=()=>{if(far<14)hit();far=0};/* 手指滑＝轉著看，不算一下 */addEventListener('pointermove',look);if(DM&&!perm)addEventListener('devicemotion',move);
  if(perm)perm.then(r=>{if(r!=='granted')throw 0;if(end||gone())return;addEventListener('devicemotion',move);if(!n)tip.textContent='拿起手機搖一搖'}).catch(()=>{if(!n)tip.textContent='點桌子 5 下'});
  const tm=setInterval(()=>{if(gone()){clearInterval(tm);off();if(d3)d3.stop();res(null)}},300)})}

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
Object.assign(CnyMini,{mj,lot,lotDone,riddle,rl,tube,face,_t:{deal,LAY,over,ridDay,LOTS,WANT,RID}})})();
