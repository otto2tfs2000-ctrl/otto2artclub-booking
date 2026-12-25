/* 我的小島的作品：上傳、看自己的作品、蓋作品屋。資料就是作品小屋那一份（/island/*），兩邊看到的一樣。
   沒登入是試玩：縮圖存這支手機，不會公開 */
window.CnyWorks=onChange=>{
const URL0='https://otto2-notify-production.up.railway.app',KEY='otto2_try_works',MAX=4,TRY_MAX=30,call=CnyBag.call;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let st='load',err='',me=null,list=[],pals=null;   /* st：load 讀取中｜try 試玩｜on 登入｜err 連不上 */
document.head.insertAdjacentHTML('beforeend',`<style>
#wk{border:0;border-radius:22px;padding:18px 16px;width:min(380px,92vw);max-height:86vh;overflow:auto;background:#fbf6ec;color:#3b2a20;font-size:15px;line-height:1.55}#wk::backdrop{background:rgba(29,42,68,.55)}
#wk h2{margin:0 0 4px;font:600 22px "Noto Serif TC",serif;color:#1d2a44}#wk p{margin:0 0 12px}#wk .er{color:#b3261e;margin:8px 0 0;min-height:1.5em}#wk .er:empty{display:none}
#wk input[type=text],#wk input[type=tel]{width:100%;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border:2px solid #d9c9ab;border-radius:12px;background:#fff;color:inherit;margin:2px 0 10px}
#wk .b{display:flex;gap:8px;margin-top:12px}#wk .b button{flex:1;min-height:46px;border:0;border-radius:13px;background:#fff;box-shadow:0 1px 0 #e4d9c6,0 2px 8px rgba(60,40,10,.08);font-weight:700}#wk .b button.m{background:#c4553b;color:#fff}#wk button:disabled{opacity:.5}
#wk .u{display:flex;gap:10px;align-items:center;margin-bottom:8px}#wk .u img{width:60px;height:60px;object-fit:cover;border-radius:10px}#wk .u input{margin:0;flex:1}#wk .u button{width:44px;height:44px;border:0;background:none;font-size:22px}
#wk .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#wk .g button{border:0;padding:0;border-radius:12px;overflow:hidden;aspect-ratio:1;background:#eadfca}#wk .g img{width:100%;height:100%;object-fit:cover;display:block}
#wk .big{display:block;width:100%;max-height:52vh;object-fit:contain;border-radius:12px;background:#efe6d6;margin-bottom:10px}</style>`);
const d=document.createElement('dialog');d.id='wk';document.body.append(d);const q=s=>d.querySelector(s);let busy=false;d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
const file=document.createElement('input');file.type='file';file.accept='image/*';file.multiple=true;file.hidden=true;document.body.append(file);
const show=h=>{d.innerHTML=h;const x=q('.x');if(x)x.onclick=()=>d.close();if(!d.open)d.showModal()};
const note=(h,t)=>show(`<h2>${h}</h2><p>${t}</p><div class="b"><button type="button" class="m x">知道了</button></div>`);
const tried=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
async function fetchList(){const j=await fetch(URL0+'/island/data?t='+Date.now()).then(r=>r.json());if(!j.ok)throw Error(j.error||'讀不到作品');
  const h=me.house&&j.houses.find(h=>h.id===me.house);pals=h?[h,j.houses]:null;list=(h?h.works:[]).map(w=>({id:w.id,title:w.title,date:w.date,img:`${URL0}/island/img/${w.id}/t`,full:`${URL0}/island/img/${w.id}/f`}))}
async function load(e){try{if(e)throw Error(e);if(!CnyBag.tok()){st='try';list=tried()}else{me=await call('/island/me');await fetchList();st='on'}err=''}catch(x){st='err';err=x.message}onChange();return st}
/* 每張只解碼一次：大圖最長 1280，縮圖 360；太大張就降一點畫質（伺服器上限 90 萬字） */
const prep=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image(),draw=(s,m)=>{const k=Math.min(1,m/Math.max(s.width,s.height)),c=document.createElement('canvas');c.width=Math.round(s.width*k);c.height=Math.round(s.height*k);c.getContext('2d').drawImage(s,0,0,c.width,c.height);return c};
  im.onload=()=>{URL.revokeObjectURL(u);try{const c=draw(im,1280),t=draw(c,360).toDataURL('image/jpeg',.76);let a=.8,full=c.toDataURL('image/jpeg',a);while(full.length>880000&&a>.4)full=c.toDataURL('image/jpeg',a-=.1);ok({full,thumb:t})}catch(e){no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
function pick(){file.value='';file.onchange=()=>{const a=[...file.files];if(a.length)panel(a)};file.click()}
/* 第一次：取個門牌名字，伺服器確認是會員才蓋 */
function join(){if(!me.staff&&me.hasPhone&&!me.member)return note('作品屋是會員專屬','上傳作品、蓋作品屋是 OTTO2 會員的功能。佈置庭院、種花、玩遊戲都可以繼續玩。<br>如果你是會員卻看到這個畫面，請私訊小編。');
  show(`<h2>蓋你的作品屋</h2><p>先取一個門牌名字，大家在小鎮上會看到。</p><label>門牌名字<input type="text" maxlength="8" id="wn" placeholder="最多 8 個字" value="${E(String(me.suggest||'').slice(0,8))}"></label>${me.hasPhone?'':'<label>上課登記的手機（只用來確認會員，不會公開）<input type="tel" inputmode="numeric" maxlength="10" id="wp" placeholder="09 開頭 10 碼"></label>'}<div class="er" role="alert"></div><div class="b"><button type="button" class="x">先不要</button><button type="button" class="m" id="wj">好了</button></div>`);
  q('#wj').onclick=async()=>{const name=q('#wn').value.trim(),phone=q('#wp')?q('#wp').value.trim():'',er=q('.er');if(!name)return er.textContent='請先寫名字';if(q('#wp')&&!/^09\d{8}$/.test(phone))return er.textContent='請輸入 09 開頭的 10 碼手機';
    busy=q('#wj').disabled=true;try{const j=await call('/island/join',{name,phone});me.house=j.house;me.hasPhone=true;if(j.existed)await fetchList();onChange();busy=false;
      show('<h2>門牌好了</h2><p>選第一件作品，作品屋就會蓋起來。</p><div class="b"><button type="button" class="x">等一下</button><button type="button" class="m" id="wf">選照片</button></div>');q('#wf').onclick=pick}catch(x){er.textContent=x.message;q('#wj').disabled=false}busy=false}}
async function upload(){if(st==='load')return note('等一下','作品還在讀取，請過幾秒再按一次。');
  if(st==='err'){const why=err;if(!CnyBag.tok()||await load()!=='on')return note('現在不能上傳',E(err||why)+'<br>請從 LINE 重新打開，再試一次。')}
  if(st==='on'&&!me.house)return join();pick()}
function panel(files){const over=files.length>MAX,items=files.slice(0,MAX).map(f=>({f,title:''}));let msg=over?`一次最多 ${MAX} 張，先放前 ${MAX} 張。`:'',sent=0;
  const draw=()=>{const wait=items.filter(i=>!i.full).length;
    show(`<h2>放進作品屋</h2><p>${st==='try'?'試玩中：照片只存在這支手機，別人看不到。':'放上去之後，逛小鎮的人都看得到。'}</p>${items.map((it,i)=>`<div class="u"><img alt="" src="${it.thumb||''}"><input type="text" maxlength="14" data-i="${i}" aria-label="作品名稱" placeholder="名稱（可不填）" value="${E(it.title)}"><button type="button" data-x="${i}" aria-label="拿掉這張">×</button></div>`).join('')}<div class="er" role="alert">${E(msg)}</div><div class="b"><button type="button" class="x">取消</button><button type="button" class="m" id="wo"${wait||!items.length?' disabled':''}>${wait?'整理照片中…':`放上去（${items.length} 張）`}</button></div>`);
    d.querySelectorAll('.u input').forEach(x=>x.oninput=()=>items[x.dataset.i].title=x.value);d.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{items.splice(x.dataset.x,1);items.length?draw():d.close()});q('#wo').onclick=go};
  draw();(async()=>{for(const it of[...items])try{Object.assign(it,await prep(it.f))}catch(e){items.splice(items.indexOf(it),1);msg='有一張照片讀不到，換一張試試。'}if(d.open&&!busy)draw()})();
  async function go(){const before=list.length;busy=true;d.querySelectorAll('button,input').forEach(x=>x.disabled=true);msg='';
    if(st==='try'){const dt=new Date(),date=`${dt.getFullYear()}/${String(dt.getMonth()+1).padStart(2,'0')}`,all=[...list,...items.map((it,i)=>({id:'t'+Date.now()+i,title:it.title.trim(),date,img:it.thumb}))];busy=false;
      if(all.length>TRY_MAX){msg=`試玩最多放 ${TRY_MAX} 件。`;return draw()}try{localStorage.setItem(KEY,JSON.stringify(all))}catch(e){msg='手機空間不夠，試玩存不下更多照片。';return draw()}list=all;d.close();return onChange(before)}
    const total=items.length,one=async it=>{if(!it)return;try{await call('/island/upload',{title:it.title.trim(),full:it.full,thumb:it.thumb});it.ok=1;sent++}catch(e){msg=e.message}const b=q('#wo');if(b)b.textContent=`上傳中 ${sent} / ${total}`};
    q('#wo').textContent='上傳中…';for(let i=0;i<total;i+=2)await Promise.all([one(items[i]),one(items[i+1])]);   /* 兩張一起傳，比一張一張快 */
    for(let i=items.length;i--;)if(items[i].ok)items.splice(i,1);
    if(sent)try{await fetchList()}catch(e){msg=msg||'傳好了，但畫面還沒更新，請重新整理。'}busy=false;if(sent)onChange(before);
    if(items.length){msg=(sent?`放好 ${sent} 張，剩下的沒傳成功：`:'')+msg;sent=0;draw()}else if(msg)note('傳好了',E(msg));else d.close()}}
function album(){if(!list.length)return upload();show(`<h2>我的作品屋</h2><p>${list.length} 件作品${st==='try'?'（試玩，只存在這支手機）':''}</p><div class="g">${list.map((w,i)=>`<button type="button" data-i="${i}" aria-label="${E(w.title||'作品')}"><img alt="" loading="lazy" src="${E(w.img)}"></button>`).reverse().join('')}</div><div class="b"><button type="button" class="x">關起來</button><button type="button" class="m" id="wu">上傳作品</button></div>`);
  q('#wu').onclick=()=>{d.close();upload()};d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>big(+b.dataset.i))}
function big(i){const w=list[i];show(`<h2>${E(w.title||'作品')}</h2><p>${E(w.date)}</p><img class="big" alt="${E(w.title||'作品')}" src="${E(w.full||w.img)}"><div class="er" role="alert"></div><div class="b"><button type="button" id="wb">回作品屋</button><button type="button" id="wd">刪除</button></div>`);q('#wb').onclick=album;
  q('#wd').onclick=async()=>{const b=q('#wd');if(!b.dataset.ok){b.dataset.ok=1;b.textContent='確定刪除？';return q('.er').textContent='刪掉就找不回來了。'}
    busy=b.disabled=true;const before=list.length;try{if(st==='try'){list=list.filter(x=>x!==w);localStorage.setItem(KEY,JSON.stringify(list))}else{await call('/island/delete',{id:w.id,house:me.house});list=list.filter(x=>x!==w)}busy=false;onChange(before);list.length?album():d.close()}catch(x){busy=b.disabled=false;q('.er').textContent=x.message}}}
return{load,upload,album,get n(){return list.length},get st(){return st},get pals(){return pals}}};
