/* 島上放煙火（2026-12-31 大熊：家長可以到島上放煙火，要有仰望天空的感覺）。
   鏡頭坐在島邊抬頭看；每一發煙火的每一條線都是照物理公式直接算出來的（炸開、空氣阻力、往下掉），不存軌跡，手機才跑得動。
   畫面順序：煙火畫在一張圖 → 縮小糊開兩次當光暈 → 天空、雲、煙、島的剪影、水面一次合成，雲和水會被煙火照亮。
   測試用：?now=2026-12-31T23:59:40%2B08:00 假裝現在是那個時間 */
(()=>{
const $=i=>document.getElementById(i),T=window.THREE,PI=Math.PI,rn=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fail=()=>{$('no').style.display='grid';$('ui').style.display=$('hint').style.display=$('eye').style.display='none';window.CnyCover&&CnyCover.hide()};
let R;try{R=new T.WebGLRenderer({canvas:$('c'),antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){return fail()}
R.autoClear=false;$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();let n=9;try{n=+sessionStorage.getItem('otto2-fire-lost')||0;sessionStorage.setItem('otto2-fire-lost',n+1)}catch(x){}n<2?setTimeout(()=>location.reload(),400):fail()});
/* ───── 鏡頭 ───── */
const cam=new T.PerspectiveCamera(78,1,1,600);cam.rotation.order='YXZ';
let P0=1,yaw=0,pitch=1,vy=0,vp=0,W=1,H=1,asp=1;
const F=new T.Vector3(),RT_=new T.Vector3(),UP=new T.Vector3();
const basis=()=>{cam.rotation.set(pitch,-yaw,0);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(RT_,UP,F);F.negate()};
/* ───── 煙火的線 ───── */
const S=[0,.02,.05,.1,.16,.23,.31,.4,.5,.6,.7,.8,.9,1],base=(()=>{const a=[],ix=[];S.forEach((s,i)=>{a.push(s,-1,s,1);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});return{a:new T.Float32BufferAttribute(a,2),ix:new T.Uint16BufferAttribute(ix,1)}})(),
 dotG={a:new T.Float32BufferAttribute([0,-1,0,1,1,-1,1,1],2),ix:new T.Uint16BufferAttribute([0,1,2,1,3,2],1)};
/* mode 0 開花、1 升空、2 排字、3 瀑布；dot=1 畫線頭那顆圓圓的光。
   線不是死的：火花離開線頭以後會自己往下沉、被風帶走、亂飄一點（sink、wind、turb），所以線會彎、會散，不會硬 */
const VS=`precision highp float;attribute vec2 a;attribute vec3 v;attribute vec4 m;attribute vec4 b;uniform vec3 c,s0;uniform float multi,fade;uniform float t,trail,life,k,g,wid,mode,tw,hold,dot1,sink,wind,turb;uniform vec2 res;uniform vec3 lens;varying float s,e,o,sd,u,gr;varying float hot;
vec4 eye(vec3 w){vec3 n=(viewMatrix*vec4(w,1.)).xyz;n/=max(length(n),.01);if(n.z>.93)return vec4(9.,9.,2.,0.);vec2 p=2.*n.xy/(1.-n.z)/lens.xy;float B=lens.z*p.x*p.x*.5;p.y=p.y<1.?(p.y+B)/(1.+B):p.y;return vec4(p,0.,1.);}
vec3 P(float q){
 if(mode>2.5){return c+vec3(v.x,0.,v.z)+vec3(sin(m.y*50.)*.5*q,-v.y*q-g*q*q*.5,0.);}
 if(mode>1.5){float d=max(0.,q-hold);return c+v*(1.-exp(-4.2*q))-vec3(0.,g*d*d,0.);}
 if(mode>.5){float w=clamp(q/life,0.,1.);w=1.-pow(1.-w,2.1);return mix(s0,c,w)+vec3(sin(q*7.)*.35*(1.-w),0.,0.)+v*(t-q);}
 float x=(1.-exp(-k*q))/k;return c+(multi>.5?b.xyz:vec3(0.))+v*x+vec3(wind*q*q*.12,-g*(q-x)/k,0.);}
vec3 Q(float q,float T0){float y=T0-q;vec3 p=P(q);if(mode<.5){float z=m.y*40.;p+=vec3(wind*y*.7,-sink*y*y*.5,0.)+vec3(sin(q*1.5+z),cos(q*1.2+z*1.7)*.6,sin(q*1.3+z*2.3))*turb*y*(.35+.65*fract(m.y*17.));}return p;}
void main(){s=a.x;e=a.y;sd=m.y;float T0=t,L=life*m.x;if(multi>.5)T0=max(t-b.w,0.);
 if(mode>2.5){float dl=m.y*L;T0=mod(max(t-dl,0.),L);}
 u=T0/L;float q=dot1>.5?T0:T0-s*trail*m.w;hot=exp(-T0*3.2);gr=q*23.+m.y*90.;
 vec4 A=eye(Q(max(q,0.),T0)),B=eye(Q(max(q,0.)+.03,T0+(mode<.5?.0:.03)));
 vec2 d=(B.xy-A.xy)*res*step(.5,B.w);float l=length(d);d=l>.0001&&dot1<.5?d/l:vec2(0.,1.);
 /* 每顆星熄的時間不一樣，慢慢收，不是一起關掉 */
 float die=1.-smoothstep(.45+.2*fract(m.y*7.),1.,u),w;
 if(dot1>.5){o=die*(mode>2.5?.8:1.5)*(mode>.5&&mode<1.5?step(T0,life)*1.4:1.);w=wid*m.z*2.7;}
 else{o=pow(1.-s,1.7)*smoothstep(0.,.05,s+.012)*step(0.,q+.02)*mix(die,sqrt(die),s)*.95;w=wid*m.z*(.85+1.5*s);}
 if(mode>1.5&&mode<2.5){o=(1.-smoothstep(hold+.3,life*m.x,t))*2.6*smoothstep(0.,.25,t)*(.7+.3*sin(t*9.+m.y*40.));w=wid*m.z*2.15;}
 if(mode>.5&&mode<1.5&&dot1<.5)o=pow(1.-s,1.5)*.8*(1.-smoothstep(life,life+.25,t));
 if(mode>2.5)o*=smoothstep(0.,.04,u)*(1.-smoothstep(hold,hold+2.5,t))*step(m.y*L,t);
 o*=mix(1.,step(.5,fract(sin(m.y*91.7+floor(T0*15.+m.y*7.))*437.5))*2.2,tw*smoothstep(.40,.66,u));
 vec3 hv=(viewMatrix*vec4(Q(T0,T0),1.)).xyz;float hl=length(hv);o*=fade*(1.-smoothstep(.45,.75,hv.z/max(hl,.01)))*smoothstep(8.,30.,hl);if(multi>.5)o*=step(b.w,t);
 if(A.w<.5){A=vec4(9.,9.,2.,1.);o=0.;}else{A.xy+=vec2(-d.y,d.x)*e*w/res*2.*A.w;if(dot1>.5)A.y+=(1.-2.*s)*w/res.y*2.*A.w;}
 gl_Position=A;}`;
const FS=`precision highp float;uniform vec3 c1,c2,c3;uniform float dot1,grain;varying float s,e,o,hot,sd,u,gr;
void main(){vec3 tip=mix(c2,c3,smoothstep(.26,.44,u+sd*.05));vec3 c;float f;
 if(dot1>.5){float l=2.*s-1.,r=e*e+l*l;f=max(0.,exp(-r*4.2)-.015);c=mix(tip,vec3(1.,.96,.88),clamp(hot+exp(-r*24.)*.5,0.,1.));}
 else{f=max(0.,exp(-e*e*3.6)-.027);c=mix(tip,c1,smoothstep(.0,.30,s));c=mix(c,vec3(1.,.93,.80),clamp(hot*.7,0.,1.));
  /* 火粉：線是一粒一粒的光組成的，越後面越散 */
  float n=fract(sin(floor(gr)*12.989+floor(e*1.6+sd*30.)*78.23)*43758.5),b=fract(gr);f*=mix(1.,(.25+1.9*n*n)*(.55+.9*sin(b*3.14159)),grain*smoothstep(.04,.4,s));}
 vec3 k=c*o*f*1.1;/* 算壞的點直接丟掉，不然光暈會把它放大成黑色方塊 */if(!(k.r+k.g+k.b<60.)||!(k.r+k.g+k.b>0.))discard;gl_FragColor=vec4(k,1.);}`;
const fw=new T.Scene(),live=[],add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide};
const col=h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)};
const lens={value:new T.Vector3(1,1,.2)};const WIND=1.6;let q=(navigator.deviceMemory||8)<=4?.75:1;   /* 手機跟不上時，每發的線變少 */
function mesh(vs,ms,u,ms2){const v=new T.InstancedBufferAttribute(new Float32Array(vs),3),m=new T.InstancedBufferAttribute(new Float32Array(ms),4),n=vs.length/3;
 const U={c:{value:new T.Vector3()},s0:{value:new T.Vector3()},t:{value:0},trail:{value:1.4},life:{value:4.4},k:{value:2.3},g:{value:6},wid:{value:1.5},mode:{value:0},tw:{value:0},hold:{value:0},sink:{value:3},wind:{value:WIND},turb:{value:.55},grain:{value:.8},multi:{value:0},fade:{value:1},res:res,lens:lens,c1:{value:col('#ffc46a')},c2:{value:col('#6fa8ff')},c3:{value:null}};for(const k in u)if(U[k])U[k].value=u[k];if(!U.c3.value)U.c3.value=U.c2.value;
 const mk=(b,d)=>{const g=new T.InstancedBufferGeometry();g.setIndex(b.ix);g.setAttribute('a',b.a);g.setAttribute('v',v);g.setAttribute('m',m);if(u.b)g.setAttribute('b',u.b);g.instanceCount=n;const M=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,dot1:{value:d}},vertexShader:VS,fragmentShader:FS,...add}));M.frustumCulled=false;fw.add(M);return M};
 const Ms=[];if(U.mode.value!==2&&!u.noline)Ms.push(mk(base,0));Ms.push(mk(dotG,1));
 const o={Ms,U,n,t:0,end:U.life.value*1.15+(ms2||0),lum:col('#ffffff').lerp(U.c2.value,.5),p:U.c.value};live.push(o);return o}
const res={value:new T.Vector2(1,1)};
/* 日本的大玉：星星排成很圓的球，每顆的快慢差一點點 */
const ball=(n,V,z=.035)=>{const v=[],m=[],a0=rn(6),X=rn(6),cx=Math.cos(X),sx=Math.sin(X);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+a0+rn(.09,-.09),R=V*rn(1+z,1-z),p=Math.cos(a)*r,w=Math.sin(a)*r;v.push(p*R,(y*cx-w*sx)*R,(y*sx+w*cx)*R);m.push(rn(1.12,.8),rn(),rn(1.2,.75),rn(1.15,.75))}return[v,m]};
const pick=a=>a[Math.random()*a.length|0];
/* 線的顏色、開花時線頭的顏色、後來變成的顏色 */
const KIKU=[['#ffd9b0','#2f8dff','#7a5cff'],['#ffe6cc','#8a4dff','#3fa0ff'],['#ff8f9a','#ff3f6a','#4f7dff'],['#ffd0a0','#28c4ff','#b04dff'],['#ffc470','#ff7ad0','#4c7dff']],
 CORE=[['#3a7dff','#ff5fa8','#ffe2b0'],['#8f4dff','#38b8ff','#ff6fc0'],['#ff4a78','#5a7dff','#ffe2b0'],['#22c4ff','#a05cff','#ffd0e0']],VIV=['#ff4a7a','#4fb8ff','#a45cff','#ff7ac0','#5a7dff','#ffc27a'];
const after=[];   /* 晚一點才開的 */
/* z＝開花後的半徑（天空單位） */
const SHELL={
 /* 大菊：金色長線拖著走，線頭在空中變色 */
 kiku(c,z){const[a,b,d]=pick(KIKU);return[mesh(...ball(360*q|0,z*2.3),{c,c1:col(a),c2:col(b),c3:col(d),trail:1.7,life:4.6,g:6.5,sink:3.4,wid:1.35})]},
 /* 八重芯：花裡有花，三層同一個圓心 */
 yae(c,z){const[a,b,d]=pick(CORE),L={k:2.3,g:6,life:4.7,sink:3};return[mesh(...ball(330*q|0,z*2.3),{c,...L,c1:col('#ffd8ae'),c2:col(a),c3:col(b),trail:1.35,wid:1.35}),
  mesh(...ball(150*q|0,z*1.42,.02),{c:c.clone(),...L,c1:col(b),c2:col(b),c3:col(d),trail:.5,wid:1.5,life:4.2,turb:.2}),mesh(...ball(64*q|0,z*.72,.02),{c:c.clone(),...L,c1:col(d),c2:col('#fff0c8'),c3:col(a),trail:.4,wid:1.6,life:3.9,turb:.15})]},
 /* 錦冠：整片金色慢慢垂下來，垂到快碰到水面 */
 kamuro(c,z){return[mesh(...ball(400*q|0,z*1.95,.09),{c,c1:col('#ff9a35'),c2:col('#ffdf96'),c3:col('#ffc257'),trail:3.6,life:8.4,k:1.95,g:19,sink:.7,wid:1.45,tw:1,turb:.35,grain:1},.4)]},
 /* 千輪：先靜一下，再同時開出一大片小花 */
 senrin(c,z){const n=26*Math.max(.7,q)|0,o=mesh(...ball(n,z*1.9,.25),{c,c1:col('#ff9a4a'),c2:col('#ffdca0'),trail:.35,life:1.25,k:1.9,g:4,wid:1.1});const v=o.Ms[0].geometry.attributes.v.array,C=[pick(VIV),pick(VIV),pick(VIV)];
  /* 同色的小花合成一塊畫，手機才不會喘 */
  const G=[0,1,2].map(()=>({v:[],m:[],b:[]}));for(let i=0;i<n;i++){const T0=rn(1.35,.95),x=(1-Math.exp(-1.9*T0))/1.9,e=G[i%3],f=ball(36*Math.max(.7,q)|0,z*.66,.06);e.v.push(...f[0]);e.m.push(...f[1]);for(let k=f[0].length/3;k--;)e.b.push(v[i*3]*x,v[i*3+1]*x-4*(T0-x)/1.9,v[i*3+2]*x,T0)}
  [1,1.16,1.3].forEach(t=>after.push([t,()=>boom(.25,t>1.2?.5:0)]));
  return[o,...G.map((e,i)=>mesh(e.v,e.m,{b:new T.InstancedBufferAttribute(new Float32Array(e.b),4),multi:1,c:c.clone(),c1:col('#ffe0a8'),c2:col(C[i]),trail:.45,life:2.7,k:2.8,g:5,wid:1.55,turb:.25},1.4))]}};
/* 水面上的火花瀑布 */
function falls(hold=7){const n=520*q|0,v=[],m=[],h=27,w=Math.min(1.6,half()*1.7);for(let i=0;i<n;i++){const a=yaw+rn(w,-w);v.push(Math.sin(a)*D,rn(3.5,.5),-Math.cos(a)*D);m.push(rn(1.2,.8),rn(),rn(1.3,.7),rn(1.3,.6))}
 const o=mesh(v,m,{c:new T.Vector3(0,h,0),mode:3,life:2.1,hold,trail:.6,g:8,wid:1.35,c1:col('#ffb65a'),c2:col('#fff0cc'),grain:1});o.end=hold+2.6;o.lp=1;o.z=.9;o.keep=1;return o}
/* 從水邊往上噴的扇形，墊在大煙火下面 */
function fan(x,n=11,V=95){const A=yaw+(x-.5)*2*half()*1.25,c=new T.Vector3(Math.sin(A)*D,3,-Math.cos(A)*D),v=[],m=[];for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.25+rn(.05,-.05),R=V*rn(1.05,.92);v.push(RT_.x*Math.sin(a)*R,Math.cos(a)*R,RT_.z*Math.sin(a)*R);m.push(rn(1.1,.85),rn(),rn(1.2,.9),rn(1.1,.9))}
 const o=mesh(v,m,{c,c1:col('#ff9a3c'),c2:col('#ffe6b0'),c3:col(pick(VIV)),trail:1.3,life:2.5,k:1.5,g:16,wid:1.6,sink:3});o.lp=1;o.z=.35;boom(.3,.3)}
const kind='mix';
/* ───── 聲音：全部現場合成，跟著音樂開關 ───── */
let ac=null,nb,cb,out,echo,vo=0;const son=()=>{if(window.CnyBgm)return CnyBgm.state.on;try{return localStorage.getItem('otto2-cny-music')!=='0'}catch(e){return true}};
const wake=()=>{if(!son()&&!ac)return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate;nb=ac.createBuffer(1,sr*2,sr);let d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  cb=ac.createBuffer(1,sr*1.6|0,sr);d=cb.getChannelData(0);for(let n=0;n<170;n++){const p=Math.pow(Math.random(),.8)*d.length*.95|0,l=sr*rn(.006,.0015)|0,g=rn(.8,.15)*(1-p/d.length);for(let i=0;i<l&&p+i<d.length;i++)d[p+i]+=(Math.random()*2-1)*g*(1-i/l)}
  const cp=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.75;out.connect(cp).connect(ac.destination);echo=ac.createDelay(1);echo.delayTime.value=.46;const eg=ac.createGain(),ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=420;eg.gain.value=.34;echo.connect(ef).connect(eg);eg.connect(echo);eg.connect(out)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}};
['touchend','click','keydown'].forEach(n=>addEventListener(n,wake,{passive:true,capture:true}));
const ok=(z=0)=>ac&&ac.state==='running'&&son()&&vo<(z>.6?26:12)&&!document.hidden;
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const play=(n,g,t,d)=>{vo++;n.connect(g);n.start(t);n.stop(t+d);n.onended=()=>{vo--;g.disconnect()}};
const boom=(z,cr)=>{if(!ok(z))return;const t=ac.currentTime+.32,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(70,t+1.3);env(g,t,.008,.7*z,1.8);f.connect(g).connect(out);if(z>.6)g.connect(echo);play(s,f,t,1.95);
 const o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(78,t);o.frequency.exponentialRampToValueAtTime(28,t+.8);env(h,t,.006,.85*z,.95);h.connect(out);play(o,h,t,1.05);
 if(cr){const c=ac.createBufferSource(),k=ac.createGain();c.buffer=cb;c.playbackRate.value=rn(1.15,.85);k.gain.value=.2*cr;k.connect(out);play(c,k,t+1.1,1.5)}};
const whis=d=>{if(!ok())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(rn(760,620),t);o.frequency.linearRampToValueAtTime(rn(1500,1150),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.028,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(out);play(o,g,t,d+.02)};
/* ───── 放一發 ───── */
const D=130,smoke=[...Array(6)].map(()=>new T.Vector4(0,-1,0,99));let sm=0;
const dirAt=(x,y)=>{const L=lens.value,nx=x/W*2-1;let ny=1-y/H*2;ny-=L.z*nx*nx*.5*(1-ny);const a=nx*L.x,b=ny*L.y,l=Math.hypot(a,b)||1e-5,t=2*Math.atan(l/2);return F.clone().multiplyScalar(Math.cos(t)).addScaledVector(RT_,a/l*Math.sin(t)).addScaledVector(UP,b/l*Math.sin(t))};
/* 畫面一半寬是幾度；離鏡頭 D 的平面上，畫面比例 f 是多遠 */
const half=()=>2*Math.atan(lens.value.x/2),ext=f=>D*Math.tan(Math.min(.78,2*Math.atan(f/2)));
const lift=(d,a=.62,b=1.5)=>{const h=Math.hypot(d.x,d.z)||1e-4,e=clamp(Math.atan2(d.y,h),a,b);return new T.Vector3(d.x/h*Math.cos(e),Math.sin(e),d.z/h*Math.cos(e))};
const load=()=>live.reduce((a,o)=>a+(o.r?420:o.out?0:o.n),0);
/* 直的手機看到的寬度比較窄，球的大小照畫面寬度算：1＝幾乎滿版 */
const full=()=>D*Math.sin(Math.min(.72,half()*.86));
function launch(d,k,z=.9,quiet,vip){if(!vip){if(live.filter(o=>o.r&&!o.vip).length>(show?1:4))return false;if(show)z*=.6;
  while(load()>(show?7500:5200)){const o=live.find(o=>!o.r&&!o.out&&!o.vip&&!o.wd);if(!o)break;o.out=1}}{const e=Math.asin(clamp(d.y,-1,1));d=lift(d,vip?.62:.34,1.55);/* 點得低就開小一點，不會埋進地面 */if(!vip)z*=clamp(.45+(e-.34)*1.6,.45,1)}const c=d.clone().multiplyScalar(D),az=Math.atan2(d.x,-d.z)+rn(.1,-.1),s0=new T.Vector3(Math.sin(az)*D*1.05,-1,-Math.cos(az)*D*1.05),L=rn(1.75,1.45),v=[],m=[];
 for(let i=0;i<9;i++){v.push(rn(1.2,-1.2),rn(-.4,-3),rn(1.2,-1.2));m.push(1,rn(),i?.6:1.5,i?rn(1.2,.5):1)}
 const r=mesh(v,m,{c,s0,mode:1,life:L,trail:.75,wid:1.35,grain:1,c1:col('#ff9238'),c2:col('#ffe2a8')},.3);r.end=L+.3;r.r=1;r.vip=vip;if(!quiet)whis(L);
 r.go=()=>burst(c.clone(),k,z*full(),quiet,vip);return true}
function burst(c,k,z,quiet,vip){if(k==='mix'||!SHELL[k])k=pick(['yae','yae','kiku','kiku','kamuro','senrin']);SHELL[k](c,z).forEach((o,i)=>{const G=z/40;o.U.g.value*=G;o.U.sink.value*=G;o.U.turb.value*=G;o.lp=i?0:1;o.z=Math.min(1.5,z/60);o.vip=vip});boom(quiet?.3:clamp(z/70,.45,1.15),quiet?0:k==='kamuro'?1:.35);
 const d=c.clone().normalize();smoke[sm=(sm+1)%6].set(d.x,d.y,d.z,0)}
/* 字：把字畫在小畫布上，每一點就是一顆火花，排在正前方 */
function word(s,top=0,hold=2.5){s=[...s].slice(0,6);if(!s.length)return;const two=s.length>4&&asp<.8,rows=two?[s.slice(0,Math.ceil(s.length/2)),s.slice(Math.ceil(s.length/2))]:[s],cw=120,wd=r=>r.map(h=>/[\x21-\x7e]/.test(h)?74:cw),sum=l=>l.reduce((a,b)=>a+b,0),mw=Math.max(...rows.map(r=>sum(wd(r)))),c=document.createElement('canvas');c.width=mw;c.height=cw*rows.length*1.05;const x=c.getContext('2d');x.font='700 108px "Otto Play","PingFang TC","Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 rows.forEach((r,j)=>{const w=wd(r);let X=(mw-sum(w))/2;r.forEach((ch,i)=>{x.fillText(ch,X+w[i]/2,cw*(j*1.05+.55),w[i]*1.05);X+=w[i]})});
 const im=x.getImageData(0,0,c.width,c.height).data,p=[];const st=4;for(let y=0;y<c.height;y+=st)for(let X=0;X<c.width;X+=st)if(im[(y*c.width+X)*4+3]>130)p.push([X,y]);if(!p.length)return;
 while(p.length>2300)p.splice(Math.random()*p.length|0,1);
 const sc=Math.min(ext(lens.value.x*.84)*2/c.width,ext(lens.value.y*.36)*2/c.height,1),v=[],m=[];
 /* 站在鏡頭正前方偏上，字才是正的 */
 const o=F.clone().multiplyScalar(D).addScaledVector(UP,ext(lens.value.y*(.14+top*.6)));
 p.forEach(([X,y])=>{const a=(X-c.width/2+rn(1,-1))*sc,b=(c.height/2-y+rn(1,-1))*sc;v.push(RT_.x*a+UP.x*b,RT_.y*a+UP.y*b,RT_.z*a+UP.z*b);m.push(rn(1.05,.8),rn(),rn(1.15,.75),1)});
 live.forEach(o=>{if(o.wd)o.t=Math.max(o.t,o.U.hold.value+1.5)});const w=mesh(v,m,{c:o,mode:2,life:hold+2.4,hold,trail:.16,g:9,wid:Math.max(1.15,1.9-p.length/2600),tw:.5,c1:col('#ffb04a'),c2:col('#ffcf80')});w.lp=1;w.wd=1;w.z=1.1;boom(1,1)}
/* ───── 一場大煙火：先疏後密，最後排字 ───── */
let show=null;const N0=()=>performance.now()/1000;let clk=0;
function grand(){if(show)return;after.length=0;const L=[],a=(t,f)=>L.push([t,f]),one=(k,x,y,z)=>()=>launch(dirAt(W*x,H*y),k,z,0,1);
 /* 一發大的先開，停一下讓人看完 */
 a(0,one('yae',.5,.30,1.05));a(4.6,one('kiku',.27,.34,.72));a(5.3,one('kiku',.75,.25,.72));a(9,one('senrin',.5,.29,.95));
 for(const[i,x]of[.5,.28,.72,.14,.86].entries())a(12.6+i*.35,()=>fan(x));
 a(13,one('yae',.24,.30,.66));a(13.8,one('yae',.76,.30,.66));a(14.8,one('kiku',.5,.2,.8));a(17.6,()=>falls(9));a(18.2,one('kiku',.2,.24,.6));a(19,one('senrin',.75,.26,.7));a(20.2,one('yae',.42,.32,.8));
 a(23.6,()=>word('2027',.12,2.6));a(28,()=>word('新年快樂',.12,3));
 /* 最後：錦冠一發接一發，整片天空都是金的 */
 a(31.6,one('kamuro',.24,.30,.95));a(32.3,one('kamuro',.78,.27,.95));a(33.2,one('kamuro',.5,.22,1.35));a(33.6,()=>fan(.3));a(34,()=>fan(.7));a(34.6,()=>falls(8));a(35.2,one('kamuro',.12,.36,.85));a(35.6,one('kamuro',.9,.36,.85));a(36.6,one('kamuro',.5,.33,1.2));
 show={t:0,L};$('sh').disabled=true;$('sh').textContent='放煙火中…'}
/* ───── 島邊的剪影：從大樹廣場往外看。橫 180 度、縱 -12～33 度，一張圖左右重複 ───── */
const TW=4096,TH=1024,DG=TW/180,VH=63*DG;
function skyline(){const c=document.createElement('canvas');c.width=TW;c.height=TH;const x=c.getContext('2d');x.scale(1,TH/VH);let sd=77;const r=(a=1,b=0)=>{sd=(sd*16807)%2147483647;return b+sd/2147483647*(a-b)},Y=e=>(51-e)*DG,X=a=>(a+90)*DG;
 const lamp=(a,b,s,on=1)=>{const g=x.createRadialGradient(a,b,0,a,b,s*4.2);g.addColorStop(0,'rgba(255,120,50,.5)');g.addColorStop(.35,'rgba(255,110,45,.16)');g.addColorStop(.65,'rgba(255,100,40,.04)');g.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=g;x.fillRect(a-s*5,b-s*5,s*10,s*10);x.fillStyle='#ff6a35';x.beginPath();x.ellipse(a,b,s,s*.86,0,0,7);x.fill();x.fillStyle='#ffc56a';x.beginPath();x.ellipse(a,b+s*.1,s*.5,s*.5,0,0,7);x.fill();x.fillStyle='#e0a040';x.fillRect(a-s*.4,b-s*1.02,s*.8,s*.2);x.fillRect(a-s*.4,b+s*.8,s*.8,s*.2);x.fillRect(a-s*.07,b+s,s*.14,s*.8)};
 const win=(a,b,w,h)=>{x.fillStyle='#ffc873';x.fillRect(a,b,w,h);x.fillStyle='rgba(120,50,20,.55)';x.fillRect(a+w/2-1,b,2,h)};
 const roof=(a,b,w,h,cl)=>{x.fillStyle=cl;x.beginPath();x.moveTo(a-w*.62,b);x.quadraticCurveTo(a-w*.36,b-h*.25,a-w*.3,b-h);x.lineTo(a+w*.3,b-h);x.quadraticCurveTo(a+w*.36,b-h*.25,a+w*.62,b);x.closePath();x.fill();x.fillStyle='rgba(255,190,110,.22)';x.fillRect(a-w*.31,b-h-3,w*.62,4)};
 const WC=['#2a2d5c','#33305f','#2c3a63','#3a3158','#2b355a'],RC=['#5a2c3c','#33416a','#4a2f52','#2d4a5c'];
 /* 遠山，左右兩端接得起來 */
 for(const[am,e,cl]of[[3.2,2.6,'#141a44'],[2,1.4,'#10153a']]){x.fillStyle=cl;x.beginPath();x.moveTo(0,Y(-.1));for(let i=0;i<=TW;i+=8){const u=i/TW*PI*2;x.lineTo(i,Y(e+am*(.5+.3*Math.sin(u*3+am)+.2*Math.sin(u*7+am*3)+.08*Math.sin(u*17))))}x.lineTo(TW,Y(-.1));x.fill()}
 /* 對面的小島：疊高的房子、圓頂萬神殿、樹、燈籠 */
 const isle=(a0,w)=>{x.fillStyle='#0f1636';x.beginPath();x.ellipse(X(a0),Y(0),w*DG,.75*DG,0,PI,0);x.fill()};
 const tower=(a,n,s)=>{let y=Y(.35);const W0=2.2*DG*s;for(let i=0;i<n;i++){const w=W0*(1-i*.035),h=1.35*DG*s,o=(r()-.5)*W0*.18;x.fillStyle=WC[(i+n)%5];x.fillRect(a-w/2+o,y-h,w,h);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(a-w/2+o,y-h,w,3);for(const u of[-.27,.13])if(r()>.16)win(a+o+w*u,y-h*.72,w*.17,h*.36);if(i%2){lamp(a-w*.62+o,y-h*.45,5*s);lamp(a+w*.62+o,y-h*.45,5*s)}y-=h}roof(a,y+2,W0*.98,.95*DG*s,RC[n%4])};
 for(let a=-88,i=0;a<88;i++){const w=r(8,4.5);isle(a,w*.62);const n=i%3===1?1+(r()*3|0):2+(r()*5|0);if(i===10){/* 萬神殿 */const p=X(a),y=Y(.4);x.fillStyle='#6d739f';x.fillRect(p-58,y-52,116,52);x.fillStyle='#2b3264';for(let j=0;j<6;j++)x.fillRect(p-48+j*18,y-46,8,44);x.fillStyle='#ffc873';x.globalAlpha=.5;x.fillRect(p-8,y-40,16,38);x.globalAlpha=1;x.fillStyle='#3c5596';x.beginPath();x.arc(p,y-54,46,PI,0);x.fill();lamp(p,y-106,4)}else{tower(X(a),n,r(.95,.7));if(r()>.35)tower(X(a+1.9),1+(r()*3|0),r(.72,.55))}
  x.fillStyle='#152347';for(let j=0;j<4;j++){const t=X(a-w*.42+r(1.2)),h=r(1.5,.7)*DG;x.beginPath();x.ellipse(t,Y(.3)-h*.6,h*.55,h*.7,0,0,7);x.fill()}
  for(let j=0;j<5;j++)lamp(X(a+r(w*.55,-w*.55)),Y(r(1.1,.5)),r(4.5,3));a+=w+r(1.6,.2)}
 /* 近的岸邊 */
 const g=x.createLinearGradient(0,Y(-3.2),0,VH);g.addColorStop(0,'#0c1230');g.addColorStop(1,'#04061a');x.fillStyle=g;x.beginPath();x.moveTo(0,VH);for(let i=0;i<=TW;i+=16){const u=i/TW*PI*2;x.lineTo(i,Y(-3.6+.35*Math.sin(u*4)+.18*Math.sin(u*11)))}x.lineTo(TW,VH);x.fill();
 for(let i=0;i<1500;i++){const p=r(TW),h=r(15,5),b=Y(-3.7+.35*Math.sin(p/TW*PI*8)+.18*Math.sin(p/TW*PI*22));x.strokeStyle=i%4?'#0b1130':'#141d44';x.lineWidth=2;x.beginPath();x.moveTo(p,b+6);x.quadraticCurveTo(p+r(4,-4),b-h*.5,p+r(9,-9),b-h);x.stroke()}
 /* 抬頭看煙火的人：背影 */
 const NEAR='#050820',GY=-5.2;const man=(a,h,o={})=>{const p=X(a),b=Y(GY),s=h*DG;x.save();x.translate(p,b);if(o.f)x.scale(-1,1);x.fillStyle=x.strokeStyle=NEAR;x.lineCap=x.lineJoin='round';
  const ln=(w,...q)=>{x.lineWidth=s*w;x.beginPath();q.forEach(([u,v],i)=>i?x.lineTo(u*s,-v*s):x.moveTo(u*s,-v*s));x.stroke()};
  if(o.sk){x.beginPath();x.moveTo(-.075*s,-.56*s);x.lineTo(-.15*s,-.2*s);x.lineTo(.15*s,-.2*s);x.lineTo(.075*s,-.56*s);x.fill();ln(.05,[-.05,.22],[-.05,0]);ln(.05,[.05,.22],[.05,0])}else{ln(.095,[-.045,.46],[-.065,0]);ln(.095,[.045,.46],[.07,0])}
  x.beginPath();x.moveTo(-.085*s,-.44*s);x.quadraticCurveTo(-.1*s,-.6*s,-.125*s,-.76*s);x.quadraticCurveTo(0,-.86*s,.125*s,-.76*s);x.quadraticCurveTo(.1*s,-.6*s,.085*s,-.44*s);x.fill();
  if(!o.kid){ln(.052,[-.12,.75],[-.155,.6],[-.13,.45]);if(!o.up)ln(.052,[.12,.75],[.155,.6],[.13,.45])}
  ln(.06,[0,.78],[-.01,.86]);x.beginPath();x.ellipse(-.02*s,-.915*s,.068*s,.082*s,-.35,0,7);x.fill();
  if(o.hair){x.beginPath();x.ellipse(-.045*s,-.86*s,.075*s,.13*s,.2,0,7);x.fill()}if(o.bun){x.beginPath();x.arc(-.085*s,-.965*s,.042*s,0,7);x.fill()}
  if(o.up)ln(.05,[.11,.75],[.2,.86],[.235,1.04]);
  if(o.kid){const k=.42;ln(.05,[-.12,.75],[-.17,.84],[-.085,.9]);ln(.05,[.12,.75],[.17,.84],[.085,.9]);ln(.05,[-.075,.94],[-.085,.76]);ln(.05,[.075,.94],[.085,.76]);x.beginPath();x.ellipse(0,-1.06*s,.08*s,.14*s,0,0,7);x.fill();x.beginPath();x.arc(-.01*s,-1.26*s,.068*s,0,7);x.fill();ln(.036,[.06,1.14],[.13,1.24],[.17,1.37]);ln(.036,[-.06,1.14],[-.14,1.22],[-.17,1.34])}x.restore()};
 for(const o of[-90,0])for(const[a,h,k]of[[-9.6,6.6,{kid:1}],[-7.5,6,{hair:1,sk:1}],[7.2,5.9,{bun:1,sk:1,f:1}],[8.9,3.9,{up:1}],[10.5,6.5,{f:1}],[29,6.4,{up:1,f:1}],[31,5.8,{hair:1,sk:1}],[41,3.6,{}],[42.8,6.3,{f:1}]])man(a*1.25+(o?-60:0),h*1.5,k);
 /* 兩側的大樹往天上長：抬頭看的時候會往中間收 */
 const FC=['#241437','#3a1c44','#161238'],tree=(a,s,f)=>{const b=Y(-4.6);x.lineCap='round';const FL=[];const br=(x0,y0,an,l,w,d)=>{const x1=x0+Math.cos(an)*l,y1=y0-Math.sin(an)*l;x.strokeStyle='#050720';x.lineWidth=Math.max(1.3,w);x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2+r(l*.1,-l*.1),(y0+y1)/2+r(l*.05,-l*.05),x1,y1);x.stroke();
   if(d<3&&r()<.34)for(let i=0;i<1;i++){const u=r(),z=r(6,2.6);FL.push([x0+(x1-x0)*u+r(5,-5),y0+(y1-y0)*u+r(5,-5),z])}
   if(d<1)return;const n=d>6?2:d>4?3:2;for(let i=0;i<n;i++)br(x1,y1,an+(i-(n-1)/2)*r(.72,.4)+r(.16,-.16)+f*.09,l*r(.86,.66),w*.64,d-1)};
  br(X(a),b,PI/2+f*.16,150*s,30*s,9);FL.forEach(([p,y,z])=>{x.fillStyle=FC[r()*3|0];for(let j=0;j<5;j++){x.beginPath();x.arc(p+Math.cos(j*1.257)*z,y+Math.sin(j*1.257)*z,z*.7,0,7);x.fill()}})};
 /* 雪松：一層一層往下垂 */
 const pine=(a,h)=>{const px=X(a),b=Y(-4.4),H0=h*DG,n=Math.round(h*9);x.lineCap='round';x.strokeStyle='#04061a';x.lineWidth=H0*.022;x.beginPath();x.moveTo(px,b);x.lineTo(px,b-H0);x.stroke();
  for(let i=0;i<n;i++){const u=Math.pow(i/n,.8),y=b-H0*(1-u*.92),st=.72+.28*Math.abs(Math.sin(u*h*.9)),f=r()<.5?-1:1,L=H0*(.025+.19*Math.pow(u,.9))*st*r(1.1,.45),dy=L*r(.75,.35);
   x.strokeStyle=r()<.13?'#1b2a5e':r()<.5?'#04061a':'#080d2a';x.lineWidth=H0*r(.016,.007);x.beginPath();x.moveTo(px,y);x.quadraticCurveTo(px+f*L*.55,y+dy*.25,px+f*L,y+dy);x.stroke();
   for(let k=0;k<3;k++){const v=r(1,.35),q=px+f*L*v,w=y+dy*v*v;x.lineWidth=H0*r(.012,.005);x.beginPath();x.moveTo(q,w);x.lineTo(q+f*L*r(.14,-.02),w+L*r(.26,.1));x.stroke()}}};
 pine(-15.5,15);pine(17.5,13);pine(-47,24);pine(49,22);pine(-58,17);pine(60,18);pine(-84,20);pine(84,17);
 tree(-25,1.72,-.35);tree(27,1.62,.35);tree(-68,1.2,.3);tree(69,1.3,-.3);pine(-20.5,25);pine(22.5,21);
 const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.premultiplyAlpha=true;return t}
/* 雲、煙用的雜訊，四邊接得起來 */
function noise(){const n=256,d=new Uint8Array(n*n*4),L=[8,16,32,64].map(z=>({z,g:Float32Array.from({length:z*z},()=>Math.random())})),s=v=>v*v*(3-2*v);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.53;for(const{z,g}of L){const X=x/n*z,Y=y/n*z,i=X|0,j=Y|0,u=s(X-i),w=s(Y-j),G=(p,q)=>g[(q%z)*z+p%z];v+=a*((G(i,j)*(1-u)+G(i+1,j)*u)*(1-w)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*w);a*=.5}const o=(y*n+x)*4;d[o]=d[o+1]=d[o+2]=clamp(v*255,0,255);d[o+3]=255}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
/* ───── 合成 ───── */
const HF=(()=>{const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});try{R.setRenderTarget(t);R.clear();const g=R.getContext(),k=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE&&!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));R.setRenderTarget(null);t.dispose();while(g.getError());return k}catch(e){return false}})();
const rt=()=>new T.WebGLRenderTarget(4,4,{type:HF?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false}),A=rt(),B1=rt(),B2=rt(),C1=rt(),C2=rt();
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const bl=new T.ShaderMaterial({uniforms:{m:{value:null},d:{value:new T.Vector2()}},vertexShader:QV,fragmentShader:'precision highp float;varying vec2 u;uniform sampler2D m;uniform vec2 d;vec3 G(vec2 p){vec3 c=texture2D(m,p).rgb;return c.r+c.g+c.b<9000.?c:vec3(0.);}void main(){vec3 c=G(u)*.227;c+=(G(u+d*1.385)+G(u-d*1.385))*.316;c+=(G(u+d*3.231)+G(u-d*3.231))*.0703;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
const U={fw:{value:A.texture},b1:{value:B1.texture},b2:{value:C1.texture},sk:{value:null},nz:{value:null},F:{value:F},X:{value:RT_},Y:{value:UP},tn:lens,t:{value:0},lum:{value:new T.Vector3()},sm:{value:smoke}};
const comp=new T.ShaderMaterial({uniforms:U,vertexShader:QV,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D fw,b1,b2,sk,nz;uniform vec3 F,X,Y,lum;uniform vec3 tn;uniform float t;uniform vec4 sm[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 land(vec3 d){float el=degrees(asin(clamp(d.y,-1.,1.))),az=degrees(atan(d.x,-d.z));float v=(el+12.)/63.;if(v>.998)return vec4(0.);v=max(v,.004);float bk=smoothstep(-.5,-.05,dot(d.xz,F.xz)/max(length(d.xz)*length(F.xz),1e-4));return texture2D(sk,vec2(az/180.+.5,v))*mix(1.,bk,smoothstep(.2,.4,d.y));}
vec3 lit(vec3 c,vec3 g){float w=smoothstep(.55,.9,c.r);return c*mix(.62+min(g*2.4,vec3(1.9)),vec3(1.12),w);}
void main(){vec2 n=u*2.-1.;n.y-=tn.z*n.x*n.x*.5*(1.-n.y);vec2 pp=n*tn.xy;float pl=length(pp),th=2.*atan(pl*.5);vec3 d=F*cos(th)+(X*pp.x+Y*pp.y)/max(pl,1e-4)*sin(th);float el=d.y;bool wat=el<0.;vec3 r=d;
 vec2 rp=vec2(0.);if(wat){float z=1./max(-el,.012);vec2 q=d.xz*z;rp=vec2(texture2D(nz,q*vec2(.055,.16)+vec2(t*.012,t*.02)).r-.5,texture2D(nz,q*vec2(.09,.31)-vec2(t*.016,t*.027)).r-.5);r.y=-el+abs(rp.y)*.08;r.x+=rp.x*.05;r=normalize(r);}
 float a=max(r.y,0.);vec3 sky=mix(vec3(.022,.050,.200),vec3(.010,.020,.085),smoothstep(0.,.38,a));sky=mix(sky,vec3(.002,.004,.020),smoothstep(.28,.95,a));sky+=vec3(.030,.10,.38)*exp(-a*6.)+vec3(.16,.035,.14)*exp(-a*22.);
 vec3 g,g1,f;if(wat){vec2 q=vec2(u.x+rp.x*.10,clamp(.30+(-el)*3.2+rp.y*.5,0.,1.));g=texture2D(b2,q).rgb;g1=texture2D(b1,q).rgb;f=vec3(0.);}else{g=texture2D(b2,u).rgb;g1=texture2D(b1,u).rgb;f=texture2D(fw,u).rgb;if(!(f.r+f.g+f.b<9000.))f=vec3(0.);}
 vec2 cp=r.xz/(a+.28);float cl=texture2D(nz,cp*.10+t*.0011).r*.62+texture2D(nz,cp*.27-t*.0016).r*.38;float cr=cl+(texture2D(nz,cp*.9+3.).r-.5)*.16;cl=smoothstep(.46,.72,cr);float ed=cl*(1.-cl)*4.;
 vec2 sp=r.xz/(a+.35)*46.;vec2 id=floor(sp),fr=fract(sp)-.5;float hh=h(id);vec2 of=(vec2(h(id+7.1),h(id+3.7))-.5)*.6;float st=smoothstep(.10*fract(hh*57.)+.05,.0,length(fr-of))*step(.86,hh)*(.55+.45*sin(t*(1.+hh*2.)+hh*60.));
 sky+=st*vec3(.75,.82,1.)*(1.-cl)*smoothstep(.02,.25,a)*.8/(1.+dot(lum,vec3(1.2)));
 sky=mix(sky,sky*.55+vec3(.010,.016,.048),cl)+ed*(vec3(.030,.014,.040)*smoothstep(0.,.25,a)+g*vec3(1.1,.75,.95));
 float dn=0.;for(int i=0;i<6;i++){float ag=sm[i].w;if(ag<11.){vec3 c=normalize(sm[i].xyz+vec3(.006*ag,-.004*ag,0.));float dd=1.-dot(r,c);dn+=exp(-dd*(24./(1.+ag*.34)))*smoothstep(0.,1.2,ag)*(1.-smoothstep(3.,11.,ag));}}
 float sn=texture2D(nz,cp*.55+vec2(t*.006,0.)).r*.6+texture2D(nz,cp*1.3-vec2(t*.008,0.)).r*.4;dn=clamp(dn,0.,1.3)*smoothstep(.30,.72,sn);
 sky+=dn*(vec3(.030,.032,.062)+g*.95)+g*(.20+cl*.8)+g1*.34;
 vec4 L=land(r);vec3 gl=lum*.22+g*.5;if(L.a>.002){float up=land(normalize(r+vec3(0.,.007,0.))).a;vec3 lc=lit(L.rgb/max(L.a,.01),gl)+g*(L.a-up)*1.2*step(up,L.a);sky=mix(sky+f*1.0,lc,L.a);f*=1.-L.a;}
 vec3 c=sky+f*1.15;
 if(wat){float fz=1.-smoothstep(0.,.16,-el);c=c*(.55+.3*fz)+vec3(.006,.010,.035);c+=(g*1.5+g1*1.1)*(.35+smoothstep(.0,.22,rp.y+rp.x*.5)*1.4);vec4 N=land(d);vec3 lc=lit(N.rgb/max(N.a,.01),lum*.22+texture2D(b2,vec2(u.x,.45)).rgb*.35);c=mix(c,lc,N.a);}
 float mx=max(c.r,max(c.g,c.b));c*=(1.-exp(-mx*1.6))/max(mx,.0001);c=mix(c,vec3(1.),smoothstep(1.4,5.,mx)*.7);c+=(h(u*917.+fract(t))-.5)/180.;gl_FragColor=vec4(c,1.);}`});
/* 飄在眼前的花瓣和光點（參考影片的雪） */
const pet=(()=>{const g=new T.BufferGeometry(),p=[];for(let i=0;i<34;i++)p.push(rn(),rn(),rn());g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.ShaderMaterial({uniforms:{t:U.t,lum:U.lum,h:{value:800},y:{value:new T.Vector2()}},vertexShader:'attribute float x;uniform float t,h;uniform vec2 y;varying float z;varying float ph;void main(){z=pow(position.z,2.2);ph=t*(.6+position.x)+position.y*20.;float s=mix(.6,1.9,z);vec2 q=vec2(fract(position.x+t*.006*s+sin(ph)*.012-y.x*s),fract(position.y-t*.021*s-y.y*s));gl_Position=vec4(q*2.3-1.15,0.,1.);gl_PointSize=h*mix(.006,.034,z);}',
 fragmentShader:'precision highp float;varying float z,ph;uniform vec3 lum;void main(){vec2 p=gl_PointCoord-.5;float c=cos(ph),s=sin(ph);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.y*=1.35+.9*abs(sin(ph*.7));float a=smoothstep(.46,mix(.26,.02,z),length(p));gl_FragColor=vec4((vec3(.34,.13,.22)+lum*.4)*a*mix(.6,.26,z),1.);}',...add});const o=new T.Points(g,m);o.frustumCulled=false;const s=new T.Scene();s.add(o);return{s,m}})();
/* ───── 尺寸與省力 ───── */
let pr=Math.min(devicePixelRatio||1,2),kb=0;
function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;if(kb&&w===W&&h<H)return;/* 鍵盤跳出來不重算 */W=w;H=h;asp=W/H;const p=Math.min(pr,Math.sqrt(2.3e6/(W*H)));R.setPixelRatio(p);R.setSize(W,H,false);cam.fov=asp<.8?78:asp<1.3?72:60;cam.aspect=asp;cam.updateProjectionMatrix();
 const X=Math.round(W*p),Y=Math.round(H*p);res.value.set(X,Y);A.setSize(X,Y);const s=(a,b,k)=>{const x=Math.max(4,Math.round(X/k)),y=Math.max(4,Math.round(Y/k));a.setSize(x,y);b.setSize(x,y)};s(B1,B2,3);s(C1,C2,11);pet.m.uniforms.h.value=Y;const ty=asp<.8?1.12:asp<1.3?1:.8;lens.value.set(ty*asp,ty,asp<.8?-.04:asp<1.3?-.2:-.62);const hp=2*Math.atan((asp<1?.72:.66)*ty/2);pitch+=hp-P0;P0=hp}
const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)},blur=(src,a,b)=>{const x=1/a.width,y=1/a.height;bl.uniforms.m.value=src.texture;bl.uniforms.d.value.set(x,0);pass(bl,b);bl.uniforms.m.value=b.texture;bl.uniforms.d.value.set(0,y);pass(bl,a);bl.uniforms.m.value=a.texture;bl.uniforms.d.value.set(x*1.5,0);pass(bl,b);bl.uniforms.m.value=b.texture;bl.uniforms.d.value.set(0,y*1.5);pass(bl,a)};
function draw(){const w=pr*H/844*1.02;live.forEach(o=>{o.U.wid.value=(o.w0||(o.w0=o.U.wid.value))*Math.max(.8,w*.72);o.U.t.value=o.t});
 R.setRenderTarget(A);R.setClearColor(0,1);R.clear();R.render(fw,cam);blur(A,B1,B2);blur(B1,C1,C2);pass(comp,null);R.render(pet.s,qc)}
/* ───── 每一格 ───── */
let last=0,idle=2.2,slow=0,cnt=0,started=0;const lum=U.lum.value,tmp=new T.Vector3();
function step(dt){clk+=dt;U.t.value=clk;
 if(!pt.on){yaw+=vy*dt;pitch+=vp*dt;const k=Math.exp(-3*dt);vy*=k;vp*=k;if(!moved&&!show)yaw+=Math.sin(clk*.16)*.0045*dt}
 pitch=clamp(pitch,P0-.3,Math.min(1.5,P0+.5));basis();pet.m.uniforms.y.value.set(yaw*.7,pitch*.9);
 if(show){show.t+=dt;while(show.L.length&&show.L[0][0]<=show.t)show.L.shift()[1]();if(!show.L.length&&show.t>44){show=null;$('sh').disabled=false;$('sh').textContent='放一場大煙火'}idle=3}
 /* 沒人點的時候，別座島也會慢慢放，天空不會空著 */
 else if((idle-=dt)<=0){idle=rn(6.5,4);launch(dirAt(W*rn(.85,.15),H*rn(.40,.18)),'mix',rn(.7,.45),1)}
 for(let i=after.length;i--;)if((after[i][0]-=dt)<=0)after.splice(i,1)[0][1]();smoke.forEach(s=>s.w+=dt);lum.multiplyScalar(Math.exp(-4*dt));
 for(let i=live.length;i--;){const o=live[i];o.t+=dt;if(o.out){const f=o.U.fade.value-=dt*1.4;if(f<=0){o.U.fade.value=0;o.t=o.end+1}}if(o.go&&o.t>=o.U.life.value){const f=o.go;o.go=null;f()}if(o.lp){const e=(o.keep?.5:Math.exp(-o.t*.75))*Math.min(1,o.t*12)*(o.z||1);lum.addScaledVector(tmp.copy(o.lum),e*dt*2.6)}if(o.t>o.end){o.Ms.forEach(M=>{fw.remove(M);/* 線的形狀大家共用，只丟自己的 */M.geometry.deleteAttribute('a');M.geometry.setIndex(null);M.geometry.dispose();M.material.dispose()});live.splice(live.indexOf(o),1)}}}
function tick(t){requestAnimationFrame(tick);if(document.hidden)return;const raw=(t-last)/1000;last=t;if(raw<=0)return;step(Math.min(raw,.05));draw();
 /* 連續跟不上就先降解析度，再減少線 */
 if(clk>4&&raw<.3){cnt++;slow+=raw;if(cnt>=50){const a=slow/cnt;cnt=slow=0;if(a>.038)/* 省電模式只給 30 格，不算慢 */{if(pr>1.15){pr=Math.max(1.15,pr*.82);size()}else if(q>.55)q-=.15}}}}
/* ───── 手指：點＝放，滑＝轉頭 ───── */
const pt={on:0,id:null};let moved=0;const cv=$('c');let hinted=0;
const hide=()=>{if(!hinted){hinted=1;setTimeout(()=>$('hint').classList.add('off'),900)}};
cv.addEventListener('pointerdown',e=>{if(e.button)return;/* 第二根手指：直接再放一發 */if(pt.on){shoot(e.clientX,e.clientY);return}Object.assign(pt,{on:1,id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),d:0});vy=vp=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
addEventListener('pointermove',e=>{if(!pt.on||e.pointerId!==pt.id)return;const dx=e.clientX-pt.x,dy=e.clientY-pt.y;pt.d=Math.max(pt.d,Math.hypot(e.clientX-pt.x0,e.clientY-pt.y0));if(pt.d<9)return;const k=2*lens.value.y/H,n=performance.now(),dt=Math.max(.008,(n-pt.t)/1000);moved=1;yaw-=dx*k;pitch+=dy*k;vy=clamp(-dx*k/dt,-1.6,1.6);vp=clamp(dy*k/dt,-1.2,1.2);pt.x=e.clientX;pt.y=e.clientY;pt.t=n});
addEventListener('pointerup',e=>{if(!pt.on||e.pointerId!==pt.id)return;pt.on=0;if(pt.d<9)shoot(e.clientX,e.clientY);else if(performance.now()-pt.t>90)vy=vp=0});
const drop=()=>{pt.on=0;vy=vp=0};addEventListener('pointercancel',e=>{if(e.pointerId===pt.id)drop()});addEventListener('blur',drop);
function shoot(x,y){hide();idle=Math.max(idle,9);launch(dirAt(x,y),kind,Math.random()<.25?1.25:rn(1,.82))}
for(const n of['touchmove','gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>{if(e.cancelable&&!(e.target.closest&&e.target.closest('dialog')))e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{drop();last=performance.now();if(ac)document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
/* ───── 按鈕 ───── */
$('sh').onclick=()=>{hide();grand()};$('eye').onclick=()=>{const o=document.body.classList.toggle('only');$('eye').textContent=o?'按鈕':'純看'};
const dl=$('dl'),DM=$('dm').textContent,plain=s=>[...s.replace(/[\u2764\u2661]/g,'♥').replace(/(?!♥)[\s\p{Extended_Pictographic}\u{1f1e6}-\u{1f3ff}\u200d\ufe0f\u20e3]/gu,'')].slice(0,6).join('');$('wr').onclick=()=>{hide();kb=1;$('dm').textContent=DM;if(dl.showModal)dl.showModal();else{kb=0;const s=prompt('想放什麼字？最多 6 個字');if(s)say(s)}};$('dx').onclick=()=>dl.close();
const say=s=>{s=plain(s);if(!s)return;idle=6;pitch=P0;vy=vp=0;const f=()=>setTimeout(()=>word(s),350);Promise.race([document.fonts?document.fonts.load('108px "Otto Play"',s).catch(()=>{}):0,new Promise(k=>setTimeout(k,1500))]).then(f)};
dl.querySelector('form').onsubmit=e=>{e.preventDefault();const s=$('tx').value;if(!plain(s)){$('dm').textContent='請打國字、英文或數字，表情符號放不上去';$('tx').focus();return}$('tx').blur();dl.close();say(s)};/* 等鍵盤真的收完，畫面高度回來了才重算 */
dl.addEventListener('close',()=>{const t0=Date.now(),w=()=>{if(dl.open)return;if(innerHeight>=H-40||Date.now()-t0>1800){kb=0;size()}else setTimeout(w,120)};setTimeout(w,200)});
/* ───── 跨年倒數（台灣時間）：最後 10 秒數大字，12 點全自動放一場 ───── */
const NY=Date.parse('2027-01-01T00:00:00+08:00'),m=location.search.match(/[?&]now=([^&]+)/),off=m?(Date.parse(decodeURIComponent(m[1]))-Date.now()||0):0;let done=Date.now()+off>=NY,lb='';
function cd(){if(document.hidden)return;/* 切去傳祝福再回來，也要看得到跨年那一場 */const l=NY-(Date.now()+off),s=Math.ceil(l/1000);if(!done&&l<=0){done=true;$('big').classList.remove('on');$('cd').innerHTML='<b>2027 新年快樂</b>';setTimeout(()=>$('cd').innerHTML='',9000);if(l>-216e5){if(show){show=null}if(dl.open)dl.close();grand()}else $('cd').innerHTML='';return}
 if(done||s>86400)return;const p=n=>String(n).padStart(2,'0'),h=`距離 2027 還有<b>${p(s/3600|0)}:${p((s/60|0)%60)}:${p(s%60)}</b>`;if(h!==lb)$('cd').innerHTML=lb=h;const b=s<=10;$('big').classList.toggle('on',b);if(b)$('big').textContent=s}
$('cd').removeAttribute('role');cd();setInterval(cd,200);
/* ───── 開始 ───── */
const boot=()=>{{const o=mesh([0,0,0],[1,0,1,1],{});o.Ms.forEach(M=>M.geometry.instanceCount=0);live.length=0}U.sk.value=skyline();U.nz.value=noise();size();basis();R.compile(fw,cam);requestAnimationFrame(t=>{last=t;tick(t);window.CnyCover&&CnyCover.hide()});launch(dirAt(W*.5,H*.3),'yae',.95,1)};
addEventListener('resize',()=>setTimeout(size,60));setTimeout(()=>$('hint').classList.add('off'),9000);
window.CnyFire={step,draw,launch,word,grand,dirAt,live,get s(){return{yaw,pitch,W,H,pr,q,HF,n:live.length,show:!!show,P0}}};
try{boot()}catch(e){console.error(e);fail()}
})();
