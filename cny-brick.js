/* 打磚頭（2026-12-24 大熊：過年主題遊戲）。左右拖動元寶把龍珠彈回去，敲掉老街的磚牆；金磚會掉東西。60 秒、3 顆球。
   CnyBrick(root,{sfx,gone,bcap}) → Promise<{s,b,lbl,g,msg}|null>；bcap：這局最多掉幾點紅利（0＝不掉）。要先載 cny-mini.js */
window.CnyBrick=async(root,{sfx,gone,bcap=0})=>{const{stage,text,rr,pops,chip,K}=CnyMini._,TAU=Math.PI*2,SEC=60;
const S=await stage(root,chip('分數','s',0)+'<span data-hp></span>'+chip('','t',SEC,' 秒'),'左右拖動元寶，把龍珠彈回去',[]);if(gone())return null;
return new Promise(res=>{const{x,W,H,cv,$}=S,TOP=74,C=7,GX=3,BW=(W-16-GX*(C-1))/C,BH=20,PY=Math.min(H-74,470),WY=TOP+22,R=7,fx=pops(),bits=[];
  let bricks=[],drops=[],balls=[],px=W/2,tx=W/2,wide=0,score=0,hit=0,hp=3,lv=0,el=0,t0=performance.now(),b=0,gave=0,wait=.9,done=0;const keys={};
  const pw=()=>wide>0?116:86,sp=()=>300+lv*20+el*.8;
  /* 磚牆：中間固定有幾塊金磚；第二面牆起混進要敲兩下的石磚 */
  const wall=()=>{const rows=Math.min(8,6+lv);for(let r=0;r<rows;r++)for(let c=0;c<C;c++){const q=Math.random();bricks.push({x:8+c*(BW+GX),y:WY+r*(BH+GX),in:-r*.05-.05,hp:lv&&q<.18?2:1,k:q>.8?'gold':lv&&q<.18?'stone':'red',c:(r+c)%3})}
    /* 最下面兩排各放一塊金磚，一開始就有東西掉 */const n=bricks.length;[[n-C,C],[n-2*C,C]].forEach(([a,m])=>Object.assign(bricks[a+Math.floor(Math.random()*m)],{k:'gold',hp:1}))};wall();
  const life=()=>{$('hp').innerHTML=[0,1,2].map(i=>`<svg width="15" height="15" viewBox="0 0 20 20" style="vertical-align:-2px;margin:0 1px"><circle cx="10" cy="10" r="8" fill="${i<hp?'#ffe27a':'none'}" stroke="${K}" stroke-width="2.4"/></svg>`).join('');$('hp').setAttribute('aria-label',`剩 ${hp} 顆球`)};life();
  const serve=()=>{balls=[{x:px,y:PY-R-2,vx:0,vy:0,on:1}];wait=.9},shoot=()=>{const o=balls.find(o=>o.on);if(!o)return;const a=(Math.random()-.5)*.9;o.on=0;o.vx=Math.sin(a);o.vy=-Math.cos(a);sfx('tick')};serve();
  /* 手指按在哪都可以，照滑動的距離移動，手才不會擋住元寶 */
  let lx=null;cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);lx=S.X(e)});cv.addEventListener('pointermove',e=>{if(lx===null)return;const n=S.X(e);tx+=(n-lx)*1.25;lx=n;tx=Math.max(pw()/2,Math.min(W-pw()/2,tx))});['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>lx=null));
  const kd=e=>{if(/^Arrow(Left|Right)$/.test(e.code)){keys[e.code]=1;e.preventDefault()}},ku=e=>{keys[e.code]=0};addEventListener('keydown',kd);addEventListener('keyup',ku);const off=v=>{if(done)return;done=1;removeEventListener('keydown',kd);removeEventListener('keyup',ku);res(v)};
  const add=n=>{score+=n;$('s').textContent=score},norm=o=>{const m=Math.hypot(o.vx,o.vy)||1;o.vx/=m;o.vy/=m;if(Math.abs(o.vy)<.28){o.vy=(o.vy<0?-1:1)*.28;o.vx=Math.sign(o.vx||1)*Math.sqrt(1-.28*.28)}};
  const smash=q=>{if(--q.hp>0){sfx('thunk');q.crack=1;return}q.dead=1;hit++;add(1);sfx('pop');const c=q.k==='gold'?'#ffd85e':q.k==='stone'?'#a9a29a':'#d9743f';for(let i=0;i<6;i++)bits.push({x:q.x+BW/2,y:q.y+BH/2,vx:(Math.random()-.5)*170,vy:-Math.random()*130,a:1,c});
    const co=gave<bcap&&hit>=8;if(q.k!=='gold'&&!co)return;let k=['env','env','wide','ball'][Math.floor(Math.random()*4)];if(co){k='coin';gave++}drops.push({x:q.x+BW/2,y:q.y+BH/2,k})};
  const move=(o,d)=>{o.x+=o.vx*d;o.y+=o.vy*d;if(o.x<R){o.x=R;o.vx=Math.abs(o.vx)}else if(o.x>W-R){o.x=W-R;o.vx=-Math.abs(o.vx)}if(o.y<TOP-16+R){o.y=TOP-16+R;o.vy=Math.abs(o.vy)}
    const w=pw()/2;if(o.vy>0&&o.y+R>=PY&&o.y<PY+12&&Math.abs(o.x-px)<w+R*.7){const a=Math.max(-1,Math.min(1,(o.x-px)/w))*1.02;o.vx=Math.sin(a);o.vy=-Math.cos(a);o.y=PY-R;sfx('tick')}
    for(const q of bricks){if(q.dead||q.in<0)continue;const cx=Math.max(q.x,Math.min(q.x+BW,o.x)),cy=Math.max(q.y,Math.min(q.y+BH,o.y)),dx=o.x-cx,dy=o.y-cy;if(dx*dx+dy*dy>R*R)continue;
      const ox=Math.min(o.x+R-q.x,q.x+BW-o.x+R),oy=Math.min(o.y+R-q.y,q.y+BH-o.y+R);if(ox<oy)o.vx=Math.abs(o.vx)*(o.x<q.x+BW/2?-1:1);else o.vy=Math.abs(o.vy)*(o.y<q.y+BH/2?-1:1);norm(o);smash(q);break}};
  const packet=(a,c,z)=>{rr(x,a-8*z,c-11*z,16*z,22*z,3,'#e23c2a',2);x.beginPath();x.arc(a,c-2*z,4*z,0,TAU);x.fillStyle='#ffd85e';x.fill()},coin=(a,c,r)=>{x.beginPath();x.arc(a,c,r,0,TAU);x.fillStyle='#ffd85e';x.fill();x.lineWidth=2.4;x.strokeStyle=K;x.stroke();x.fillStyle='#c23e32';x.fillRect(a-r*.32,c-r*.32,r*.64,r*.64)},
   ball=(a,c)=>{x.beginPath();x.arc(a,c,R,0,TAU);x.fillStyle='#fff6d0';x.fill();x.lineWidth=2.4;x.strokeStyle=K;x.stroke();x.beginPath();x.arc(a-2,c-2,2,0,TAU);x.fillStyle='#fff';x.fill()},
   ingot=()=>{const w=pw(),l=px-w/2,r=px+w/2;x.beginPath();x.ellipse(px,PY+3,w*.24,11,0,Math.PI,TAU);x.fillStyle='#ffe27a';x.fill();x.lineWidth=2.6;x.strokeStyle=K;x.stroke();x.beginPath();x.moveTo(l,PY-1);x.quadraticCurveTo(px,PY+9,r,PY-1);x.quadraticCurveTo(r-5,PY+19,px+w*.24,PY+19);x.lineTo(px-w*.24,PY+19);x.quadraticCurveTo(l+5,PY+19,l,PY-1);x.closePath();x.fillStyle='#ffc93c';x.fill();x.stroke()};
  function frame(now){if(gone())return off(null);const dt=Math.min(.04,(now-t0)/1000);t0=now;el+=dt;wide=Math.max(0,wide-dt);
    if(keys.ArrowLeft)tx-=330*dt;if(keys.ArrowRight)tx+=330*dt;tx=Math.max(pw()/2,Math.min(W-pw()/2,tx));px+=(tx-px)*Math.min(1,dt*28);px=Math.max(pw()/2,Math.min(W-pw()/2,px));
    bricks.forEach(q=>{if(q.in<0)q.in=Math.min(0,q.in+dt)});if(balls.some(o=>o.on)&&(wait-=dt)<0)shoot();
    const n=Math.ceil(sp()*dt/4);for(const o of balls){if(o.on){o.x=px;o.y=PY-R-2;continue}for(let i=0;i<n;i++)move(o,sp()*dt/n)}
    balls=balls.filter(o=>o.y<H+20);bricks=bricks.filter(q=>!q.dead);if(!balls.length){hp--;life();sfx('toot');if(hp>0)serve()}
    if(bricks.length<=3&&hp>0){bricks=[];lv++;fx.add('換一面牆！',W/2,TOP+120);sfx('chime');wall();balls.forEach(o=>{if(!o.on&&o.y<WY+192)o.y=WY+192})}
    for(const d of drops){d.y+=115*dt;if(d.y>PY-10&&d.y<PY+22&&Math.abs(d.x-px)<pw()/2+10){d.ok=1;sfx('sparkle');
      if(d.k==='env'){add(3);fx.add('紅包 +3',d.x,PY-20)}else if(d.k==='wide'){wide=9;fx.add('元寶變長！',px,PY-20)}else if(d.k==='coin'){b++;fx.add('紅利！',d.x,PY-20)}
      else{const o=balls.find(o=>!o.on);if(o){balls.push({...o,vx:-o.vx||.5,on:0});norm(balls.at(-1))}fx.add('多一顆！',d.x,PY-20)}}}if(drops.some(d=>d.k==='coin'&&!d.ok&&d.y>=H+20)){gave--;hit=4}   /* 漏接的紅利過一下再掉一次 */
    drops=drops.filter(d=>!d.ok&&d.y<H+20);
    S.clear();x.fillStyle='#8e2a20';x.fillRect(0,-2,W,TOP-16);x.fillStyle='#ffd85e';x.fillRect(0,TOP-20,W,4);x.fillStyle=K;x.fillRect(0,TOP-16,W,2);
    for(const q of bricks){if(q.in<0)continue;const g=q.k==='gold',s=q.k==='stone';rr(x,q.x,q.y,BW,BH,4,g?'#ffd85e':s?'#a9a29a':['#d9743f','#e58a4f','#cc6536'][q.c],2.2);x.fillStyle=g?'#fff3b8':'rgba(255,255,255,.3)';x.fillRect(q.x+4,q.y+3.5,BW-8,3);if(g)text(x,'福',q.x+BW/2,q.y+BH/2+1.5,13,'#a8281c');
      if(q.crack){x.beginPath();x.moveTo(q.x+12,q.y+2);x.lineTo(q.x+18,q.y+9);x.lineTo(q.x+14,q.y+13);x.lineTo(q.x+22,q.y+18);x.lineWidth=2;x.strokeStyle=K;x.stroke()}}
    for(const p of bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.a-=dt*1.9;x.globalAlpha=Math.max(0,p.a);x.fillStyle=p.c;x.fillRect(p.x-3,p.y-3,6,5)}x.globalAlpha=1;while(bits.length&&bits[0].a<=0)bits.shift();
    for(const d of drops)d.k==='env'?packet(d.x,d.y,1):d.k==='coin'?coin(d.x,d.y,12):d.k==='ball'?ball(d.x,d.y):(rr(x,d.x-18,d.y-9,36,18,9,'#ffc93c'),text(x,'變長',d.x,d.y+1,12,K));
    ingot();balls.forEach(o=>ball(o.x,o.y));fx.draw(x,dt);
    const left=Math.max(0,SEC-el);$('t').textContent=Math.ceil(left);
    if(hp<=0||left<=0)return off({s:score,b,ace:lv>0,lbl:`${score} 分`,g:score>=50?3:score>=25?2:score>=10?1:0,msg:`敲到 ${score} 分${lv?`，換了 ${lv} 面牆`:''}。${hp<=0?'龍珠用完了。':'時間到！'}${score<10?'敲到 10 分就有獎勵。':''}`});requestAnimationFrame(frame)}
  requestAnimationFrame(frame)})};
