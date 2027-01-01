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
const CP=new T.Vector3();let fly=null;const basis=()=>{cam.position.copy(CP);cam.rotation.set(pitch,-yaw,0);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(RT_,UP,F);F.negate()};
/* ───── 煙火的線 ───── */
const S=[0,.02,.05,.1,.16,.23,.31,.4,.5,.6,.7,.8,.9,1],base=(()=>{const a=[],ix=[];S.forEach((s,i)=>{a.push(s,-1,s,1);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});return{a:new T.Float32BufferAttribute(a,2),ix:new T.Uint16BufferAttribute(ix,1)}})(),
 dotG={a:new T.Float32BufferAttribute([0,-1,0,1,1,-1,1,1],2),ix:new T.Uint16BufferAttribute([0,1,2,1,3,2],1)};
/* mode 0 開花、1 升空、2 排字、3 瀑布；dot=1 畫線頭那顆圓圓的光。
   線不是死的：火花離開線頭以後會自己往下沉、被風帶走、亂飄一點（sink、wind、turb），所以線會彎、會散，不會硬 */
const VS=`precision highp float;attribute vec2 a;attribute vec3 v;attribute vec4 m;attribute vec4 b;attribute vec4 dj;uniform float dust,emit,slife,sprd,nearp;varying float ag;uniform vec3 c,s0;uniform float multi,fade,sync;uniform float t,trail,life,k,g,wid,mode,tw,hold,dot1,sink,wind,turb;uniform vec2 res;uniform vec3 lens;varying float s,e,o,sd,u,gr;varying float hot;
vec4 eye(vec3 w){vec3 n=(viewMatrix*vec4(w,1.)).xyz;n/=max(length(n),.01);if(n.z>.93)return vec4(9.,9.,2.,0.);vec2 p=2.*n.xy/(1.-n.z)/lens.xy;float B=lens.z*p.x*p.x*.5;p.y=p.y<1.?(p.y+B)/(1.+B):p.y;return vec4(p,0.,1.);}
vec3 P(float q){
 if(mode>2.5){return c+vec3(v.x,0.,v.z)+vec3(sin(m.y*50.)*.5*q,-v.y*q-g*q*q*.5,0.);}
 if(mode>1.5){float d=max(0.,q-hold);return c+v*(1.-exp(-4.2*q))-vec3(0.,g*d*d,0.);}
 if(mode>.5){float w=clamp(q/life,0.,1.);w=1.-pow(1.-w,2.1);return mix(s0,c,w)+vec3(sin(q*7.)*.35*(1.-w),0.,0.)+v*(t-q);}
 float x=(1.-exp(-k*q))/k;return c+(multi>.5?b.xyz:vec3(0.))+v*x+vec3(wind*q*q*.12,-g*(q-x)/k,0.);}
vec3 Q(float q,float T0){float y=T0-q;vec3 p=P(q);if(mode<.5){float z=m.y*40.;p+=vec3(wind*y*.7,-sink*y*y*.5,0.)+vec3(sin(q*1.5+z),cos(q*1.2+z*1.7)*.6,sin(q*1.3+z*2.3))*turb*y*(.35+.65*fract(m.y*17.));}return p;}
void dusty(){float q=dj.w*emit,y=t-q,ls=slife*(.35+1.3*fract(m.y*53.+dj.w*91.));s=a.x;e=a.y;sd=fract(m.y*31.+dj.w*17.);ag=y/ls;u=t/(life*m.x);gr=0.;hot=0.;
 vec3 p=P(q),v1=(P(q+.05)-p)/.05;float k1=(1.-exp(-1.7*y))/1.7;p+=v1*k1*.30+dj.xyz*sprd*k1+vec3(wind*y*.8,-(1.-exp(-1.1*y))*2.2*y*sink*.55,0.);
 vec4 A=eye(p);vec3 hv=(viewMatrix*vec4(p,1.)).xyz;float hl=length(hv),pw=clamp(130./max(hl,1.),.6,16.);
 o=step(0.,y)*step(q,life*m.x*.86)*max(0.,1.-ag)*(.7+.5*exp(-ag*3.))*1.25;o*=.35+1.3*step(.42,fract(sin(sd*917.+floor(t*(13.+sd*9.)))*437.5));
 /* 離鏡頭很近的會變大、變淡，像失焦的光點 */
 float bk=smoothstep(26.,7.,hl);o*=mix(1.,.16,bk)*smoothstep(1.5,5.,hl)*(1.-smoothstep(.4,.7,hv.z/max(hl,.01)))*fade;float w=wid*(.45+.75*sd)*mix(1.,pw*.62,nearp)*(1.+bk*1.6);
 if(A.w<.5||o<.004){A=vec4(9.,9.,2.,1.);o=0.;}else{A.x+=e*w/res.x*2.;A.y+=(1.-2.*s)*w/res.y*2.;}gl_Position=A;}
void main(){ag=0.;if(dust>.5){dusty();return;}s=a.x;e=a.y;sd=m.y;float T0=t,L=life*m.x;if(multi>.5)T0=max(t-b.w,0.);
 if(mode>2.5){float dl=m.y*L;T0=mod(max(t-dl,0.),L);}
 u=T0/L;float q=dot1>.5?T0:T0-s*trail*m.w;hot=exp(-T0*3.2);gr=q*23.+m.y*90.;
 vec4 A=eye(Q(max(q,0.),T0)),B=eye(Q(max(q,0.)+.03,T0+(mode<.5?.0:.03)));
 vec2 d=(B.xy-A.xy)*res*step(.5,B.w);float l=length(d);d=l>.0001&&dot1<.5?d/l:vec2(0.,1.);
 /* 每顆星熄的時間不一樣，慢慢收，不是一起關掉 */
 float die=sync>.5?1.-smoothstep(.80+.05*fract(m.y*7.),.93,u):1.-smoothstep(.45+.2*fract(m.y*7.),1.,u),w;
 if(dot1>.5){o=die*(mode>2.5?.8:1.5)*(mode>.5&&mode<1.5?step(T0,life)*1.4:1.);w=wid*m.z*2.7;}
 else{o=pow(1.-s,1.7)*smoothstep(0.,.05,s+.012)*step(0.,q+.02)*mix(die,sqrt(die),s)*.95;w=wid*m.z*(.85+1.5*s);}
 if(mode>1.5&&mode<2.5){o=(1.-smoothstep(hold+.3,life*m.x,t))*2.6*smoothstep(0.,.25,t)*(.7+.3*sin(t*9.+m.y*40.));w=wid*m.z*2.15;}
 if(mode>.5&&mode<1.5&&dot1<.5)o=pow(1.-s,1.5)*.8*(1.-smoothstep(life,life+.25,t));
 if(mode>2.5)o*=smoothstep(0.,.04,u)*(1.-smoothstep(hold,hold+2.5,t))*step(m.y*L,t);
 o*=mix(1.,step(.5,fract(sin(m.y*91.7+floor(T0*15.+m.y*7.))*437.5))*2.2,tw*smoothstep(.40,.66,u));
 vec3 hv=(viewMatrix*vec4(Q(T0,T0),1.)).xyz;float hl=length(hv);if(nearp>.5){vec3 va=(viewMatrix*vec4(Q(max(q,0.),T0),1.)).xyz;float vl=length(va);w*=clamp(110./max(vl,1.),.7,dot1>.5?9.:3.2);o*=fade*(1.-smoothstep(.35,.62,va.z/max(vl,.01)))*(1.-smoothstep(.35,.62,hv.z/max(hl,.01)))*smoothstep(4.,16.,vl);}else o*=fade*(1.-smoothstep(.45,.75,hv.z/max(hl,.01)))*smoothstep(8.,30.,hl);if(multi>.5)o*=step(b.w,t);
 if(A.w<.5){A=vec4(9.,9.,2.,1.);o=0.;}else{A.xy+=vec2(-d.y,d.x)*e*w/res*2.*A.w;if(dot1>.5)A.y+=(1.-2.*s)*w/res.y*2.*A.w;}
 gl_Position=A;}`;
const FS=`precision highp float;uniform vec3 c1,c2,c3;uniform float dot1,grain,dust;varying float ag;varying float s,e,o,hot,sd,u,gr;
void main(){if(dust>.5){float l=2.*s-1.,r=e*e+l*l;if(r>1.)discard;float f=exp(-r*3.2)-.04;/* 剛掉下來白熱，慢慢變金、變橘、變暗紅 */
 vec3 c=mix(vec3(1.,.93,.78),c1,smoothstep(0.,.22,ag));c=mix(c,vec3(1.,.42,.10),smoothstep(.3,.7,ag)*.75);c=mix(c,vec3(.62,.10,.03),smoothstep(.65,1.,ag));vec3 k=c*o*max(f,0.)*1.55;if(!(k.r+k.g+k.b<60.)||!(k.r+k.g+k.b>0.))discard;gl_FragColor=vec4(k,1.);return;}
 vec3 tip=mix(c2,c3,smoothstep(.26,.44,u+sd*.05));vec3 c;float f;
 if(dot1>.5){float l=2.*s-1.,r=e*e+l*l;f=max(0.,exp(-r*4.2)-.015);c=mix(tip,vec3(1.,.96,.88),clamp(hot+exp(-r*24.)*.5,0.,1.));}
 else{f=max(0.,exp(-e*e*3.6)-.027);c=mix(tip,c1,smoothstep(.0,.30,s));c=mix(c,vec3(1.,.93,.80),clamp(hot*.7,0.,1.));
  /* 火粉：線是一粒一粒的光組成的，越後面越散 */
  float n=fract(sin(floor(gr)*12.989+floor(e*1.6+sd*30.)*78.23)*43758.5),b=fract(gr);f*=mix(1.,(.25+1.9*n*n)*(.55+.9*sin(b*3.14159)),grain*smoothstep(.04,.4,s));}
 vec3 k=c*o*f*1.1;/* 算壞的點直接丟掉，不然光暈會把它放大成黑色方塊 */if(!(k.r+k.g+k.b<60.)||!(k.r+k.g+k.b>0.))discard;gl_FragColor=vec4(k,1.);}`;
const fw=new T.Scene(),live=[],add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide};
const col=h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)};
const NP={value:0},lens={value:new T.Vector3(1,1,.2)};const WIND=1.6;let q=(navigator.deviceMemory||8)<=4?.75:1;   /* 手機跟不上時，每發的線變少 */
function mesh(vs,ms,u,ms2){const v=new T.InstancedBufferAttribute(new Float32Array(vs),3),m=new T.InstancedBufferAttribute(new Float32Array(ms),4),n=vs.length/3;
 const U={c:{value:new T.Vector3()},s0:{value:new T.Vector3()},t:{value:0},trail:{value:1.4},life:{value:4.4},k:{value:2.3},g:{value:6},wid:{value:1.5},mode:{value:0},tw:{value:0},hold:{value:0},sink:{value:3},wind:{value:WIND},turb:{value:.55},grain:{value:.8},multi:{value:0},fade:{value:1},sync:{value:0},dust:{value:0},emit:{value:3},slife:{value:1},sprd:{value:3},nearp:NP,lit1:{value:1},res:res,lens:lens,c1:{value:col('#ffc46a')},c2:{value:col('#6fa8ff')},c3:{value:null}};for(const k in u)if(U[k])U[k].value=u[k];if(!U.c3.value)U.c3.value=U.c2.value;
 const mk=(b,d)=>{const g=new T.InstancedBufferGeometry();g.setIndex(b.ix);g.setAttribute('a',b.a);g.setAttribute('v',v);g.setAttribute('m',m);if(u.b)g.setAttribute('b',u.b);if(u.dj)g.setAttribute('dj',u.dj);g.instanceCount=n;const M=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,dot1:{value:d}},vertexShader:VS,fragmentShader:FS,...add}));M.frustumCulled=false;fw.add(M);return M};
 const Ms=[];if(U.mode.value!==2&&!u.noline&&!U.dust.value)Ms.push(mk(base,0));Ms.push(mk(dotG,1));
 const o={Ms,U,n,t:0,end:U.life.value*1.15+(ms2||0),lum:col('#ffffff').lerp(U.c2.value,.5),p:U.c.value};live.push(o);return o}
const res={value:new T.Vector2(1,1)};
/* 把一組星星變成火星雲：每顆星掉 K 顆 */
/* 火星多寡看手機跑不跑得動 */
const DK=n=>Math.max(5,Math.round(n*q*(NP.value?.85:.5)));
const sparks=(vs,ms,K,u)=>{const n=vs.length/3,V=[],M=[],J=[];for(let i=0;i<n;i++)for(let k=0;k<K;k++){V.push(vs[i*3],vs[i*3+1],vs[i*3+2]);M.push(ms[i*4],ms[i*4+1],ms[i*4+2],ms[i*4+3]);const a=rn(6.283),y=rn(1,-1),q=Math.sqrt(1-y*y)*rn(1,.2);J.push(Math.cos(a)*q,y*.8,Math.sin(a)*q,(k+Math.random())/K)}const o=mesh(V,M,{...u,dust:1,dj:new T.InstancedBufferAttribute(new Float32Array(J),4)},1.5);o.n*=.4;return o};
/* 日本的大玉：星星排成很圓的球，每顆的快慢差一點點 */
const ball=(n,V,z=.035)=>{const v=[],m=[],a0=rn(6),X=rn(6),cx=Math.cos(X),sx=Math.sin(X);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+a0+rn(.09,-.09),R=V*rn(1+z,1-z),p=Math.cos(a)*r,w=Math.sin(a)*r;v.push(p*R,(y*cx-w*sx)*R,(y*sx+w*cx)*R);m.push(rn(1.12,.8),rn(),rn(1.2,.75),rn(1.15,.75))}return[v,m]};
const pick=a=>a[Math.random()*a.length|0];
/* 線的顏色、開花時線頭的顏色、後來變成的顏色 */
const KIKU=[['#ffd9b0','#2f8dff','#7a5cff'],['#ffe6cc','#8a4dff','#3fa0ff'],['#ff8f9a','#ff3f6a','#4f7dff'],['#ffd0a0','#28c4ff','#b04dff'],['#ffc470','#ff7ad0','#4c7dff']],
 CORE=[['#3a7dff','#ff5fa8','#ffe2b0'],['#8f4dff','#38b8ff','#ff6fc0'],['#ff4a78','#5a7dff','#ffe2b0'],['#22c4ff','#a05cff','#ffd0e0']],VIV=['#ff4a7a','#4fb8ff','#a45cff','#ff7ac0','#5a7dff','#ffc27a'];
const after=[];   /* 晚一點才開的 */
/* z＝開花後的半徑（天空單位） */
const SHELL={
 /* 尺玉（10 號玉）：一發就占滿天空。很圓、很密、線很細，線頭變兩次色，最後整朵一起熄掉 */
 shaku(c,z,p){const[a,b,d]=p||pick([['#ff4a5a','#3f9bff','#ffe9c0'],['#3f8dff','#ff6fc0','#ffe2a8'],['#ffcf5a','#ff4a6a','#7fd0ff'],['#46d6a0','#b06bff','#ffe9c0'],['#ff8a3a','#4f9dff','#fff0d0']]),L={k:1.95,g:4.2,sink:1.7,turb:.22,sync:1,wid:1.12};
  const S0=ball(520*q|0,z*1.95,.018);return[mesh(...S0,{c,...L,c1:col('#ff9d48'),c2:col(a),c3:col(b),trail:1.5,life:5.6,grain:1,wid:.8}),sparks(...S0,DK(24),{c:c.clone(),...L,c1:col('#ffb858'),life:5.6,emit:3.8,slife:1.9,sprd:3.4,sink:2.6,wid:1.9}),
   mesh(...ball(230*q|0,z*1.95*.60,.015),{c:c.clone(),...L,c1:col('#ffd9a0'),c2:col(b),c3:col(d),trail:.7,life:5.3,wid:1.3}),mesh(...ball(90*q|0,z*1.95*.30,.015),{c:c.clone(),...L,c1:col('#fff0d0'),c2:col('#fff3da'),c3:col(a),trail:.45,life:5.0,wid:1.4})]},
 /* 大菊：金色長線拖著走，線頭在空中變色 */
 kiku(c,z,p){const[a,b,d]=p?['#ffe0b8',p[0],p[1]]:pick(KIKU);return[mesh(...ball(360*q|0,z*2.3),{c,c1:col(a),c2:col(b),c3:col(d),trail:1.7,life:4.6,g:6.5,sink:3.4,wid:1.35})]},
 /* 八重芯：花裡有花，三層同一個圓心 */
 yae(c,z,p){const[a,b,d]=p?[p[0],p[1],'#ffe2b0']:pick(CORE),L={k:2.3,g:6,life:4.7,sink:3};return[mesh(...ball(330*q|0,z*2.3),{c,...L,c1:col('#ffd8ae'),c2:col(a),c3:col(b),trail:1.35,wid:1.35}),
  mesh(...ball(150*q|0,z*1.42,.02),{c:c.clone(),...L,c1:col(b),c2:col(b),c3:col(d),trail:.5,wid:1.5,life:4.2,turb:.2}),mesh(...ball(64*q|0,z*.72,.02),{c:c.clone(),...L,c1:col(d),c2:col('#fff0c8'),c3:col(a),trail:.4,wid:1.6,life:3.9,turb:.15})]},
 /* 錦冠：整片金色慢慢垂下來，垂到快碰到水面 */
 kamuro(c,z){const S0=ball(360*q|0,z*1.95,.09);return[sparks(...S0,DK(44),{c:c.clone(),c1:col('#ffb040'),life:8.4,k:1.95,g:19,emit:7,slife:3.2,sprd:3.4,sink:1.1,wid:1.9}),mesh(...S0,{c,c1:col('#ff9a35'),c2:col('#ffdf96'),c3:col('#ffc257'),trail:2.2,life:8.4,k:1.95,g:19,sink:.7,wid:.85,tw:1,turb:.35,grain:1},.4)]},kam0(c,z){return[mesh(...ball(400*q|0,z*1.95,.09),{c,c1:col('#ff9a35'),c2:col('#ffdf96'),c3:col('#ffc257'),trail:3.6,life:8.4,k:1.95,g:19,sink:.7,wid:1.45,tw:1,turb:.35,grain:1},.4)]},
 /* 千輪：先靜一下，再同時開出一大片小花 */
 senrin(c,z,p){const n=26*Math.max(.7,q)|0,o=mesh(...ball(n,z*1.9,.25),{c,c1:col('#ff9a4a'),c2:col('#ffdca0'),trail:.35,life:1.25,k:1.9,g:4,wid:1.1});const v=o.Ms[0].geometry.attributes.v.array,C=p?[p[0],p[1],'#ffe2b0']:[pick(VIV),pick(VIV),pick(VIV)];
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
let ac=null,mix=null,nb,cb,out,echo,vo=0;/* 12-31 大熊：聲音一定要有。聲音永遠照樣做出來、錄進影片；右上角的開關只管這支手機的喇叭（spk） */
const heard=()=>!window.CnyBgm||CnyBgm.state.on,son=()=>true;let spk=null;const vol=()=>{if(spk){const v=heard()?1:0;if(spk.v!==v){spk.v=v;spk.gain.setTargetAtTime(v,ac.currentTime,.04)}}};
/* iPhone 側邊開靜音時，網頁合成的聲音會整個被關掉：跟系統說這是在「播放」。舊一點的 iPhone 不認，再放一段聽不到的音檔頂著 */
let hum=null;const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,loud=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!IOS)return;try{if(!hum){const n=8000,b=new DataView(new ArrayBuffer(44+n)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);hum=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hum.loop=true;hum.setAttribute('playsinline','')}if(hum.paused&&!document.hidden){const p=hum.play();p&&p.catch(()=>{})}}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&hum)hum.pause()});
const wake=()=>{if(!heard()){if(hum)hum.pause();try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}}else loud();try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate;nb=ac.createBuffer(1,sr*2,sr);let d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  cb=ac.createBuffer(1,sr*1.6|0,sr);d=cb.getChannelData(0);for(let n=0;n<170;n++){const p=Math.pow(Math.random(),.8)*d.length*.95|0,l=sr*rn(.006,.0015)|0,g=rn(.8,.15)*(1-p/d.length);for(let i=0;i<l&&p+i<d.length;i++)d[p+i]+=(Math.random()*2-1)*g*(1-i/l)}
  const cp=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=1.25;spk=ac.createGain();out.connect(cp).connect(spk).connect(ac.destination);mix=cp;vol();echo=ac.createDelay(1);echo.delayTime.value=.46;const eg=ac.createGain(),ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=420;eg.gain.value=.34;echo.connect(ef).connect(eg);eg.connect(echo);eg.connect(out)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}};
['touchend','click','keydown'].forEach(n=>addEventListener(n,wake,{passive:true,capture:true}));
const ok=(z=0)=>ac&&ac.state==='running'&&son()&&vo<(z>.6?26:12)&&!document.hidden;
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const play=(n,g,t,d)=>{vo++;n.connect(g);n.start(t);n.stop(t+d);n.onended=()=>{vo--;g.disconnect()}};
/* 12-31 大熊：爆炸聲不要都一樣。每一發的音高、悶亮、快慢都隨機，再照煙火種類加尾音：
   菊＝沙沙聲、八重＝先咚再啪、冠菊（金柳）＝長長的滋滋聲、千輪＝一串小啪啪、超大玉＝低沉滾雷加遠處回音 */
let pb=null,zb=null;const tails=()=>{const sr=ac.sampleRate;pb=ac.createBuffer(1,sr*1.5|0,sr);let d=pb.getChannelData(0);for(let n=0;n<26;n++){const p=(.04+Math.random()*.86)*d.length|0,l=sr*rn(.05,.02)|0,g=rn(.9,.35),f=rn(420,170);for(let i=0;i<l*3&&p+i<d.length;i++){const q=i/sr;d[p+i]+=((Math.random()*2-1)*Math.exp(-i/l*2.4)*.7+Math.sin(6.283*f*q)*Math.exp(-i/l*1.6)*.6)*g}}
  zb=ac.createBuffer(1,sr*2.6|0,sr);d=zb.getChannelData(0);let a=0,lp=0;for(let i=0;i<d.length;i++){if(i%90===0)a=Math.random()<.5?Math.random():a*.4;const w=Math.random()*2-1;lp+=(w-lp)*.35;const t=i/d.length;d[i]=(w-lp)*a*Math.min(1,t*9)*Math.pow(1-t,1.5)}},
 tail=(b,t,g,rate,hz)=>{if(!ok(1))return;const c=ac.createBufferSource(),f=ac.createBiquadFilter(),k=ac.createGain();c.buffer=b;c.playbackRate.value=rate;f.type='highpass';f.frequency.value=hz;k.gain.value=g;f.connect(k).connect(out);play(c,f,t,b.duration/rate);c.onended=()=>{vo--;k.disconnect();f.disconnect()}},
 thud=(t,z,p,cut,len)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.playbackRate.value=rn(1.15,.85);f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(70,t+len*.72);env(g,t,rn(.012,.004),.7*z,len);f.connect(g).connect(out);if(z>.6)g.connect(echo);play(s,f,t,len+.15);s.onended=()=>{vo--;g.disconnect()};
  const o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(78*p,t);o.frequency.exponentialRampToValueAtTime(28*p,t+len*.45);env(h,t,.006,.85*z,len*.53);h.connect(out);play(o,h,t,len*.6)};
const boom=(z,cr,k='')=>{if(!ok(z))return;if(!pb)tails();const t=ac.currentTime+rn(.4,.24),big=z>.95,small=z<.55,p=(big?.72:small?1.5:1)*rn(1.22,.84),cut=(big?620:small?1700:950)*rn(1.35,.75);
 thud(t,z,p,cut,big?2.3:small?.8:rn(1.9,1.3));
 if(big){if(ok(1))thud(t+rn(.62,.45),z*.34,p*.8,260,1.7);tail(cb,t+1.1,.24*Math.max(cr,.5),rn(1,.75),500);tail(zb,t+.8,.13,rn(.9,.7),2200);return}
 if(k==='yae'&&ok(z))thud(t+rn(.26,.15),z*.5,p*1.9,2400,.45);
 else if(k==='kamuro')tail(zb,t+.35,.34*z,rn(1,.8),2600);
 else if(k==='senrin')tail(pb,t+.35,.42*z,rn(1.25,.85),160);
 else if(k==='kiku'&&Math.random()<.75)tail(zb,t+.25,.17*z,rn(1.5,1.1),3200);
 if(cr&&Math.random()<(k==='kamuro'?1:.45))tail(cb,t+rn(1.2,.7),.22*cr,rn(1.3,.8),400)};
/* 升空：有的咻咻叫、有的像風、有的會抖 */
const whis=d=>{if(!ok())return;const t=ac.currentTime,m=Math.random();if(m<.3){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(rn(900,600),t);f.frequency.exponentialRampToValueAtTime(rn(3200,2200),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d);f.connect(g).connect(out);play(s,f,t,Math.min(d+.02,1.95));s.onended=()=>{vo--;g.disconnect()};return}
 const o=ac.createOscillator(),g=ac.createGain(),a=rn(860,520),b=rn(1650,1050);if(m>.72){const n=14,c=new Float32Array(n*4);for(let i=0;i<c.length;i++){const u=i/(c.length-1);c[i]=(a+(b-a)*u)*(1+.045*Math.sin(u*n*6.283/1.7))}o.frequency.setValueCurveAtTime(c,t,d)}else{o.frequency.setValueAtTime(a,t);o.frequency.linearRampToValueAtTime(b,t+d)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(rn(.032,.02),t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(out);play(o,g,t,d+.02)};
/* ───── 放一發 ───── */
const D=130,smoke=[...Array(6)].map(()=>new T.Vector4(0,-1,0,99));let sm=0;const SC=[];
const dirAt=(x,y)=>{const L=lens.value,nx=x/W*2-1;let ny=1-y/H*2;ny-=L.z*nx*nx*.5*(1-ny);const a=nx*L.x,b=ny*L.y,l=Math.hypot(a,b)||1e-5,t=2*Math.atan(l/2);return F.clone().multiplyScalar(Math.cos(t)).addScaledVector(RT_,a/l*Math.sin(t)).addScaledVector(UP,b/l*Math.sin(t))};
/* 畫面一半寬是幾度；離鏡頭 D 的平面上，畫面比例 f 是多遠 */
const half=()=>2*Math.atan(lens.value.x/2),ext=f=>D*Math.tan(Math.min(.78,2*Math.atan(f/2)));
const lift=(d,a=.62,b=1.5)=>{const h=Math.hypot(d.x,d.z)||1e-4,e=clamp(Math.atan2(d.y,h),a,b);return new T.Vector3(d.x/h*Math.cos(e),Math.sin(e),d.z/h*Math.cos(e))};
const load=()=>live.reduce((a,o)=>a+(o.r?420:o.out?0:o.n),0);
/* 直的手機看到的寬度比較窄，球的大小照畫面寬度算：1＝幾乎滿版 */
let job=null;const vis=()=>job?Math.min(1,9/16/asp):1,full=()=>D*Math.sin(Math.min(.72,half()*vis()*.86));
function launch(d,k,z=.9,quiet,vip,pal){if(!vip){if(live.filter(o=>o.r&&!o.vip).length>(show?1:4))return false;if(show)z*=.6;
  while(load()>(show?7500:5200)){const o=live.find(o=>!o.r&&!o.out&&!o.vip&&!o.wd);if(!o)break;o.out=1}}{const e=Math.asin(clamp(d.y,-1,1));d=lift(d,vip?.62:.34,1.55);/* 點得低就開小一點，不會埋進地面 */if(!vip)z*=clamp(.45+(e-.34)*1.6,.45,1)}const c=d.clone().multiplyScalar(D),az=Math.atan2(d.x,-d.z)+rn(.1,-.1),s0=new T.Vector3(Math.sin(az)*D*1.05,-1,-Math.cos(az)*D*1.05),L=rn(1.75,1.45),v=[],m=[];
 for(let i=0;i<9;i++){v.push(rn(1.2,-1.2),rn(-.4,-3),rn(1.2,-1.2));m.push(1,rn(),i?.6:1.5,i?rn(1.2,.5):1)}
 const r=mesh(v,m,{c,s0,mode:1,life:L,trail:.75,wid:1.35,grain:1,c1:col('#ff9238'),c2:col('#ffe2a8')},.3);r.end=L+.3;r.r=1;r.vip=vip;if(!quiet)whis(L);
 r.go=()=>burst(c.clone(),k,z*full(),quiet,vip,pal);return true}
function burst(c,k,z,quiet,vip,pal){if(k==='mix'||!SHELL[k])k=pick(['yae','yae','kiku','kiku','kamuro','senrin']);SHELL[k](c,z,pal).forEach((o,i)=>{const G=z/40;o.U.g.value*=G;o.U.sink.value*=G;o.U.turb.value*=G;o.lp=i?0:1;o.z=Math.min(1.5,z/60);o.vip=vip});boom(quiet?.3:clamp(z/70,.45,1.15),quiet?0:k==='kamuro'?1:.35,k);
 puff(c)}
function puff(c){const d=c.clone().normalize();smoke[sm=(sm+1)%6].set(d.x,d.y,d.z,0);SC[sm]=c.clone();U.lcP.value.copy(c)}
/* 字：把字畫在小畫布上，每一點就是一顆火花，排在正前方 */
/* 排不下一行才分兩行；2027 不拆開 */const long2=s=>[...s].slice(0,6).reduce((a,h)=>a+(/[\x21-\x7e]/.test(h)?74:120),0)>520;
function word(s,top=0,hold=2.5,keep=0){const s0=[...s].slice(0,6).join('');s=[...s0];if(!s.length)return;const two=long2(s0)&&(asp<.8||job),at=/^2027/.test(s0)?4:/2027$/.test(s0)?s.length-4:Math.ceil(s.length/2),rows=two?[s.slice(0,at),s.slice(at)]:[s],cw=120,wd=r=>r.map(h=>/[\x21-\x7e]/.test(h)?74:cw),sum=l=>l.reduce((a,b)=>a+b,0),mw=Math.max(...rows.map(r=>sum(wd(r)))),c=document.createElement('canvas');c.width=mw;c.height=cw*rows.length*1.05;const x=c.getContext('2d');x.font='700 108px "Otto Play","PingFang TC","Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 rows.forEach((r,j)=>{const w=wd(r);let X=(mw-sum(w))/2;r.forEach((ch,i)=>{x.fillText(ch,X+w[i]/2,cw*(j*1.05+.55),w[i]*1.05);X+=w[i]})});
 const im=x.getImageData(0,0,c.width,c.height).data,p=[];const st=4;for(let y=0;y<c.height;y+=st)for(let X=0;X<c.width;X+=st)if(im[(y*c.width+X)*4+3]>130)p.push([X,y]);if(!p.length)return;
 while(p.length>2300)p.splice(Math.random()*p.length|0,1);
 const sc=Math.min(ext(lens.value.x*.84*vis())*2/c.width,ext(lens.value.y*.36)*2/c.height,1),v=[],m=[];
 /* 站在鏡頭正前方偏上，字才是正的 */
 const o=F.clone().multiplyScalar(D).addScaledVector(UP,ext(lens.value.y*(.14+top*.6))).add(CP);
 p.forEach(([X,y])=>{const a=(X-c.width/2+rn(1,-1))*sc,b=(c.height/2-y+rn(1,-1))*sc;v.push(RT_.x*a+UP.x*b,RT_.y*a+UP.y*b,RT_.z*a+UP.z*b);m.push(rn(1.05,.8),rn(),rn(1.15,.75),1)});
 if(!keep)live.forEach(o=>{if(o.wd)o.t=Math.max(o.t,o.U.hold.value+1.5)});const w=mesh(v,m,{c:o,mode:2,life:hold+2.4,hold,trail:.16,g:9,wid:Math.max(1.15,1.9-p.length/2600),tw:.5,c1:col('#ffb04a'),c2:col('#ffcf80')});w.lp=1;w.wd=1;w.z=1.1;boom(1,1)}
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
/* 從空中看的群島：一格 760 單位，藍黑色的海，島上有屋頂和燈 */
function isles(){const N=2048,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),u=N/760;let sd=91;const r=(a=1,b=0)=>{sd=(sd*16807)%2147483647;return b+sd/2147483647*(a-b)},P=(X,Z)=>[(X+380)*u,N-(Z+380)*u];
 const blob=(X,Z,R,f,j)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,q=R*(1+.13*Math.sin(3*a+X)+.08*Math.sin(5*a+Z)+j),[p,w]=P(X+Math.cos(a)*q,Z+Math.sin(a)*q);i?x.lineTo(p,w):x.moveTo(p,w)}x.fill()},
 dot=(X,Z,R,k=1)=>{const[p,w]=P(X,Z),g=x.createRadialGradient(p,w,0,p,w,R*u*4);g.addColorStop(0,'rgba(255,140,60,'+.55*k+')');g.addColorStop(.4,'rgba(255,110,40,'+.14*k+')');g.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=g;x.fillRect(p-R*u*4,w-R*u*4,R*u*8,R*u*8);x.fillStyle='#ffd08a';x.beginPath();x.arc(p,w,R*u*.7,0,7);x.fill()};
 const L=[[0,-140,34]];for(let k=0;k<2;k++)for(let i=0;i<(k?15:9);i++){const a=i/(k?15:9)*6.283+k*.2,q=k?r(178,150):r(92,80);L.push([Math.cos(a)*q,-140+Math.sin(a)*q,r(21,13)])}for(let i=0;i<26;i++)L.push([r(360,-360),r(360,-370),r(17,7)]);
 x.lineCap='round';const br=(A,B)=>{const dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz),a=[A[0]+dx/l*A[2]*.9,A[1]+dz/l*A[2]*.9],b=[B[0]-dx/l*B[2]*.9,B[1]-dz/l*B[2]*.9],[p,w]=P(...a),[p2,w2]=P(...b);x.strokeStyle='#2c2030';x.lineWidth=1.5*u;x.beginPath();x.moveTo(p,w);x.lineTo(p2,w2);x.stroke();const n=Math.max(4,l/5|0);for(let k=0;k<=n;k++)dot(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,.42,.75)};
 for(let i=1;i<10;i++){br(L[i],L[1+i%9]);if(i%3===1)br(L[i],L[0])}for(let i=10;i<25;i+=2)br(L[i],L[1+((i-10)*9/15|0)%9]);
 for(const[X,Z,R]of L){blob(X,Z,R*1.12,'rgba(40,80,150,.28)',0);blob(X,Z,R,'#2b2a38',0);blob(X,Z,R*.93,'#0d1a26',0);blob(X,Z,R*.6,'#11222a',0);for(let i=0;i<R*2.2;i++){const a=r(6.283),q=Math.sqrt(r())*R*.85,[p,w]=P(X+Math.cos(a)*q,Z+Math.sin(a)*q);x.fillStyle=['#0a161f','#10212a','#33203c','#0c1a24'][r()*4|0];x.beginPath();x.arc(p,w,r(1.9,.9)*u,0,7);x.fill()}
  for(let i=0;i<R*1.5;i++){const a=r(6.283),q=Math.sqrt(r())*R*.72,h=r(4.4,2.6),X1=X+Math.cos(a)*q,Z1=Z+Math.sin(a)*q,[p,w]=P(X1,Z1);x.save();x.translate(p,w);x.rotate(r(3));x.fillStyle=['#4a2a34','#27365a','#432c4a','#553430'][r()*4|0];x.fillRect(-h*u/2,-h*u*.38,h*u,h*u*.76);x.fillStyle='rgba(255,220,180,.10)';x.fillRect(-h*u/2,-h*u*.38,h*u,h*u*.36);x.restore();dot(X1+h*.7,Z1+h*.3,.62);dot(X1-h*.6,Z1-h*.5,.5)}
  for(let i=0;i<R*.7;i++){const a=i/(R*.7)*6.283;dot(X+Math.cos(a)*R*.88,Z+Math.sin(a)*R*.88,.42,.7)}}
 const t=new T.CanvasTexture(c);t.premultiplyAlpha=true;t.anisotropy=8;return t}
/* 雲、煙用的雜訊，四邊接得起來 */
function noise(){const n=256,d=new Uint8Array(n*n*4),L=[8,16,32,64].map(z=>({z,g:Float32Array.from({length:z*z},()=>Math.random())})),s=v=>v*v*(3-2*v);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.53;for(const{z,g}of L){const X=x/n*z,Y=y/n*z,i=X|0,j=Y|0,u=s(X-i),w=s(Y-j),G=(p,q)=>g[(q%z)*z+p%z];v+=a*((G(i,j)*(1-u)+G(i+1,j)*u)*(1-w)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*w);a*=.5}const o=(y*n+x)*4;d[o]=d[o+1]=d[o+2]=clamp(v*255,0,255);d[o+3]=255}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
/* ───── 合成 ───── */
const HF=(()=>{const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});try{R.setRenderTarget(t);R.clear();const g=R.getContext(),k=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE&&!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));R.setRenderTarget(null);t.dispose();while(g.getError());return k}catch(e){return false}})();
const rt=()=>new T.WebGLRenderTarget(4,4,{type:HF?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false}),A=rt(),B1=rt(),B2=rt(),C1=rt(),C2=rt();
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const bl=new T.ShaderMaterial({uniforms:{m:{value:null},d:{value:new T.Vector2()}},vertexShader:QV,fragmentShader:'precision highp float;varying vec2 u;uniform sampler2D m;uniform vec2 d;vec3 G(vec2 p){vec3 c=texture2D(m,p).rgb;return c.r+c.g+c.b<9000.?c:vec3(0.);}void main(){vec3 c=G(u)*.227;c+=(G(u+d*1.385)+G(u-d*1.385))*.316;c+=(G(u+d*3.231)+G(u-d*3.231))*.0703;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
const U={fw:{value:A.texture},b1:{value:B1.texture},b2:{value:C1.texture},sk:{value:null},nz:{value:null},F:{value:F},X:{value:RT_},Y:{value:UP},tn:lens,camP:{value:CP},mp:{value:null},lcP:{value:new T.Vector3(0,60,-130)},t:{value:0},lum:{value:new T.Vector3()},sm:{value:smoke}};
const comp=new T.ShaderMaterial({uniforms:U,vertexShader:QV,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D fw,b1,b2,sk,nz,mp;uniform vec3 camP,lcP;uniform vec3 F,X,Y,lum;uniform vec3 tn;uniform float t;uniform vec4 sm[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float smk(vec3 r){float dn=0.;for(int i=0;i<6;i++){float ag=sm[i].w;if(ag<11.){float sl=max(length(sm[i].xyz),.01);vec3 c=sm[i].xyz/sl;float dd=1.-dot(r,c);dn+=exp(-dd*(24.*sl*sl/(1.+ag*.34)))*smoothstep(0.,1.2,ag)*(1.-smoothstep(3.,11.,ag));}}return dn;}
vec4 land(vec3 d){float hh=max(camP.y-3.,0.),el=degrees(asin(clamp(d.y,-1.,1.)))+hh*1.15,az=degrees(atan(d.x,-d.z));float v=(el+12.)/63.;if(v>.998||(hh>0.&&v<.002)||hh>52.)return vec4(0.);v=max(v,.004);float bk=smoothstep(-.5,-.05,dot(d.xz,F.xz)/max(length(d.xz)*length(F.xz),1e-4));return texture2D(sk,vec2(az/180.+.5,v))*mix(1.,bk,smoothstep(.2,.4,d.y));}
vec3 lit(vec3 c,vec3 g){float w=smoothstep(.55,.9,c.r);return c*mix(.62+min(g*2.4,vec3(1.9)),vec3(1.12),w);}
void main(){vec2 n=u*2.-1.;n.y-=tn.z*n.x*n.x*.5*(1.-n.y);vec2 pp=n*tn.xy;float pl=length(pp),th=2.*atan(pl*.5);vec3 d=F*cos(th)+(X*pp.x+Y*pp.y)/max(pl,1e-4)*sin(th);float el=d.y;bool wat=el<0.;vec3 r=d;
 vec2 rp=vec2(0.);if(wat){float z=1./max(-el,.012);vec2 q=d.xz*z;rp=vec2(texture2D(nz,q*vec2(.055,.16)+vec2(t*.012,t*.02)).r-.5,texture2D(nz,q*vec2(.09,.31)-vec2(t*.016,t*.027)).r-.5);r.y=-el+abs(rp.y)*.08;r.x+=rp.x*.05;r=normalize(r);}
 float a=max(r.y,0.);vec3 sky=mix(vec3(.022,.050,.200),vec3(.010,.020,.085),smoothstep(0.,.38,a));sky=mix(sky,vec3(.002,.004,.020),smoothstep(.28,.95,a));sky+=vec3(.030,.10,.38)*exp(-a*6.)+vec3(.16,.035,.14)*exp(-a*22.);
 vec3 g,g1,f;if(wat){vec2 q=vec2(u.x+rp.x*.10,clamp(.30+(-el)*3.2+rp.y*.5,0.,1.));g=texture2D(b2,q).rgb;g1=texture2D(b1,q).rgb;f=vec3(0.);}else{g=texture2D(b2,u).rgb;g1=texture2D(b1,u).rgb;f=texture2D(fw,u).rgb;if(!(f.r+f.g+f.b<9000.))f=vec3(0.);}
 vec2 cp=r.xz/(a+.28);float cl=texture2D(nz,cp*.10+t*.0011).r*.62+texture2D(nz,cp*.27-t*.0016).r*.38;float cr=cl+(texture2D(nz,cp*.9+3.).r-.5)*.16;cl=smoothstep(.46,.72,cr);float ed=cl*(1.-cl)*4.;
 vec2 sp=r.xz/(a+.35)*46.;vec2 id=floor(sp),fr=fract(sp)-.5;float hh=h(id);vec2 of=(vec2(h(id+7.1),h(id+3.7))-.5)*.6;float st=smoothstep(.10*fract(hh*57.)+.05,.0,length(fr-of))*step(.86,hh)*(.55+.45*sin(t*(1.+hh*2.)+hh*60.));
 sky+=st*vec3(.75,.82,1.)*(1.-cl)*smoothstep(.02,.25,a)*.8/(1.+dot(lum,vec3(1.2)));
 sky=mix(sky,sky*.55+vec3(.010,.016,.048),cl)+ed*(vec3(.030,.014,.040)*smoothstep(0.,.25,a)+g*vec3(1.1,.75,.95));
 float dn=smk(r);
 float sn=texture2D(nz,cp*.55+vec2(t*.006,0.)).r*.6+texture2D(nz,cp*1.3-vec2(t*.008,0.)).r*.4;dn=clamp(dn,0.,1.3)*smoothstep(.30,.72,sn);
 sky+=dn*(vec3(.030,.032,.062)+g*.95)+g*(.20+cl*.8)+g1*.34;
 vec4 L=land(r);vec3 gl=lum*.22+g*.5;if(L.a>.002){float up=land(normalize(r+vec3(0.,.007,0.))).a;vec3 lc=lit(L.rgb/max(L.a,.01),gl)+g*(L.a-up)*1.2*step(up,L.a);sky=mix(sky+f*1.0,lc,L.a);f*=1.-L.a;}
 vec3 c=sky+f*1.15;
 if(wat){float fz=1.-smoothstep(0.,.16,-el);c=c*(.55+.3*fz)+vec3(.006,.010,.035);c+=(g*1.5+g1*1.1)*(.35+smoothstep(.0,.22,rp.y+rp.x*.5)*1.4);if(camP.y>3.){float tt=camP.y/max(-el,.004);vec2 w=camP.xz+d.xz*tt;float far=exp(-tt/330.);vec2 rr=w*.045;float rp1=texture2D(nz,rr+t*.012).r+texture2D(nz,rr*2.3-t*.017).r-1.;vec4 I=texture2D(mp,w/760.+.5);float ins=step(abs(w.x),380.)*step(abs(w.y+60.),440.);I*=ins;vec2 dl=w-lcP.xz;float gd=exp(-dot(dl,dl)/9000.);
 vec3 wc=vec3(.010,.022,.075)+vec3(.02,.03,.07)*smoothstep(.1,.35,rp1)+lum*(.10*gd+gd*smoothstep(.20,.52,rp1)*.55);vec3 ic=I.rgb/max(I.a,.01);float em=smoothstep(.55,.9,ic.r);ic*=mix(vec3(.55)+lum*(1.4*gd+.15),vec3(1.5),em);vec3 gc=mix(wc,ic,I.a);gc=mix(mix(vec3(.022,.055,.21),vec3(.20,.18,.70),exp(el*26.)),gc,far);c=mix(c,gc,smoothstep(3.,9.,camP.y));}
 vec4 N=land(d);vec3 lc2=lit(N.rgb/max(N.a,.01),lum*.22+texture2D(b2,vec2(u.x,.45)).rgb*.35);c=mix(c,lc2,N.a);if(camP.y>3.){vec3 f2=texture2D(fw,u).rgb;{/* 煙不要在海平線被切一刀 */float ds=clamp(smk(d),0.,1.3)*smoothstep(.30,.72,texture2D(nz,u*1.1+vec2(t*.006,0.)).r*.6+texture2D(nz,u*2.6-vec2(t*.008,0.)).r*.4)*exp(el*5.)*smoothstep(3.,9.,camP.y);vec3 gg=texture2D(b2,u).rgb;c+=ds*(vec3(.030,.032,.062)+gg*.95)+gg*.45*exp(el*5.)*smoothstep(3.,9.,camP.y);}if(f2.r+f2.g+f2.b<9000.)c+=(f2*1.15+texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.22)*smoothstep(3.,9.,camP.y);}}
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
 if(fly){fly(dt)}else pitch=clamp(pitch,P0-.3,Math.min(1.5,P0+.5));basis();pet.m.uniforms.y.value.set(yaw*.7,pitch*.9);
 if(job){job.step(dt);idle=4}
 else if(show){show.t+=dt;while(show.L.length&&show.L[0][0]<=show.t)show.L.shift()[1]();if(!show.L.length&&show.t>44){show=null;$('sh').disabled=false;$('sh').textContent='放一場大煙火'}idle=3}
 /* 沒人點的時候，別座島也會慢慢放，天空不會空著 */
 else if((idle-=dt)<=0){idle=rn(6.5,4);launch(dirAt(W*rn(.85,.15),H*rn(.40,.18)),'mix',rn(.7,.45),1)}
 for(let i=after.length;i--;)if((after[i][0]-=dt)<=0)after.splice(i,1)[0][1]();smoke.forEach((s,i)=>{s.w+=dt;if(SC[i]){const v=SC[i].clone().sub(CP),l=v.length()/130;v.normalize().multiplyScalar(Math.max(.35,l));s.x=v.x;s.y=v.y;s.z=v.z}});lum.multiplyScalar(Math.exp(-4*dt));
 for(let i=live.length;i--;){const o=live[i];o.t+=dt;if(o.out){const f=o.U.fade.value-=dt*1.4;if(f<=0){o.U.fade.value=0;o.t=o.end+1}}if(o.go&&o.t>=o.U.life.value){const f=o.go;o.go=null;f()}if(o.lp){const e=(o.keep?.5:Math.exp(-o.t*.75))*Math.min(1,o.t*12)*(o.z||1);lum.addScaledVector(tmp.copy(o.lum),e*dt*2.6)}if(o.t>o.end){o.Ms.forEach(M=>{fw.remove(M);/* 線的形狀大家共用，只丟自己的 */M.geometry.deleteAttribute('a');M.geometry.setIndex(null);M.geometry.dispose();M.material.dispose()});live.splice(live.indexOf(o),1)}}}
let held=0;
function tick(t){vol();requestAnimationFrame(tick);if(document.hidden)return;const raw=(t-last)/1000;last=t;if(raw<=0)return;const dt=Math.min(raw,job?.1:.05);if(mode==='draw'||mode==='load'||mode==='ready'){if((held+=raw)<.028)return;scene(Math.min(held,.1));held=0;last=t;cnt=slow=0;return}step(dt);draw();if(job)job.frame();
 /* 連續跟不上就先降解析度，再減少線 */
 if(clk>4&&raw<.3){cnt++;slow+=raw;if(cnt>=50){const a=slow/cnt;cnt=slow=0;if(a>(job?.045:.038)&&!(job&&pr<=1.15&&q<=.55))/* 省電模式只給 30 格，不算慢 */{if(pr>1.15){pr=Math.max(1.15,pr*.82);size()}else if(q>.55)q-=.15}}}}
/* ───── 手指：點＝放，滑＝轉頭 ───── */
const pt={on:0,id:null};let moved=0;const cv=$('c');let hinted=0;
const hide=()=>{if(!hinted){hinted=1;setTimeout(()=>$('hint').classList.add('off'),900)}};
cv.addEventListener('pointerdown',e=>{if(e.button)return;/* 第二根手指：直接再放一發 */if(mode!=='free')return;if(pt.on){shoot(e.clientX,e.clientY);return}Object.assign(pt,{on:1,id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),d:0});vy=vp=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
addEventListener('pointermove',e=>{if(!pt.on||e.pointerId!==pt.id)return;const dx=e.clientX-pt.x,dy=e.clientY-pt.y;pt.d=Math.max(pt.d,Math.hypot(e.clientX-pt.x0,e.clientY-pt.y0));if(pt.d<9)return;const k=2*lens.value.y/H,n=performance.now(),dt=Math.max(.008,(n-pt.t)/1000);moved=1;yaw-=dx*k;pitch+=dy*k;vy=clamp(-dx*k/dt,-1.6,1.6);vp=clamp(dy*k/dt,-1.2,1.2);pt.x=e.clientX;pt.y=e.clientY;pt.t=n});
addEventListener('pointerup',e=>{if(!pt.on||e.pointerId!==pt.id)return;pt.on=0;if(pt.d<9)shoot(e.clientX,e.clientY);else if(performance.now()-pt.t>90)vy=vp=0});
const drop=()=>{unhold();pt.on=0;vy=vp=0;if(document.hidden&&job)job.stop('剛剛切出去了，再按住一次重放')};addEventListener('pointercancel',e=>{if(e.pointerId===pt.id)drop()});addEventListener('blur',drop);
function shoot(x,y){if(job||mode!=='free')return;hide();idle=Math.max(idle,9);launch(dirAt(x,y),kind,Math.random()<.25?1.25:rn(1,.82))}
for(const n of['touchmove','gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>{if(e.cancelable&&!(e.target.closest&&e.target.closest('dialog')))e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{drop();last=performance.now();if(ac)document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
/* ───── 按鈕 ───── */
$('sh').onclick=()=>{if(job||!ok1())return;hide();grand()};$('eye').onclick=()=>{const o=document.body.classList.toggle('only');$('eye').textContent=o?'按鈕':'純看'};
/* ───── 設計我的煙火（2026-12-31 大熊）：先在島上的夜空把煙火畫好、祝福寫好 → 師傅裝煙火 → 家長自己按「放煙火」
   → 從草地往上看一般煙火 → 升空穿過去 → 自己畫的在面前炸開 → 祝福，整段錄成影片。場景圖是 GPT 出的（cny-art/fire-a～d） ───── */
const rs=$('rs'),wd=$('wd'),ov=$('ov'),OX=ov.getContext('2d'),plain=s=>[...s.replace(/[\u2764\u2661]/g,'♥').replace(/(?!♥)[\s\p{Extended_Pictographic}\u{1f1e6}-\u{1f3ff}\u200d\ufe0f\u20e3]/gu,'')].slice(0,6).join(''),one1=(s,n)=>[...s.replace(/[\r\n\t]+/g,' ').trim()].slice(0,n).join('');
const open=d=>{d.showModal?d.showModal():d.setAttribute('open','')},shut=d=>{d.close?d.open&&d.close():d.removeAttribute('open')};
const SF='"Noto Serif TC","Songti TC","Otto Play",serif',ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)},mx=(a,b,k)=>a+(b-a)*k;
let mode='',mt=0,hint1='';/* draw 畫圖、load 師傅裝煙火、ready 等人點火、fly 放煙火、free 自由放 */
let mAt=0;/* 剛換畫面的半秒不收，免得連點按到底下新出現的按鈕 */const ok1=()=>performance.now()-mAt>500;
const body=document.body,setMode=m=>{if(mode)body.classList.remove('m-'+mode);mode=m;mt=0;mAt=performance.now();body.classList.add('m-'+m);if(m==='free'||m==='fly')OX.clearRect(0,0,ov.width,ov.height);if(m==='draw')lay();if(m==='ready'){body.classList.toggle('gift',!!(O&&O.view));aim1();if(O&&!prep1)prep()}if(m==='draw')prep1=null};
const IM={};for(const k of['p','n','team','pets']){IM[k]=new Image();IM[k].src='cny-art/fire-'+k+'.webp?v=3'}/* p 黃昏、n 入夜 */
const good=k=>IM[k].complete&&IM[k].naturalWidth;
/* 場景圖蓋滿畫面，回傳「圖上的點 → 畫面上的點」 */
const plate=(x,k,vw,vh,z=1,dy=0,a=1)=>{const s=Math.max(vw/900,vh/1350)*z,w=900*s,h=1350*s,X=clamp(vw/2-w*.475,vw-w,0),Y=vh-h+(h-vh)*(z>1?.3:0)+dy;if(good(k)&&a>0){x.globalAlpha=a;x.drawImage(IM[k],X,Y,w,h);if(Y+h<vh){const g=x.createLinearGradient(0,Y+h-vh*.10,0,Y+h);g.addColorStop(0,'rgba(5,7,10,0)');g.addColorStop(1,'#05070a');x.fillStyle=g;x.fillRect(0,Y+h-vh*.10,vw,vh*.10+1);x.fillStyle='#05070a';x.fillRect(0,Y+h,vw,vh)}x.globalAlpha=1}return(u,v)=>[X+u*w,Y+v*h]};
/* 近一點的取景：草坡的稜線放在畫面高度 g 的地方 */
const shot=(vw,vh,k)=>{const z=mx(1.03,vw>vh?1.05:1.42,k),s=Math.max(vw/900,vh/1350)*z,h=1350*s;return[z,mx(0,vh*mx(.80,vw>vh?.50:.585,k)-(vh-h+(h-vh)*.3+.8035*h),k)]};
/* ── 畫圖 ── */
const PAL=[['金','#ffcf4a'],['橘','#ff9a3a'],['紅','#ff5a4a'],['粉紅','#ff7ac0'],['紫','#a77cff'],['藍','#35c8ff'],['綠','#4ee0a0'],['白','#fff0d8']];
let ink=0,st=[],undo=[],cur=null,cid=null,box={x:0,y:0,r:100,w:100,h:100},dc=document.createElement('canvas'),DX=dc.getContext('2d'),dirty=1;
const el=(cx,cy,a,b,s=0,e=6.4,n=40)=>{const p=[];for(let i=0;i<=n;i++){const t=s+(e-s)*i/n;p.push([cx+Math.cos(t)*a,cy+Math.sin(t)*b])}return p},
 ht=k=>[...Array(61)].map((_,i)=>{const t=i/60*6.2832;return[k*Math.pow(Math.sin(t),3),k*(.8125*Math.cos(t)-.3125*Math.cos(2*t)-.125*Math.cos(3*t)-.0625*Math.cos(4*t))+.08]}),five=f=>[...Array(5)].map((_,i)=>f(1.5708+i*1.25664));
const PRE=[['愛心',[[2,ht(.86)],[3,ht(.6)]]],['梅花',[...five(a=>[3,el(Math.cos(a)*.52,Math.sin(a)*.52,.34,.34,a-2.05,a+2.05)]),...five(a=>[0,[[Math.cos(a)*.14,Math.sin(a)*.14],[Math.cos(a)*.4,Math.sin(a)*.4]]]),[0,el(0,0,.1,.1)]]],
 ['金魚',[[2,el(-.25,0,.52,.36,.25,6.05)],[1,[[.24,.09],[.5,.42],[.78,.55],[.92,.5],[.8,.22],[.62,.02],[.82,-.2],[.9,-.5],[.74,-.54],[.48,-.4],[.24,-.09]]],[1,[[.3,.03],[.72,.36]]],[1,[[.3,-.03],[.72,-.36]]],[7,el(-.52,.08,.075,.075)],[0,el(-.28,0,.2,.27,-1.1,1.1)],[0,el(-.05,0,.2,.25,-1.1,1.1)],[1,[[-.38,.34],[-.24,.58],[.02,.54],[.06,.29]]],[1,[[-.3,-.34],[-.18,-.54],[-.04,-.32]]]]],
 ['小熊',[[1,el(0,-.08,.7,.62,1.57,7.95)],[1,el(-.55,.52,.25,.25,-.35,3.95)],[1,el(.55,.52,.25,.25,-.8,3.5)],[3,el(-.55,.52,.11,.11)],[3,el(.55,.52,.11,.11)],[7,el(0,-.3,.29,.2)],[7,el(-.27,.07,.06,.075)],[7,el(.27,.07,.06,.075)],[2,el(0,-.22,.075,.05)],[2,el(0,-.3,.1,.09,3.5,5.95)],[3,el(-.47,-.17,.085,.055)],[3,el(.47,-.17,.085,.055)]]]].map(([n,l])=>[n,l.map(([c,p])=>({c,p}))]);
/* 發光的筆畫 */
const glow=(x,S,X,Y,r,w)=>{x.lineCap=x.lineJoin='round';x.globalCompositeOperation='lighter';for(const[lw,a]of[[5,.10],[2.6,.22],[1,.95]])for(const k of S){if(!k.p.length)continue;x.globalAlpha=a;x.strokeStyle=PAL[k.c][1];x.lineWidth=w*lw;x.beginPath();k.p.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](X+u*r,Y-v*r));if(k.p.length<2)x.lineTo(X+k.p[0][0]*r+.1,Y-k.p[0][1]*r);x.stroke()}
 x.globalAlpha=.55;x.strokeStyle='#fffaf0';x.lineWidth=w*.34;for(const k of S){x.beginPath();k.p.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](X+u*r,Y-v*r));x.stroke()}x.globalAlpha=1;x.globalCompositeOperation='source-over'};
/* 12-31 大熊：畫的地方再大一點。整片天空都能畫，不再是正方形；r 是短邊的一半，座標超過 1 沒關係，送出前 read() 會收進來 */
const lay=()=>{const w=innerWidth,h=innerHeight;if(kb||!w||!h)return;const side=w>h&&h<=520,top=$('d0').getBoundingClientRect().bottom+6,bot=side?h-10:$('d1').getBoundingClientRect().top-8,bw=Math.min((side?w/2:w)-12,1200)/2,bh=Math.max(130,bot-top)/2;box={x:side?w/4+6:w/2,y:top+bh,r:Math.min(bw,bh),w:bw,h:bh};$('dq').style.cssText=`left:${box.x-bw}px;top:${box.y-bh}px;width:${bw*2}px;height:${bh*2}px`;dirty=1};
const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>40)undo.shift()},ui=()=>{$('du').disabled=!undo.length;$('dn').disabled=!st.length;$('dq').classList.toggle('has',!!st.length);dirty=1};
const at2=e=>[clamp((e.clientX-box.x)/box.r,-box.w/box.r,box.w/box.r),clamp((box.y-e.clientY)/box.r,-box.h/box.r,box.h/box.r)],total=()=>st.reduce((a,k)=>a+k.p.length,0);
$('dq').addEventListener('pointerdown',e=>{if(e.button||cid!==null||mode!=='draw')return;e.preventDefault();if(total()>1400){tip2('夠多了，按「好了」就能放');return}cid=e.pointerId;snap();cur={c:ink,p:[at2(e)]};st.push(cur);try{$('dq').setPointerCapture(cid)}catch(x){}ui()});
$('dq').addEventListener('pointermove',e=>{if(e.pointerId!==cid||!cur)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of L.length?L:[e]){const p=at2(q),l=cur.p[cur.p.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>.018&&cur.p.length<500)cur.p.push(p)}dirty=1});
const lift1=e=>{if(e.pointerId!==cid)return;cid=null;if(cur&&cur.p.length<2){const p=cur.p[0];cur.p=el(p[0],p[1],.03,.03,0,6.4,8)}cur=null;ui()};for(const n of['pointerup','pointercancel','lostpointercapture'])$('dq').addEventListener(n,lift1);
const tip2=s=>{$('dh').textContent=s};
PAL.forEach(([n,h],i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',h);b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',i===ink);b.onclick=()=>{ink=i;[...$('dcs').children].forEach((o,j)=>o.setAttribute('aria-pressed',j===i))};$('dcs').append(b)});
PRE.forEach(([n,l])=>{const b=document.createElement('button'),c=document.createElement('canvas');b.type='button';c.width=c.height=96;glow(c.getContext('2d'),l,48,48,38,2.6);b.append(c,n);b.onclick=()=>{snap();st=l.map(k=>({c:k.c,p:k.p.map(p=>p.slice())}));ui()};$('dp').append(b)});
$('du').onclick=()=>{if(!undo.length)return;st=JSON.parse(undo.pop());cur=null;cid=null;ui();if(!st.length)later()};$('dn').onclick=()=>{if(cid!==null||!st.length)return;kb=1;open(wd)};
/* ── 寫祝福 ── */
const SAY=[['大家','新的一年，平安健康，天天有笑聲。'],['長輩','新的一年，身體健康，吃得好、睡得好。'],['朋友','新的一年，忙歸忙，記得出來見面。'],['老師','謝謝老師這一年的照顧，新年快樂。'],['孩子','新的一年，開心長大，想畫什麼就畫什麼。']];
SAY.forEach(([n,s],i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',i===0);b.onclick=()=>{$('ms').value=s;[...$('sy').children].forEach(o=>o.setAttribute('aria-pressed',o===b))};$('sy').append(b)});$('ms').value=SAY[0][1];
$('wx').onclick=()=>shut(wd);
const read=()=>{const lo=[1,1],hi=[-1,-1];lo[0]=lo[1]=9;hi[0]=hi[1]=-9;st.forEach(k=>k.p.forEach(p=>{for(const i of[0,1]){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}}));const c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2],s=Math.min(8,1.9/Math.max(hi[0]-lo[0],hi[1]-lo[1],.1));return{st:st.map(k=>({c:k.c,p:k.p.map(p=>[(p[0]-c[0])*s,(p[1]-c[1])*s])})),w:plain($('tx').value)||'新年快樂',to:one1($('to').value,20),msg:one1($('ms').value,40)||SAY[0][1],by:one1($('by').value,16)}};
let O=null;
wd.querySelector('form').onsubmit=e=>{e.preventDefault();if(!st.length)return;document.activeElement&&document.activeElement.blur();O=read();try{localStorage.setItem('otto2-fire-me',JSON.stringify([$('to').value,$('ms').value,$('by').value]))}catch(x){}shut(wd);settle().then(()=>{spill();prep();setMode('load')})};
try{const v=JSON.parse(localStorage.getItem('otto2-fire-me')||'null');if(v){$('by').value=v[2]||''}}catch(e){}
/* 等鍵盤真的收完，畫面高度回來了才重算 */
const settle=()=>new Promise(k=>{const t0=Date.now(),w=()=>{if(innerHeight>=H-40||Date.now()-t0>1800){kb=0;size();if(mode==='draw')lay();k()}else setTimeout(w,120)};setTimeout(w,200)});
wd.addEventListener('close',()=>{if(mode==='draw')settle()});
$('gofree').onclick=()=>{if(!ok1()||mode!=='draw')return;setMode('free');idle=.3;later()};$('back1').onclick=()=>{if(job||!ok1())return;/* 大煙火放到一半也能走 */if(show){show=null;after.length=0;live.forEach(o=>{if(o.r)o.go=null});$('sh').disabled=false;$('sh').textContent='放一場大煙火'}setMode('draw')};$('skip').onclick=()=>{if(mode==='load'&&ok1())setMode('ready')};$('edit').onclick=()=>{if(mode==='ready'&&ok1())setMode('draw')};
/* ── 集氣點火：按住，紅線會沿著圓弧跑，碰到紅點時放開。越準，最後那發越大 ── */
const hold={on:0,v:0,t:0,tg:.78,id:null},VAL=t=>{const p=(t/1.9)%2;return p<1?p:2-p},aim1=()=>{hold.on=0;hold.v=hold.t=0;hold.id=null;hold.tg=rn(.90,.62);$('fire').style.transform='';$('fire').classList.remove('on')};
function gauge(x,dt){if(hold.on){hold.t+=dt;hold.v=VAL(hold.t)}else hold.v=Math.max(0,hold.v-dt*3);const b=$('fire').getBoundingClientRect(),X=0,Y=0,R=86,gk=$('fire').offsetWidth/128||1,A0=2.45,A1=6.97,at=v=>A0+(A1-A0)*v;if(hold.on)$('fire').style.transform=`scale(${(1-.2*hold.v).toFixed(3)})`;
 x.save();x.translate(b.left+b.width/2,b.top+b.height/2);x.scale(gk,gk);x.lineCap='round';x.strokeStyle='rgba(8,12,36,.72)';x.lineWidth=20;x.beginPath();x.arc(X,Y,R,A0,A1);x.stroke();x.strokeStyle='rgba(255,233,189,.30)';x.lineWidth=2;x.beginPath();x.arc(X,Y,R,A0,A1);x.stroke();
 x.strokeStyle='rgba(255,92,70,.38)';x.lineWidth=14;x.beginPath();x.arc(X,Y,R,at(hold.tg-.06),at(hold.tg+.06));x.stroke();const dX=X+Math.cos(at(hold.tg))*R,dY=Y+Math.sin(at(hold.tg))*R,pl=1+.18*Math.sin(sceneT*6);x.fillStyle='#ff4a3a';x.beginPath();x.arc(dX,dY,8*pl,0,7);x.fill();x.fillStyle='#ffe3d8';x.beginPath();x.arc(dX,dY,3,0,7);x.fill();
 if(hold.v>0){const g=x.createLinearGradient(X-R,Y,X+R,Y);g.addColorStop(0,'#ffcf6a');g.addColorStop(1,'#ff5a3a');x.strokeStyle=g;x.lineWidth=7;x.beginPath();x.arc(X,Y,R,A0,at(hold.v));x.stroke()}const a=at(hold.v);x.strokeStyle='#ff2e20';x.lineWidth=5;x.beginPath();x.moveTo(X+Math.cos(a)*(R-15),Y+Math.sin(a)*(R-15));x.lineTo(X+Math.cos(a)*(R+15),Y+Math.sin(a)*(R+15));x.stroke();x.restore()}
const press=id=>{if(mode!=='ready'||!O||job)return false;if(hold.on){if(performance.now()-hold.at<400||hold.v>0&&hold.t<8&&id!=='k'&&hold.id!=='k')return false;aim1()}hold.at=performance.now();hold.on=1;hold.t=0;hold.id=id;hint1='';$('fire').classList.add('on');whis(1.4);return true},
 letgo=()=>{if(!hold.on)return;const v=hold.v,d=Math.abs(v-hold.tg),s=hold.t<.25;aim1();if(s){hint1='要按住喔，紅線碰到紅點再放開';return}O.pw=d<=.06?1:d<=.13?.88:.76;O.say=d<=.06?'滿分！超大煙火':d<=.13?'差一點點，很大一發':'放出去了';make(O)};
$('fire').addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();if(press(e.pointerId))try{$('fire').setPointerCapture(e.pointerId)}catch(x){}});$('fire').addEventListener('pointerup',e=>{if(e.pointerId===hold.id)letgo()});for(const n of['pointercancel','lostpointercapture'])$('fire').addEventListener(n,e=>{if(hold.on&&e.pointerId===hold.id){aim1();hint1='再按一次，紅線碰到紅點就放開'}});
$('fire').addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press('k')}});$('fire').addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&hold.id==='k'){e.preventDefault();letgo()}});$('fire').addEventListener('click',e=>{/* 螢幕報讀只會送「點一下」 */if(e.detail===0&&!hold.on&&mode==='ready'&&O&&ok1()&&!job){O.pw=.88;O.say='';make(O)}});
/* 字型先抓好，放開才不會等 */
$('fire').addEventListener('blur',()=>{if(hold.on&&hold.id==='k'){aim1();hint1='再按一次，紅線碰到紅點就放開'}});
const unhold=()=>{if(hold.on){aim1();hint1='再按一次，紅線碰到紅點就放開'}};
let prep1=null;const prep=()=>{const o=O,s=o.w+o.to+o.msg+o.by+'給送你敬上福老師們一起祝福快樂新年2027滿分超大煙火差一點很發放出去了這是我為你畫的百島春燈・Otto2 ARTCLUB藝術工作室';prep1=Promise.race([Promise.all([...(document.fonts?[document.fonts.load('600 38px "Noto Serif TC"',s),document.fonts.load('108px "Otto Play"',o.w)]:[]),IM.n.decode?IM.n.decode():0,IM.team.decode?IM.team.decode().catch(()=>{}):0,IM.pets.decode?IM.pets.decode().catch(()=>{}):0,deco()]).catch(()=>{}),new Promise(k=>setTimeout(k,2500))])};
/* ── 島上的場景（畫圖、裝煙火、等點火都在這裡畫；放煙火時煙火引擎接手） ── */
let sc=1;const ovs=()=>{const p=Math.min(devicePixelRatio||1,2),w=Math.round(innerWidth*p),h=Math.round(innerHeight*p);if(ov.width!==w||ov.height!==h){ov.width=w;ov.height=h}sc=p};
const rs1=(i,t)=>{const v=Math.sin(i*91.7+t*13.1)*43758.5;return v-Math.floor(v)};
/* 火星 */
const embers=(x,X,Y,s,t,n=26)=>{x.globalCompositeOperation='lighter';const G=x.createRadialGradient(X,Y,0,X,Y,s);G.addColorStop(0,'rgba(255,226,150,.95)');G.addColorStop(.12,'rgba(255,150,50,.55)');G.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=G;x.fillRect(X-s,Y-s,s*2,s*2);const f=Math.floor(t*24);x.lineCap='round';for(let i=0;i<n;i++){const a=-Math.PI*rs1(i,f),l=s*(.1+.5*rs1(i+50,f));x.strokeStyle=i%3?'#ffb24a':'#fff0c0';x.lineWidth=s*.014;x.beginPath();x.moveTo(X+Math.cos(a)*l*.55,Y+Math.sin(a)*l*.55);x.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}x.globalCompositeOperation='source-over'};
const ink1=()=>{if(dirty){dirty=0;const n=Math.round(box.r*2*sc);dc.width=Math.round(box.w*2*sc);dc.height=Math.round(box.h*2*sc);glow(DX,st,dc.width/2,dc.height/2,n/2,n*.009)}};
/* ── 師傅：只有剪影，邊邊被天光打出一圈亮。腳踩在地上才往前走，不會滑 ── */
const TX=.623*900,GY=.8035*1350,TTOP=.7245*1350,K1=.56;
const ik=(a,b,l1,l2,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(Math.hypot(dx,dy),l1+l2-.5)||1,A=Math.atan2(dy,dx),n=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[[a[0]+Math.cos(A+n*s)*l1,a[1]+Math.sin(A+n*s)*l1],[a[0]+Math.cos(A)*d,a[1]+Math.sin(A)*d]]};
function man(x,o){const k=K1,hip=[o.x,o.hy],sh=[hip[0]+Math.sin(o.ln)*98*k,hip[1]-Math.cos(o.ln)*98*k],limb=(p,w)=>{x.beginPath();const L=[],R=[];p.forEach((a,i)=>{const b=p[Math.min(i+1,p.length-1)],c=p[Math.max(i-1,0)],A=Math.atan2(b[1]-c[1],b[0]-c[0])+1.5708;L.push([a[0]+Math.cos(A)*w[i],a[1]+Math.sin(A)*w[i]]);R.unshift([a[0]-Math.cos(A)*w[i],a[1]-Math.sin(A)*w[i]])});[...L,...R].forEach((q2,i)=>x[i?'lineTo':'moveTo'](...q2));x.closePath();x.fill();p.forEach((a,i)=>{x.beginPath();x.arc(a[0],a[1],w[i],0,7);x.fill()})};
 for(const f of[o.f2,o.f1]){const[n,e]=ik(hip,[f[0],f[1]-9*k],80*k,80*k,-1);limb([hip,n,e],[17*k,11.5*k,7*k]);x.beginPath();x.ellipse(f[0]+8*k,f[1]-5*k+(f[2]||0),18*k,6.5*k,f[2]?-.25:0,0,7);x.fill()}
 const nx=Math.cos(o.ln),ny=Math.sin(o.ln),P=(a,b)=>[mx(hip[0],sh[0],b)+nx*a*k,mx(hip[1],sh[1],b)+ny*a*k],Q=[P(-21,-.42),P(-19,.02),P(-18,.35),P(-24,.8),P(-17,1.05),P(0,1.12),P(15,1.04),P(22,.76),P(16,.35),P(18,.02),P(24,-.40)];x.beginPath();x.moveTo(...Q[0]);for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.lineTo(...Q[10]);x.closePath();x.fill();
 for(const h of[o.h2,o.h1]){const s=[sh[0]+nx*(h===o.h1?5:-6)*k,sh[1]+11*k],[n,e]=ik(s,h,55*k,54*k,1);limb([s,n,e],[11.5*k,8.5*k,5.5*k]);x.beginPath();x.arc(e[0],e[1],7*k,0,7);x.fill()}
 const h1=[sh[0]+Math.sin(o.ln+o.hd)*39*k,sh[1]-Math.cos(o.ln+o.hd)*39*k];limb([sh,h1],[9*k,8*k]);x.save();x.translate(...h1);x.rotate(o.ln*.6+o.hd);x.beginPath();x.ellipse(0,0,19*k,23*k,0,0,7);x.fill();x.beginPath();x.moveTo(16*k,-3*k);x.lineTo(23*k,4*k);x.lineTo(16*k,9*k);x.fill();/* 斗笠 */x.beginPath();x.moveTo(-40*k,-7*k);x.quadraticCurveTo(-14*k,-22*k,0,-39*k);x.quadraticCurveTo(14*k,-22*k,40*k,-7*k);x.quadraticCurveTo(0,-1*k,-40*k,-7*k);x.fill();x.restore()}
const orb=(x,X,Y,r,a,t)=>{if(a<=0)return;x.globalCompositeOperation='lighter';for(const[R,c]of[[r*6,`rgba(255,150,60,${.34*a})`],[r*2.6,`rgba(255,200,110,${.6*a})`]]){const G=x.createRadialGradient(X,Y,0,X,Y,R);G.addColorStop(0,c);G.addColorStop(1,'rgba(255,110,30,0)');x.fillStyle=G;x.fillRect(X-R,Y-R,R*2,R*2)}x.fillStyle=`rgba(255,246,222,${a})`;x.beginPath();x.arc(X,Y,r*.62,0,7);x.fill();
 const cs=O?[...new Set(O.st.map(k=>PAL[k.c][1]))]:['#ffcf4a'];for(let i=0;i<30;i++){const b=i*2.4+t*(1.4+i%3*.5),e=Math.sin(i*1.7+t*1.1),R=r*(.75+.3*Math.sin(i*5.1+t*3));x.fillStyle=cs[i%cs.length];x.globalAlpha=a*(.45+.55*Math.abs(Math.sin(i+t*6)));x.beginPath();x.arc(X+Math.cos(b)*R*Math.sqrt(1-e*e),Y+e*R,r*.10,0,7);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over'};
const LW=1.9,L0=.300*900,L1=.560*900,TL={A:2.1,W:4.7,D:6.0,C:7.1};
/* t 裝煙火的秒數、day 1 黃昏 0 夜、ch 集氣 0～1。P 是圖上的點 → 畫面 */
function crew(x,P,t,day,ch,look=0){const[a0,b0]=P(0,0),[a1]=P(1,0),s=(a1-a0)/900,T1=sceneT;x.save();x.translate(a0,b0);x.scale(s,s);
 const w=ss((t-TL.A)/(TL.W-TL.A)),dist=(L1-L0)*w,X=L0+dist,Cy=150*K1,g=j=>{const u=dist/Cy+j*.5+.2,c=Math.floor(u),p=u-c,q1=p<.62?0:ss((p-.62)/.38);return[L0+Cy*(c-j*.5-.2+q1)+Cy*.31,GY+2-(p>.62?Math.sin((p-.62)/.38*3.14)*13*K1:0),0]},walk=w>0&&w<1,
  up=ss((t-TL.W)/.55),dn=ss((t-TL.W-.55)/.7),kn=ss((t-TL.D)/.9),br=Math.sin(T1*1.6)*1.4*K1,bob=walk?Math.abs(Math.sin((dist/Cy+.2)*6.283))*4*K1:0;
 const f1=walk?g(0):[X+17*K1+kn*16,GY+2],f2=walk?g(1):[X-15*K1-kn*20,GY+2],hy=GY-164*K1+bob+br*.4+kn*62*K1,ln=.03+w*(1-w)*.28+up*.10*(1-kn)+dn*(1-kn)*.12+kn*.30-look*.42;
 const bx=mx(mx(X+44*K1,TX,up),TX,dn),by=mx(mx(GY-215*K1+br-bob,TTOP-30,up),TTOP+16,dn),lit=t<=0?0:ss((t-.9)/1.0)*(1-ss((t-TL.W-1.05)/.25));
 const rest=j=>[X+(j?-20:24)*K1,GY-150*K1+br+kn*40*K1],held=j=>[bx+(j?-13:9)*K1,by+(j?17:-15)*K1],fz=[TX-46,GY-15],fr=ss((t-TL.W-1.0)/.4),h1=[mx(held(0)[0],mx(rest(0)[0],fz[0],kn),fr),mx(held(0)[1],mx(rest(0)[1],fz[1],kn),fr)],h2=[mx(held(1)[0],mx(rest(1)[0],X+22*K1,kn),fr),mx(held(1)[1],mx(rest(1)[1],GY-88*K1,kn),fr)];
 const o={x:X,hy,ln,hd:-.04+dn*.25*(1-kn)+kn*.20-look*.85-(t<TL.A?ss(t/.6)*.28*(1-ss((t-1.3)/.6)):0),f1,f2,h1,h2};
 x.fillStyle=`rgba(${[0,1,2].map(i=>Math.round(mx([96,122,190][i],[255,176,92][i],Math.max(day,clamp(ch*1.2,0,1),lit*.7)))).join()},${.6+.25*day})`;for(const[u,v]of day>.5?[[1.2,-.7],[-1.1,-.7]]:[[1.3,-.5]]){x.save();x.translate(u,v);man(x,o);x.restore()}x.fillStyle=day>.5?'#0b0709':'#05060d';man(x,o);
 if(t>0||mode==='draw'){/* 還沒接到火星時，手上是一顆暗的空球 */if(dn<1){x.save();x.beginPath();x.rect(0,0,900,dn>0?TTOP+2:1350);x.clip();x.fillStyle=`rgba(255,180,100,${.5*day+.2})`;x.beginPath();x.arc(bx,by,17.5*K1*1.5,0,7);x.fill();x.fillStyle='#150d0c';x.beginPath();x.arc(bx,by+.6,16.5*K1*1.5,0,7);x.fill();orb(x,bx,by,15,lit,T1);x.restore()}}
 /* 筒口的光 */const m1=ss((t-TL.W-.95)/.3);if(m1>0){const R=70+ch*150,A=(.30+.16*Math.sin(T1*5)+ch*.5)*m1;x.globalCompositeOperation='lighter';const G=x.createRadialGradient(TX,TTOP,0,TX,TTOP,R);G.addColorStop(0,`rgba(255,196,110,${clamp(A,0,1)})`);G.addColorStop(1,'rgba(255,110,30,0)');x.fillStyle=G;x.fillRect(TX-R,TTOP-R,R*2,R*2);x.globalCompositeOperation='source-over'}
 if(kn>.4){if(ch>0)embers(x,TX-34+ch*14,GY-14-ch*8,46+ch*120,T1,14+ch*40|0);else{const R=15*(1+.2*Math.sin(T1*8));x.globalCompositeOperation='lighter';const G=x.createRadialGradient(fz[0]+6,fz[1],0,fz[0]+6,fz[1],R);G.addColorStop(0,'rgba(255,170,90,.95)');G.addColorStop(1,'rgba(255,70,10,0)');x.fillStyle=G;x.fillRect(fz[0]+6-R,fz[1]-R,R*2,R*2);x.globalCompositeOperation='source-over'}}
 x.restore();return{ball:()=>[a0+bx*s,b0+by*s]}}
/* 畫好的線條散成火星，飄下來聚成一顆煙火 */
let ptsS=[];const spill=()=>{ptsS=[];if(!O)return;const all=[];st.forEach(k=>k.p.forEach((p,i)=>{all.push([p[0],p[1],k.c]);const n=k.p[i+1];if(n&&Math.hypot(n[0]-p[0],n[1]-p[1])>.06)for(let j=1;j<4;j++)all.push([mx(p[0],n[0],j/4),mx(p[1],n[1],j/4),k.c])}));const e=Math.max(1,all.length/420);for(let i=0;i<all.length;i+=e){const a=all[i|0];ptsS.push([a[0],a[1],a[2],rn(),rn(1,-1),rn(1,-1)])}};
let sceneT=0;
$('sndon').onclick=()=>{const b=$('cnyMu');if(b&&!heard())b.click();wake()};
function scene(dt){mt+=dt;if($('sndon').hidden!==heard())$('sndon').hidden=heard();sceneT+=dt;ovs();const x=OX,vw=innerWidth,vh=innerHeight;x.setTransform(sc,0,0,sc,0,0);x.fillStyle='#04060f';x.fillRect(0,0,vw,vh);
 if(mode==='draw'){const cy=Math.min(vh*.09,Math.max(0,vh-$('d1').getBoundingClientRect().top-vh*.2));{const P=plate(x,'p',vw,vh,1.03+.012*Math.sin(sceneT*.25),-cy);crew(x,P,0,1,0)}const g=x.createLinearGradient(0,0,0,vh);g.addColorStop(0,'rgba(4,8,30,.62)');g.addColorStop(.5,'rgba(4,8,30,.42)');g.addColorStop(.72,'rgba(4,6,18,.45)');g.addColorStop(1,'rgba(4,5,12,.96)');x.fillStyle=g;x.fillRect(0,0,vw,vh);
  ink1();x.globalCompositeOperation='lighter';x.drawImage(dc,box.x-box.w,box.y-box.h,box.w*2,box.h*2);
  const f=Math.floor(sceneT*12);for(let i=0;i<Math.min(46,st.length*14);i++){const k=st[rs1(i,f)*st.length|0],p=k&&k.p[rs1(i+9,f)*k.p.length|0];if(!p)continue;const q=rs1(i+3,f),X=box.x+p[0]*box.r+(q-.5)*9,Y=box.y-p[1]*box.r+rs1(i+5,f)*14;x.fillStyle=q>.5?'#fff4d8':PAL[k.c][1];x.globalAlpha=.9*rs1(i+7,f);x.beginPath();x.arc(X,Y,.6+1.1*q,0,7);x.fill()}
  if(cur&&cur.p.length){const p=cur.p[cur.p.length-1];x.globalAlpha=1;embers(x,box.x+p[0]*box.r,box.y-p[1]*box.r,46,sceneT,16)}x.globalAlpha=1;x.globalCompositeOperation='source-over';return}
 /* 裝煙火：線條散成火星 → 聚到師傅手上 → 走過去 → 放進筒 → 蹲下等你點火 */
 const rdy=mode==='ready',t=rdy?99:mt,day=1-ss((t-1.7)/3.4),[zz,zy]=shot(vw,vh,rdy?1+.10*hold.v:ss((t-.2)/2.6)),shk=rdy?hold.v*2.4:0,dx=shk*Math.sin(sceneT*61),dy=shk*Math.cos(sceneT*53);x.save();x.translate(dx,dy);let P=plate(x,'p',vw,vh,zz,zy,day>0?1:0);if(day<1)P=plate(x,'n',vw,vh,zz,zy,1-day);const M=crew(x,P,t,day,hold.v);x.restore();
 if(!rdy&&t<2.2){const[bX,bY]=M.ball();x.globalCompositeOperation='lighter';if(t<.5){ink1();x.globalAlpha=1-ss(t/.5);x.drawImage(dc,box.x-box.w,box.y-box.h,box.w*2,box.h*2);x.globalAlpha=1}
  for(const p of ptsS){const d=p[3]*.55,u=clamp((t-.1-d)/1.35,0,1);if(u>=1)continue;const e=u*u*(3-2*u),x0=box.x+p[0]*box.r,y0=box.y-p[1]*box.r,q1=Math.sin(e*3.14),X=mx(x0,bX,e*e)+q1*p[4]*vw*.10+Math.sin(t*5+p[3]*20)*4*q1,Y=mx(y0,bY,e)+q1*p[5]*vh*.03,r=(1.1+p[3]*1.3)*(1-.4*e);x.globalAlpha=clamp((t+.05)/.3,0,1)*(.6+.4*Math.sin(t*22+p[3]*40));x.fillStyle=PAL[p[2]][1];x.beginPath();x.arc(X,Y,r*1.9,0,7);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(X,Y,r*.7,0,7);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 const s1=t<TL.A?'你畫的線條，變成一顆煙火':t<TL.W?'師傅拿去裝了':t<TL.D+.3?'放進筒裡':rdy?hint1||'按住，紅線碰到紅點就放開':'接上引線',G=x.createLinearGradient(0,0,0,vh*.3);G.addColorStop(0,'rgba(2,4,14,.6)');G.addColorStop(1,'rgba(2,4,14,0)');x.fillStyle=G;x.fillRect(0,0,vw,vh*.3);if($('ld').textContent!==s1)$('ld').textContent=s1;
 if(rdy)gauge(x,dt);else if(mt>TL.C)setMode('ready')}
const UA=navigator.userAgent,inLine=/\bLine\//i.test(UA),inApp=inLine||/FBAN|FBAV|Instagram|MicroMessenger/i.test(UA),mob=/Android|iPhone|iPad|iPod/i.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1;
let last1=null,url1='',ending=0,ny=0;const busyJ=()=>!!(job||ending||rs.open||wd.open||$('vd').open||$('bd').open||mode==='load'||mode==='ready'||mode==='draw'&&st.length),later=()=>{if(ny&&!busyJ()){ny=0;show=null;if(mode!=='free')setMode('free');grand()}};for(const d of[rs,$('vd'),$('bd')])d.addEventListener('close',()=>{mAt=performance.now();setTimeout(()=>{if(ny&&mode==='ready'&&!job&&!ending&&!rs.open&&!$('vd').open&&!$('bd').open){ny=0;setMode('free');grand()}else later()},400)});
/* 成品先放在手機裡，換頁登入回來還在 */
const idb=(m,f)=>new Promise((ok,no)=>{const q=indexedDB.open('otto2-fire',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=no;q.onsuccess=()=>{try{const t=q.result.transaction('k',m),a=f(t.objectStore('k'));t.oncomplete=()=>{q.result.close();ok(a&&a.result)};t.onerror=t.onabort=no}catch(e){no(e)}}}),keep1=v=>idb('readwrite',k=>k.put(v,'last')).catch(()=>{}),back1=()=>Promise.race([idb('readonly',k=>k.get('last')),new Promise(k=>setTimeout(k,2500))]).then(v=>v&&v.img&&Date.now()-v.at<36e5?v:null).catch(()=>null);
/* 疊在煙火上面的東西：場景、開頭的名字、最後的賀卡。手機畫面跟影片用同一套，寬都當 720 */
const wrap=(x,s,w)=>{const W1=v=>x.measureText(v).width,n=Math.ceil(W1(s)/w),even=W1(s)/n*.86,L=[];let l='';const h=s.match(/[A-Za-z0-9'’-]{1,16}|[\s\S]/gu)||[];for(let i=0;i<h.length;i++){const c=h[i];if(l&&W1(l+c)>w&&!/[，。、！？；：,.!?」）)]/.test(c)){L.push(l);l=''}l+=c;/* 盡量在標點後面換行，兩行差不多長 */if(n>1&&i<h.length-2&&/[，。！？；,!?]/.test(c)&&W1(l)>=even){L.push(l);l=''}}if(l)L.push(l);return L.map(v=>v.trim())};
const Tme=10.4,Tst=12.75,Tbig=16.1,T27=18.6,Tw=19.6,Tc=21,Tend=29.2;
/* 祝福卡（12-31 大熊：結尾太空虛、沒有誠意）：灑金和紙，五位老師公仔從下面一起推上來。
   公仔圖 cny-art/fire-team.webp 是 cny-folk 的立體檔先拍好的：一排一位、四格從放下手到舉高 */
const PC=new WeakMap(),paper=o=>{let P=PC.get(o);if(P)return P;const k=1.5,w=588,c=document.createElement('canvas'),x=c.getContext('2d'),box=(a,b,d,e,q)=>{x.beginPath();x.roundRect?x.roundRect(a,b,d,e,q):x.rect(a,b,d,e)};x.font=`600 38px ${SF}`;
 const L=wrap(x,o.msg,490).slice(0,4),h=30+122+L.length*58+(o.by?56:14)+92;c.width=w*k;c.height=h*k;x.scale(k,k);x.textBaseline='middle';x.textAlign='center';
 const T=30,H=h-T;const g=x.createLinearGradient(0,T,0,h);g.addColorStop(0,'#fffaf0');g.addColorStop(.6,'#fbeed3');g.addColorStop(1,'#f1d9ab');x.fillStyle=g;box(2,T,w-4,H-2,20);x.fill();x.save();x.clip();
 let z=7;const R1=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<130;i++){const a=R1()*w,b=T+R1()*H,q=1+R1()*R1()*7,m=Math.min(1,Math.abs(a/w-.5)*2.2);x.fillStyle=`rgba(${205+R1()*30|0},${155+R1()*25|0},60,${(.16+.4*R1())*m})`;x.save();x.translate(a,b);x.rotate(R1()*3);x.fillRect(-q/2,-q/3,q,q*.66);x.restore()}
 /* 兩枝梅花 */const mei=(X,Y,s,c1)=>{x.fillStyle=c1;for(let i=0;i<5;i++){const a=i*1.2566-1.57;x.beginPath();x.arc(X+Math.cos(a)*s*.62,Y+Math.sin(a)*s*.62,s*.52,0,7);x.fill()}x.fillStyle='#f6c757';x.beginPath();x.arc(X,Y,s*.3,0,7);x.fill()};
 for(const d of[1,-1]){x.save();if(d<0){x.translate(w,0);x.scale(-1,1)}x.strokeStyle='#7a4a34';x.lineCap='round';x.lineWidth=5;x.beginPath();x.moveTo(-6,T+100);x.quadraticCurveTo(34,T+72,52,T+26);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(30,T+66);x.quadraticCurveTo(62,T+62,84,T+44);x.stroke();mei(52,T+30,17,'#d9384a');mei(86,T+44,13,'#ef7f86');mei(26,T+76,14,'#ef7f86');mei(66,T+62,7,'#d9384a');x.restore()}x.restore();
 x.strokeStyle='#c0392b';x.lineWidth=4;box(4,T+2,w-8,H-6,18);x.stroke();x.strokeStyle='#cf9f45';x.lineWidth=1.6;box(13,T+11,w-26,H-24,12);x.stroke();
 /* 上面的紅籤 */const q=x.createLinearGradient(0,0,0,60);q.addColorStop(0,'#d8402f');q.addColorStop(1,'#a51f1a');x.fillStyle=q;box(w/2-134,2,268,58,29);x.fill();x.strokeStyle='#f0c668';x.lineWidth=2.4;box(w/2-130,6,260,50,25);x.stroke();x.fillStyle='#ffe9b8';x.font=`600 30px ${SF}`;x.fillText('2027 新年快樂',w/2,32,236);
 x.fillStyle='#b02a20';x.font=`600 34px ${SF}`;x.fillText(o.to?'給 '+o.to:'送給你',w/2,T+76,w-230);x.fillStyle='#3d2015';x.font=`600 38px ${SF}`;L.forEach((v,i)=>x.fillText(v,w/2,T+140+i*58,w-70));
 if(o.by){const Y=T+140+L.length*58;x.textAlign='right';x.fillStyle='#7c3a24';x.font=`600 29px ${SF}`;x.fillText(o.by+' 敬上',w-104,Y+4,w-330);x.save();x.translate(w-64,Y+2);x.rotate(-.07);x.fillStyle='#c0291f';box(-23,-23,46,46,7);x.fill();x.textAlign='center';x.fillStyle='#fff3dc';x.font=`600 32px ${SF}`;x.fillText('福',0,1);x.restore()}
 P={c,w,h};PC.set(o,P);return P};
const backO=(v,k=1.7)=>{v=clamp(v,0,1)-1;return 1+(k+1)*v*v*v+k*v*v};
/* 一位老師：平面圖（12-31 大熊給 GPT 的羊年老師圖，再請 GPT 畫成半身），下緣中間在 (X,Y)、寬高 z、歪 a 度 */
const team=(x,i,X,Y,z,a,flip)=>{const m=IM.team,h=m.naturalHeight;x.save();x.translate(X,Y);x.rotate(a);if(flip)x.scale(-1,1);x.drawImage(m,i*h+1,0,h-2,h,-z/2,-z,z,z);x.restore()};
/* 鼠鼠四隻和青蛙：0 灰米、1 金黃、2 黑長毛、3 棕白、4 青蛙。一隻一隻跳出來，之後輪流蹦一下 */
const pal1=(x,i,X,Y,z,a,u,t0,still)=>{const m=IM.pets;if(!good('pets')||!still&&u<=t0)return;const h=m.naturalHeight,e=still?1:backO((u-t0)/.45,2.2),v=still?0:Math.pow(Math.max(0,Math.sin(u*2.1+i*1.7)),8)*z*.13;x.save();x.translate(X,Y-v);x.rotate(a);x.scale(e,e);x.drawImage(m,i*h+1,0,h-2,h,-z/2,-z,z,z);x.restore()};
/* u：卡片出現後幾秒。兩位在下面半身往上推，一位從左邊歪著探進來揮手，兩位趴在卡片上緣探頭，不要排一排 */
const card=(x,vw,vh,o,u,still)=>{if(u<=0)return;const P=paper(o),cx=vw/2,ok1=good('team'),up=1-Math.pow(1-clamp(u/.95,0,1),3),b=still?1:backO((u-1.05)/.5,2.4)*(u>1.05?1:0),v=u>2.6&&!still?Math.pow(Math.max(0,Math.sin((u-2.6)*2.618)),6):0,lift=still?1:b-v*.35,
 off=(1-up)*(P.h+300),cb=vh-70-lift*50+off,ct=cb-P.h+30,sw=(q,k)=>still?0:Math.sin(u*q+k),side=()=>{const e=still?1:backO((u-1.45)/.6,1.3);if(ok1&&(still||u>1.45))team(x,3,vw<800?cx-322-(1-e)*200:cx-326+(1-e)*230,vw<800?cb+6:cb-70,196,(vw<800?.36:-.10)+sw(2.3,1.5)*.04,vw<800)};x.save();
 let g=x.createLinearGradient(0,vh-300,0,vh);g.addColorStop(0,'rgba(8,10,34,0)');g.addColorStop(1,'rgba(8,10,34,.9)');x.globalAlpha=up;x.fillStyle=g;x.fillRect(0,vh-300,vw,300);x.globalAlpha=1;
 /* 寬螢幕沒有邊可以躲，從卡片後面探出來 */if(vw>=800)side();
 x.save();x.translate(cx,cb);x.rotate(still?-.012:-.012+Math.sin(u*2.618)*.008);x.shadowColor='rgba(255,196,96,.55)';x.shadowBlur=still?40:0;x.drawImage(P.c,-P.w/2,-P.h,P.w,P.h);x.shadowBlur=0;
 /* 趴在卡片上緣：手指勾在紙上，往上冒的時候身體被卡片擋住 */if(ok1){const T=-P.h+30,peek=(i,t0,X,z,w,k)=>{if(!still&&u<=t0)return;const e=still?1:backO((u-t0)/.55);x.save();x.beginPath();x.rect(X-z,T-z*1.6,z*2,z*1.6+z*.042);x.clip();team(x,i,X,T+z*.040+(1-e)*z*1.1+sw(2.4,k)*1.5,z,sw(2.1,k)*.015);x.restore()};peek(2,1.75,204,158,0,1);peek(4,2.1,-206,152,0,2.4)}
 pal1(x,1,0,-P.h+13,98,.012,u,2.5,still);x.restore();
 if(ok1){if(vw<800)side();const y0=vh+14+(1-up)*300-(lift-1)*30;team(x,0,cx+166,y0+sw(5.2,1)*2.5,204,.07+sw(2.6,.5)*.012);team(x,1,cx-62,y0+sw(5.2,0)*2.5,226,-.04+sw(2.6,0)*.012)}
 g=x.createLinearGradient(0,vh-74,0,vh);g.addColorStop(0,'rgba(8,10,34,0)');g.addColorStop(.5,'rgba(8,10,34,.80)');g.addColorStop(1,'rgba(8,10,34,.95)');x.globalAlpha=up;x.fillStyle=g;x.fillRect(0,vh-74,vw,74);x.globalAlpha=1;pal1(x,0,cx+306,cb-44,108,-.16,u,2.75,still);pal1(x,2,cx-218,vh-42,122,.05,u,2.9,still);pal1(x,3,cx+296,vh-42,120,-.05,u,3.05,still);pal1(x,4,cx+56,vh-42,82,0,u,3.2,still);x.globalAlpha=up;
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#f6d998';x.font=`600 23px ${SF}`;x.fillText('Otto2 ARTCLUB藝術工作室　老師們一起祝福你',cx,vh-24,vw-50);x.restore()};
function over(x,vw,vh,t,o,still){
 if(still){card(x,vw,vh,o,9,1);return}
 if(t<1.9){/* 放開的那一刻：筒口一閃，鏡頭跟著煙火往上衝，草地往下退 */const u=Math.pow(clamp((t-.12)/1.5,0,1),1.7),a=1-ss((t-.45)/1.1),[z0,y0]=shot(vw,vh,1),P=plate(x,'n',vw,vh,z0,y0+u*vh*1.25,a);if(a>.02){x.globalAlpha=a;const[X,Y]=P(.623,.7245);crew(x,P,99,0,1-ss(t/.5),ss(t/.5));x.globalAlpha=1;x.globalCompositeOperation='lighter';const b=Math.exp(-t*4.2),r=vh*.62,G=x.createRadialGradient(X,Y,0,X,Y,r);G.addColorStop(0,`rgba(255,240,200,${b})`);G.addColorStop(.25,`rgba(255,160,70,${b*.6})`);G.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=G;x.fillRect(0,0,vw,vh);x.globalCompositeOperation='source-over';
   for(let i=0;i<9;i++){const k=i/9,r2=vh*(.02+t*.05)*(.6+k*.8),A=.18*Math.exp(-t*1.3)*a,u2=X+Math.sin(i*2.4)*vw*.03*(1+t),v2=Y-vh*(t*.05*k*2.4+k*.05),g=x.createRadialGradient(u2,v2,0,u2,v2,r2);g.addColorStop(0,`rgba(210,175,165,${A})`);g.addColorStop(1,'rgba(150,130,170,0)');x.fillStyle=g;x.fillRect(u2-r2,v2-r2,r2*2,r2*2)}}
  /* 火箭一直在畫面裡，鏡頭追著它 */const X0=P(.623,0)[0],k=ss(t/.9),X=mx(X0,vw*.5,k),Y=mx(P(0,.72)[1]-u*vh*1.25,vh*.40,ss(t/.55)),A=1-ss((t-1.35)/.5);if(A>0){x.globalAlpha=A;const g=x.createLinearGradient(0,Y,0,Y+vh*.34);g.addColorStop(0,'#fff6dc');g.addColorStop(.12,'rgba(255,200,100,.85)');g.addColorStop(1,'rgba(255,120,30,0)');x.strokeStyle=g;x.lineCap='round';x.lineWidth=vw*.008;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(mx(X0,X,.7),Y+vh*.16,mx(X0,X,.45),Y+vh*.34*Math.min(1,t*3));x.stroke();embers(x,X,Y,vh*.05,t,18);x.globalAlpha=1}
  if(o.say&&t<1.7){x.globalAlpha=clamp(t/.12,0,1)*(1-ss((t-1.2)/.5));x.textAlign='center';x.textBaseline='middle';x.font=`600 ${46*(1+.25*Math.exp(-t*9))}px ${SF}`;x.shadowColor='rgba(2,4,20,.9)';x.shadowBlur=16;x.fillStyle=o.pw===1?'#ffd36a':'#fff3dc';x.fillText(o.say,vw/2,vh*.27,vw-80);x.shadowBlur=0;x.globalAlpha=1}}
 const a=clamp((t-1.7)/.5,0,1)*clamp((5.2-t)/.7,0,1);if(a>0){x.globalAlpha=a;x.textAlign='center';x.textBaseline='middle';x.shadowColor='rgba(2,4,20,.9)';x.shadowBlur=16;x.fillStyle='#ffe9bd';x.font=`600 50px ${SF}`;x.fillText(o.to?'給 '+o.to:'送給你',vw/2,vh*.115,vw-90);x.fillStyle='#fff3dc';x.font=`600 26px ${SF}`;x.fillText(o.ours?'老師們為你畫的煙火':'這是我為你畫的煙火',vw/2,vh*.115+58,vw-90);x.shadowBlur=0;x.globalAlpha=1}
 card(x,vw,vh,o,t-Tc)}
const grab=(x,w,h,o,t,still)=>{const c=R.domElement,cw=c.width,ch=c.height;let sx=0,sy=0,sw=cw,sh=cw*16/9;if(sh>ch){sh=ch;sw=ch*9/16;sx=(cw-sw)/2}else sy=(ch-sh)*.35;if(still){/* 紀念圖：上面大字「2027 新年快樂」、中間自己畫的煙火、下面祝福卡，三樣都要看得到（12-31 大熊）。背景用同一片夜空糊開鋪滿 */
  const b=document.createElement('canvas');b.width=9;b.height=16;b.getContext('2d').drawImage(c,sx,sy,sw,sh,0,0,9,16);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(b,0,0,w,h);x.fillStyle='rgba(8,10,34,.12)';x.fillRect(0,0,w,h);
  const q1=.80,W2=Math.round(w*q1),H2=Math.round(h*q1),m=document.createElement('canvas');m.width=W2;m.height=H2;const y=m.getContext('2d');y.drawImage(c,sx,sy,sw,sh,0,0,W2,H2);y.globalCompositeOperation='destination-in';let g=y.createLinearGradient(0,0,W2,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.03,'rgba(0,0,0,.25)');g.addColorStop(.10,'#000');g.addColorStop(.90,'#000');g.addColorStop(.97,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,W2,H2);g=y.createLinearGradient(0,0,0,H2);g.addColorStop(.08,'rgba(0,0,0,0)');g.addColorStop(.2,'#000');g.addColorStop(.68,'#000');g.addColorStop(.86,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,W2,H2);x.drawImage(m,(w-W2)/2,h*-.022);
  x.save();x.scale(w/720,w/720);x.textAlign='center';x.textBaseline='middle';const T1=/2027/.test(o.w)?[[o.w,104,92,640]]:[['2027',122,76,600],[o.w,66,172,640]];for(const[v,f,Y,mw]of T1){x.font=`600 ${f}px ${SF}`;const G=x.createLinearGradient(0,Y-f*.5,0,Y+f*.5);G.addColorStop(0,'#fff3c4');G.addColorStop(.5,'#ffd06a');G.addColorStop(1,'#e59a35');x.shadowColor='rgba(255,150,50,.85)';x.shadowBlur=26;x.fillStyle=G;x.fillText(v,360,Y,mw);x.shadowColor='rgba(40,10,0,.9)';x.shadowBlur=5;x.fillText(v,360,Y,mw)}x.restore()}else x.drawImage(c,sx,sy,sw,sh,0,0,w,h);x.save();x.scale(w/720,w/720);over(x,720,1280,t,o,still);x.restore()};
/* 自己畫的煙火是立體的：把畫的外框裡面鼓起來（圓就變球），線條貼在鼓起來的表面，身體再用一圈一圈的細星撐出厚度 */
function puffy(S){const N=84,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),k=N/2.5,G=v=>(v+1.25)*k;x.lineWidth=k*.085;x.lineCap=x.lineJoin='round';S.forEach(s=>{x.beginPath();s.p.forEach((p,i)=>x[i?'lineTo':'moveTo'](G(p[0]),G(p[1])));if(Math.hypot(s.p[0][0]-s.p[s.p.length-1][0],s.p[0][1]-s.p[s.p.length-1][1])<.5)x.closePath();x.stroke()});
 /* 手指畫的圈常常沒接好：缺口小就幫他接起來，才鼓得起來 */const E=[];S.slice(0,120).forEach((s,i)=>E.push([...s.p[0],i],[...s.p[s.p.length-1],i]));x.beginPath();for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)if(E[i][2]!==E[j][2]&&Math.hypot(E[i][0]-E[j][0],E[i][1]-E[j][1])<.28){x.moveTo(G(E[i][0]),G(E[i][1]));x.lineTo(G(E[j][0]),G(E[j][1]))}x.stroke();
 const I=x.getImageData(0,0,N,N).data,out=new Uint8Array(N*N),d=new Float32Array(N*N),Q=[0];out[0]=1;while(Q.length){const p=Q.pop(),X=p%N,Y=p/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=X+a,v=Y+b,q=v*N+u;if(u<0||v<0||u>=N||v>=N||out[q]||I[q*4+3]>90)continue;out[q]=1;Q.push(q)}}
 for(let i=0;i<N*N;i++)d[i]=out[i]?0:1e3;const at=(X,Y)=>X<0||Y<0||X>=N||Y>=N?0:d[Y*N+X];for(let pass=0;pass<2;pass++)for(let n=0;n<N*N;n++){const i=pass?N*N-1-n:n,X=i%N,Y=i/N|0,s=pass?1:-1;if(d[i])d[i]=Math.min(d[i],at(X+s,Y)+1,at(X,Y+s)+1,at(X+s,Y+s)+1.414,at(X-s,Y+s)+1.414)}
 let M=1;for(const v of d)M=Math.max(M,v);let h=d.map(v=>v?Math.sqrt(v*(2*M-v)):0);for(let n=0;n<2;n++){const g=h.slice();for(let Y=1;Y<N-1;Y++)for(let X=1;X<N-1;X++){const i=Y*N+X;if(d[i])g[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-N]+h[i+N])/8}h=g}
 /* 整張都是開口的線條，圍不出身體：讓線貼在一個圓頂上，繞過去一樣看得出前後 */if(M/k<.16)return{M:0,z:(a,b)=>.85*Math.sqrt(Math.max(0,1-(a*a+b*b)/1.9)),in:()=>false};
 return{M:M/k,z:(a,b)=>{const X=clamp(G(a),0,N-1.01),Y=clamp(G(b),0,N-1.01),i=X|0,j=Y|0,u=X-i,v=Y-j,q=j*N+i;return((h[q]*(1-u)+h[q+1]*u)*(1-v)+(h[q+N]*(1-u)+h[q+N+1]*u)*v)/k},in:(a,b)=>d[clamp(G(b)|0,0,N-1)*N+clamp(G(a)|0,0,N-1)]>0}}
/* 先算好星星的位置，炸開那一刻才不會頓 */
function shape(S,c,z,life){let len=0;S.forEach(k=>{for(let i=1;i<k.p.length;i++)len+=Math.hypot(k.p[i][0]-k.p[i-1][0],k.p[i][1]-k.p[i-1][1])});const gap=Math.max(.024,len/(q<.8?700:1100)),H1=puffy(S),fl=.92,by={},main=S.reduce((m,k)=>{m[k.c]=(m[k.c]||0)+k.p.length;return m},{}),mc=Object.keys(main).sort((a,b)=>main[b]-main[a])[0];S.forEach(k=>{const P=k.p;let left=0;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[d,e]=P[i],l=Math.hypot(d-a,e-b);if(!l)continue;let x=left;while(x<l){const f=x/l,X=a+(d-a)*f,Y=b+(e-b)*f;(by[k.c]=by[k.c]||[]).push([X,Y,H1.z(X,Y)*fl+.03]);x+=gap}left=x-l}});
 /* 身體：前後都有，一圈一圈，繞過去看得出圓 */const B=[];if(H1.M>.12){const sy=clamp(H1.M*.30,.085,.17),sx=q<.8?.075:.052;for(let Y=-1.15;Y<=1.15;Y+=sy)for(let X=-1.2;X<=1.2;X+=sx){if(!H1.in(X,Y))continue;const d=H1.z(X,Y)*fl;if(d<.04)continue;B.push([X,Y,d],[X,Y,-d])}while(B.length>1100)B.splice(Math.random()*B.length|0,1)}
 const kk=2.6,u={c:c.clone(),k:kk,g:2.4,life,sync:1,sink:1.5,turb:.08,wind:.4},put=(L,j)=>{const v=[],m=[];L.forEach(([a,b,d])=>{v.push((a+rn(j,-j))*z*kk,(b+rn(j,-j))*z*kk,(d+rn(j,-j))*z*kk);m.push(rn(1.03,.97),rn(),rn(1.2,.95),rn(1.1,.8))});return[v,m]};
 return()=>{for(const i in by){const h=PAL[i][1],[v,m]=put(by[i],.012),o=mesh(v,m,{...u,c1:col(h).lerp(col('#ffb858'),.35),c2:col(h),trail:.42,grain:1,wid:1.9});o.lp=1;o.vip=1;o.z=.5;const e=sparks(v,m,DK(12),{...u,c1:col(h).lerp(col('#ffc068'),.6),emit:life*.8,slife:1.3,sprd:1.7,sink:2,wid:1.35});e.vip=1}
 if(B.length){const[v,m]=put(B,.006),o=mesh(v,m,{...u,c1:col('#ff9a48').multiplyScalar(.5),c2:col(PAL[mc][1]).multiplyScalar(.55),trail:.16,wid:1.05,noline:1});o.vip=1}
 const o=mesh(...ball(190*q|0,z*2.7,.05),{c:c.clone(),c1:col('#ff9d48'),c2:col('#ffcf86'),trail:.9,life:2.1,grain:1,wid:.8});o.vip=1;boom(1,.9);puff(c)}}
/* 鏡頭路線：先在草地上往上看，再升空穿過去，停在自己的煙火前面 */
const V3=(x,y,z)=>new T.Vector3(x,y,z),rise=(c,L)=>{const v=[],m=[];for(let i=0;i<9;i++){v.push(rn(1,-1),rn(-.4,-3),rn(1,-1));m.push(1,rn(),i?.6:1.6,i?rn(1.2,.5):1)}const s0=V3(c.x+rn(5,-5),c.y-70,c.z+rn(4,-4)),o=mesh(v,m,{c,s0,mode:1,life:L,trail:.9,wid:1.5,grain:1,c1:col('#ff9238'),c2:col('#ffe2a8')},.3);o.end=L+.3;o.r=1;o.vip=1;whis(L)};
function tour(o){live.forEach(x=>{x.go=null;x.t=99});after.length=0;SC.length=0;smoke.forEach(s=>s.w=99);NP.value=1;const pw=o.pw||.88,long1=o.msg.length>28;let t=0,mine;
 const me=V3(0,long1?126:121,-235),RR=100,orb1=a=>[me.x+Math.sin(a)*RR,104,me.z+Math.cos(a)*RR,-a,.01],
 K=[[0,0,3,0,0,.62],[.5,0,5,0,0,.55],[1.7,0,46,8,-.02,.12],[3.1,1,92,12,-.05,-.14],[4.5,3,103,0,-.03,-.02],[6,3,102,-32,-.03,.03],[8.3,-3,101,-92,.02,.05],[9.5,-30,103,-132,.34,.05],[Tme+.2,...orb1(-.62)],[11.6,...orb1(-.42)],[12.75,...orb1(0)],[13.9,...orb1(.42)],[15,...orb1(.58)],[16.3,34,106,-142,-.22,.10],[18.2,8,108,-134,-.02,.15],[21,0,109,-128,0,.16],[31,0,110,-122,0,.17]],n=K.length,
  sec=(i,j)=>(K[i+1][j]-K[i][j])/(K[i+1][0]-K[i][0]),M=K.map((k,i)=>k.map((v,j)=>{if(!i||i===n-1||!j)return 0;const a=sec(i-1,j),b=sec(i,j);return a*b<=0?0:2*a*b/(a+b)})),
  cam1=()=>{let i=0;while(i<n-2&&K[i+1][0]<=t)i++;const h=K[i+1][0]-K[i][0],u=clamp((t-K[i][0])/h,0,1),a=u*u,b=a*u;return K[i].map((v,j)=>(2*b-3*a+1)*v+(b-2*a+u)*h*M[i][j]+(3*a-2*b)*K[i+1][j]+(b-a)*h*M[i+1][j])};
 const air=(k,x,y,z,r)=>()=>burst(V3(x,y,z),k,r,r<24?1:0,1),fit=d=>d*Math.tan(Math.min(.78,2*Math.atan(lens.value.x/2)))*vis(),big=V3(0,150,-330),
  E=[/* 先小：每座島上空各開一朵 */[1.5,air('kiku',-34,66,-150,15)],[1.9,air('yae',30,74,-170,16)],[2.3,air('kiku',4,84,-215,17)],[2.7,air('yae',-58,88,-200,18)],[3.0,air('kiku',52,86,-150,18)],[3.4,air('yae',-20,92,-160,20)],
  /* 中 */[4.0,air('kiku',28,104,-98,28)],[4.7,air('yae',-32,108,-118,32)],/* 大：穿過去 */[5.4,air('shaku',-12,102,-84,46)],[6.3,air('kiku',34,98,-132,34)],[7.0,air('yae',-36,116,-150,34)],[7.6,air('kiku',52,120,-200,28)],
  /* 自己畫的 */[Tme-1.5,()=>{rise(me.clone(),1.5);mine=shape(o.st,me,fit(RR)*(long1?.62:.78),5.0)}],[Tme,()=>mine()],[12.2,air('kiku',-96,318,-420,26)],[13.4,air('yae',100,326,-420,26)],
  /* 最後一發：日本的超大玉 */[Tbig-1.7,()=>rise(big.clone(),1.7)],[Tbig,()=>{const z=fit(200)*1.22*pw;burst(big,'shaku',z,0,1);burst(big,'kamuro',z*1.12,1,1);boom(1.15,1)}],...(pw===1?[[Tbig+.7,air('senrin',0,150,-330,fit(200)*.9)]]:[]),
  /* 字多排成兩行時不另外放 2027，會疊到；祝福卡上也有 */...(/2027/.test(o.w)||long2(o.w)?[]:[[T27,()=>word('2027',job&&asp<.8?.88:.84,9.6)]]),[Tw,()=>word(o.w,job&&asp<.8?(long2(o.w)?.74:.50):long2(o.w)?.6:.40,8.6,1)],
  /* 字和祝福卡出來以後，天上不要空：左右輪流開，中間夾一發金柳 */[17.7,air('kiku',-60,436,-350,42)],[18.2,air('yae',62,442,-350,44)],...[...Array(8)].map((_,i)=>[20.4+i*1.04,air(i%4===2?'kamuro':i%2?'yae':'kiku',...(i%4===2?[(i%8===2?-1:1)*46,196,-330,50]:i%2?[(i%4===1?-1:1)*rn(80,34),rn(450,428),-360,rn(46,40)]:[(i%8===0?1:-1)*rn(96,60),rn(186,166),-350,rn(36,29)]))])].sort((a,b)=>a[0]-b[0]);
 fly=dt=>{t+=dt;lens.value.z=0;const k=cam1();CP.set(k[1],k[2],k[3]);yaw=k[4];pitch=k[5];basis();while(E.length&&E[0][0]<=t)E.shift()[1]()};fly(0);return()=>t}
/* 施放時的日式配樂：接在煙火聲的總輸出上，所以也會錄進影片。畫面慢下來就把音樂拉回對的位置 */
let tn=null,tb=null,tab=null,tp=null;const getTune=()=>tp=tp||fetch('cny-bgm/fire-show.m4a?v=2').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(a=>{tab=a}).catch(()=>{tp=null}),
 deco=async()=>{await getTune();if(tab&&!tb&&ac){const a=tab.slice(0);try{tb=await new Promise((k,n)=>{const p=ac.decodeAudioData(a,k,n);p&&p.catch&&p.catch(n)})}catch(e){}}},
 cut=()=>{if(!tn)return;const n=tn,t=ac.currentTime;tn=null;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.v,t);n.g.gain.linearRampToValueAtTime(0,t+.12);try{n.s.stop(t+.15)}catch(e){}},
 tune=v=>{try{window.CnyBgm&&CnyBgm.hush&&CnyBgm.hush(!!v)}catch(e){}if(!v)cut();else deco()},
 tuneAt=t=>{if(!ac||!tb||!mix)return;if(!son()||ac.state!=='running'||t>tb.duration-.3){cut();return}if(tn&&Math.abs(ac.currentTime-tn.t0-t)<(q<.8?.9:.6))return;const late=!!tn;cut();const s=ac.createBufferSource(),g=ac.createGain(),n=ac.currentTime,v=.32;/* 12-31 大熊：配樂小聲，爆炸聲要聽得到 */s.buffer=tb;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+(late||t>.4?.12:.01));s.connect(g).connect(mix);s.start(n,t);s.onended=()=>g.disconnect();tn={s,g,v,t0:n-t}};
const land1=()=>{tune(0);fly=null;NP.value=0;CP.set(0,0,0);SC.length=0;smoke.forEach(s=>s.w=99);yaw=0;size();pitch=P0;live.forEach(x=>{x.go=null;x.t=99});after.length=0};
async function make(o){if(job||ending)return;show=null;hint1='';vy=vp=0;moved=0;o.day=new Date(Date.now()+off).toLocaleDateString('sv',{timeZone:'Asia/Taipei'}).replace(/-/g,'.');
 let dead=false,started=false,rec=null,parts=[],still=null,bad=false,sm1=null,au=null,T0=()=>0;const clean=()=>{try{sm1&&sm1.getTracks().forEach(a=>a.stop());au&&mix.disconnect(au)}catch(e){}au=null};const k=q<.9||pr<1.3?.75:1,w=720*k,h=1280*k,cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;const x=cv2.getContext('2d',{alpha:false});x.fillStyle='#04061a';x.fillRect(0,0,w,h);
 job={step(){if(started&&T0()>=Tend)this.end()},
  frame(){if(!started)return;const t=T0();tuneAt(t);if(!o.view)grab(x,w,h,o,t);ovs();OX.setTransform(1,0,0,1,0,0);OX.clearRect(0,0,ov.width,ov.height);const u=ov.width/ov.height>.72?ov.height/1280:ov.width/720;OX.scale(u,u);over(OX,ov.width/u,ov.height/u,t,o);
   if(!o.view&&!still&&t>=Tst){const c=document.createElement('canvas');c.width=1080;c.height=1920;grab(c.getContext('2d'),1080,1920,o,t,1);still=c}},
  stop(msg){if(dead)return;dead=true;job=null;try{rec&&rec.state!=='inactive'&&rec.stop()}catch(e){}clean();land1();hint1=msg||'';setMode(msg||o.view?'ready':'draw')},
  async end(){if(dead)return;dead=true;if(o.view){job=null;clean();land1();setMode('ready');seen();return}ending=1;job=null;
   const img=await new Promise(k=>still.toBlob(k,'image/jpeg',.92));let vid=null;
   if(rec)try{if(rec.state!=='inactive')await Promise.race([new Promise(k=>{rec.onstop=k;rec.stop()}),new Promise(k=>setTimeout(k,5000))]);const ty=(rec.mimeType||'video/mp4').split(';')[0];if(parts.length)vid=new Blob(parts,{type:ty});if(bad||vid&&vid.size<2e4)vid=null}catch(e){vid=null}
   clean();ending=0;land1();setMode('ready');result(o,img,vid)}};
 if(!prep1)prep();await prep1;if(dead)return;if(document.hidden){job.stop('再按一次，紅線碰到紅點就放開');return}
 /* 聲音如果被手機暫停，一起錄會讓影片只剩幾秒：先叫醒，叫不醒就錄沒聲音的 */
 try{if(ac&&ac.state!=='running'&&son())await Promise.race([ac.resume(),new Promise(k=>setTimeout(k,700))])}catch(e){}
 if(dead)return;
 try{if(!o.view&&window.MediaRecorder&&cv2.captureStream){sm1=cv2.captureStream(30);if(ac&&ac.state==='running'&&mix&&son()){const d=au=ac.createMediaStreamDestination();mix.connect(d);d.stream.getAudioTracks().forEach(a=>sm1.addTrack(a))}
  const ty=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));rec=new MediaRecorder(sm1,{...(ty?{mimeType:ty}:{}),videoBitsPerSecond:5e6});rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};rec.onerror=()=>{bad=true};rec.start()}}catch(e){console.warn('不能錄影',e);rec=null}
 setMode('fly');T0=tour(o);started=true;tune(1);if(inLine)ext1()}
/* ───── 存檔：能叫出手機的分享選單就用它（存到相簿、傳 LINE、發限動都在裡面）；LINE 裡不給存影片，就換手機瀏覽器打開 ───── */
let lf=null;/* LINE 九秒沒回應就算失敗，下次按再連一次，按鈕才不會卡住 */const ext1=()=>lf||(lf=Promise.race([new Promise((_,n)=>setTimeout(n,9000)),(window.liff?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://static.line-scdn.net/liff/edge/2/sdk.js';s.onload=ok;s.onerror=no;document.head.append(s)})).then(()=>liff.init({liffId:'2010906803-FMDYktUN'}))]).catch(()=>{lf=null}));
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',pack=S=>{const n=S.reduce((a,k)=>a+k.p.length,0),e=Math.max(1,Math.ceil(n/700));return S.map(k=>{const P=k.p.filter((_,i)=>i%e===0||i===k.p.length-1);return k.c+P.map(p=>{const v=(clamp(Math.round((p[0]+1.2)*212),0,511)<<9)|clamp(Math.round((p[1]+1.2)*212),0,511);return B64[v>>12]+B64[v>>6&63]+B64[v&63]}).join('')}).join('.')},unpack=s=>s.split('.').slice(0,800).map(a=>{const p=[];for(let i=1;i+2<a.length&&p.length<500;i+=3){const v=[0,1,2].reduce((n,j)=>n*64+B64.indexOf(a[i+j]),0);if(!(v>=0&&v<262144))return null;p.push([(v>>9)/212-1.2,(v&511)/212-1.2])}return PAL[+a[0]]&&p.length>1?{c:+a[0],p}:null}).filter(Boolean);
let sure1=0;const outside=()=>{if(!sure1){sure1=1;tip('LINE 裡不能存影片，要換到手機的瀏覽器，畫好的煙火會一起帶過去。再按一次就過去。');return}sure1=0;const o=last1.o,u=location.origin+location.pathname+'?openExternalBrowser=1#m='+encodeURIComponent(JSON.stringify([o.w,o.to,o.msg,o.by,pack(o.st)]));try{if(window.liff&&liff.isInClient&&liff.isInClient()){liff.openWindow({url:u,external:true});return}}catch(e){}location.href=u};
const tip=s=>{$('rt').textContent=s},copy1=()=>{const o=last1&&last1.o;if(!o)return;const s=(o.to?`給${o.to}：\n`:'')+o.msg+(o.by?`\n${o.by} 敬上`:'')+`\n\n你也來放一場煙火：\n${location.origin+location.pathname}?openExternalBrowser=1`;try{navigator.clipboard&&navigator.clipboard.writeText(s).catch(()=>{})}catch(e){}};
async function save(kind){const b=last1&&last1[kind];if(!b)return kind==='vid'?outside():0;const n=`煙火賀卡_${last1.o.day.replace(/\./g,'')}.${kind==='img'?'jpg':/mp4/.test(b.type)?'mp4':'webm'}`,f=new File([b],n,{type:b.type});
 if(mob&&navigator.canShare&&navigator.canShare({files:[f]}))try{copy1();await navigator.share({files:[f]});tip('祝福的話已經複製好，貼上就能發。');return}catch(e){if(e&&e.name==='AbortError')return}
 if(inApp){if(kind==='img')tip('用手指長按上面的圖片，選「儲存圖片」。');else if(inLine)outside();else tip('這裡不能存影片。按右上角「⋯」，選「在瀏覽器開啟」再做一次就能存。');return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);tip('存好了，到「下載」裡面找。')}
function result(o,img,vid,old){last1={o,img,vid};sure1=0;if(!old)keep1({o,img,vid,at:Date.now()});if(url1)URL.revokeObjectURL(url1);url1='';
 /* App 裡的瀏覽器長按存圖，用圖片本身的資料比較存得到 */
 if(inApp){const q=new FileReader();q.onload=()=>$('ri').src=q.result;q.readAsDataURL(img)}else $('ri').src=url1=URL.createObjectURL(img);$('sv').textContent=vid?(mob&&!inApp&&navigator.canShare?'存影片':'存影片'):inLine?'存影片':'';$('sv').hidden=!vid&&!inLine;
 tip(vid||inLine?'':'這支手機不能錄影片，圖片可以存。');slT();known();open(rs)}
$('si').onclick=()=>save('img');$('sv').onclick=()=>save('vid');$('rx').onclick=()=>shut(rs);$('ra').onclick=()=>{shut(rs);st=[];undo=[];ui();setMode('draw')};
/* 小島擺設「2027 限定煙火」：一人一座，傳給朋友才有，回小島跟福袋一起領（cny-fbag.js） */
const FL='otto2-fire-claim';

fetch('https://otto2-notify-production.up.railway.app/health').then(r=>r.json()).then(j=>{if(j.fbag&&!bagUp){bagUp=1;slT()}}).catch(()=>{});
/* ───── 傳給 LINE 朋友，開煙火福袋（2026-12-31 大熊）：賀卡存在伺服器，朋友點開就放；傳出去的人開一包，一人一包 ───── */
const DN={"hill2":"青山","drum":"大鼓","lstring":"燈籠串","coin":"貔貅錢幣","candy":"糖葫蘆攤","lstall":"燈籠攤","cstall":"春聯攤","tang":"湯圓攤","yam":"烤地瓜攤","nian":"年糕攤","flow":"鮮花攤","fruit":"水果攤","paint":"畫具攤","wind":"風車攤","tea":"奶茶攤","cotton":"棉花糖攤","toy":"玩具攤","bun":"包子攤","fish":"撈金魚攤","gui":"桂花樹","plum":"梅花樹","maple":"紅楓","daff":"水仙","orange":"年桔盆栽","bed":"花圃","bamboo":"竹子","bonsai":"松樹盆景","willow":"柳樹","sunf":"向日葵","tulip":"鬱金香","mush":"蘑菇","cact":"仙人掌","persim":"柿子樹","hongbao":"大紅包","fu":"福字立牌","mtree":"搖錢樹","sheep":"招福小羊","cake":"年糕塔","tbox":"糖果全盒","pine":"旺來鳳梨","gong":"大鑼","desk":"寫春聯桌","lamp":"燈籠","stone":"石燈","persiml":"柿子燈","bunny":"兔子燈","fishl":"鯉魚燈","starl":"星星燈","lotus":"蓮花燈","ltree":"燈籠樹","street":"街燈","cloudl":"雲朵燈","moon":"月亮燈","campf":"營火","jar":"螢火蟲罐","arch":"彩燈拱門","bench":"長椅","swing":"鞦韆","pond":"小池塘","picnic":"野餐墊","parasol":"遮陽傘桌","hammock":"吊床","slide":"溜滑梯","seesaw":"蹺蹺板","rock":"搖搖木馬","tent":"小帳篷","fount":"噴水池","well":"水井","boat":"小木船","gotab":"棋桌石椅","easel":"畫架","peony":"牡丹","hill3":"瀑布山"},bagOn=()=>bagUp&&new Date(Date.now()+off).toLocaleDateString('sv',{timeZone:'Asia/Taipei'})<='2027-01-02',HERE=location.origin+location.pathname;
let busy2=0,bk=null,wait2=0;const unbk=()=>{if(bk)document.removeEventListener('visibilitychange',bk);bk=null};let bagGot=0,bagUp=0;/* bagUp：伺服器說福袋開了（或員工在試） */const zh=e=>/[\u4e00-\u9fff]/.test(e&&e.message||'')?e.message:'網路不太穩，再按一次';
/* 以前開過福袋的人，按鈕就不寫開福袋 */
const known=()=>{if(bagGot||!window.CnyBag||!CnyBag.tok())return Promise.resolve();return CnyBag.call('/cny/state').then(j=>{const f=j.fbag;if(!f)return;bagUp=f.on?1:0;if(f.got&&!j.sim)bagGot=1;slT()}).catch(()=>{})};
const slT=()=>{const o=last1&&last1.o;if(!last1)return;$('sl').textContent=o&&o.sent?'回小島開福袋':bagOn()&&!bagGot?'傳給 LINE 朋友，開福袋':'傳給 LINE 朋友';if(!(o&&o.sent)&&(!$('rt').textContent||/^傳出去就送/.test($('rt').textContent)))$('rt').textContent=bagOn()&&!bagGot?'傳出去就送：煙火福袋＋小島擺設':'傳出去就送小島擺設「2027 限定煙火」'};
async function signIn(){try{sessionStorage.setItem(FL,'bag')}catch(e){}/* 只登入 LINE，不問電話：電話等傳完回小島、開福袋時才問（2027-01-01 大熊） */try{await Promise.race([CnyBag.login(),new Promise((_,n)=>setTimeout(n,15000))])}catch(e){throw Error('LINE 沒有連上，等一下再按一次')}finally{try{sessionStorage.removeItem(FL)}catch(e){}}if(!CnyBag.tok())throw Error('要登入 LINE 才能傳給朋友')}
async function send(){if(busy2||!last1||!window.CnyBag)return;busy2=1;$('sl').disabled=true;const L=last1,o=L.o,save1=()=>keep1({o:L.o,img:L.img,vid:L.vid,at:Date.now()});
 try{if(o.sent){isle(o);return}
  if(!CnyBag.tok()){tip('正在連 LINE…');await signIn();await known()}
  const cl=await ext1().then(()=>!!(window.liff&&liff.isInClient&&liff.isInClient()));
  if(!o.cid){tip('正在準備…');const put=()=>CnyBag.call('/cny/card/save',{w:o.w,to:o.to,msg:o.msg,by:o.by,d:pack(o.st)}),j=await put().catch(async e=>{/* 登入過期：重新登入，再存一次 */if(e.code!=='BAD_TOKEN'&&e.code!=='NO_LINE')throw e;try{sessionStorage.removeItem('otto2-liff-tk')}catch(x){}try{await ext1();/* 不是從 LINE 入口開的，舊登入會一直拿到過期的，先登出 */if(!liff.isInClient()&&liff.isLoggedIn())liff.logout()}catch(x){}await signIn();return put()});o.cid=j.id;save1();/* 手機瀏覽器要馬上跳出視窗才不會被擋，所以再按一次 */if(!cl&&!inLine){tip('準備好了，再按一次選朋友');return}}
  const url=HERE+'?c='+o.cid,who=o.by||'你的朋友',hi=`${who}畫了一個煙火給你`,/* 點朋友的連結進來的，在 LINE 裡但不是從我們的入口開：直接用 LINE 自己的分享畫面 */can=(cl||!inLine)&&window.liff&&liff.isApiAvailable&&liff.isApiAvailable('shareTargetPicker');let bad=!can;
  if(can)try{tip('');const act={type:'uri',label:'點火，看我畫什麼',uri:url},r=await liff.shareTargetPicker([{type:'flex',altText:hi+'，點開來放',contents:{type:'bubble',hero:{type:'image',url:HERE.replace(/[^/]*$/,'')+'cny-art/fire-og.jpg',size:'full',aspectRatio:'1200:630',aspectMode:'cover',action:act},body:{type:'box',layout:'vertical',backgroundColor:'#0d1433',contents:[{type:'text',text:hi,weight:'bold',size:'lg',color:'#ffe9bd',wrap:true},{type:'text',text:'按住點火，放開就升空',size:'sm',color:'#d9cfba',margin:'md',wrap:true}]},footer:{type:'box',layout:'vertical',backgroundColor:'#0d1433',contents:[{type:'button',style:'primary',color:'#c4553b',action:act}]}}}],{isMultiple:true});
   if(!r){tip('還沒傳出去，再按一次選朋友');return}o.sent=1;save1()}catch(e){console.warn('選朋友打不開',e);bad=1}
  if(bad){/* 這台不能直接選朋友：開 LINE 的分享畫面，回來再開福袋 */o.sent=1;await save1();slT();tip('傳好了，按「回小島開福袋」');/* 傳完切回來就直接回小島 */unbk();const b2=bk=()=>{if(document.hidden)return;unbk();if(last1&&last1.o===o&&rs.open)isle(o)};setTimeout(()=>{if(bk===b2)document.addEventListener('visibilitychange',b2)},600);wait2=1;const u='https://line.me/R/share?text='+encodeURIComponent(hi+'，點開來放：\n'+url);if(inLine||!window.open(u,'_blank')){try{sessionStorage.setItem(FL,'sent')}catch(e){}location.href=u}return}
  isle(o)}
 catch(e){tip(zh(e))}finally{/* 分享畫面還在開的時候先不讓按，免得連按兩下變成沒傳就回小島 */const free=()=>{busy2=0;$('sl').disabled=false;slT()};if(wait2){wait2=0;setTimeout(free,2000)}else free()}}
/* 傳出去了：回主要島嶼，福袋和擺設在那邊跳出來領（cny-fbag.js） */
let gone=0;function isle(o){if(gone)return;gone=1;try{sessionStorage.setItem('otto2-fbag',o.cid);sessionStorage.removeItem(FL)}catch(e){}tip('傳出去了！回小島開福袋…');const u='cny-28.html?fbag=1';window.CnyCover?CnyCover.go(u):location.href=u}
addEventListener('pageshow',e=>{if(e.persisted){gone=0;busy2=0;$('sl').disabled=false;try{if(sessionStorage.getItem(FL)==='bag'){sessionStorage.removeItem(FL);tip('再按一次傳給朋友')}}catch(x){}}});
$('sl').onclick=()=>send();$('bx').onclick=()=>shut($('bd'));
/* ── 朋友點開：不用登入，直接看他畫的煙火 ── */
/* 12-31 大熊：發給會員的，是我們先畫好的一張（小羊）。看完接著畫自己的，傳給朋友。內容在這裡改，不用連伺服器。連結：?go=fire → cny-fire.html?c=otto2 */
const OURS=()=>{const k=(c,p)=>({c,p}),fl=(cx,cy,a,b,n,d,s,e)=>{const p=[];for(let i=0;i<=n*8;i++){const t=s+(e-s)*i/(n*8),q=1+d*Math.abs(Math.sin(i/8*Math.PI));p.push([cx+Math.cos(t)*a*q,cy+Math.sin(t)*b*q])}return p},sp=(x,y,m)=>{const p=[];for(let i=0;i<=44;i++){const u=i/44,t=1.9-u*8.6,r=.30*(1-u*.80);p.push([m*(x+Math.cos(t)*r),y+Math.sin(t)*r])}return p};
 return{st:[k(7,fl(0,-.02,.60,.66,12,.16,1.57,7.86)),k(1,sp(.66,.40,1)),k(1,sp(.66,.40,-1)),k(3,el(-.80,-.06,.20,.10,0,6.3)),k(3,el(.80,-.06,.20,.10,0,6.3)),k(0,el(0,-.14,.40,.42)),k(7,fl(0,.33,.27,.13,5,.25,0,6.284)),k(5,el(-.17,-.06,.085,.09,.25,2.9)),k(5,el(.17,-.06,.085,.09,.25,2.9)),k(2,el(0,-.21,.06,.04)),k(2,el(0,-.24,.17,.14,3.5,5.93)),k(3,el(-.28,-.22,.07,.04)),k(3,el(.28,-.22,.07,.04)),k(0,el(0,-.80,.11,.11)),k(2,[[-.24,-.66],[-.08,-.71],[.08,-.71],[.24,-.66]])],w:'新年快樂',to:'每一位學員',msg:'謝謝你成為畫室今年美好的風景。留在教室的作品，記得帶回家，要收房租啦！',by:'Otto2 老師們',view:1,ours:1}};
async function friend(id){if(id==='otto2'){if(job||mode!=='draw'||st.length)return;O=OURS();hint1='Otto2 的老師們畫了一個煙火給你\n按住點火，對準紅點放開';setMode('ready');return}tip2('正在拿朋友的煙火…');body.classList.add('wait');let j=null;const ab=new AbortController(),tm=setTimeout(()=>ab.abort(),7000);try{j=await fetch('https://otto2-notify-production.up.railway.app/cny/card/get',{method:'POST',headers:{'Content-Type':'application/json'},signal:ab.signal,body:JSON.stringify({id})}).then(r=>r.json())}catch(e){}clearTimeout(tm);body.classList.remove('wait');
 const x=j&&j.card,S=x&&typeof x.d==='string'?unpack(x.d):[];if(job||mode!=='draw'||st.length)return;if(!S.length){tip2(j&&j.code==='GONE'?'這張煙火放完了，換你畫一個':'網路不太穩，重新打開再試一次');return}
 O={st:S,w:plain(x.w||'')||'新年快樂',to:one1(x.to||'',20),msg:one1(x.msg||'',40)||SAY[0][1],by:one1(x.by||'',16),view:1};tip2('畫什麼，天上就炸開什麼');hint1=`${O.by||'朋友'}畫了一個煙火給你\n按住點火，對準紅點放開`;setMode('ready')}
const seen=()=>{$('vt').textContent=O.ours?'換你畫一個':`${O.by||'朋友'}畫給你的`;$('vm').textContent=O.ours?(bagOn()?'畫一個你的煙火，傳給想到的人，傳出去就送福袋和小島擺設。':'畫一個你的煙火，傳給想到的人。'):O.msg;$('va').textContent=O.ours?'開始畫我的煙火':'我也畫一個送他';open($('vd'))};
$('va').onclick=()=>{ny=0;const by=O.ours?'':O.by;shut($('vd'));O=null;try{history.replaceState(null,'',location.pathname)}catch(e){}$('to').value=by;st=[];undo=[];ui();setMode('draw')};$('vr').onclick=()=>shut($('vd'));

/* ── 開場點一下（12-31 大熊：一點開就要有音樂）：手機規定網頁要先被碰一下才能出聲，按住點火要放開才算，所以先請他點一下。音樂先抓好，點了馬上播 ── */
{let fl='';try{fl=sessionStorage.getItem(FL)||''}catch(e){}const skip=fl||/^#m=/.test(location.hash)||/[?&](code|error)=/.test(location.search),g=$('tap'),c=/[?&]c=([^&]*)/.exec(location.search);
 $('tt').textContent=c?c[1]==='otto2'?'老師們送你一個煙火':'有人送你一個煙火':'今晚，換你放煙火';$('tb').textContent=c?'點一下，收下煙火':'點一下，開始';
 if(skip)g.remove();else{g.hidden=false;const off1=()=>{g.classList.add('off');setTimeout(()=>g.remove(),450)};g.addEventListener('click',off1,{once:true});let n=0;const w=setInterval(()=>{if(window.CnyBgm&&CnyBgm.state.ctx==='running'){clearInterval(w);if(g.isConnected&&!g.classList.contains('off'))off1()}else if(++n>40)clearInterval(w)},150)}
 fetch('cny-bgm/fire.m4a?v=2').catch(()=>{});getTune()}
addEventListener('load',async()=>{let c='';try{c=sessionStorage.getItem(FL)||'';/* 上次傳完沒回小島，又點開別人的煙火：看別人的 */if(c==='sent'&&/[?&]c=|#m=/.test(location.href)){c='';sessionStorage.removeItem(FL)}}catch(e){}const m=location.hash.match(/^#m=(.{1,9000})$/);
 /* 登入回來：成品打開接著領；按了取消就只打開成品 */
 if(c){try{sessionStorage.removeItem(FL)}catch(e){}/* LINE 登入完帶回來的 code 要先讓 LINE 認完再清網址，不然永遠登不進去、一直叫人再按一次（2027-01-01） */if(/[?&]code=/.test(location.search))try{tip2('正在連 LINE…');await Promise.race([ext1(),new Promise(k=>setTimeout(k,9000))]);if(liff.isLoggedIn())sessionStorage.setItem('otto2-liff-tk',liff.getAccessToken()||'')}catch(e){}const v=await back1();if(v&&!job){if(v.o&&Array.isArray(v.o.st)){O=v.o;st=v.o.st;ui();$('tx').value=O.w;$('to').value=O.to;$('ms').value=O.msg;$('by').value=O.by;setMode('ready')}result(v.o,v.img,v.vid,1)}else if(c==='bag')tip2('登入好了，再畫一個煙火就能傳給朋友');if(/[?&]error=/.test(location.search)){if(c==='bag')tip('剛剛沒有同意 LINE 登入。再按一次，按「同意」就能傳給朋友')}else if(c==='bag')tip(CnyBag.tok()?'登入好了，再按一次傳給朋友':'LINE 沒有登入成功，再按一次');else if(c==='sent'&&last1&&last1.o.cid)isle(last1.o);/* 按過取消的網址會讓之後都登不進去，清掉 */if(/[?&](error|code)=/.test(location.search))try{history.replaceState(null,'',location.pathname)}catch(e){}return}
 const cq=new URLSearchParams(location.search).get('c')||(()=>{try{return new URLSearchParams(new URLSearchParams(location.search).get('liff.state')||'').get('c')}catch(e){return ''}})();if(cq&&!m){friend(cq);return}
 if(m)try{const[w,to,msg,by,d]=JSON.parse(decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname);if([w,to,msg,by,d].some(v=>typeof v!=='string'))return;const S=unpack(d);if(!S.length)return;$('tx').value=plain(w);$('to').value=one1(to,20);$('ms').value=one1(msg,40);$('by').value=one1(by,16);st=S;undo=[];ui();dirty=1;
  /* 還在 LINE 裡，沒有真的換過去：把成品還給他，教他自己開 */
  if(inLine){const v=await back1();if(v){result(v.o,v.img,v.vid,1);tip('沒有換成功。按 LINE 右上角或右下角的選單，選「在瀏覽器開啟」，再放一次就能存影片。');return}}
  O=read();hint1='你的煙火帶過來了，按住集氣';setMode('ready')}catch(e){}});
/* ───── 跨年倒數（台灣時間）：最後 10 秒數大字，12 點全自動放一場 ───── */
const NY=Date.parse('2027-01-01T00:00:00+08:00'),m=location.search.match(/[?&]now=([^&]+)/),off=m?(Date.parse(decodeURIComponent(m[1]))-Date.now()||0):0;let done=Date.now()+off>=NY,lb='';
function cd(){if(document.hidden)return;/* 切去傳祝福再回來，也要看得到跨年那一場 */const l=NY-(Date.now()+off),s=Math.ceil(l/1000);if(!done&&l<=0){done=true;$('big').classList.remove('on');$('cd').innerHTML='<b>2027 新年快樂</b>';setTimeout(()=>$('cd').innerHTML='',9000);if(l>-216e5){if(busyJ()){ny=1}else{if(show){show=null}if(mode!=='free')setMode('free');grand()}}else $('cd').innerHTML='';return}
 if(done||s>86400)return;const p=n=>String(n).padStart(2,'0'),h=`距離 2027 還有<b>${p(s/3600|0)}:${p((s/60|0)%60)}:${p(s%60)}</b>`;if(h!==lb)$('cd').innerHTML=lb=h;const b=s<=10;$('big').classList.toggle('on',b);if(b)$('big').textContent=s}
$('cd').removeAttribute('role');cd();setInterval(cd,200);
/* ───── 開始 ───── */
const boot=()=>{{const o=mesh([0,0,0],[1,0,1,1],{});o.Ms.forEach(M=>M.geometry.instanceCount=0);live.length=0}U.sk.value=skyline();U.nz.value=noise();U.mp.value=isles();size();basis();R.compile(fw,cam);requestAnimationFrame(t=>{last=t;tick(t);const go=()=>window.CnyCover&&CnyCover.hide();good('p')?go():(IM.p.onload=IM.p.onerror=go,setTimeout(go,4000))});launch(dirAt(W*.5,H*.3),'yae',.95,1)};
addEventListener('resize',()=>setTimeout(()=>{size();if(mode==='draw')lay()},60));setTimeout(()=>$('hint').classList.add('off'),9000);
window.CnyFire={make,setMode,get mode(){return mode},get st(){return st},set st(v){st=v;ui()},pack,unpack,TL,hold,get job(){return job},get res(){return last1},step,draw,launch,word,grand,dirAt,live,get s(){return{yaw,pitch,W,H,pr,q,HF,n:live.length,show:!!show,P0}}};
try{ui();setMode('draw');boot()}catch(e){console.error(e);fail()}
})();
