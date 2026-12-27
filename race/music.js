/* 四個場地的配樂（2026-12-27 重做：旋律照舊，換成真樂器；原本是電子音，跟音效差不多大聲，手機上聽不出來）。
   檔案在 ../cny-bgm/race0–6.m4a，前後各多 0.25 秒，循環點設在裡面。介面跟以前一樣，多一個 load(i) 先抓 */
const Music=(()=>{
 const LEN=[55.65217,51.42857,52.60274,50.52632,51.2,55.65217,49.23077],PAD=.25,VOL=.85,buf={},pend={};
 let ac,out,cur=null,want=-1,muted=false,lv=VOL,rate=1;
 const load=i=>buf[i]?Promise.resolve(buf[i]):pend[i]=pend[i]||(async()=>{
  const r=await fetch('../cny-bgm/race'+i+'.m4a?v=1');if(!r.ok)throw Error(r.status);const a=await r.arrayBuffer();
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let d;try{d=new O(2,1,32000)}catch(e){d=ac}
  const b=await new Promise((ok,no)=>{const p=d.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)});
  if(i===want||want<0){for(const k in buf)delete buf[k];buf[i]=b}return b})().finally(()=>{delete pend[i]});   /* 只留一首，省記憶體 */
 const drop=()=>{const c=cur;cur=null;if(c)try{const t=ac.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+.3);c.s.stop(t+.35)}catch(e){}};
 const go=(i,b)=>{if(!ac||want!==i||cur&&cur.i===i)return;drop();const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.03;s.buffer=b;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+LEN[i];s.playbackRate.value=rate;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.5);s.connect(g).connect(out);s.start(t,PAD);cur={i,s,g}};
 const set=(v,d=.15)=>{if(!out)return;const t=ac.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(muted?0:v,t+d)};
 document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})});   /* 切出去就停，不要在背景一直播 */
 return{init(a){if(ac)return;ac=a;out=ac.createGain();out.gain.value=muted?0:VOL;const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=4;out.connect(c).connect(ac.destination)},
  play(i){want=i;rate=1;lv=VOL;if(!ac)return;set(lv);if(cur&&cur.i===i){cur.s.playbackRate.value=1;return}load(i).then(b=>go(i,b)).catch(e=>console.warn('配樂沒載到',e))},
  stop(){want=-1;if(ac)drop()},fast(){rate=1.07;if(cur)cur.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.4)},
  mute(m){muted=m;set(lv,.05)},duck(v){lv=VOL*v*1.6;set(lv,.4)},get state(){return{want,playing:cur?cur.i:-1,rate,vol:out?out.gain.value:0,ctx:ac&&ac.state}}}})();
