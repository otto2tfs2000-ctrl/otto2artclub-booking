/* 小熊跳跳（過年版的「雪地跳跳」平面版）。速度、重力、跳 3 下、出現機率、分數、第 40 秒加速、每 30 秒飛過一次，全部照 jump.js 的 play2d；只換畫面。
   CnyJump.play(root,{bcap,sfx,gone}) → Promise<{sc,b,sec,crashed}|null>（null＝中途關掉）。要先載 cny-nian.js（花紋、藍貔貅共用） */
window.CnyJump=(()=>{
const K='#2b2320',FONT='"Huninn","PingFang TC","Microsoft JhengHei",sans-serif',TAU=Math.PI*2,FLY=6,DBL=5,BOOST=5,JUMPS=3,
  EVERY=/[?&]fly=1/.test(location.search)?6:30; /* ?fly=1：測試用，6 秒貔貅就來 */
const ITEMS={g1:{g:1,lab:'+1',w:44},g2:{g:2,lab:'+2',w:14},g5:{g:5,lab:'+5',w:6,high:1,glow:'#ffe05a'},
  c1:{b:1,lab:'紅利 1',w:7},c3:{b:3,lab:'紅利 3',w:2.5,big:1,glow:'#ffe05a'},c5:{b:5,lab:'紅利 5',w:1,high:1,glow:'#a6f0b8'},
  bell:{dbl:1,lab:'雙倍',w:6,glow:'#ffb35c'},xg:{g:10,lab:'+10',w:0,huge:1,glow:'#ffe05a'},xb:{bomb:1,lab:'扣一半',w:0},xs:{boost:1,lab:'加速×2',w:0,glow:'#9be7ff'}};
const IK=Object.keys(ITEMS).filter(k=>ITEMS[k].w>0),IW=IK.reduce((a,k)=>a+ITEMS[k].w,0);
/* 畫圖小工具 */
const P=(x,d,f,w=3,s=K)=>{const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p)}if(w){x.lineWidth=w;x.strokeStyle=s;x.lineJoin=x.lineCap='round';x.stroke(p)}},
  O=(x,a,b,r,f,w=3,ry=r,rot=0)=>{x.beginPath();x.ellipse(a,b,r,ry,rot,0,TAU);if(f){x.fillStyle=f;x.fill()}if(w){x.lineWidth=w;x.strokeStyle=K;x.stroke()}},
  star=(x,a,b,r,f)=>P(x,`M${a} ${b-r}Q${a+r*.2} ${b-r*.2} ${a+r} ${b}Q${a+r*.2} ${b+r*.2} ${a} ${b+r}Q${a-r*.2} ${b+r*.2} ${a-r} ${b}Q${a-r*.2} ${b-r*.2} ${a} ${b-r}Z`,f,0),
  T=(x,t,a,b,z,f)=>{x.font=`${z}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;x.fillText(t,a,b)};
const packet=(x,ch)=>{P(x,'M13 6H47Q51 6 51 10V50Q51 54 47 54H13Q9 54 9 50V10Q9 6 13 6Z','#d8412f');P(x,'M10 9H50Q46 26 30 27Q14 26 10 9Z','#ec6a50',2.4,'#f7d060');if(ch)T(x,ch,30,41,21,'#ffe27a');else{O(x,30,28,8,'#ffd85e',2.6);star(x,30,28,5.5,'#c23e32')}};
const WORD=['發','財','旺'];
const ART={g1:x=>packet(x,'發'),xg:x=>{packet(x);P(x,'M9 40H51',null,5,'#ffd85e');star(x,18,15,4,'#fff3c4')},
  g2:x=>{O(x,30,33,20,'#f58f2a');O(x,23,26,4.5,'#ffc070',0);P(x,'M30 14Q34 4 47 7Q44 17 30 14Z','#4f9a4a',2.6);P(x,'M30 15V10',null,3)},
  g5:x=>{O(x,30,24,13,'#ffe27a',3,12);P(x,'M4 24Q12 30 18 28Q30 34 42 28Q48 30 56 24Q54 46 42 49H18Q6 46 4 24Z','#ffc93c');P(x,'M14 38Q18 44 24 44',null,3.4,'#fff3b8')},
  c1:x=>{O(x,30,30,22,'#ffc93c');O(x,30,30,16,null,2);star(x,30,30,11,'#c9731f')},
  c5:x=>{P(x,'M18 8H46Q52 8 52 14V46Q52 52 46 52H18Z','#3f9e5a');P(x,'M14 6H40Q45 6 45 11V45Q45 50 40 50H14Q9 50 9 45V11Q9 6 14 6Z','#fffdf6');T(x,'發',27,29,27,'#2f8f4e')},
  bell:x=>{P(x,'M30 2V9M30 47V57M24 47V53M36 47V53',null,3,'#e0982f');O(x,30,28,22,'#e8452f',3,18);O(x,30,28,9,null,2,18);P(x,'M20 9H40V13H20ZM20 43H40V47H20Z','#ffd85e',2.6)},
  xb:x=>{[[18,14],[18,28],[18,42]].forEach(([a,b],i)=>{for(const s of[-1,1]){x.save();x.translate(30,b);x.rotate(s*.5);P(x,`M${s>0?2:-17} -5h15v10h-15Z`,i%2?'#c9301f':'#e8452f',2.4);x.restore()}});P(x,'M30 4V54',null,3,'#8a5a2a');star(x,30,7,11,'#ffd85e');star(x,30,7,6,'#fff')},
  xs:x=>{x.save();x.translate(30,30);x.rotate(.75);P(x,'M-7 18L-12 28H12L7 18Z','#ffb03a');P(x,'M-9 -12H9V18H-9Z','#3f8fd0');P(x,'M-12 -11L0 -28L12 -11Z','#ffd85e');P(x,'M-9 0H9',null,4,'#fff');x.restore()},
  /* 障礙：辦桌紅板凳（大的＝疊兩張） */
  stool:x=>{P(x,'M12 14L4 56H13L20 24H40L47 56H56L48 14Z','#d8392b');P(x,'M11 38H49',null,5,'#b52a20');P(x,'M10 5H50Q54 5 53 10L52 16H8L7 10Q6 5 10 5Z','#ec5140');P(x,'M24 10Q30 13 36 10',null,2.6,'#8e2a20')}};
ART.c3=ART.c1;
const spr=(w,h,k,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const x=c.getContext('2d');x.scale(k,k);f(x);return c};
/* 老街店面：5 間，最後罩一層夕陽色，往後退才不會跟紅包搶 */
const SHOPS=[['年貨行','#f3d9a8','#b8503c',0],['茶樓','#e7b592','#4f7a78',1],['餅舖','#f6e3c0','#c9803a',0],['布莊','#d9c3c9','#5d5a86',1],['燈籠店','#f1c9a0','#a8443a',0]];
const shop=([t,wall,roof,two])=>x=>{const top=two?30:74;P(x,`M16 ${top}H134V190H16Z`,wall);
  P(x,`M2 ${top+4}Q16 ${top} 24 ${top-24}H126Q134 ${top} 148 ${top+4}Z`,roof);for(let i=0;i<9;i++)P(x,`M${30+i*11.3} ${top-22}V${top}`,null,2,'#0000002e');
  if(two){P(x,'M30 48H60V78H30ZM90 48H120V78H90Z','#ffe9a6');P(x,'M45 48V78M30 63H60M105 48V78M90 63H120',null,2.2);P(x,'M12 92H138V100H12Z',roof)}
  P(x,'M40 104H110V126H40Z','#8e2a20');T(x,t,75,116,17,'#ffe08a');P(x,'M30 140H120V190H30Z','#6a3b30');P(x,'M36 146H72V190M114 146H78V190',null,2,'#c98a5a');
  for(let i=0;i<8;i++)P(x,`M${15+i*15} 128H${30+i*15}V140Q${22.5+i*15} 149 ${15+i*15} 140Z`,i%2?'#fff6e4':roof,2);
  for(const a of[14,136]){P(x,`M${a} ${top+6}V${top+14}`,null,2);O(x,a,top+24,11,'#e8503a',2.4,10);P(x,`M${a} ${top+34}V${top+42}`,null,2.4,'#e0982f')}
  x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,196,140,.4)';x.fillRect(0,0,150,190)};
const far=x=>{x.fillStyle='#ef9f7c';for(const[a,y,w]of[[0,50,70],[62,26,60],[116,60,80],[190,38,64],[246,56,74]]){x.fillRect(a+8,y+12,w-16,120);x.beginPath();x.moveTo(a-6,y+16);x.quadraticCurveTo(a+8,y+12,a+14,y-6);x.lineTo(a+w-14,y-6);x.quadraticCurveTo(a+w-8,y+12,a+w+6,y+16);x.fill()}};
/* 小黑熊：紅唐裝＋瓜皮帽。原點在腳底中間，高 74 */
function bear(x,run,air,hurt){const s=air?.9:Math.sin(run),B='#38302f',leg=(a,k)=>{x.save();x.translate(a,-13);x.rotate(k);P(x,'M-5 -3H5V7Q11 8 11 13H-6Q-7 5 -5 -3Z',B,2.4);x.restore()},arm=(a,k)=>{x.save();x.translate(a,-31);x.rotate(k);O(x,0,14,4.6,B,2.2);P(x,'M-5 -2Q0 -5 5 -2L6 11H-6Z','#c9301f',2.4);P(x,'M-6 11H6',null,3,'#ffd85e');x.restore()};
  leg(-6,s*.75);arm(11,-s*.9-(air?.8:0));leg(7,-s*.75);
  P(x,'M-15 -12Q-18 -36 0 -38Q18 -36 16 -12Q0 -6 -15 -12Z','#e23c2a',2.6);P(x,'M-14 -13Q0 -8 15 -13',null,3,'#ffd85e');P(x,'M8 -35Q11 -22 9 -11',null,2,'#ffd85e');for(const y of[-29,-21])O(x,10,y,2,'#ffd85e',1.4);
  O(x,-13,-66,7,B,2.6);O(x,-13,-66,3.4,'#b9806a',0);O(x,17,-66,7,B,2.6);O(x,17,-66,3.4,'#b9806a',0);O(x,2,-51,21,B,2.6,18.5);
  O(x,11,-45,10,'#f7e3cb',2,7.5);O(x,14,-48.5,3.6,K,0,2.6);P(x,'M14 -46Q14 -41 9 -41M14 -46Q15 -42 18 -42',null,1.8);
  for(const a of[3,17])if(hurt)P(x,`M${a-3} -58l6 6M${a+3} -58l-6 6`,null,2.4,'#fff');else{O(x,a,-55,3.8,'#fff',0);O(x,a+1,-55,2.5,K,0);O(x,a+1.9,-56,.9,'#fff',0)}
  O(x,0,-45,3.4,'#f08a74',0,2.4);
  P(x,'M-9 -66Q-6 -79 4 -78Q13 -77 14 -66Q2 -71 -9 -66Z','#c9301f',2.4);P(x,'M-9 -66Q2 -71 14 -66',null,3,'#ffd85e');O(x,4,-79,2.8,'#ffd85e',1.8);
  arm(-9,s*.9+(air?.9:0))}
if(!document.getElementById('cjCss'))document.head.insertAdjacentHTML('beforeend',`<style id="cjCss">.cj{position:absolute;inset:0;overflow:hidden;background:#7c1719;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:${FONT}}.cj canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.cjh{position:absolute;left:10px;right:110px;top:calc(env(safe-area-inset-top,0px) + 9px);display:flex;flex-wrap:wrap;gap:6px;pointer-events:none;font-size:15px;color:${K}}.cjh span{background:#fffaf2;border:2.5px solid ${K};border-radius:99px;padding:4px 11px;box-shadow:0 3px 0 ${K};white-space:nowrap}.cjh b{font-weight:400;font-size:19px;color:#c23e32;font-variant-numeric:tabular-nums}.cjh .d{background:#ffd85e}.cjh .o{background:#9be7ff}.cjh [hidden]{display:none}
.cjt{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);margin:0;text-align:center;pointer-events:none;font-size:17px;color:#ffe9c4}</style>`);
const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
async function play(root,{bcap=3,sfx=()=>{},gone=()=>false}={}){
  root.innerHTML=`<div class="cj"><canvas></canvas><div class="cjh"><span><b data-t>0</b> 秒</span><span>紅包 <b data-s>0</b></span><span>紅利 <b data-b>0</b></span><span class="d" data-d hidden>雙倍 <b>5</b></span><span class="o" data-o hidden>加速×2 <b>5</b></span></div><p class="cjt">點一下跳，在空中還能再點，最多連跳 3 下</p></div>`;
  const ov=root.firstElementChild,$=s=>ov.querySelector(s),cv=$('canvas'),x=cv.getContext('2d'),DP=Math.min(2,devicePixelRatio||1),W=ov.clientWidth,H=ov.clientHeight;cv.width=W*DP;cv.height=H*DP;
  const[tile,px,gold,tiles]=await Promise.all([img(CnyNian.tile),img(CnyNian.art('blue3d')),img(CnyNian.art('gold')),img(CnyNian.art('tiles')),Promise.race([document.fonts.load('20px Huninn','年貨行茶樓餅舖布莊燈籠店發財旺').catch(()=>{}),new Promise(r=>setTimeout(r,1500))])]);
  if(gone())return null;
  return new Promise(res=>{
  const U=Math.min(W,560)/400,S=U*DP,GROUND=Math.round(H*.64),GRAV=H*2.9,JUMP=H*1.02,
    A={};for(const k in ART)A[k]=spr(60,60,S*1.1,ART[k]);const G1=WORD.map(w=>spr(60,60,S*1.1,c=>packet(c,w)));
  /* 元寶、發財麻將用大熊畫的 */
  [['g5',gold],['c5',tiles]].forEach(([k,m])=>{if(m)A[k]=spr(60,60,S*1.1,c=>{const z=58/Math.max(m.width,m.height);c.drawImage(m,30-m.width*z/2,30-m.height*z/2,m.width*z,m.height*z)})});
  const houses=SHOPS.map(v=>spr(150,190,S*1.25,shop(v))),farS=spr(320,170,S*1.4,far),TW=124*U,
    wall=tile&&spr(124,124,S,c=>c.drawImage(tile,0,0,124,124)),
    bg=spr(W,H,DP,c=>{const g=c.createLinearGradient(0,0,0,GROUND);g.addColorStop(0,'#ffd9a0');g.addColorStop(.55,'#ffc79a');g.addColorStop(1,'#f9ab8c');c.fillStyle=g;c.fillRect(0,0,W,H);O(c,W*.72,H*.24,62*U,'#fff0c2',0);
      for(const[a,b,k]of[[.12,.2,1],[.62,.33,.8],[.95,.15,.9]]){c.fillStyle='#fff3dcaa';for(const[q,r,z]of[[-30,4,15],[-10,-6,21],[14,-2,18],[34,5,13]]){c.beginPath();c.arc(W*a+q*U*k,H*b+r*U*k,z*U*k,0,TAU);c.fill()}c.fillRect(W*a-30*U*k,H*b+2*U*k,64*U*k,17*U*k)}});
  const bh=74*U,be={x:W*.2,y:GROUND,vy:0,air:0,jumps:0,h:bh,w:bh/1.4,run:0},fly={on:0,t:0,next:EVERY,warn:0,drop:0,stars:0,x:0,y:0};
  let boost=0,things=[],fx=[],gift=0,bon=0,dbl=0,t0=performance.now(),el=0,over=false,flash=0,shake=0,nextItem=.6,nextObs=2.6,scroll=0,coins=0,lastT=-1,fast=0,fin=false;
  const end=r=>{if(!fin){fin=true;res(r)}},hud=()=>{$('[data-s]').textContent=gift;$('[data-b]').textContent=bon},say=(a,b,t,c,al=1,big)=>fx.push({x:a,y:b,t,c,a:al,big});
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(over)return;if(be.jumps<JUMPS){be.vy=-(be.jumps?JUMP*.78:JUMP);be.jumps++;be.air=1;sfx('tick')}});
  const ramp=()=>Math.max(0,Math.min(1,(el-40)/30)),sp1=()=>1+ramp()*.6,speed=()=>sp1()*W*.42*(boost>0?1.35:1),LV=[28,150,250];
  const pick=()=>{for(let n=0;n<6;n++){let r=Math.random()*IW,k=IK[0];for(const q of IK)if((r-=ITEMS[q].w)<=0){k=q;break}if(ITEMS[k].b&&coins>=6)continue;return k}return'g1'};
  const item=()=>{const k=pick(),I=ITEMS[k];if(I.b)coins++;const lv=I.high?2:(Math.random()<.35?0:Math.random()<.75?1:2),y=GROUND-LV[lv]*U,n=(!I.high&&!I.dbl&&Math.random()<.35)?3:1;for(let j=0;j<n;j++)things.push({k,v:(n+j+Math.floor(el))%3,x:W+40+j*46*U,y:y-(n>1?Math.sin(j/(n-1)*Math.PI)*30*U:0),r:22*U})};
  const flyTick=dt=>{if(!fly.on){if(!fly.warn&&el>=fly.next-2){fly.warn=1;say(W/2,H*.3,'貔貅送財來了！','#ffd85e',2,1);sfx('chime')}if(el>=fly.next)Object.assign(fly,{on:1,t:0,drop:.3,stars:0});return}
    fly.t+=dt;const p=fly.t/FLY;fly.x=W+150-(W*.95+150)*p;fly.y=H*.2+Math.sin(fly.t*3)*8;
    if(fly.x<W*.98&&fly.x>W*.38&&(fly.drop-=dt)<=0){fly.drop=.45;const r=Math.random();let k=r<.5?'xg':r<.85?'xb':'xs';if(k==='xs'&&fly.stars++>=1)k='xg';things.push({k,x:fly.x-30*U,y:fly.y+20*U,ty:GROUND-LV[Math.floor(Math.random()*3)]*U,fall:1,r:(k==='xg'?26:22)*U})}
    if(p>=1){fly.on=0;fly.warn=0;fly.next+=EVERY}};
  const eat=o=>{o.done=1;const I=ITEMS[o.k],m=dbl>0||boost>0?2:1;
    if(I.bomb){const l=gift-Math.floor(gift/2);gift-=l;flash=.7;shake=.3;say(o.x,o.y,l?`砰！紅包少一半 -${l}`:'砰！','#ff8a76',1.4);sfx('thunk');return hud()}
    if(I.boost){boost=BOOST;say(o.x,o.y,'加速！紅包雙倍 5 秒','#9be7ff',1.4);return sfx('toot')}
    if(I.dbl){dbl=DBL;say(o.x,o.y,'雙倍 5 秒！','#ffd85e',1.3);return sfx('chime')}
    if(I.g){gift+=I.g*m;say(o.x,o.y,'+'+I.g*m,m>1||I.g>=5?'#ffd85e':'#fff');sfx(I.g>=5?'sparkle':'pop')}
    if(I.b){const b0=bon;bon=Math.min(bcap,bon+I.b*m);const g=bon-b0;say(o.x,o.y,g?`紅利 +${g}${bon>=bcap?'（滿了）':''}`:'紅利滿了','#ffd85e');sfx('sparkle')}hud()};
  const loop=(list,w,sp,y,h)=>{const per=list.length*w;for(let i=0;i<list.length;i++){const a=((i*w-scroll*sp)%per+per)%per;for(const q of[a,a-per])if(q<W&&q>-w)x.drawImage(list[i],q,y,w+.5,h)}};
  const farL=Array(Math.ceil(W/(320*U))+1).fill(farS),houseL=[];while(houseL.length*150*U<W+150*U*2||houseL.length<5)houseL.push(...houses);
  function draw(dt){x.setTransform(DP,0,0,DP,0,0);x.save();if(shake>0){shake-=dt;x.translate((Math.random()-.5)*12,(Math.random()-.5)*12)}
    x.drawImage(bg,0,0,W,H);loop(farL,320*U,.12,GROUND-262*U,170*U);x.fillStyle='#ef9f7c';x.fillRect(0,GROUND-100*U,W,100*U);loop(houseL,150*U,.4,GROUND-200*U,190*U);
    /* 石板路＋下面的錢幣花紋矮牆（手指按的地方，不放東西） */
    const R=34*U;x.fillStyle='#8f5a4a';x.fillRect(0,GROUND-14*U,W,14*U);x.fillStyle='#f0c08e';x.fillRect(0,GROUND-2,W,R);x.strokeStyle='#b97a58';x.lineWidth=2;x.beginPath();for(let g=-(scroll%(64*U));g<W+40;g+=64*U){x.moveTo(g,GROUND);x.lineTo(g-10*U,GROUND+R)}x.moveTo(0,GROUND+R*.5);x.lineTo(W,GROUND+R*.5);x.stroke();
    x.fillStyle='#7c1719';x.fillRect(0,GROUND+R,W,H);if(wall)for(let a=-(scroll%TW);a<W;a+=TW)for(let b=GROUND+R+8*U;b<H;b+=TW)x.drawImage(wall,a,b,TW+.5,TW+.5);
    x.fillStyle='#ffd85e';x.fillRect(0,GROUND+R,W,7*U);x.fillStyle=K;x.fillRect(0,GROUND+R-1.5,W,3);x.fillRect(0,GROUND+R+7*U-1.5,W,3);x.fillRect(0,GROUND-1.5,W,3);
    if(fly.on&&px){const s=165*U,q=px.width/4,n=Math.round(7.5+7.5*Math.sin(fly.t*2.2)); /* blue3d＝立體貔貅轉身 16 格（4×4），側面→看鏡頭 */x.save();x.translate(fly.x,fly.y);x.rotate(Math.sin(fly.t*3)*.07);x.drawImage(px,n%4*q,(n>>2)*q,q,q,-s/2,-s*.6,s,s);for(const[a,b,r]of[[-46,40,17],[-22,48,23],[10,50,25],[40,44,19]])O(x,a*U,(b+10)*U,r*U,'#fff6e6',2.4);x.fillStyle='#fff6e6';x.beginPath();x.ellipse(-4*U,52*U,46*U,13*U,0,0,TAU);x.fill();x.restore()}
    for(const o of things){if(o.done&&!o.obs)continue;if(o.obs){const h=o.h/(o.big?1.55:1),w=o.w;x.drawImage(A.stool,o.x-w/2,GROUND-h*1.04,w,h*1.06);if(o.big)x.drawImage(A.stool,o.x-w/2,GROUND-h*1.6,w,h*1.06);continue}
      const I=ITEMS[o.k],s=(I.huge?62:I.big?52:44)*U,y=o.y+Math.sin(el*5+o.x*.02)*4;
      if(I.glow){const pu=I.dbl?.5+.5*Math.sin(el*8):.4,r=s*(.8+.25*pu),g=x.createRadialGradient(o.x,y,s*.15,o.x,y,r);g.addColorStop(0,I.glow);g.addColorStop(.55,I.glow+'99');g.addColorStop(1,I.glow+'00');x.fillStyle=g;x.beginPath();x.arc(o.x,y,r,0,TAU);x.fill()}
      x.drawImage(o.k==='g1'?G1[o.v]:A[o.k],o.x-s/2,y-s/2,s,s);x.font=`${Math.round(12*U+1)}px ${FONT}`;const tw=x.measureText(I.lab).width+12;x.beginPath();if(x.roundRect)x.roundRect(o.x-tw/2,y+s*.5,tw,17,9);else x.rect(o.x-tw/2,y+s*.5,tw,17);
      x.fillStyle=I.bomb?'#c9301f':I.boost?'#9be7ff':I.dbl||I.b||I.g>=5?'#ffd85e':'#fffaf2';x.fill();x.strokeStyle=K;x.lineWidth=1.6;x.stroke();x.textAlign='center';x.textBaseline='middle';x.fillStyle=I.bomb?'#fff':K;x.fillText(I.lab,o.x,y+s*.5+9)}
    {const hop=be.air||over?0:Math.abs(Math.sin(be.run))*5*U;x.fillStyle='rgba(70,30,20,.25)';x.beginPath();x.ellipse(be.x,GROUND+4,be.w*.42*(1-Math.min(.5,(GROUND-be.y)/400)),5*U,0,0,TAU);x.fill();x.save();x.translate(be.x,be.y-hop);x.rotate(over?-.5:be.air?-.12:Math.sin(be.run)*.05);x.scale(U,U);bear(x,be.run,be.air,over);x.restore()}
    for(const f of fx){x.globalAlpha=Math.max(0,Math.min(1,f.a));x.font=`${Math.round((f.big?30:24)*U)}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';const hw=x.measureText(f.t).width/2+8,a=Math.max(hw,Math.min(W-hw,f.x));x.lineWidth=6;x.lineJoin='round';x.strokeStyle=K;x.strokeText(f.t,a,f.y);x.fillStyle=f.c;x.fillText(f.t,a,f.y)}x.globalAlpha=1;
    if(!over)for(const[v,c,i]of[[dbl,'#ffd85e',4],[boost,'#9be7ff',12]])if(v>0){x.strokeStyle=c;x.globalAlpha=.6+.3*Math.sin(el*10);x.lineWidth=8;x.strokeRect(i,i,W-i*2,H-i*2);x.globalAlpha=1}
    if(flash>0){flash-=dt*2.2;x.fillStyle=`rgba(255,60,40,${Math.max(0,flash)*.45})`;x.fillRect(-12,-12,W+24,H+24)}x.restore()}
  function step(dt){const sp=over?0:speed();scroll+=sp*dt;if(!over){el+=dt;
      const k=el>=40?1+Math.floor((el-40)/15):0;if(k>fast&&k<=3){fast=k;say(W/2,H*.4,'加速！','#ffd85e',1.6,1);sfx('toot')}
      be.vy+=GRAV*dt;be.y+=be.vy*dt;if(be.y<H*.2+be.h){be.y=H*.2+be.h;if(be.vy<0)be.vy=0}if(be.y>=GROUND){be.y=GROUND;be.vy=0;be.jumps=0;be.air=0}be.run+=dt*12*sp1();
      dbl=Math.max(0,dbl-dt);boost=Math.max(0,boost-dt);flyTick(dt);
      if((nextItem-=dt)<=0){item();nextItem=.75/Math.sqrt(sp1())*(.7+Math.random()*.6)}
      if((nextObs-=dt)<=0){const big=el>40&&Math.random()<.25;things.push({obs:1,big,x:W+40,w:(big?70:44)*U,h:(big?50:36)*U});nextObs=(2.4-ramp()*.9)*(.8+Math.random()*.6)}
      const x0=be.x-be.w*.32,x1=be.x+be.w*.32,y0=be.y-be.h*.9,y1=be.y;
      for(const o of things){o.x-=sp*dt;if(o.fall){o.y=Math.min(o.ty,o.y+H*.7*dt);if(o.y>=o.ty)o.fall=0}if(o.done||over)continue;
        if(o.obs){if(x1>o.x-o.w*.38&&x0<o.x+o.w*.38&&y1>GROUND-o.h*.8){o.done=1;over=true;flash=1;shake=.4;say(be.x+30,be.y-be.h,'撞到了！','#ff8a76',1.4);sfx('thunk');setTimeout(()=>end({sc:gift,b:bon,sec:el,crashed:true}),1000)}}
        else if(Math.hypot(o.x-Math.max(x0,Math.min(o.x,x1)),o.y-Math.max(y0,Math.min(o.y,y1)))<o.r)eat(o)}
      things=things.filter(o=>(o.obs||!o.done)&&o.x>-80)}
    fx.forEach(f=>{f.y-=56*dt;f.a-=dt*1.3});fx=fx.filter(f=>f.a>0)}
  function frame(now){if(!ov.isConnected||gone())return end(null);const dt=Math.min(.05,(now-t0)/1000);t0=now;step(dt);draw(dt);
    const t=Math.floor(el);if(t!==lastT)$('[data-t]').textContent=lastT=t;for(const[s,v]of[['[data-d]',dbl],['[data-o]',boost]]){const e=$(s),on=v>0&&!over;e.hidden=!on;if(on)e.lastElementChild.textContent=v.toFixed(1)}
    requestAnimationFrame(frame)}
  if(/^localhost$/.test(location.hostname))window.__cj={step,draw,be,fly,get things(){return things},get st(){return{el,gift,bon,over,dbl,boost}},set el(v){el=v}}; /* 本機測試用 */
  requestAnimationFrame(frame)})}
return{play,ART,bear,spr,packet,gift:n=>n>=60?3:n>=30?2:n>=10?1:0}})();
