/* 貔貅跳跳・揪朋友一起跑（2026-12-26 大熊）。跟大賽車一樣：開房間、或收到邀請按了加入，才會連線；平常玩完全不連。
   伺服器共用 otto2-notify 的 race-net.js（g:'jump'，最多 4 人），只轉訊息。遊戲裡的同步寫在 cny-jump3d.js 的 NET。
   切去 LINE 或伺服器更新會斷線：記著房間的票（keep），回到畫面就自己連回同一間；按「離開房間」才忘掉（做法跟 race/net.js 一樣）。
   CnyJumpNet({page,play,back})：page(html) 換畫面、play(net) 開一場、back() 回遊戲說明頁 */
/* 角色（2026-12-26 大熊）：貔貅＋過年老街五位老闆，順序跟 cny-jump3d.js 的 WK 一樣，小圖 cny-art/jump-who.webp 一排六格。選了記在這支手機 */
window.CnyJumpWho=(()=>{const N=['貔貅','布莊老闆','茶樓老闆娘','年貨行老闆娘','燈籠師傅','財神爺'],K='otto2-cny-jw',ok=v=>Number.isInteger(v)&&v>=0&&v<N.length?v:0;let w=0;try{w=ok(+localStorage.getItem(K))}catch(e){}
 const st=document.createElement('style');st.textContent=`.jwb{display:block;width:130px;height:130px;margin:0 auto;background:url(cny-art/jump-who.webp?v=1) 0 0/600% 100%}.jw{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:4px 0 0}.jw button{position:relative;min-height:56px;margin:0;padding:0;border:2.5px solid #d8c7a8;border-radius:14px;background:#fff;box-shadow:none;overflow:hidden}.jw button[aria-pressed=true]{border-color:#c23e32;background:#ffe08a}.jw button i,.jwi{display:block;width:70px;height:70px;background:url(cny-art/jump-who.webp?v=1) 0 0/600% 100%}.jw button i{position:absolute;left:50%;top:0;margin-left:-35px}.jwn{margin:8px 0 0!important}.jn li .jwi{width:40px;height:40px;border:0;border-radius:0;margin:0}`;document.head.append(st);
 const at=i=>`style="background-position:${ok(i)*20}% 0"`,big=()=>`<span class="jwb" id="jwb" role="img" aria-label="${N[w]}" ${at(w)}></span>`,
 html=()=>`<p class="jwn">角色：<b id="jwn">${N[w]}</b></p><div class="jw" role="group" aria-label="選角色">${N.map((n,i)=>`<button type="button" data-w="${i}" aria-label="${n}" aria-pressed="${i===w}"><i ${at(i)}></i></button>`).join('')}</div>`,
 bind=f=>document.querySelectorAll('.jw [data-w]').forEach(b=>b.onclick=()=>{w=+b.dataset.w;try{localStorage.setItem(K,w)}catch(e){}document.querySelectorAll('.jw [data-w]').forEach(q=>q.setAttribute('aria-pressed',q===b));const n=document.getElementById('jwn'),g=document.getElementById('jwb');if(n)n.textContent=N[w];if(g){g.style.backgroundPosition=w*20+'% 0';g.setAttribute('aria-label',N[w])}if(f)f(w)});
 return{N,big,html,bind,at,get w(){return w}}})();
window.CnyJumpNet=function(G){const WH=CnyJumpWho;
 const URL_=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&window.RACE_WS||'wss://otto2-notify-production.up.railway.app/race/ws';
 const COL=['#4f8fe0','#ef7d3a','#46a866','#c65fc0','#d9a11c','#d8453a'],MAX=4,$=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v)}catch(e){return ''}};
 const st=document.createElement('style');st.textContent=`.jn label{display:block;font-size:15px;margin-top:8px}.jn input{width:100%;min-height:50px;margin-top:6px;border:2.5px solid #2b2320;border-radius:14px;background:#fff;color:#2b2320;font:20px "Otto Play","PingFang TC",sans-serif;text-align:center}.jn .cd{font-size:42px;line-height:1.2;letter-spacing:.12em;padding-left:.12em;color:#c23e32;font-variant-numeric:tabular-nums}
 .jn ul,.jrk{list-style:none;margin:10px 0;padding:0;display:grid;gap:6px;text-align:left}.jn li,.jrk li{display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 12px;border-radius:14px;background:#f6e7c6;font-size:17px}.jn li.no{background:none;border:2px dashed #cdb98f;color:#6b5a48}.jn li i,.jrk li i{width:16px;height:16px;flex:none;border-radius:50%;border:2px solid #2b2320}.jn li span,.jrk li span{margin-left:auto;font-size:15px;color:#6b5a48;text-align:right}.jrk li.me{background:#ffe08a}
 .jn .er{color:#b3261e}.jn .er:empty{display:none}.jn button:disabled{background:#d9cfc0!important;color:#5b5048!important;box-shadow:none;cursor:default}.jn .ln{background:#06803b!important;color:#fff!important}`;document.head.append(st);
 let ws=null,room=null,you=0,er='',busy='',bye=0,vis=false,net=null,want=(new URLSearchParams(location.search).get('room')||'').replace(/\D/g,'').slice(0,6),tw=0,inv=new URLSearchParams(location.search).get('k')||'',n=0,rt=0,pt=0;
 const ss=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));v?sessionStorage.setItem(k,JSON.stringify(v)):sessionStorage.removeItem(k)}catch(_){return null}};
 let keep=ss('jumpRoom'),pid=ss('racePid');if(!pid)ss('racePid',pid=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''));
 if(keep&&(Date.now()-keep.at>12e5||want&&want!==keep.code))keep=null;const hold=v=>{keep=v;ss('jumpRoom',v)};
 const send=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))};
 function connect(first,re){clearTimeout(rt);clearTimeout(pt);busy=re?'正在回到房間…':'連線中…';er='';bye=0;draw();const w=ws=new WebSocket(URL_),tm=setTimeout(()=>{if(w.readyState!==1)w.close()},9000);
  w.onopen=()=>{clearTimeout(tm);send({...first,g:'jump',w:WH.w,pid})};
  w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.t==='pong')clearTimeout(pt);
   else if(m.t==='room'){busy='';er='';want='';n=0;hold({code:m.code,inv:m.inv||'',hk:m.hk||'',at:Date.now()});room=m;you=m.you;draw()}
   else if(m.t==='err'){busy='';er=m.m;if(!room||m.end){bye=1;room=null;hold(null);want='';ws=null;w.close();if(net)net.down()}draw()}
   else if(m.t==='go')go(m);
   else if(net)net.msg(m)};
  w.onclose=()=>{clearTimeout(tm);if(w===ws)lost()}}
 /* 斷線：正在跑的這一場自己跑完；還記得房間就自己連回去。畫面收起來時先不試，回來再連 */
 function lost(){clearTimeout(pt);ws=null;busy='';room=null;if(net)net.down();
  if(!bye&&keep){if(n<12){busy='正在回到房間…';if(!document.hidden)rt=setTimeout(back,[300,1e3,2e3,3e3,5e3][n]||8e3);n++}else er='連不回去，請確認網路再按一次。'}
  else if(!bye)er='連不上，請確認網路再試一次。';draw()}
 function back(){if(keep&&!ws)connect({t:'join',code:keep.code,inv:keep.inv,hk:keep.hk,name:nm()},1)}
 const wake=()=>{if(document.hidden||!keep)return;if(!ws){n=0;clearTimeout(rt);back()}else if(room){const w=ws;clearTimeout(pt);send({t:'ping'});pt=setTimeout(()=>{if(w===ws&&room){lost();w.close()}},4e3)}};
 document.addEventListener('visibilitychange',wake);addEventListener('pageshow',e=>{if(e.persisted)wake()});addEventListener('online',wake);
 function leave(){bye=1;er='';busy='';clearTimeout(rt);clearTimeout(pt);hold(null);const w=ws;ws=null;room=null;net=null;if(w){try{w.send('{"t":"leave"}')}catch(_){}w.close()}}
 /* 一場比賽：給 cny-jump3d.js 用 */
 function go(m){vis=false;const by={},mk=q=>by[q.id]={id:q.id,w:q.w,name:q.name,col:COL[q.k]||COL[0],dead:0,el:0,g:0,d:0,x:0,y:0,a:0,at:0},all=m.seats.map(mk),me=by[you];let onCount=null,counted=0,sentAt=0,t0=0;
  const n=net={seed:m.sd||1,ghosts:all.filter(p=>p!==me),all,me,
   ready(f){onCount=f;if(counted||!ws)f();else send({t:'ready'})},
   tick(s,now){me.el=s.el;me.g=s.g;if(now-sentAt<80)return;sentAt=now;send({t:'s',c:[[+s.d.toFixed(1),+s.x.toFixed(2),+s.y.toFixed(2),s.g,s.a,+s.el.toFixed(1)]]})},
   crash(el,g){me.el=el;me.g=g;me.dead=1;send({t:'e',e:{k:'x',el:+el.toFixed(1),g}});rank()},
   /* 全部的人都撞到了嗎。朋友 8 秒沒消息（手機關螢幕、沒網路）就當他結束，不讓大家一直等 */
   ev(o){send({t:'e',e:o})},on:null,
   over(){const now=performance.now();for(const p of n.ghosts)if(!p.dead&&now-(p.at||t0)>8000){p.dead=1;rank()}return n.ghosts.every(p=>p.dead)},
   watch(){return n.ghosts.filter(p=>!p.dead&&p.at).sort((a,b)=>b.el-a.el)[0]||null},
   msg(m){const p=by[m.id];
    if(m.t==='count'){if(!counted){counted=1;t0=performance.now()+3000;if(onCount)onCount()}}
    else if(m.t==='s'&&p&&!p.dead){const c=m.c&&m.c[0];if(!Array.isArray(c)||c.length<6||!c.every(Number.isFinite))return;[p.d,p.x,p.y,p.g,p.a,p.el]=c;p.at=performance.now()}
    else if(m.t==='e'&&p&&m.e&&m.e.k==='x'){p.dead=1;if(Number.isFinite(m.e.el))p.el=m.e.el;if(Number.isFinite(m.e.g))p.g=m.e.g;rank()}
    else if(m.t==='e'&&p&&m.e&&typeof m.e==='object'){if(n.on)n.on(p,m.e)}   /* 丟東西 */
    else if((m.t==='left'||m.t==='gone')&&p&&!p.dead){p.dead=1;rank()}},
   down(){n.ghosts.forEach(p=>p.dead=1);if(!counted){counted=1;if(onCount)onCount()}}};
  G.play(n)}
 /* 名次：跑得久的贏；同時撞到就比紅包。先看成績的人，畫面會跟著朋友更新 */
 const list=n=>[...n.all].sort((a,b)=>(a.dead?0:1)-(b.dead?0:1)&&(b.dead?0:1)-(a.dead?0:1)||Math.floor(b.el)-Math.floor(a.el)||b.g-a.g).map((p,i)=>`<li${p===n.me?' class="me"':''}>${i+1}<i style="background:${p.col}"></i>${esc(p.name)}<span>${p.dead?`${Math.floor(p.el)} 秒・${p.g} 個紅包`:'還在跑'}</span></li>`).join('');
 let last=null;function rank(){const u=$('jrk');if(u&&last)u.innerHTML=list(last)}
 const board=n=>{last=n;return `<ul class="jrk" id="jrk">${list(n)}</ul>`},title=n=>{const w=n.ghosts.every(p=>p.dead)&&list(n).startsWith('<li class="me"');return w?'你跑最遠！':''};
 const link=()=>location.origin+location.pathname+'?g=jump&room='+room.code+(room.inv?'&k='+room.inv:''),nm=()=>{const v=(($('jnn')?$('jnn').value:ls('raceName'))||'').trim().slice(0,8);ls('raceName',v);return v||'玩家'};
 function show(){if(net&&api)api.end(1);vis=true;draw()}
 function draw(){if(!vis)return;const old=$('jnn'),keep=old?old.value:ls('raceName'),R=(h)=>{G.page(`<div class="jn">${h}</div>`)},E=`<p class="er" role="alert">${esc(er)}</p>`,on=(i,f)=>{const b=$(i);if(b)b.onclick=f};
  if(busy){R(`<h1>${busy}</h1><button id="jq">取消</button>`);on('jq',()=>{leave();draw()});return}
  if(!room&&keep){R(`<h1>連線斷了</h1><p>房間還在，房號 ${keep.code}。</p>${E}<button class="red" id="jg">回到房間</button><button id="jq">離開房間</button>`);on('jg',()=>{n=0;back()});on('jq',()=>{leave();vis=false;G.back()});return}
  if(!room){R(`<h1>${want?'朋友揪你一起跑！':'揪朋友一起跑'}</h1><p>${want?'取個名字，按加入就會進到他的房間。':'2 到 4 個人跑同一條街，看誰跑最遠。路上撿<b>福袋</b>，可以丟鞭炮、顏料、大鑼給朋友！'}</p>${E}<label>你的名字<input id="jnn" maxlength="8" placeholder="玩家" autocomplete="off"></label>${want?`<button class="red" id="jg">加入房間 ${want}</button><button id="jq">不加入，自己玩</button>`:'<button class="red" id="jg">開房間</button><label>或輸入朋友給的 6 位數房號<input id="jc" inputmode="numeric" maxlength="6" placeholder="房號" autocomplete="off"></label><button id="jj" disabled>加入</button><button id="jq">回上一頁</button>'}`);
   $('jnn').value=keep;on('jg',()=>connect(want?{t:'join',g:'jump',code:want,inv,name:nm()}:{t:'new',g:'jump',k:0,name:nm()}));on('jq',()=>{want='';er='';vis=false;G.back()});
   if($('jc')){$('jc').oninput=()=>{const c=$('jc');c.value=c.value.replace(/\D/g,'');$('jj').disabled=c.value.length!==6};on('jj',()=>connect({t:'join',g:'jump',code:$('jc').value,name:nm()}))}return}
  const host=room.host===you,run=room.st!=='lobby',tx='來跟我比一場「貔貅跳跳」！點連結就能加入，房號 '+room.code+'\n'+link(),few=room.ps.length<2;
  R(`<p style="margin:0">房號</p><div class="cd">${room.code}</div>${E}<ul>${room.ps.map(p=>`<li><i style="background:${COL[p.k]}"></i><i class="jwi" ${WH.at(p.w)}></i>${esc(p.name)}${p.id===you?'（你）':''}<span>${p.id===room.host?'房主':''}${run&&p.in?' 還在跑':''}</span></li>`).join('')}${few?'<li class="no">等朋友進來…</li>':''}</ul>${run?'':WH.html()}${run?'<p>這場還沒跑完，等一下就能一起開始。</p>':host?`<button class="red" id="js"${few?' disabled':''}>${few?'等朋友進來就能開始':'開始'}</button>`:'<p>等房主按開始。</p>'}<p style="margin:10px 0 0;font-size:15px">撿到福袋，按右下角就丟。<br>鞭炮換跑道躲，顏料跳起來躲。</p>${room.ps.length<MAX&&!run?'<a class="red ln" id="jl" target="_blank" rel="noopener">用 LINE 傳邀請</a><button id="jy">複製邀請連結</button>':''}<button id="jq">離開房間</button>`);
  WH.bind(w=>send({t:'set',w}));if($('jl'))$('jl').href='https://line.me/R/share?text='+encodeURIComponent(tx);on('jy',async()=>{const b=$('jy');try{await navigator.clipboard.writeText(tx);b.textContent='複製好了，貼給朋友'}catch(_){b.textContent=link()}});
  on('js',()=>send({t:'start',bots:[]}));on('jq',()=>{leave();vis=false;G.back()})}
 const api={show,leave,board,title,get want(){return want||keep&&keep.code||''},get inv(){return inv},resume(){show();if(keep&&!ws)back()},get inRoom(){return!!room},
  /* 這一場結束：大家都撞到了就回等候室；先看成績的人留著收消息，名次才會更新。now＝中途不玩了，馬上回 */
  end(now){const n=net;if(!n)return;clearInterval(tw);const f=()=>{if(net!==n)return clearInterval(tw);if(now||n.over()){clearInterval(tw);net=null;send({t:'back'})}};tw=setInterval(f,500);f()}};return api};
