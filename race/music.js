/* 四個場地的原創配樂：程式即時合成，沒有音檔 */
const Music=(()=>{
 const P5=[0,2,4,7,9],MI=[0,3,5,7,10],LY=[0,2,4,6,7,9,11];
 // m 主旋律（音階第幾個音，-9 是休息）　b 低音　d 鼓：k 大鼓 s 小鼓 w 木魚 h 沙鈴 g 鑼
 const SONG=[
  {bpm:138,root:62,sc:P5,lead:'pluck',m:[[5,-9,6,7,8,-9,7,6,5,-9,3,5,6,-9,-9,-9, 5,-9,6,7,8,9,8,7,6,-9,5,3,5,-9,-9,-9],[8,8,-9,9,10,-9,9,8,7,-9,8,7,6,-9,5,-9, 3,5,6,-9,8,7,6,5,3,-9,2,3,5,-9,-9,-9]],b:[0,0,3,3,1,1,0,0],d:'k.w.s.wwk.wks.w.',g:1},
  {bpm:112,root:65,sc:LY,lead:'bell',m:[[4,-9,-9,6,-9,8,-9,-9,7,-9,6,-9,4,-9,-9,-9, 5,-9,-9,4,-9,2,-9,-9,3,-9,4,-9,6,-9,-9,-9],[9,-9,8,-9,6,-9,-9,8,-9,7,-9,-9,4,-9,-9,-9, 6,-9,5,-9,4,-9,2,-9,1,-9,2,-9,4,-9,-9,-9]],b:[0,0,3,3,5,5,1,4],d:'k..h..s.h.k.s.h.',arp:[0,2,4,6,4,2]},
  {bpm:146,root:57,sc:P5,lead:'bell',m:[[5,6,8,-9,10,-9,8,6,5,-9,6,-9,8,-9,-9,-9, 10,-9,11,10,8,-9,6,8,5,-9,-9,-9,6,8,10,-9],[12,-9,-9,11,10,-9,8,-9,10,-9,-9,8,6,-9,5,-9, 8,-9,6,5,3,-9,5,6,8,-9,-9,-9,-9,-9,-9,-9]],b:[0,0,4,4,1,1,3,3],d:'k.h.s.h.k.k.s.hh',arp:[0,2,4,5,7,5,4,2]},
  {bpm:152,root:52,sc:MI,lead:'horn',m:[[5,-9,5,6,-9,5,3,-9,5,-9,7,-9,6,5,-9,-9, 5,-9,5,6,-9,7,8,-9,7,6,5,-9,3,-9,-9,-9],[10,-9,-9,8,7,-9,8,-9,6,-9,-9,5,3,-9,5,-9, 6,6,-9,7,-9,6,5,3,2,-9,3,-9,5,-9,-9,-9]],b:[0,0,0,2,0,0,3,4],d:'k.kws.k.kkw.s.ks',g:1}];
 let ac,out,nz,song=null,step=0,next=0,rate=1,tm=0;const hz=n=>440*2**((n-69)/12);
 function env(t,a,d,v,to=out){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g}
 function osc(t,f,ty,g,d,to){const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(g);o.start(t);o.stop(t+d+.05)}
 const V={pluck(t,n){osc(t,hz(n),'triangle',env(t,.004,.34,.2),.4);osc(t,hz(n)*2,'sawtooth',env(t,.002,.09,.035),.12)},
  bell(t,n){osc(t,hz(n),'sine',env(t,.005,.8,.16),.9);osc(t,hz(n)*3,'sine',env(t,.002,.25,.035),.3)},
  horn(t,n){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const g=env(t,.015,.3,.13);f.connect(g);osc(t,hz(n),'sawtooth',f,.35);osc(t,hz(n)*1.006,'square',f,.35)}};
 function noise(t,d,fr,v,ty='bandpass'){const s=ac.createBufferSource();s.buffer=nz;const f=ac.createBiquadFilter();f.type=ty;f.frequency.value=fr;s.connect(f).connect(env(t,.001,d,v));s.start(t,Math.random()*.5,d+.05)}
 const DR={k(t){osc(t,150,'sine',env(t,.002,.2,.42),.2,46)},s(t){noise(t,.13,1900,.2);osc(t,210,'triangle',env(t,.001,.08,.1),.1,140)},w(t){osc(t,860,'sine',env(t,.001,.06,.13),.07,640)},h(t){noise(t,.04,7500,.07,'highpass')},g(t){for(const f of[196,291,407,533])osc(t,f,'sine',env(t,.01,2.2,.05),2.3,f*.96)}};
 function tick(){if(!song||!ac)return;while(next<ac.currentTime+.16){const q=60/song.bpm/4/rate,s=step%64,ph=Math.floor(step/64)%4,t=next,sc=song.sc,N=i=>song.root+sc[((i%sc.length)+sc.length)%sc.length]+12*Math.floor(i/sc.length);
   const mel=song.m[ph%2],k=s%2?-9:mel[s/2];if(k!=null&&k>-9){V[song.lead](t,N(k)+(song.sc==LY?0:0));if(ph>1&&s%8==0)V.bell(t,N(k)+12)}
   const bs=song.b[Math.floor(s/8)];if(s%4==0||s%8==6){const g=env(t,.005,.2,.2);osc(t,hz(N(bs)-24),'triangle',g,.24)}
   if(song.arp&&s%2==0){osc(t,hz(N(bs+song.arp[(s/2)%song.arp.length])+12),'sine',env(t,.004,.16,.045),.2)}
   const c=song.d[s%16];if(DR[c])DR[c](t);if(song.g&&s==0)DR.g(t);if(ph==3&&s>55&&s%2==0)DR.s(t);step++;next+=q}}
 return{init(a){if(ac)return;ac=a;out=ac.createGain();out.gain.value=.55;const c=ac.createDynamicsCompressor();out.connect(c).connect(ac.destination);nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1},
  play(i){if(!ac)return;song=SONG[i];step=0;rate=1;next=ac.currentTime+.08;clearInterval(tm);tm=setInterval(tick,45)},stop(){song=null;clearInterval(tm)},fast(){rate=1.13},mute(m){if(out)out.gain.value=m?0:.55},duck(v){if(out)out.gain.linearRampToValueAtTime(v,ac.currentTime+.3)}}})();
