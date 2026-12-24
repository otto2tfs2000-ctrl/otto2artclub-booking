/* 過年版小遊戲其餘七個。玩法、秒數、分數門檻都照 park.html 同名的 g 開頭函式，只換畫面。要先載 cny-nian.js、cny-jump.js。
   CnyMini.名字(root,{sfx,gone}) → Promise<{s,lbl,g,msg}|null>（null＝中途關掉） */
window.CnyMini=(()=>{
const K='#2b2320',FONT='"Otto Play","PingFang TC",sans-serif',TAU=Math.PI*2,A=CnyNian.art,sleep=t=>new Promise(r=>setTimeout(r,t)),
  img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
if(!document.getElementById('cmCss'))document.head.insertAdjacentHTML('beforeend',`<style id="cmCss">
.cmc{position:absolute!important;inset:0;width:100%;height:100%;display:block}.nn>.nnst{z-index:2}.cmc+.cmt{animation:cmt .5s 4s forwards}@keyframes cmt{to{opacity:0}}.cmt{position:absolute!important;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);margin:0;text-align:center;font-size:17px;pointer-events:none;color:#ffe9c4;text-wrap:balance}
.cmm{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,minmax(0,1fr));gap:9px;flex:1;min-height:0;width:100%;max-width:560px}
.cmm button{position:relative;border:3px solid ${K};border-radius:16px;box-shadow:0 4px 0 ${K};padding:0;cursor:pointer;overflow:hidden;background:#cf4034;font:inherit;color:${K};-webkit-tap-highlight-color:transparent}
.cmm button::before{content:"";position:absolute;inset:6px;border:2.5px solid #f3c95a;border-radius:10px}.cmm button::after{content:"旺";position:absolute;left:50%;top:50%;width:54px;height:54px;transform:translate(-50%,-50%) rotate(45deg);background:#ffd85e;border:2.5px solid ${K};border-radius:9px;display:grid;place-items:center;font-size:0}
.cmm i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:30px;color:#b5301f;z-index:1}
.cmm img,.cmm b{display:none}.cmm .on{background:#fffaf2}.cmm .ok{background:#ffe9a6}.cmm .on::before,.cmm .on::after,.cmm .on i{display:none}
.cmm .on img{display:block;position:absolute;left:5%;top:4%;width:90%;height:calc(96% - 27px);object-fit:contain}.cmm .on b{display:block;position:absolute;left:0;right:0;bottom:4px;font-weight:400;font-size:16px;line-height:22px}
.cms{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;flex:1;min-height:0;width:100%;max-width:560px;margin-bottom:34px}
.cms button{border:0;background:none;padding:0;cursor:pointer;min-height:0;filter:brightness(.5);transition:filter .1s,transform .1s;-webkit-tap-highlight-color:transparent}.cms svg{width:100%;height:100%;display:block;overflow:visible}.cms .h{opacity:0;transition:opacity .1s}.cms .lit{filter:none;transform:scale(1.05)}.cms .lit .h{opacity:1}
.cmb{width:min(440px,100%);background:#fffaf2;color:${K};border:3px solid ${K};border-radius:24px;box-shadow:0 8px 0 ${K};padding:18px;text-align:center}
.cmw{display:flex;justify-content:center;gap:16px;font-size:16px}.cmw i{display:block;width:min(34vw,150px);aspect-ratio:1;border-radius:50%;border:3.5px solid ${K};margin:0 auto 6px}.cmb p{margin:12px 0;font-size:17px}.cmb p b{font-weight:400;color:#c23e32;font-size:21px}
.cmd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.cmd button,.cma button{font:inherit;color:${K};background:#fff;border:2.5px solid ${K};border-radius:16px;box-shadow:0 4px 0 ${K};cursor:pointer}.cmd button{padding:12px 0 8px;font-size:17px}.cmd i{display:block;width:32px;height:32px;margin:0 auto 8px;border:2.5px solid ${K};border-radius:50% 50% 50% 0;transform:rotate(-45deg)}
.cma{display:flex;gap:10px;margin-top:16px}.cma button{flex:1;min-height:50px;border-radius:99px;font-size:18px}.cma .r{background:#cf4034;color:#fff}.cmb button:disabled{opacity:.4}.cmb button:active{transform:translateY(2px);box-shadow:0 2px 0 ${K}}
.cmh{display:grid;gap:6px;width:min(100%,560px)}.cmh button{aspect-ratio:1;border:2.5px solid #fffaf2;border-radius:14px;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
</style>`);
const shell=(root,chips,body)=>{root.innerHTML=`<div class="nn">${CnyNian.BG}<div class="nnst">${chips}</div>${body}</div>`;return root.firstElementChild};
const chip=(t,k,v,u='')=>`<span>${t} <b data-${k}>${v}</b>${u}</span>`;
/* 畫布遊戲：邏輯寬固定 300（手感跟原本一樣），整張鋪滿螢幕 */
async function stage(root,chips,tip,pics){const w=shell(root,chips,`<canvas class="cmc"></canvas><p class="cmt">${tip}</p>`),cv=w.querySelector('canvas'),D=Math.min(2,devicePixelRatio||1),bw=w.clientWidth,bh=w.clientHeight,k=Math.min(bw/300,bh/440),W=bw/k,H=bh/k;
  cv.width=bw*D;cv.height=bh*D;const x=cv.getContext('2d'),im=await Promise.all(pics.map(n=>img(A(n))));await Promise.race([document.fonts.load('20px "Otto Play"','發財旺'),sleep(1500)]).catch(()=>{});
  return{w,cv,x,W,H,im,$:s=>w.querySelector(`[data-${s}]`),X:e=>(e.clientX-cv.getBoundingClientRect().left)/k,clear(){x.setTransform(k*D,0,0,k*D,0,0);x.clearRect(0,0,W,H)}}}
const text=(x,t,a,b,z,f,st)=>{x.font=`${z}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';if(st){x.lineWidth=5;x.lineJoin='round';x.strokeStyle=K;x.strokeText(t,a,b)}x.fillStyle=f;x.fillText(t,a,b)};
const rr=(x,a,b,w,h,r,f,lw=2.5)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);if(f){x.fillStyle=f;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=K;x.stroke()}};
const pops=()=>{const l=[];return{add:(t,x,y,c='#ffe27a')=>l.push({t,x,y,c,a:1}),draw(x,dt){for(const f of l){f.y-=46*dt;f.a-=dt*1.4;x.globalAlpha=Math.max(0,f.a);text(x,f.t,f.x,f.y,24,f.c,1)}x.globalAlpha=1;while(l.length&&l[0].a<=0)l.shift()}}};

/* 疊貔貅：沒對齊的部分切掉＝下一隻變小隻 */
async function stack(root,{sfx,gone}){const S=await stage(root,chip('疊了','h',0,' 隻'),'點一下放下去',['t1','t2']);if(gone())return null;return new Promise(res=>{
  const{x,W,H,cv,im,$}=S,FACE=.5,floor=H-96,blocks=[{x:W/2-70,w:140}],fx=pops();let cur={x:0,w:140,dir:1,sp:120},over=false,t0=performance.now(),fall=null,cam=0,squash=0;
  const ys=()=>{let y=floor;return blocks.slice(1).map(b=>(y-=b.w*FACE))};
  function finish(){if(gone())return res(null);const f=blocks.length-1;res({s:f,lbl:`${f} 隻`,g:f>=8?3:f>=5?2:f>=3?1:0,msg:`疊了 ${f} 隻貔貅。${f>=10?'頂到天花板了！':f>=5?'手很穩喔！':'再多練習幾次。'}`})}
  function drop(){if(over)return;const last=blocks.at(-1),l=Math.max(cur.x,last.x),r=Math.min(cur.x+cur.w,last.x+last.w);
    if(r-l<=4){over=true;fall={x:cur.x,w:cur.w,y:0};sfx('thunk');return setTimeout(finish,700)}
    const ok=r-l>cur.w-5;blocks.push({x:l,w:r-l});$('h').textContent=blocks.length-1;squash=1;sfx(ok?'sparkle':'pop');fx.add(ok?'剛剛好！':'發財旺'[(blocks.length-2)%3],(l+r)/2,ys().at(-1)-30+cam);
    if(blocks.length-1>=10){over=true;return setTimeout(finish,500)}
    cur={x:cur.dir>0?0:W-(r-l),w:r-l,dir:cur.dir>0?-1:1,sp:cur.sp+22}}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
  /* 一隻的頭：y＝臉的上緣，角往上露出來，上面那隻的下巴壓住下面的額頭 */
  const head=(i,bx,y,w,sq=1)=>{const m=im[i%2];if(!m)return rr(x,bx,y,w,w*FACE,8,'#fffaf2');const h=m.height*w/m.width;x.drawImage(m,bx,y+w*(FACE+.06)-h*sq,w,h*sq)};
  function frame(now){if(gone())return res(null);const dt=Math.min(.05,(now-t0)/1000);t0=now;
    if(!over){cur.x+=cur.dir*cur.sp*dt;if(cur.x<0){cur.x=0;cur.dir=1}if(cur.x+cur.w>W){cur.x=W-cur.w;cur.dir=-1}}
    const Y=ys(),top=Y.length?Y.at(-1):floor,want=Math.max(0,H*.42-top);cam+=(want-cam)*Math.min(1,dt*6);squash=Math.max(0,squash-dt*5);S.clear();x.save();x.translate(0,cam);
    /* 底座：紅桌子 */
    rr(x,W/2-84,floor+8,168,20,8,'#d8392b',3);rr(x,W/2-70,floor+28,14,70+H,3,'#b52a20',3);rr(x,W/2+56,floor+28,14,70+H,3,'#b52a20',3);rr(x,W/2-44,floor+28,88,44,8,'#e8452f',3);text(x,'旺旺旺',W/2,floor+51,24,'#ffe27a');
    blocks.slice(1).forEach((b,i,a)=>head(i,b.x,Y[i],b.w,i===a.length-1?1-.16*Math.sin(squash*Math.PI):1));
    const n=blocks.length-1,cy=top-cur.w*FACE-14;if(!over)head(n,cur.x,cy,cur.w);if(fall){fall.y+=320*dt;head(n,fall.x,cy+fall.y,fall.w)}
    x.restore();fx.draw(x,dt);if(cv.isConnected)requestAnimationFrame(frame)}
  requestAnimationFrame(frame)})}

/* 對對碰 */
const PAIR=[['fu','有福'],['man','圓滿'],['fa','發'],['cai','財'],['shi','柿柿如意'],['ji','大吉大利']];
function memo(root,{sfx,gone}){return new Promise(res=>{const deck=[0,1,2,3,4,5,0,1,2,3,4,5];for(let i=11;i;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  let open=[],done=0,lock=false,left=40;const w=shell(root,chip('配對','d',0,' / 6')+chip('剩','t',40,' 秒'),`<div class="cmm">${deck.map((k,i)=>`<button type="button" data-i="${i}" aria-label="第 ${i+1} 張牌"><i>旺</i><img alt="" src="${A(PAIR[k][0])}"><b>${PAIR[k][1]}</b></button>`).join('')}</div>`),$=s=>w.querySelector(`[data-${s}]`);
  const end=()=>{clearInterval(tm);if(gone())return res(null);const u=40-left;res({s:done===6?100-u:done,lbl:done===6?`${u} 秒配完`:`配到 ${done} 組`,g:done===6?(u<=25?3:2):done>=3?1:0,msg:done===6?`${u} 秒配完 6 組！`:`時間到，配到 ${done} 組。`})};
  const tm=setInterval(()=>{if(gone()){clearInterval(tm);return res(null)}if(done===6)return;$('t').textContent=--left;if(left<=0)end()},1000);
  w.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(lock||left<=0||b.classList.contains('on'))return;b.classList.add('on');b.setAttribute('aria-label',PAIR[deck[b.dataset.i]][1]);sfx('tick');open.push(b);if(open.length<2)return;const[a,c]=open;open=[];
    if(deck[a.dataset.i]===deck[c.dataset.i]){a.classList.add('ok');c.classList.add('ok');$('d').textContent=++done;sfx('chime');if(done===6)setTimeout(end,600)}
    else{lock=true;setTimeout(()=>{[a,c].forEach(v=>{v.classList.remove('on');v.setAttribute('aria-label',`第 ${+v.dataset.i+1} 張牌`)});lock=false},650)}})})}

/* 接發財旺 */
async function grab(root,{sfx,gone}){const S=await stage(root,chip('接到','s',0)+chip('剩','t',15,' 秒'),'手指按住左右拖',['tiles','can','gold']);if(gone())return null;return new Promise(res=>{
  const{x,W,H:FH,cv,im,$}=S,H=FH-62,fx=pops(),TW=90;let bx=W/2,px=bx,score=0,items=[],spawn=0,t0=performance.now(),el=0,run=0;const keys={};
  const pk=['發','財','旺'].map(c=>CnyJump.spr(60,60,3,q=>CnyJump.packet(q,c))),bomb=CnyJump.spr(60,60,3,CnyJump.ART.xb);
  const set=e=>{bx=Math.max(24,Math.min(W-24,S.X(e)))};cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);set(e)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')set(e)});
  const kd=e=>{if(/^Arrow(Left|Right)$/.test(e.code)){keys[e.code]=1;e.preventDefault()}},ku=e=>{keys[e.code]=0};addEventListener('keydown',kd);addEventListener('keyup',ku);const off=v=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);res(v)};
  function frame(now){if(gone())return off(null);const dt=Math.min(.05,(now-t0)/1000);t0=now;el+=dt;if(keys.ArrowLeft)bx=Math.max(24,bx-260*dt);if(keys.ArrowRight)bx=Math.min(W-24,bx+260*dt);
    if((spawn-=dt)<=0){spawn=.42;const bad=Math.random()<.22;items.push({x:20+Math.random()*(W-40),y:-20,v:(150+Math.random()*90+el*6)*H/380,bad,k:Math.floor(Math.random()*6),r:(Math.random()-.5)*.5})}
    for(const i of items){i.y+=i.v*dt;if(!i.hit&&i.y>H-62&&i.y<H-20&&Math.abs(i.x-bx)<34){i.hit=1;score=Math.max(0,score+(i.bad?-2:1));$('s').textContent=score;sfx(i.bad?'thunk':'pop');fx.add(i.bad?'−2':['發','財','旺'][i.k%3]+'！',bx,H-76,i.bad?'#ff9d8c':'#ffe27a')}}
    items=items.filter(i=>!i.hit&&i.y<H+30);S.clear();
    x.fillStyle='#f0c08e';x.fillRect(0,H-2,W,20);x.fillStyle='#ffd85e';x.fillRect(0,H+18,W,5);x.fillStyle='#7c1719';x.fillRect(0,H+23,W,FH);x.fillStyle=K;x.fillRect(0,H-3,W,2.5);x.fillRect(0,H+16.5,W,2.5);x.fillRect(0,H+22,W,2.5);
    const mv=Math.abs(bx-px)>.4;if(mv)run+=dt*14;
    for(const i of items){x.save();x.translate(i.x,i.y);x.rotate(i.r);const m=i.bad?bomb:i.k<3?(im[i.k]||pk[i.k]):pk[i.k-3],z=(i.bad?52:46)/Math.max(m.width,m.height);x.drawImage(m,-m.width*z/2,-m.height*z/2,m.width*z,m.height*z);x.restore()}
    /* 小熊頂著金元寶盆接 */
    x.save();x.translate(bx,H);x.scale(bx<px-.4?-.82:.82,.82);CnyJump.bear(x,mv?run:0,0);x.restore();px=bx;
    x.beginPath();x.moveTo(bx-34,H-72);x.quadraticCurveTo(bx-28,H-50,bx-12,H-50);x.lineTo(bx+12,H-50);x.quadraticCurveTo(bx+28,H-50,bx+34,H-72);x.quadraticCurveTo(bx,H-62,bx-34,H-72);x.closePath();x.fillStyle='#ffc93c';x.fill();x.lineWidth=2.6;x.strokeStyle=K;x.stroke();
    fx.draw(x,dt);const left=Math.max(0,15-el);$('t').textContent=Math.ceil(left);
    if(left<=0)return off({s:score,lbl:`${score} 個`,g:score>=15?3:score>=9?2:score>=4?1:0,msg:`接到 ${score} 個好運。${score>=15?'小熊發大財了！':'鞭炮記得躲開喔。'}`});requestAnimationFrame(frame)}
  requestAnimationFrame(frame)})}

/* 記燈籠 */
const LAMP=[['#e23c2a','發','#ffe27a'],['#f5b52e','財','#a8281c'],['#3f9e5a','旺','#fff3c4'],['#3f7fc4','福','#fff3c4']];
function simon(root,{sfx,gone}){return new Promise(res=>{const seq=[];let step=0,clr=0,input=false;
  const lamp=([c,t,f])=>`<svg viewBox="0 0 160 190"><circle class="h" cx="80" cy="88" r="92" fill="#ffe27a" opacity=".5" style="filter:blur(14px)"/><g stroke="${K}" stroke-width="4.5" stroke-linejoin="round"><path d="M80 0V22M80 156V186M66 156V178M94 156V178" stroke="#f0b23e" stroke-width="6"/><ellipse cx="80" cy="88" rx="72" ry="62" fill="${c}"/><ellipse cx="80" cy="88" rx="44" ry="62" fill="none" stroke-opacity=".35"/><rect x="48" y="18" width="64" height="15" rx="5" fill="#ffd85e"/><rect x="48" y="143" width="64" height="15" rx="5" fill="#ffd85e"/></g><text x="80" y="108" text-anchor="middle" font-size="58" fill="${f}">${t}</text></svg>`;
  const w=shell(root,chip('過了','s',0,' 關'),`<div class="cms">${LAMP.map((l,i)=>`<button type="button" aria-label="${l[1]}字燈籠">${lamp(l)}</button>`).join('')}</div><p class="cmt" role="status">看清楚…</p>`),bs=[...w.querySelectorAll('button')],say=t=>{w.querySelector('.cmt').textContent=t};
  const flash=async(i,ms)=>{bs[i].classList.add('lit');sfx('n'+i);await sleep(ms);bs[i].classList.remove('lit');await sleep(140)};
  const turn=async()=>{input=false;say('看清楚…');do seq.push(Math.floor(Math.random()*4));while(seq.length<3);await sleep(500);for(const i of seq){if(gone())return res(null);await flash(i,Math.max(260,460-seq.length*20))}if(gone())return res(null);step=0;input=true;say('換你點！')};
  const end=()=>res(gone()?null:{s:clr,lbl:`${clr} 關`,g:clr>=5?3:clr>=3?2:clr>=1?1:0,msg:clr?`最長記住 ${clr+2} 盞燈籠的順序，過了 ${clr} 關。`:'第一關就點錯了，再試一次。'});
  bs.forEach((b,i)=>b.onpointerdown=async e=>{e.preventDefault();if(!input)return;if(i!==seq[step]){input=false;say('點錯了');sfx('thunk');bs.forEach(v=>v.classList.add('lit'));await sleep(600);return end()}
    flash(i,180);if(++step<seq.length)return;input=false;w.querySelector('[data-s]').textContent=++clr;say('答對！');await sleep(500);if(gone())return res(null);sfx('chime');clr>=8?end():turn()});
  turn();const tm=setInterval(()=>{if(gone()||!w.isConnected){clearInterval(tm);if(gone())res(null)}},300)})}
return{stack,memo,catch:grab,simon,_:{shell,chip,K,A,sleep,stage,text,rr,pops}}})();
