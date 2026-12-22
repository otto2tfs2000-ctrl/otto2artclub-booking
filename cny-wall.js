/* 過年小鎮：在小鎮裡直接看某一家的作品、大樹相簿（2026-12-22 大熊：點個小島就整頁重載、一直看到開場圖）。
   以前是跳到 cny-art-sketch.html，把整座作品小屋的立體世界重蓋一次，只為了開這面牆。資料用小鎮開場已經讀好的 /island/data，不再多讀。
   按讚跟作品小屋同一份（/island/rx）。LINE 左上角返回＝關掉最上面這層，不會離開小鎮。 */
window.CnyWall=(()=>{
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),URL0='https://otto2-notify-production.up.railway.app',img=(w,s)=>`${URL0}/island/img/${E(w.id)}/${s}`,RX=[['l','👍','讚'],['h','❤️','愛心'],['f','🌸','小花']];
document.head.insertAdjacentHTML('beforeend',`<style>
#wl{border:0;padding:0;margin:auto auto 0;width:100%;max-width:560px;height:88vh;height:88dvh;max-height:none;border-radius:22px 22px 0 0;background:#fbf6ec;color:#3b2a20;font-size:15px;line-height:1.5;overflow:hidden}#wl[open]{display:flex;flex-direction:column}#wl::backdrop{background:rgba(20,28,60,.55)}
#wl header{flex:none;display:flex;align-items:center;gap:10px;padding:14px 14px 10px 18px}#wl header div{flex:1;min-width:0}#wl h2{margin:0;font:600 20px "Noto Serif TC",serif;color:#1d2a44;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wl header small{font-size:14px;color:#6b5446}
#wl button{font-family:inherit;color:inherit}#wl .x{flex:none;width:44px;height:44px;border:0;border-radius:22px;background:#eee3cf;font-size:22px;line-height:1}
#wl .bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 14px calc(18px + env(safe-area-inset-bottom,0px))}#wl h3{margin:12px 2px 8px;font-size:15px;color:#6b5446}
#wl .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#wl .g button{position:relative;border:0;padding:0;border-radius:12px;overflow:hidden;aspect-ratio:1;background:#eadfca}#wl .g img{width:100%;height:100%;object-fit:cover;display:block}#wl .g i{position:absolute;right:5px;bottom:4px;font-style:normal;font-size:15px}
#wl .big{display:block;width:100%;height:50vh;object-fit:contain;border-radius:12px;background:#efe6d6}#wl .r{display:flex;gap:8px;margin-top:10px}#wl .r button,#wl .mg{flex:1;min-height:46px;border:0;border-radius:13px;background:#fff;box-shadow:0 1px 0 #e4d9c6,0 2px 8px rgba(60,40,10,.08);font-size:15px;font-weight:700}#wl .r .on{background:#fde4d8;box-shadow:inset 0 0 0 2px #c4553b}
#wl .mg{display:flex;align-items:center;justify-content:center;margin-top:16px;color:#c4553b;text-decoration:none}#wl .cm{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#f3e8d2}#wl .cm b{display:block;color:#c4553b}#wl .er{margin:8px 0 0;color:#b3261e;text-align:center}#wl .er:empty{display:none}</style>`);
const d=document.createElement('dialog');d.id='wl';document.body.append(d);const q=s=>d.querySelector(s);
let cur=null,at=-1,top=0,meP=null;
const head=(h,s,b)=>`<header><div><h2>${E(h)}</h2><small>${E(s)}</small></div><button type="button" class="x" aria-label="${b}">${at<0?'✕':'‹'}</button></header>`;
/* 是誰：只在有登入時問一次；問不到就當訪客，不擋看作品 */
const who=()=>meP||(meP=CnyBag.tok()?CnyBag.call('/island/me').catch(()=>{meP=null;return{}}):Promise.resolve({}));
function wall(){at=-1;const L=cur.list,by=new Map();L.forEach((w,i)=>{const k=w.date||'未標日期';by.has(k)||by.set(k,[]);by.get(k).push(i)});
  d.innerHTML=head(cur.t,cur.s,'關閉')+`<div class="bd">${L.length?[...by].map(([k,a])=>`<h3>${E(k)}</h3><div class="g">${a.map(i=>`<button type="button" data-i="${i}" aria-label="${E(L[i].title||'作品')}"><img alt="" loading="lazy" decoding="async" src="${img(L[i],'t')}">${L[i].cm?'<i>💬</i>':''}</button>`).join('')}</div>`).join(''):'<p>還沒有照片</p>'}</div>`;
  q('.x').onclick=()=>history.back();d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{top=q('.bd').scrollTop;history.pushState({wl:2},'');one(+b.dataset.i)});q('.bd').scrollTop=top;
  const c=cur;who().then(m=>{if(cur!==c||at>=0||!d.open)return;const mine=c.id&&m.house===c.id;if(!mine&&!m.staff)return;const a=document.createElement('a');a.className='mg';a.href=mine?'my-island-sketch.html':'cny-art-sketch.html?'+(c.id?'house='+encodeURIComponent(c.id):'album=1');a.textContent=mine?'到我的小島上傳作品':'老師上傳、改名';q('.bd').append(a)})}
function one(i){const L=cur.list,w=L[at=i],c=cur;
  d.innerHTML=head(w.title||(c.id?'作品':'上課花絮'),[c.id?c.name:'',w.date].filter(Boolean).join('・'),'回上一頁')+`<div class="bd"><img class="big" alt="${E(w.title||'作品')}" src="${img(w,'f')}">${c.id?'<div class="r rx"></div>':''}<div class="er" role="alert"></div>${w.cm?`<div class="cm"><b>${E(w.cm.a)}</b>${E(w.cm.t)}</div>`:''}${L.length>1?'<div class="r"><button type="button" class="pv">‹ 上一張</button><button type="button" class="nx">下一張 ›</button></div>':''}</div>`;
  q('.x').onclick=()=>history.back();if(L.length>1){q('.pv').onclick=()=>one((i-1+L.length)%L.length);q('.nx').onclick=()=>one((i+1)%L.length)}if(!c.id)return;
  const here=()=>d.open&&cur===c&&L[at]===w,body={id:w.id,house:c.id};let busy=false;
  const draw=r=>{w.rx=r.rx||{};q('.rx').innerHTML=RX.map(([k,e,n])=>`<button type="button" data-k="${k}" aria-label="${n}" aria-pressed="${!!(r.mine||{})[k]}"${(r.mine||{})[k]?' class="on"':''}>${e} ${+w.rx[k]||0}</button>`).join('');
    d.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{if(!CnyBag.tok())return q('.er').textContent='從 LINE 的 OTTO2 預約頁打開，才能按讚';if(busy)return;busy=true;b.classList.toggle('on');try{const j=await CnyBag.call('/island/rx',{...body,k:b.dataset.k});if(here())draw(j);else w.rx=j.rx}catch(x){if(here()){draw(r);q('.er').textContent=x.message}}busy=false})};
  draw({rx:w.rx});if(CnyBag.tok())CnyBag.call('/island/rx/get',body).then(j=>{if(here()&&!busy)draw(j)}).catch(()=>{})}
function show(c){cur=c;top=0;history.pushState({wl:1},'');wall();if(!d.open)d.showModal()}
addEventListener('popstate',()=>{if(!d.open)return;if(at>=0)wall();else d.close()});
d.addEventListener('cancel',e=>{e.preventDefault();history.back()});d.onclick=e=>{if(e.target===d)history.go(at>=0?-2:-1)};
/* 一次退兩層時只會收到一次 popstate：看歷史停在哪裡，不在牆上就整個關掉 */
addEventListener('popstate',e=>{if(d.open&&!(e.state&&e.state.wl))d.close()});
return{house:m=>show({id:m.id,name:m.name,t:m.name+'的作品屋',s:`${m.works.length} 件作品・照時間排列`,list:m.works}),
  album:list=>show({id:'',t:'大樹相簿',s:'上課的點點滴滴・老師上傳',list})}})();
