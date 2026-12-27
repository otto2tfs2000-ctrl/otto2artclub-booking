/* 揪朋友一起跑（2026-12-26 大熊：一定是有邀約才會連線）
   這支只管「房間」：按了開房間、或收到邀請按了加入，才會連到伺服器；平常玩完全不連線。
   切去 LINE 或伺服器更新會斷線：記著房間的票（keep），回到畫面就自己連回同一間；按「離開房間」才忘掉。
   伺服器在 otto2-notify 的 race-net.js。比賽中的同步寫在 index.html 的 NET。 */
function RaceNet(G){
 const URL_=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&window.RACE_WS||'wss://otto2-notify-production.up.railway.app/race/ws';
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},$=i=>document.getElementById(i);
 const st=document.createElement('style');st.textContent=`#nt>div{width:min(420px,100%)}#nt h2{margin-bottom:6px}#nt p{color:#5b4a55;font-size:16px}#nt input,#nt select{width:100%;min-height:50px;border-radius:14px;border:2px solid #d9c7a2;background:#fff;padding:0 14px;font:700 18px "Noto Sans TC","PingFang TC",sans-serif;color:#1d2a44;margin-top:8px;text-align:center}#nt label{display:block;font-size:15px;font-weight:700;margin-top:10px;color:#5b4a55}#nt .cd{font-size:44px;font-weight:900;letter-spacing:.12em;line-height:1.2;color:#c4553b;font-variant-numeric:tabular-nums;padding-left:.12em}
 #nt ul{list-style:none;margin:10px 0;padding:0;display:grid;gap:6px;text-align:left}#nt li{display:flex;align-items:center;gap:10px;min-height:46px;padding:4px 12px;border-radius:14px;background:#f1e6cd;font-weight:700}#nt .two{grid-template-columns:1fr 1fr}#nt .two li{flex-wrap:wrap;gap:0 8px;padding:6px 10px;line-height:1.3}#nt .two li span{margin:0;width:100%;font-size:14px}#nt li i{width:20px;height:20px;border-radius:50%;flex:none;border:2px solid #2b1540}#nt li span{margin-left:auto;font-size:15px;color:#5b4a55;font-weight:400}#nt li.no{background:none;border:2px dashed #d9c7a2;color:#8a7a68;font-weight:400}
 #nt .cs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}#nt .cs button{min-height:46px;border-radius:14px;background:#eadcbc;font-size:15px;padding:0 4px}#nt .cs .on{background:#f2c14e;box-shadow:inset 0 0 0 2.5px #1d2a44}#nt .cs :disabled{opacity:.38;cursor:default}#nt .big:disabled{background:#cdbfa6;color:#5b4a55;cursor:default}#nt .er{color:#b3261e;font-weight:700;min-height:0}#nt .er:empty{display:none}#nt a.big{display:grid;place-items:center;text-decoration:none;background:#06a94d;font-weight:900}#nt .lk{background:none;min-height:44px;color:#5b4a55;text-decoration:underline;width:100%;margin-top:4px}#inv{width:100%;min-height:48px;border-radius:16px;background:#3f7d77;color:#fff;border:3px solid #fbf6ec;font-size:17px;margin-top:8px}`;document.head.append(st);
 const box=el('div','sheet');box.id='nt';box.hidden=true;const inn=el('div');box.append(inn);document.body.append(box);
 const b=el('button','','揪朋友一起跑');b.id='inv';$('menu').append(b);b.onclick=()=>show();
 let ws=null,room=null,you=0,er='',busy='',want=(new URLSearchParams(location.search).get('room')||'').replace(/\D/g,'').slice(0,6),bye=0,inv=new URLSearchParams(location.search).get('k')||'',n=0,rt=0,pt=0;
 const ss={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch(_){return null}},set(k,v){try{v?sessionStorage.setItem(k,JSON.stringify(v)):sessionStorage.removeItem(k)}catch(_){}}};
 let keep=ss.get('raceRoom'),pid=ss.get('racePid');if(!pid)ss.set('racePid',pid=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''));
 if(keep&&(Date.now()-keep.at>12e5||want&&want!=keep.code))keep=null;
 const hold=v=>{keep=v;ss.set('raceRoom',v)};
 const api={get room(){return room||keep},get you(){return you},get on(){return!!ws&&ws.readyState==1},get busy(){return!!ws&&ws.bufferedAmount>4000},send(m){if(ws&&ws.readyState==1)ws.send(JSON.stringify(m))},show,back(){api.send({t:'back'});show()},leave};
 function connect(first,re){clearTimeout(rt);clearTimeout(pt);busy=re?'正在回到房間…':'連線中…';er='';draw();const w=ws=new WebSocket(URL_);bye=0;const tm=setTimeout(()=>{if(w.readyState!=1)w.close()},9000);
  w.onopen=()=>{clearTimeout(tm);api.send({...first,pid})};
  w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.t=='pong')clearTimeout(pt);else if(m.t=='room'){busy='';er='';n=0;hold({code:m.code,inv:m.inv,hk:m.hk||'',ti:m.ti,at:Date.now()});const a=room;room=m;you=m.you;const p=m.ps.find(q=>q.id==you);if(p)G.setCar(p.k);if(!a)want='';draw()}
   else if(m.t=='err'){busy='';er=m.m;if(!room||m.end){const had=room;bye=1;room=null;hold(null);w.close();ws=null;if(had)G.down()}draw()}
   else if(m.t=='go'){box.hidden=true;G.go(m,you)}else G.msg(m)};
  w.onclose=()=>{clearTimeout(tm);if(w===ws)lost()}}
 // 斷線：還記得房間就自己連回去。畫面收起來時先不試，回來再連
 function lost(){clearTimeout(pt);ws=null;busy='';const had=room;room=null;if(had)G.down();
  if(!bye&&keep){if(n<12){busy='正在回到房間…';if(!document.hidden)rt=setTimeout(back,[300,1e3,2e3,3e3,5e3][n]||8e3);n++}else er='連不回去，請確認網路再按一次'}
  else if(!bye)er='連不上，請確認網路再試一次';if(!box.hidden)draw()}
 function back(){if(keep&&!ws)connect(hello({t:'join',code:keep.code,inv:keep.inv,hk:keep.hk,ti:keep.ti}),1)}
 const wake=()=>{if(document.hidden||!keep)return;if(!ws){n=0;clearTimeout(rt);back()}else if(room){const w=ws;clearTimeout(pt);api.send({t:'ping'});pt=setTimeout(()=>{if(w===ws&&room){lost();w.close()}},4e3)}};
 document.addEventListener('visibilitychange',wake);addEventListener('pageshow',e=>{if(e.persisted)wake()});addEventListener('online',wake);
 function leave(){bye=1;er='';const w=ws;ws=null;room=null;busy='';clearTimeout(rt);clearTimeout(pt);hold(null);if(w){try{w.send('{"t":"leave"}')}catch(_){}w.close()}G.down()}
 const hello=x=>({...x,name:nameV(),k:G.sel().k,w:G.sel().w,face:G.face()}),nameV=()=>{const v=($('nn')?$('nn').value:G.store.get('raceName')||'').trim().slice(0,8);G.store.set('raceName',v);return v||'玩家'};
 function show(){box.hidden=false;draw()}function hide(){box.hidden=true}
 const link=()=>location.origin+location.pathname+'?room='+room.code+(room.inv?'&k='+room.inv:'');
 function big(t,f,c){const x=el('button','big'+(c?' '+c:''),t);x.onclick=f;return x}
 function draw(){const old=document.activeElement&&document.activeElement.id=='nn';if(old&&busy)document.activeElement.blur();const keep=$('nn')?$('nn').value:null;inn.textContent='';const add=(...x)=>inn.append(...x);
  if(busy){add(el('h2','',busy));add(big('取消',()=>{leave();busy='';draw()},'alt'));return}
  if(!room&&keep){add(el('h2','','連線斷了'));add(el('p','','房間還在，房號 '+keep.code+'。'));const e=el('p','er',er);e.setAttribute('role','alert');add(e);add(big('回到房間',()=>{n=0;back()}),big('離開房間',()=>{leave();hide()},'alt'));return}
  if(!room){add(el('h2','',want?'朋友揪你一起跑！':'揪朋友一起跑'));add(el('p','',want?'取個名字，按加入就會進到他的房間。':'開一間房，把邀請傳給朋友。最多 6 個人，空位由電腦補滿。'));const e=el('p','er',er);e.setAttribute('role','alert');add(e);
   const l=el('label','','你的名字'),n=el('input');n.id='nn';n.maxLength=8;n.placeholder='玩家';n.value=keep??G.store.get('raceName')??'';l.append(n);add(l);
   if(want)add(big('加入房間 '+want,()=>connect(hello({t:'join',code:want,inv,ti:G.sel().ti}))),big('不加入，自己玩',()=>{want='';er='';hide()},'alt'));
   else{add(big('開房間',()=>connect(hello({t:'new',ti:G.sel().ti}))));const l2=el('label','','或輸入朋友給的 6 位數房號'),c=el('input');c.inputMode='numeric';c.maxLength=6;c.placeholder='房號';c.autocomplete='off';l2.append(c);add(l2);const j=big('加入',()=>connect(hello({t:'join',code:c.value})),'alt');j.disabled=true;c.oninput=()=>{c.value=c.value.replace(/\D/g,'');j.disabled=c.value.length!=6};add(j);const q=el('button','lk','關閉');q.onclick=()=>{er='';hide()};add(q)}
   return}
  const host=room.host==you,run=room.st!='lobby',me=room.ps.find(p=>p.id==you),h=el('div','cd',room.code);add(el('p','','房號'),h);
  const tx='來跟我比一場「畫框大賽車」！點連結就能加入，房號 '+room.code+'\n'+link(),a=el('a','big','用 LINE 傳邀請');a.href='https://line.me/R/share?text='+encodeURIComponent(tx);a.target='_blank';a.rel='noopener';
  if(room.ps.length<6&&!run){add(a);const cp=el('button','lk','複製邀請連結');cp.onclick=async()=>{try{await navigator.clipboard.writeText(tx);cp.textContent='複製好了，貼給朋友就行'}catch(_){cp.textContent=link()}};add(cp)}
  const e=el('p','er',er);e.setAttribute('role','alert');add(e);
  const u=el('ul',room.ps.length>3?'two':'');room.ps.forEach(p=>{const l=el('li'),i=el('i');i.style.background=G.color[p.k];l.append(i,p.name+(p.id==you?'（你）':''),el('span','',(p.id==room.host?'房主・':'')+(run?(p.in?'比賽中':'等下一場'):G.cars[p.k])));u.append(l)});for(let i=room.ps.length;i<2;i++)u.append(el('li','no','等朋友進來…'));add(u);
  if(run){add(el('p','','其他人還在比，跑完會回到這裡。'));}
  else{add(el('label','','選你的車（一台只能一個人開）'+(room.ps.length>5?'，現在六台都有人了':'')));const cs=el('div','cs');G.cars.forEach((n,k)=>{const x=el('button',k==me.k?'on':'',n);x.disabled=room.ps.some(p=>p.id!=you&&p.k==k);x.onclick=()=>api.send({t:'set',k});cs.append(x)});add(cs);
   const l=el('label','','選人物'),s=el('select');G.who.forEach((n,i)=>{const o=el('option','',n);o.value=i;o.selected=i==me.w;s.append(o)});s.onchange=()=>{G.setWho(+s.value);api.send({t:'set',w:+s.value,face:G.face()})};l.append(s);add(l);
   const l3=el('label','','場地'),t=el('select');G.tracks.forEach((n,i)=>{const o=el('option','',n);o.value=i;o.selected=i==room.ti;t.append(o)});t.disabled=!host;t.onchange=()=>api.send({t:'track',ti:+t.value});l3.append(t);add(l3);
   const l4=el('label','','你的操作方式'),y=el('select');G.ctl.names.forEach((n,i)=>{const o=el('option','',n);o.value=i;o.selected=i==G.ctl.get();y.append(o)});y.onchange=()=>G.ctl.set(+y.value);l4.append(y);add(l4);
   if(host){const g=big(room.ps.length<2?'等朋友進來就能開始':'開始比賽',()=>api.send({t:'start',bots:G.bots(room.ps)}));g.disabled=room.ps.length<2;add(g)}else add(big('等房主按開始',()=>{},'alt'))}
  const q=el('button','lk','離開房間');q.onclick=()=>{leave();hide()};add(q)}
 if(keep){busy='正在回到房間…';show();const go=()=>$('wait')?setTimeout(go,150):back();go()}else if(want)show();
 return api}
