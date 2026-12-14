/* 2026-12-14 過年老屋客廳（試玩）：立體、可佈置。台灣老屋（六角紅磚、花磚牆、綠木門、圓花窗），學員作品裱成掛軸。
   全部程式建模＋手繪貼圖；同一件擺設的零件合併成一個網格（kit），外加一層描邊，所以整間大約 40 次繪製，舊手機也跑得動。
   NYRoom.open({host,lowmem,onTap}) → set(slot,id)、setArt(i,url)、night(on)、thumb(slot,id)、hop() */
(function(){
const T=THREE,PI=Math.PI,INK=0x4b2a20,S=6.6,WH=3.95;
const C={red:0xc8322b,deep:0x9d1f22,gold:0xe5b04a,jade:0x2f7a68,jade2:0x245f52,wood:0x9a5b34,dark:0x6a3b25,cream:0xf6e8cc,white:0xfffaf0,leaf:0x4f8b4a,leaf2:0x35703f,orange:0xf0902f,pink:0xf0a0a8,brick:0xb9583c};
let R,sc,cam,host,opt,raf=0,last=0,isNight=false,nk=0,slots={},hits=[],glow=[],anim=[],sun,hemi,lampL,G={},low=false,toonMap,sheepG=null;

/* ── 小工具：把很多零件合成一個網格＋描邊 ── */
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),sph=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b),tor=(r,t,a=8,b=24,arc=PI*2)=>new T.TorusGeometry(r,t,a,b,arc);
const lathe=(pts,n=24)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
function rbox(w,h,d,r=.05){r=Math.min(r,w/2.01,h/2.01,d/2.01);const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.lineTo(-a,-b);const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2});g.translate(0,0,-d/2+r);return g}
function tube(pts,r,n=20){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7)}
const rnd=(i=>()=>{i=(i*16807)%2147483647;return i/2147483647})(20270206);
function kit(line=.02){const parts=[];let M=[new T.Matrix4()];
  const k={a(g,c,x=0,y=0,z=0,o={}){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(o.s||[1,1,1])));
      const q=g.index?g.toNonIndexed():g.clone();g.dispose();q.applyMatrix4(M[M.length-1].clone().multiply(m));parts.push({q,c:new T.Color(c),b:o.b==null?null:new T.Color(o.b),n:o.line===0?0:(o.line||line)});return k},
    at(x,y,z,ry,s,fn){M.push(M[M.length-1].clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),new T.Vector3(s,s,s))));fn(k);M.pop();return k},
    done(){let n=0,on=0;parts.forEach(p=>{const c=p.q.attributes.position.count;n+=c;if(p.n)on+=c});const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),O=new Float32Array(on*3);let i=0,j=0;
      parts.forEach(p=>{const a=p.q.attributes.position.array,b=p.q.attributes.normal.array,c=a.length/3;P.set(a,i*3);N.set(b,i*3);p.q.computeBoundingBox();const y0=p.q.boundingBox.min.y,h=Math.max(.001,p.q.boundingBox.max.y-y0),col=new T.Color(),avg={};
        for(let v=0;v<c;v++){const t=(a[v*3+1]-y0)/h;if(p.b)col.copy(p.b).lerp(p.c,t);else col.copy(p.c).multiplyScalar(.86+.16*t);K[(i+v)*3]=col.r;K[(i+v)*3+1]=col.g;K[(i+v)*3+2]=col.b;
          if(p.n){const key=Math.round(a[v*3]*500)+','+Math.round(a[v*3+1]*500)+','+Math.round(a[v*3+2]*500),e=avg[key]||(avg[key]=[0,0,0]);e[0]+=b[v*3];e[1]+=b[v*3+1];e[2]+=b[v*3+2]}}
        if(p.n){for(let v=0;v<c;v++){const e=avg[Math.round(a[v*3]*500)+','+Math.round(a[v*3+1]*500)+','+Math.round(a[v*3+2]*500)],l=Math.hypot(...e)||1;for(let q=0;q<3;q++)O[(j+v)*3+q]=a[v*3+q]+e[q]/l*p.n}j+=c}
        i+=c;p.q.dispose()});
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));
      const og=new T.BufferGeometry();og.setAttribute('position',new T.BufferAttribute(O,3));
      const grp=new T.Group(),m=new T.Mesh(g,G.toon);m.castShadow=m.receiveShadow=true;grp.add(m);if(on)grp.add(new T.Mesh(og,G.ink));return grp}};
  return k}
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
const matT=(map,o)=>new T.MeshToonMaterial(Object.assign({map,gradientMap:toonMap},o||{}));
function pic(map,w,h,o){const m=new T.Mesh(new T.PlaneGeometry(w,h),matT(map,Object.assign({transparent:true},o||{})));m.receiveShadow=true;return m}
const glowMat=(c,e)=>{const m=new T.MeshToonMaterial({color:c,gradientMap:toonMap,emissive:e,emissiveIntensity:.12});m.userData.glow=1;return m};
const KAI='"LXGW WenKai TC","Kaiti TC","BiauKai",serif';

/* ── 手繪貼圖 ── */
function hexFloor(){return cvs(1024,1024,(x,w)=>{x.fillStyle='#8d4632';x.fillRect(0,0,w,w);const r=47,dx=r*Math.sqrt(3),dy=r*1.5,p=['#bf6244','#b5583c','#c76c4b','#ad5238','#c2684a','#b95d42'];
  for(let j=-1;j*dy<w+r;j++)for(let i=-1;i*dx<w+dx;i++){const cx=i*dx+(j&1?dx/2:0),cy=j*dy;x.beginPath();for(let k=0;k<6;k++){const a=PI/6+k*PI/3;x.lineTo(cx+Math.cos(a)*(r-2.6),cy+Math.sin(a)*(r-2.6))}x.closePath();x.fillStyle=p[(rnd()*p.length)|0];x.fill();
    x.strokeStyle='rgba(255,205,165,.28)';x.lineWidth=3;x.beginPath();x.moveTo(cx-r*.68,cy-r*.1);x.lineTo(cx-r*.5,cy-r*.45);x.lineTo(cx,cy-r*.74);x.stroke();if(rnd()<.2){x.fillStyle='rgba(90,35,20,.13)';x.beginPath();x.ellipse(cx,cy,r*.5,r*.3,rnd()*3,0,7);x.fill()}}})}
/* 台灣花磚：四瓣花＋角落葉片 */
function majolica(x,X,Y,s,v){x.save();x.translate(X,Y);x.fillStyle=v?'#f4ead0':'#dfe9d6';x.fillRect(0,0,s,s);x.strokeStyle='#7f9c86';x.lineWidth=2;x.strokeRect(1,1,s-2,s-2);x.translate(s/2,s/2);
  for(let k=0;k<4;k++){x.save();x.rotate(k*PI/2);x.fillStyle='#3c8a74';x.beginPath();x.moveTo(s*.46,s*.46);x.quadraticCurveTo(s*.42,s*.14,s*.17,s*.17);x.quadraticCurveTo(s*.14,s*.42,s*.46,s*.46);x.fill();x.fillStyle=v?'#d4574e':'#e08a7c';x.beginPath();x.ellipse(0,-s*.2,s*.1,s*.17,0,0,7);x.fill();x.fillStyle='#fff2da';x.beginPath();x.ellipse(0,-s*.18,s*.035,s*.09,0,0,7);x.fill();x.restore()}
  x.fillStyle='#e9b64d';x.beginPath();x.arc(0,0,s*.1,0,7);x.fill();x.restore()}
function wallTex(){return cvs(1056,640,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f3dfb6');g.addColorStop(.5,'#f8ebcd');g.addColorStop(1,'#f1dcb4');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){x.fillStyle=`rgba(${rnd()<.5?'255,250,230':'205,160,105'},${.05+rnd()*.07})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h*.75,30+rnd()*90,14+rnd()*40,rnd()*3,0,7);x.fill()}
  const s=66;for(let i=0;i*s<w;i++)for(let j=0;j<2;j++)majolica(x,i*s,h-s*(j+1)-22,s,(i+j)&1);
  x.fillStyle='#8a4f30';x.fillRect(0,h-s*2-36,w,15);x.fillStyle='#6a3b25';x.fillRect(0,h-22,w,22);x.fillStyle='rgba(255,220,170,.35)';x.fillRect(0,h-s*2-35,w,4)})}
function peony(x,X,Y,r,a,b){x.save();x.translate(X,Y);x.rotate(rnd()*6);for(let l=0;l<4;l++){const n=7-l,q=r*(1-l*.24);x.fillStyle=[a,b,'#ffe3e0','#fff6ee'][l];for(let k=0;k<n;k++){x.save();x.rotate(k*2*PI/n+l*.5);x.beginPath();x.ellipse(0,-q*.55,q*.42,q*.5,0,0,7);x.fill();x.strokeStyle='rgba(130,20,40,.3)';x.lineWidth=1.5;x.stroke();x.restore()}}x.fillStyle='#f3b93f';x.beginPath();x.arc(0,0,r*.13,0,7);x.fill();x.restore()}
function clothPaint(x,w,h,bg='#cf2f3f'){x.fillStyle=bg;x.fillRect(0,0,w,h);const u=w/4;for(let j=-1;j<h/u+1;j++)for(let i=-1;i<5;i++){const X=(i+(j&1?.5:0))*u,Y=j*u*.9;for(let k=0;k<5;k++){x.save();x.translate(X,Y);x.rotate(k*1.26+i);x.fillStyle=k&1?'#2f8d78':'#6db58f';x.beginPath();x.ellipse(0,-u*.45,u*.1,u*.22,.3,0,7);x.fill();x.restore()}peony(x,X,Y,u*.4,'#e8657e','#f6a3ae');x.fillStyle='#ffd879';x.beginPath();x.arc(X+u*.5,Y+u*.1,u*.05,0,7);x.fill()}}
const cloth=()=>G.cloth||(G.cloth=cvs(512,512,(x,w,h)=>clothPaint(x,w,h)));
function cloud(x,X,Y,s){x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.arc(0,0,12,PI*.9,PI*2.6);x.arc(0,0,5,PI*2.6,PI,true);x.moveTo(12,4);x.quadraticCurveTo(26,-6,34,4);x.quadraticCurveTo(26,14,0,13);x.stroke();x.restore()}
function rugTex(k){return cvs(512,512,(x,w)=>{const c=w/2,ring=(r,s,l)=>{x.strokeStyle=s;x.lineWidth=l;x.beginPath();x.arc(c,c,r,0,7);x.stroke()};x.beginPath();x.arc(c,c,c-2,0,7);x.clip();
  if(k==='cloth'){clothPaint(x,w,w);ring(c-12,'#2f7a68',24);ring(c-28,'#f2c768',6)}
  else{const ind=k==='indigo',bg=ind?'#2d4c74':'#b3282a',hi=ind?'#dbe6ec':'#f0c063';x.fillStyle=bg;x.fillRect(0,0,w,w);ring(c-10,ind?'#1e3554':'#7e1a1f',20);ring(c-28,hi,5);ring(c-86,hi,3);x.strokeStyle=hi;x.lineWidth=4;x.lineCap='round';
    for(let i=0;i<12;i++){x.save();x.translate(c,c);x.rotate(i*PI/6);if(ind){x.fillStyle=hi;for(let q=0;q<5;q++){x.save();x.translate(0,-c+57);x.rotate(q*1.257);x.beginPath();x.ellipse(0,-9,5,9,0,0,7);x.fill();x.restore()}}else cloud(x,-10,-c+56,.95);x.restore()}
    for(let i=0;i<8;i++){x.save();x.translate(c,c);x.rotate(i*PI/4);x.fillStyle=ind?'rgba(219,230,236,.85)':'#e2574b';x.beginPath();x.moveTo(0,-30);x.bezierCurveTo(48,-70,30,-140,0,-150);x.bezierCurveTo(-30,-140,-48,-70,0,-30);x.fill();x.strokeStyle=ind?bg:hi;x.lineWidth=4;x.stroke();x.restore()}x.fillStyle=hi;x.beginPath();x.arc(c,c,32,0,7);x.fill()}})}
function paper(text,w,h,k){return cvs(w,h,(x)=>{const gold=k==='gold',fl=k==='cloth';if(fl){x.fillStyle='#d8304a';x.fillRect(0,0,w,h);x.strokeStyle='#2f8d78';x.lineWidth=9;x.strokeRect(4,4,w-8,h-8);const e=h>w?[[w*.2,24],[w*.78,30],[w*.22,h-26],[w*.8,h-22]]:[[24,h*.24],[28,h*.8],[w-26,h*.24],[w-22,h*.8]];e.forEach(q=>{x.fillStyle='#6db58f';for(let i=0;i<4;i++){x.beginPath();x.ellipse(q[0]+Math.cos(i*1.57)*24,q[1]+Math.sin(i*1.57)*24,12,7,i*1.57,0,7);x.fill()}peony(x,...q,27,'#f08aa0','#fbc0c8')})}else{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,gold?'#a31f24':'#d93a30');g.addColorStop(1,gold?'#8c191f':'#c42c27');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<w*h/900;i++){x.fillStyle=`rgba(246,200,96,${gold?.5:.35})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}x.strokeStyle=gold?'#f0c25c':'rgba(250,205,110,.7)';x.lineWidth=3;x.strokeRect(6,6,w-12,h-12)}
  x.fillStyle=gold?'#f7cf72':fl?'#fff3d6':'#2a1512';x.textAlign='center';x.textBaseline='middle';const n=text.length,v=h>w,in_=fl?.8:.94,z=v?Math.min(w*.76,h*in_/n*.9):Math.min(h*.76,w*in_/n*.9);x.font=`700 ${z}px ${KAI}`;for(let i=0;i<n;i++)x.fillText(text[i],v?w/2:w*in_*(i+.5)/n+w*(1-in_)/2,v?h*in_*(i+.5)/n+h*(1-in_)/2:h/2)})}
function fu(ch,k){return cvs(256,256,(x)=>{x.translate(128,128);x.rotate(PI/4);x.fillStyle=k==='gold'?'#9d1f22':'#d2342c';x.fillRect(-86,-86,172,172);x.strokeStyle='#f0c25c';x.lineWidth=5;x.strokeRect(-76,-76,152,152);x.rotate(-PI/4);x.fillStyle=k==='gold'?'#f7cf72':'#2a1512';x.font=`700 128px ${KAI}`;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,0,4)})}

/* ── 房子 ── */
function house(){const g=new T.Group();
  const b=kit(.03);b.a(rbox(S+.62,.34,S+.62,.06),0xcdbb9a,S/2-.05,-.19,S/2-.05,{b:0x9c8566});b.a(rbox(S+.95,.22,S+.95,.06),0xa9674a,S/2-.05,-.46,S/2-.05,{b:0x7c4431});
  b.a(box(.26,WH,S+.26),C.cream,-.14,WH/2,S/2-.13).a(box(S,WH,.26),C.cream,S/2,WH/2,-.14);
  /* 木柱、樑 */
  [[.1,S-.1],[.1,.1],[S-.1,.1]].forEach(([x,z])=>b.a(rbox(.24,WH,.24,.04),C.wood,x,WH/2,z,{b:C.dark}));
  b.a(rbox(.2,.24,S,.04),C.wood,.1,WH-.12,S/2).a(rbox(S,.24,.2,.04),C.wood,S/2,WH-.12,.1);
  /* 屋脊：白灰＋綠釉花磚＋紅瓦，外側往上翹（燕尾） */
  const ridge=(len)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(len,0);s.quadraticCurveTo(len+.35,.1,len+.62,.62);s.quadraticCurveTo(len+.1,.34,len-.8,.3);s.lineTo(0,.28);s.lineTo(0,0);const q=new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:8});q.translate(0,0,-.17);return q};
  const roof=(k)=>{for(let i=0;i<23;i++){k.a(cyl(.125,.125,.74,10),i%2?0xc3573a:0xd0694a,.12+i*.29,WH+.13,-.2,{r:[PI/2-.32,0,0]});k.a(cyl(.135,.135,.05,12),0xe39a5c,.12+i*.29,WH+.035,.17,{r:[PI/2-.32,0,0]})}
    k.a(ridge(S-.1),0xf5ead3,0,WH+.36,-.36,{b:0xdcc69c});for(let i=0;i<10;i++)k.a(rbox(.4,.15,.04,.015),i%2?C.jade:0xe0a53f,.5+i*.6,WH+.5,-.16,{line:.012})};
  b.a(rbox(.62,.4,.62,.05),0xf5ead3,-.32,WH+.5,-.32,{b:0xdcc69c}).a(cyl(.16,.2,.34,10),C.jade,-.2,WH+.16,-.2);   // 兩道屋脊的轉角
  g.add(b.done());
  const r1=kit(.03);roof(r1);const r1g=r1.done();r1g.children[0].castShadow=false;g.add(r1g);
  const b2=kit(.03);roof(b2);const r2=b2.done();r2.children[0].castShadow=false;r2.scale.x=-1;r2.rotation.y=PI/2;r2.position.z=-.02;g.add(r2);   // 鏡射到左牆
  const fl=new T.Mesh(new T.PlaneGeometry(S,S),matT(hexFloor()));fl.rotation.x=-PI/2;fl.position.set(S/2,.005,S/2);fl.receiveShadow=true;g.add(fl);
  const wt=wallTex(),w1=new T.Mesh(new T.PlaneGeometry(S,WH),matT(wt)),w2=new T.Mesh(new T.PlaneGeometry(S,WH),matT(wt,{color:0xf2e6d8}));w1.rotation.y=PI/2;w1.position.set(.005,WH/2,S/2);w2.position.set(S/2,WH/2,.005);w1.receiveShadow=w2.receiveShadow=true;g.add(w1,w2);
  /* 左牆：綠色雙開木門 */
  const d=kit(.018),lg=glowMat(0xffe9b8,0xffb84d);glow.push(lg);
  d.a(rbox(2.2,.2,.22,.03),C.jade,0,2.78,.06).a(rbox(.18,2.7,.2,.03),C.jade,-1.01,1.35,.06).a(rbox(.18,2.7,.2,.03),C.jade,1.01,1.35,.06).a(rbox(2.2,.14,.34,.03),0xb9aa8c,0,.07,.1);
  [-1,1].forEach(s=>{const c=s*.46;d.a(rbox(.08,2.5,.1,.02),C.jade2,c-.41,1.4,.07).a(rbox(.08,2.5,.1,.02),C.jade2,c+.41,1.4,.07);[.2,1.15,2.6].forEach(y=>d.a(rbox(.88,.1,.1,.02),C.jade2,c,y,.07));d.a(rbox(.72,.84,.05,.02),0x3f8f7a,c,.67,.05).a(rbox(.5,.6,.04,.02),C.jade,c,.67,.08);
    for(let i=-1;i<=1;i++)d.a(box(.035,1.4,.04),C.jade2,c+i*.2,1.88,.07,{line:.01});for(let j=0;j<5;j++)d.a(box(.76,.035,.04),C.jade2,c,1.4+j*.24,.075,{line:.01});
    d.a(tor(.07,.018,6,16),C.gold,s*.12,1.2,.15,{line:.01}).a(sph(.035),C.gold,s*.12,1.27,.14)});
  const dg=d.done();[-.46,.46].forEach(c=>{const p=new T.Mesh(new T.PlaneGeometry(.78,1.42),lg);p.position.set(c,1.88,.045);dg.add(p)});dg.rotation.y=PI/2;dg.position.set(0,0,2.75);g.add(dg);
  /* 右牆：圓花窗 */
  const w=kit(.018);w.a(tor(.86,.085,10,44),C.jade).a(tor(.72,.03,6,40),C.jade2,0,0,.02,{line:.01});[-.45,-.15,.15,.45].forEach(v=>{const l=2*Math.sqrt(.76*.76-v*v);w.a(box(.04,l,.05),C.jade2,v,0,.02,{line:.01}).a(box(l,.04,.05),C.jade2,0,v,.025,{line:.01})});
  [0,1,2,3].forEach(i=>w.a(sph(.07),C.gold,Math.cos(i*PI/2+PI/4)*.86,Math.sin(i*PI/2+PI/4)*.86,.07,{s:[1,1,.5]}));
  const wg=w.done(),gp=new T.Mesh(new T.CircleGeometry(.82,40),lg);gp.position.z=.012;wg.add(gp);wg.position.set(3.15,2.62,.03);g.add(wg);
  /* 長案（翹頭案）與圓桌、鼓凳 */
  const f=kit(.02);f.at(3.15,0,.5,0,1,k=>{k.a(rbox(3.3,.11,.72,.04),C.wood,0,1.06,0,{b:C.dark}).a(rbox(2.9,.2,.06,.02),C.dark,0,.9,.3);[-1,1].forEach(s=>{k.a(rbox(.13,.98,.13,.03),C.wood,s*1.35,.5,.25,{b:C.dark}).a(rbox(.13,.98,.13,.03),C.wood,s*1.35,.5,-.25,{b:C.dark}).a(tor(.1,.045,8,14,PI*1.3),C.wood,s*1.62,1.16,0,{r:[0,PI/2,0]}).a(rbox(.1,.1,.72,.03),C.wood,s*1.64,1.14,0)});
    for(let i=0;i<3;i++)k.a(rbox(.86,.26,.05,.02),0xad6a3e,(i-1)*.92,.87,.33,{line:.012}).a(sph(.035),C.gold,(i-1)*.92,.87,.38);k.a(rbox(2.7,.07,.5,.02),C.wood,0,.24,0)});
  f.at(3.2,0,3.2,0,1,k=>{k.a(cyl(1.02,.98,.1,36),0xb56f3f,0,.86,0,{b:C.wood}).a(cyl(.84,.78,.14,32),C.dark,0,.75,0).a(lathe([[.48,0],[.46,.08],[.16,.15],[.2,.3],[.12,.5],[.16,.72]]),C.wood,0,0,0,{b:C.dark});
    [[1.42,.4],[.35,1.45],[-1.38,.55],[.45,-1.42]].forEach(([x,z],i)=>k.a(lathe([[0,.02],[.2,.02],[.25,.08],[.3,.27],[.25,.45],[.2,.5],[0,.5]],18),i%2?0x3f8a93:0xd8dccb,x,0,z).a(tor(.265,.022,6,20),C.gold,x,.42,z,{r:[PI/2,0,0],line:.008}).a(cyl(.21,.21,.07,18),C.red,x,.53,z))});
  g.add(f.done());return g}

/* 屋後的老梅樹：從牆後面長上來 */
function plum(){const k=kit(.028),tip=[],br=(p,w)=>k.a(tube(p,w,14),0x6a4334,0,0,0,{b:0x53342a});
  br([[0,2,0],[.1,4.2,0],[-.25,5.2,.1],[.15,6.1,0]],.17);[[[-.15,5,0],[-1.0,5.6,.9],[-1.5,6.3,1.5],[-2.1,6.4,2.2]],[[-.1,5.3,0],[.9,5.9,-.8],[1.5,6.0,-1.5],[2.2,6.6,-2.1]],[[.1,6,0],[-.3,6.7,.35],[-.5,7.3,.5],[-1.0,7.7,1.0]],[[.1,6,0],[.5,6.7,-.5],[.7,7.4,-.6],[1.2,7.6,-1.2]],[[-1.0,5.6,.9],[-1.1,6.4,.95],[-1.3,7.0,1.3]],[[.9,5.9,-.8],[1.1,6.6,-1.0],[1.5,7.1,-1.5]]].forEach((p,i)=>{br(p,i<2?.09:.06);const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));for(let j=0;j<(low?9:15);j++){const v=c.getPoint(.22+j/(low?9:15)*.78);tip.push([v.x+(rnd()-.5)*.5,v.y+(rnd()-.5)*.5,v.z+(rnd()-.5)*.5])}});
  tip.forEach((p,i)=>i%5===4?k.a(sph(.07,7,5),0xd94a5a,...p,{line:.012}):flower(k,...p,.17+rnd()*.07,[0xf7aab4,0xfcd9da,0xf08d9c][i%3],0xf5c44f));const g=k.done();g.children[0].castShadow=false;g.position.set(-.9,-.4,-.9);return g}

/* ── 擺設：每格三款 ── */
const leafBall=(k,x,y,z,r,c,n)=>{for(let i=0;i<n;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/n);k.a(sph(r*.5,9,7),i%3?c:C.leaf2,x+Math.sin(b)*Math.cos(a)*r*.66,y+Math.cos(b)*r*.62,z+Math.sin(b)*Math.sin(a)*r*.66)}};
const envelope=(k,x,y,z,ry)=>k.at(x,y,z,ry,1,q=>q.a(rbox(.13,.2,.02,.008),C.red,0,0,0,{line:.01}).a(sph(.025,8,6),C.gold,0,.02,.015,{line:0}));
const flower=(k,x,y,z,r,c,m=0xf5c44f,ry=PI/4)=>k.at(x,y,z,ry,1,q=>{for(let i=0;i<5;i++)q.a(sph(r*.55,7,5),c,Math.cos(i*1.257+.3)*r*.62,Math.sin(i*1.257+.3)*r*.62,0,{s:[1,1,.45],line:.008});q.a(sph(r*.3,7,5),m,0,0,r*.25,{line:0})});
const vase=(k,c,s=1,n=3)=>{k.a(lathe([[0,0],[.2*s,0],[.3*s,.14*s],[.34*s,.36*s],[.22*s,.62*s],[.13*s,.76*s],[.19*s,.86*s],[.15*s,.86*s],[0,.7*s]]),c);for(let i=0;i<n;i++)k.a(tor([.31,.335,.17][i]*s,.014,6,24),0x315f9c,0,[.16,.42,.71][i]*s,0,{r:[PI/2,0,0],line:0})};
const orange=(k,x,y,z,r=.1)=>k.a(sph(r,12,9),C.orange,x,y,z,{s:[1,.88,1],b:0xd86d1c}).a(sph(r*.35,6,4),C.leaf2,x+r*.2,y+r*.9,z,{s:[1.4,.4,.8],line:.008});
const bowl=(k,x,z,y,r,c,fill)=>{k.a(lathe([[0,0],[r*.5,0],[r*.85,r*.35],[r,r*.55],[r*.9,r*.55],[0,r*.3]],18),c,x,y,z);if(fill)k.a(cyl(r*.88,r*.8,.02,18),fill,x,y+r*.47,z,{line:0})};
const plate=(k,x,z,y,r,c=0xf7f1e2)=>k.a(cyl(r,r*.72,.045,24),c,x,y+.02,z);
const B={
 couplet:{
  spring:()=>couplet('羊開福至','花好人圓','新春大吉','red','福'),cloth:()=>couplet('一家圓滿','四季平安','歡喜過年','cloth','春'),gold:()=>couplet('春回大地','福滿人間','喜氣洋洋','gold','囍')},
 lantern:{red:()=>lanterns('red'),cloth:()=>lanterns('cloth'),palace:()=>lanterns('palace')},
 flower:{
  kumquat:()=>{const k=kit();k.a(lathe([[0,0],[.3,0],[.42,.3],[.46,.5],[.5,.54],[.46,.58],[0,.5]]),0x3a7c8c,0,0,0,{b:0x275a68}).a(tor(.44,.03,6,28),C.gold,0,.36,0,{r:[PI/2,0,0],line:.008}).a(cyl(.05,.07,.6,8),C.dark,0,.8,0);leafBall(k,0,1.45,0,.62,C.leaf,22);leafBall(k,0,2.02,0,.36,0x62994f,10);
    for(let i=0;i<26;i++){const a=i*2.4,y=1.05+i*.043,r=i>19?.4:.64-Math.abs(y-1.45)*.35;k.a(sph(.085,9,7),C.orange,Math.cos(a)*r,y,Math.sin(a)*r,{b:0xdc7420,line:.012})}[[.5,1.2,.35,.9],[.25,1.6,.6,.3],[.62,1.6,-.02,1.4],[.15,1.15,.66,.2]].forEach(e=>envelope(k,...e));return k.done()},
  peach:()=>{const k=kit();vase(k,0xf4f1e6,1.15);const tip=[];[[.5,2.4,.1],[-.35,2.3,.45],[.15,2.7,-.2],[.55,1.9,.55],[-.2,2.0,-.5],[.0,2.2,.6]].forEach(([x,y,z],i)=>{const m=[x*.35+.06*(i%2),1.45,z*.3];k.a(tube([[0,.75,0],m,[x,y,z]],.032,10),C.dark);k.a(tube([m,[x*.7+.22,y*.82,z-.12],[x*.6+.4,y*.9,z-.2]],.018,8),C.dark);for(let j=0;j<7;j++){const t=.35+j*.11;tip.push([m[0]+(x-m[0])*t+(j%2?.06:-.06),m[1]+(y-m[1])*t,m[2]+(z-m[2])*t+.03])}tip.push([x*.6+.4,y*.9,z-.2],[x*.7+.22,y*.83,z-.1])});
    tip.forEach((p,i)=>i%4===3?k.a(sph(.045,7,5),0xe0546f,...p,{line:.008}):flower(k,...p,.115,i%3?0xf6a5b4:0xfbd0d4,0xd8405c));return k.done()},
  willow:()=>{const k=kit();k.a(lathe([[0,0],[.26,0],[.3,.1],[.25,.5],[.2,.95],[.27,1.02],[.2,1.02],[0,.9]]),0xb32d2c,0,0,0,{b:0x7f1b20}).a(tor(.27,.02,6,24),C.gold,0,.2,0,{r:[PI/2,0,0],line:.006}).a(tor(.225,.02,6,24),C.gold,0,.8,0,{r:[PI/2,0,0],line:.006});
    for(let i=0;i<11;i++){const a=i*2.4,q=.22+(i%4)*.11,h=2.15+(i%3)*.28;const x=Math.cos(a)*q,z=Math.sin(a)*q;k.a(tube([[0,.9,0],[x*.5,1.5,z*.5],[x*1.3,h,z*1.3]],.014,8),0x7b4a2c,0,0,0,{line:.01});for(let j=0;j<7;j++){const t=.28+j*.115;k.a(sph(.05,7,6),0xf4efe4,x*1.3*t+(j%2?.035:-.035),.9+(h-.9)*t,z*1.3*t,{s:[.8,1.35,.8],b:0xd08b84,line:.01})}}k.a(tor(.2,.05,8,20),C.gold,0,1.14,0,{r:[PI/2,0,0]}).a(rbox(.07,.4,.02,.01),C.gold,.2,.97,.16,{r:[0,PI/4,.2]});return k.done()}},
 table:{
  hotpot:()=>{const k=kit(.016);k.a(lathe([[0,0],[.26,0],[.2,.1],[.46,.2],[.5,.36],[.42,.36],[0,.3]]),0xd08a3e,0,0,0,{b:0x99571f}).a(cyl(.42,.42,.03,28),0xe9b464,0,.33,0,{line:0}).a(lathe([[.15,.3],[.12,.55],[.16,.62],[.1,.62],[0,.5]]),0xd08a3e).a(tor(.09,.025,6,14),0x99571f,.53,.28,0).a(tor(.09,.025,6,14),0x99571f,-.53,.28,0);
    [[.28,0xf4efe0],[.8,0x6fa04d],[1.5,0xe2604a],[2.2,0xf7d9a0],[2.9,0xf4efe0],[3.6,0x6fa04d],[4.3,0xe98d3f],[5.2,0xf2b3a0]].forEach(([a,c])=>k.a(sph(.085,9,7),c,Math.cos(a)*.28,.36,Math.sin(a)*.28,{s:[1,.7,1],line:.01}));
    [0,1,2,3].forEach(i=>{const a=i*PI/2+.25;bowl(k,Math.cos(a)*.8,Math.sin(a)*.8,0,.13,i%2?0xf7f1e2:0x8fc0b4,0xfffdf4)});[[.75,0xdf6a55],[2.35,0x7cae58],[3.9,0xf4efe0],[5.5,0xe7a34a]].forEach(([a,c])=>{const x=Math.cos(a)*.78,z=Math.sin(a)*.78;plate(k,x,z,0,.19);for(let i=0;i<5;i++)k.a(sph(.055,7,5),c,x+Math.cos(i*1.3)*.08,.07,z+Math.sin(i*1.3)*.08,{line:.008})});return k.done()},
  feast:()=>{const k=kit(.016);k.a(sph(.4,24,10),0xf7f1e2,0,.03,0,{s:[1.25,.09,.8]}).a(sph(.3,16,10),0xd9634a,-.03,.1,0,{s:[1.15,.32,.5],b:0xf2b58c}).a(new T.ConeGeometry(.16,.22,4),0xc24c38,.37,.1,0,{r:[0,0,PI/2],s:[1,1,.35]}).a(sph(.025),0x221411,-.28,.17,.08,{line:0});for(let i=0;i<5;i++)k.a(box(.14,.012,.02),C.leaf,-.1+i*.07,.2,(i%2-.5)*.08,{r:[0,i,.1],line:0});
    const at=(a,r=.76)=>[Math.cos(a)*r,Math.sin(a)*r];let [x,z]=at(.9);plate(k,x,z,0,.23);for(let i=0;i<5;i++)k.a(tor(.065,.028,7,12,PI*1.3),0xf08050,x+Math.cos(i*1.26)*.1,.09,z+Math.sin(i*1.26)*.1,{r:[PI/2,0,i]});[x,z]=at(2.2);bowl(k,x,z,0,.25,0x3f8a93,0xf0d9a0);for(let i=0;i<4;i++)k.a(sph(.07,8,6),0xfff5df,x+Math.cos(i*1.6)*.09,.15,z+Math.sin(i*1.6)*.09,{line:.008});
    [x,z]=at(3.6);plate(k,x,z,0,.23);for(let i=0;i<6;i++)k.a(rbox(.13,.06,.1,.02),i%2?0xf3e6c8:0xe9c690,x-.1+(i%3)*.1,.07+(i>2?.06:0),z+(i%2)*.06,{r:[0,.4,0],line:.01});[x,z]=at(4.95);plate(k,x,z,0,.24);k.a(sph(.17,12,8),0xc97835,x,.13,z,{s:[1.2,.8,1]}).a(cyl(.025,.03,.16,7),0xf3e2c0,x+.2,.17,z,{r:[0,0,-1]});
    [.15,1.55,2.95,4.25,5.65].forEach(a=>{const[q,w]=at(a,.87);bowl(k,q,w,0,.1,0xf7f1e2,0xfffdf4)});return k.done()},
  cake:()=>{const k=kit(.016);k.a(cyl(.36,.3,.1,26),C.red,0,.05,0).a(cyl(.3,.3,.2,26),0xc9803f,0,.2,0,{b:0xa35a26}).a(sph(.05),C.red,0,.31,0,{s:[1,.4,1]});const at=(a,r=.72)=>[Math.cos(a)*r,Math.sin(a)*r];
    [.7,2.0].forEach((a,j)=>{const[x,z]=at(a);k.a(lathe([[0,0],[.13,0],[.18,.14],[0,.14]],14),0xf7f1e2,x,0,z);for(let i=0;i<4;i++)k.a(sph(.1,9,7),j?0xf7c6c8:0xf09aa4,x+Math.cos(i*1.57)*.07,.2,z+Math.sin(i*1.57)*.07,{s:[1,1.15,1]})});
    let[x,z]=at(3.6);k.a(sph(.16,16,10),0x9b4b35,x,.14,z,{s:[1.1,.85,1],b:0x6f2f23}).a(tube([[x-.14,.12,z],[x-.26,.17,z],[x-.3,.25,z]],.03,8),0x9b4b35).a(tor(.09,.022,6,14),0x9b4b35,x+.19,.16,z).a(sph(.03),C.gold,x,.3,z);[4.5,5.2,5.9].forEach(a=>{const[q,w]=at(a,.76);k.a(lathe([[0,0],[.05,0],[.08,.1],[.07,.1],[0,.05]],12),0xf7f1e2,q,0,w).a(cyl(.06,.06,.01,12),0xc98a3c,q,.08,w,{line:0})});[x,z]=at(2.85,.75);plate(k,x,z,0,.19);for(let i=0;i<6;i++)k.a(sph(.05,7,5),0xe6b27a,x+Math.cos(i)*.09,.07,z+Math.sin(i)*.09,{s:[1.5,.8,.9],line:.008});return k.done()}},
 desk:{
  pineapple:()=>{const k=kit(.016);[-1,1].forEach(s=>{k.at(s*1.05,0,0,0,1,q=>{q.a(cyl(.21,.17,.07,20),C.red,0,.035,0).a(sph(.2,12,10),0xeba53a,0,.3,0,{s:[.85,1.2,.85],b:0xc8742a});for(let i=0;i<18;i++){const a=i*2.4,y=.12+i*.02,r=.17*Math.sqrt(Math.max(.1,1-((y-.3)/.26)**2));q.a(sph(.028,5,4),0xb9632a,Math.cos(a)*r,y,Math.sin(a)*r,{line:0})}for(let i=0;i<10;i++){const a=i*2.4,w=i<6?.5:.18;q.a(new T.ConeGeometry(.045,.3,5),i%2?C.leaf:C.leaf2,Math.cos(a)*w*.16,.63,Math.sin(a)*w*.16,{r:[Math.sin(a)*w,0,-Math.cos(a)*w],line:.01})}q.a(tor(.175,.022,6,18),C.red,0,.22,0,{r:[PI/2,0,0],line:.006})})});
    k.a(cyl(.36,.22,.12,24),0xf4f1e6,0,.06,0);[[-.17,.19,.08],[.17,.19,.08],[0,.19,-.14],[0,.19,.2],[-.08,.35,0],[.1,.35,.06],[.01,.5,.03]].forEach(p=>orange(k,...p,.115));return k.done()},
  candy:()=>{const k=kit(.016);k.a(cyl(.44,.42,.18,8),C.deep,-.65,.09,0).a(cyl(.38,.38,.03,8),C.gold,-.65,.185,0);for(let i=0;i<14;i++){const a=i*2.4,r=.07+.019*i;k.a(i%3?sph(.06,7,5):rbox(.1,.07,.07,.02),[0xe8574d,0xf3c34e,0x5aa37c,0xf2a0aa,0xfff3dc][i%5],-.65+Math.cos(a)*r,.24,Math.sin(a)*r,{line:.01,r:[0,a,0]})}
    k.at(.55,0,-.05,0,1,q=>{q.a(rbox(.86,.56,.36,.07),0xb56f3f,0,.3,0,{b:C.wood}).a(rbox(.46,.4,.03,.02),0xe7cf9c,-.14,.32,.18,{line:.01});for(let i=0;i<5;i++)q.a(box(.4,.016,.02),0x8a5a35,-.14,.2+i*.06,.2,{line:0});q.a(cyl(.07,.07,.05,16),C.gold,.27,.4,.2,{r:[PI/2,0,0]}).a(cyl(.05,.05,.05,16),C.cream,.27,.2,.2,{r:[PI/2,0,0]}).a(cyl(.008,.008,.6,5),0x777777,.36,.8,-.1,{r:[0,0,-.4],line:.008})});envelope(k,-.02,.11,.18,.3);envelope(k,1.2,.11,.1,.6);k.a(rbox(.3,.04,.2,.01),C.red,1.25,.02,.05,{r:[0,.3,0]});return k.done()},
  narcissus:()=>{const k=kit(.016);k.at(1.1,0,0,0,.62,q=>vase(q,0xf4f1e6));[[-1.25,.1,.05],[-1.05,.1,.15],[-1.16,.27,.1]].forEach(p=>orange(k,...p,.11));k.at(1.1,.5,0,0,1,q=>{for(let i=0;i<5;i++){const a=i*1.3;q.a(tube([[0,0,0],[Math.cos(a)*.08,.2,0],[Math.cos(a)*.2,.36+.05*(i%2),Math.sin(a)*.1]],.012,6),C.leaf2,0,0,0,{line:.008});flower(q,Math.cos(a)*.2,.4+.05*(i%2),Math.sin(a)*.1+.02,.1,0xe4574f,0xf5c44f)}});const g=k.done();
    const tx=new T.TextureLoader().load('plants/narcissus-6.webp',undefined),m=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,alphaTest:.05}));m.scale.set(1.35,1.35,1);m.center.set(.5,.06);m.position.set(-.1,.02,.1);m.userData.lit=1;glow.push(m.material);g.add(m);return g}},   // 水仙用大熊自己生的插畫
 rug:{cloud:()=>rug('cloud'),cloth:()=>rug('cloth'),indigo:()=>rug('indigo')},
 front:{
  lion:()=>{const k=kit(.02);k.a(sph(.5,20,14),C.red,0,.62,0,{s:[1.08,.92,.95],b:C.deep});for(let i=0;i<15;i++){const a=PI*.02+i*PI*.96/14;k.a(sph(.125,9,7),C.white,Math.cos(a)*.58,.62+Math.sin(a)*.5,-.02)}
    k.a(rbox(.86,.14,.42,.06),C.gold,0,.26,.33).a(rbox(.74,.1,.36,.04),0x7e1a1f,0,.36,.36,{line:0}).a(rbox(.86,.13,.4,.06),C.red,0,.5,.4);for(let i=0;i<6;i++)k.a(rbox(.09,.08,.03,.01),C.white,-.28+i*.112,.41,.57,{line:.008});for(let i=0;i<9;i++)k.a(sph(.07,8,6),C.white,-.4+i*.1,.2,.5,{line:.014});
    [-1,1].forEach(s=>{k.a(sph(.15,14,10),C.white,s*.23,.78,.38).a(sph(.09,12,8),0x2f7a68,s*.23,.78,.49,{line:.01}).a(sph(.055,10,8),0x221411,s*.23,.78,.55,{line:0}).a(sph(.02,6,5),C.white,s*.23+.03,.82,.6,{line:0});k.a(tor(.17,.035,7,18,PI),C.gold,s*.23,.84,.38);k.a(sph(.15,10,7),C.gold,s*.56,.95,.05,{s:[.55,1,.6],r:[0,0,-s*.5]}).a(sph(.08,8,6),C.pink,s*.58,.95,.11,{s:[.5,1,.5],r:[0,0,-s*.5],line:0})});
    k.a(sph(.12,12,9),C.gold,0,.6,.56,{s:[1.3,.8,.8]}).a(new T.ConeGeometry(.1,.3,10),C.gold,0,1.15,.18,{r:[.25,0,0]}).a(sph(.07),0x3f8a93,0,1.33,.22).a(cyl(.11,.11,.03,18),0xd7e7e4,0,.97,.42,{r:[PI/2-.5,0,0]});return k.done()},
  basket:()=>{const k=kit(.018);k.a(cyl(.52,.4,.42,24),0xcf9a54,0,.21,0,{b:0xa66c31});[.1,.22,.34].forEach((y,i)=>k.a(tor(.42+i*.045,.022,6,28),0x9c642c,0,y,0,{r:[PI/2,0,0],line:.008}));k.a(tor(.52,.035,7,30),0xb9803d,0,.42,0,{r:[PI/2,0,0]}).a(tor(.5,.032,7,24,PI),0x9c642c,0,.42,0,{r:[0,PI/4,0]});
    [[-.2,.5,.2],[.05,.5,.32],[-.33,.5,-.02]].forEach(p=>orange(k,...p,.13));k.a(cyl(.1,.1,.5,14),C.red,.2,.62,-.08,{r:[.1,0,-.2]}).a(cyl(.105,.105,.1,14),C.gold,.21,.62,-.08,{r:[.1,0,-.2]}).a(rbox(.3,.4,.16,.02),0x3f8a93,-.08,.62,-.2,{r:[0,.7,.08]}).a(cyl(.05,.06,.5,8),0xf7f1e2,.35,.66,.15,{r:[-.1,0,-.5],b:0xe7efd9});for(let i=0;i<5;i++)k.a(new T.ConeGeometry(.05,.36,5),C.leaf,.5+.03*i,.95,.2-i*.04,{r:[(i-2)*.2,0,-.6]});k.a(sph(.2,12,8),0xf7f1e2,.75,.17,.35,{s:[.8,.8,1.2],b:0xead9d0}).a(sph(.09,7,5),C.leaf,.75,.19,.08,{s:[1,.6,1.5]});return k.done()},
  cracker:()=>{const k=kit(.016);k.a(cyl(.36,.42,.1,20),C.dark,0,.05,0).a(cyl(.035,.045,2.0,10),C.wood,-.1,1.02,-.1,{b:C.dark}).a(tube([[-.1,2.0,-.1],[.05,2.15,.05],[.2,2.0,.2]],.03,10),C.wood);k.a(rbox(.17,.2,.17,.04),C.gold,.2,1.86,.2);for(let j=0;j<9;j++)for(let i=0;i<4;i++){const a=i*PI/2+j*.6;k.a(cyl(.042,.042,.19,8),(i+j)%4?C.red:0xd94b3c,.2+Math.cos(a)*.1,1.66-j*.155,.2+Math.sin(a)*.1,{r:[Math.sin(a)*.55,0,-Math.cos(a)*.55],line:.01})}k.a(cyl(.05,.13,.24,10),C.gold,.2,.26,.2);for(let i=0;i<22;i++)k.a(box(.07,.012,.05),[C.red,0xe66a55,C.gold][i%3],.2+Math.cos(i*2.4)*(.25+i*.024),.015,.2+Math.sin(i*2.4)*(.25+i*.024),{r:[0,i,0],line:0});return k.done()}},
 sheep:{scarf:()=>sheep('scarf'),hood:()=>sheep('hood'),hat:()=>sheep('hat')}
};
function couplet(a,b,c,k,f){const g=new T.Group(),p=(t,w,h,x,y)=>{const m=pic(t,w,h);m.position.set(x,y,0);g.add(m)};p(paper(a,110,470,k),.46,1.96,1.55,1.9);p(paper(b,110,470,k),.46,1.96,-1.37,1.9);p(paper(c,470,110,k),1.75,.41,0,3.2);[-.46,.46].forEach((x,i)=>{const m=pic(fu(i?f:(f==='囍'?'囍':f==='福'?'春':'福'),k),.82,.82);m.position.set(x,1.86,.1);g.add(m)});return g}
function oneLamp(k,s){const g=new T.Group(),q=kit(.018);const e=glowMat(k==='red'?0xdb3a30:0xffffff,k==='palace'?0xffc46b:0xff6a3a);glow.push(e);
  q.a(cyl(.014,.014,.6,5),C.dark,0,.66,0,{line:0}).a(cyl(.16,.2,.09,18),C.gold,0,.34,0).a(cyl(.2,.16,.09,18),C.gold,0,-.34,0).a(sph(.05),C.red,0,-.43,0).a(cyl(.035,.085,.36,10),k==='palace'?C.jade:C.red,0,-.66,0,{b:C.gold});
  let m;if(k==='palace'){e.map=cvs(384,128,(x,w,h)=>{x.fillStyle='#fff1cf';x.fillRect(0,0,w,h);for(let i=0;i<6;i++){x.save();x.translate(i*64+32,64);x.strokeStyle='#6a3b25';x.lineWidth=3;x.beginPath();x.moveTo(-18,50);x.quadraticCurveTo(-4,10,16,-44);x.stroke();for(let j=0;j<5;j++){x.fillStyle=j%2?'#e2574b':'#f0929a';x.beginPath();x.arc(-12+j*7+(j%2?8:-6),36-j*18,8,0,7);x.fill()}x.restore()}});m=new T.Mesh(new T.CylinderGeometry(.36,.3,.6,6,1,true),e);for(let i=0;i<6;i++){const a=i*PI/3;q.a(cyl(.022,.022,.64,6),C.jade,Math.sin(a)*.335,0,Math.cos(a)*.335,{r:[Math.cos(a)*.1,0,-Math.sin(a)*.1]})}q.a(cyl(.2,.46,.14,6),C.jade,0,.35,0).a(cyl(.36,.36,.05,6),C.jade,0,-.31,0);for(let i=0;i<6;i++)q.a(sph(.045),C.gold,Math.sin(i*PI/3)*.45,.31,Math.cos(i*PI/3)*.45)}
  else{if(k==='cloth')e.map=cloth();m=new T.Mesh(sph(.44,24,16),e);m.scale.y=.8;for(let i=0;i<10;i++)q.a(tor(.437,.009,4,24,PI),k==='red'?C.deep:0xf2c768,0,0,0,{r:[0,i*PI/5,PI/2],s:[.8,1,1],line:0})}
  m.castShadow=true;g.add(m);const o=new T.Mesh(m.geometry,G.ink);o.scale.copy(m.scale).multiplyScalar(1.05);g.add(o,q.done());g.scale.setScalar(s);return g}
function lanterns(k){const g=new T.Group();[[.62,3.08,.62,1.12],[.42,2.95,6.62,.84],[6.62,2.95,.42,.84]].forEach(([x,y,z,s],i)=>{const l=oneLamp(k,s);l.position.set(x,y,z);l.userData.ph=i*1.7;l.userData.sway=1;g.add(l)});return g}
function rug(k){const m=new T.Mesh(new T.CylinderGeometry(2.02,2.02,.03,56),[new T.MeshToonMaterial({color:k==='indigo'?0x1e3554:0x7e1a1f,gradientMap:toonMap}),matT(rugTex(k)),G.toon]);m.position.y=.016;m.receiveShadow=true;const g=new T.Group();g.add(m);return g}
function sheep(w){const k=kit(.022);for(let i=0;i<30;i++){const a=i*2.4,b=Math.acos(1-2*(i+.5)/30);k.a(sph(.27,11,8),C.white,Math.sin(b)*Math.cos(a)*.44,.78+Math.cos(b)*.36,Math.sin(b)*Math.sin(a)*.5-.12,{b:0xeadfce})}
  [[-.25,.2],[.25,.2],[-.25,-.4],[.25,-.4]].forEach(([x,z])=>k.a(cyl(.085,.075,.4,10),0x6b4738,x,.2,z).a(cyl(.085,.095,.1,10),0x3d2620,x,.05,z));
  k.a(sph(.34,18,13),0xf6d2b0,0,1.16,.48,{s:[.98,1,.85],b:0xf0bd98});for(let i=0;i<9;i++){const a=i*PI/4.2+.0;k.a(sph(.16,10,7),C.white,i<8?Math.cos(a)*.22:0,1.46+(i<8?Math.sin(a)*.05:.1),i<8?.4+Math.sin(a)*.14:.4)}
  [-1,1].forEach(s=>{k.a(sph(.13,10,7),0xf6d2b0,s*.42,1.2,.36,{s:[1.35,.55,.6],r:[0,0,-s*.45]}).a(sph(.07,8,6),C.pink,s*.43,1.2,.42,{s:[1.35,.5,.4],r:[0,0,-s*.45],line:0});
    const c=[];for(let i=0;i<=16;i++){const t=i/16,a=PI*.55-t*PI*1.9,r=.2-t*.1;c.push([s*(.34+Math.cos(a)*r*.75+t*.09),1.36+Math.sin(a)*r,.3+t*.09])}k.a(tube(c,.06,20),C.gold,0,0,0,{b:0xc4853a});
    k.a(sph(.042,10,8),0x2a1714,s*.135,1.17,.765,{s:[1,1.25,.6],line:0}).a(sph(.013,5,4),C.white,s*.135+.014,1.195,.79,{line:0}).a(sph(.06,9,6),0xf3988e,s*.215,1.07,.715,{s:[1,.6,.4],line:0})});
  k.a(sph(.035,8,6),0xc46a62,0,1.1,.785,{s:[1.3,.8,.7],line:0}).a(tor(.045,.011,5,10,PI),0x6b4738,-.042,1.055,.77,{r:[0,0,PI],line:0}).a(tor(.045,.011,5,10,PI),0x6b4738,.042,1.055,.77,{r:[0,0,PI],line:0});
  if(w==='scarf')k.a(tor(.31,.1,9,24),C.red,0,.88,.36,{r:[PI/2-.25,0,0]}).a(rbox(.18,.44,.07,.03),C.red,.2,.66,.72,{r:[-.1,0,.15]}).a(rbox(.19,.06,.08,.02),C.gold,.225,.5,.735,{r:[-.1,0,.15],line:.01});
  if(w==='hat'){k.a(cyl(.23,.27,.24,20),0x2d2430,0,1.66,.4).a(sph(.2,14,9),0x2d2430,0,1.8,.33,{s:[1,.75,.8]}).a(tor(.26,.03,6,24),C.gold,0,1.57,.4,{r:[PI/2,0,0]}).a(sph(.06),C.red,0,1.68,.66);[-1,1].forEach(s=>k.a(rbox(.4,.11,.03,.015),C.gold,s*.44,1.74,.34,{r:[0,0,s*.18]}));k.a(sph(.17,12,8),C.gold,0,.11,.95,{s:[1.45,.6,.8]}).a(sph(.1,10,7),C.gold,0,.21,.95)}
  const g=k.done();
  if(w==='hood'){const m=new T.Mesh(new T.SphereGeometry(.44,26,16,0,PI*2,0,1.72),matT(cloth(),{side:T.DoubleSide}));m.position.set(0,1.2,.4);m.rotation.x=-.98;m.castShadow=m.receiveShadow=true;const o=new T.Mesh(m.geometry,G.ink);o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.setScalar(1.05);g.add(m,o);
    const q=kit(.018);[-1,1].forEach(v=>q.a(sph(.15,12,8),0xd8304a,v*.16,.8,.76,{s:[1.15,.75,.5],r:[0,0,v*.35]}).a(rbox(.1,.26,.05,.02),0xd8304a,v*.09,.63,.78,{r:[-.1,0,v*.3]}));q.a(sph(.07),C.gold,0,.8,.83);g.add(q.done())}
  return g}

/* ── 掛軸：作品裱在綾布上 ── */
const SILK=['#2f6f62','#8f2a2c'];
function scroll(i,url){const g=new T.Group(),W=330,H=720,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.anisotropy=4;
  const base=()=>{x.fillStyle=SILK[i];x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,225,160,.2)';x.lineWidth=2.5;for(let r=0;r<13;r++)for(let q=0;q<5;q++)cloud(x,20+q*70+(r&1?30:0),30+r*58,.85);x.fillStyle='#d9b060';x.fillRect(0,84,W,7);x.fillRect(0,H-112,W,7);x.fillStyle='#f5ead0';x.fillRect(25,112,W-50,H-250);x.strokeStyle='#d9b060';x.lineWidth=4;x.strokeRect(25,112,W-50,H-250);[80,W-80].forEach(v=>{x.fillStyle='#f5ead0';x.fillRect(v-8,0,16,84)})};
  base();x.fillStyle='#b99c6e';x.font=`700 40px ${KAI}`;x.textAlign='center';['掛','上','作','品'].forEach((s,k)=>x.fillText(s,W/2,240+k*62));
  if(url){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{base();const bx=41,by=128,bw=W-82,bh=H-282,s=Math.max(bw/im.width,bh/im.height);x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();x.drawImage(im,bx+(bw-im.width*s)/2,by+(bh-im.height*s)/2,im.width*s,im.height*s);x.restore();tx.needsUpdate=true};im.src=url}
  const m=pic(tx,1.0,2.18,{transparent:false});m.castShadow=true;g.add(m);const k=kit(.014);[1.1,-1.1].forEach(y=>{k.a(cyl(.05,.05,1.12,12),C.dark,0,y,.01,{r:[0,0,PI/2]});[-1,1].forEach(s=>k.a(sph(.07),C.gold,s*.6,y,.01))});k.a(tube([[-.35,1.12,0],[0,1.34,0],[.35,1.12,0]],.012,8),C.red).a(sph(.03),C.gold,0,1.36,0);g.add(k.done());return g}

/* ── 位置 ── */
const POS={couplet:[.03,0,2.75,PI/2],lantern:[0,0,0,0],flower:[.78,0,5.92,0],table:[3.2,.91,3.2,.3],desk:[3.15,1.115,.5,0],rug:[3.2,0,3.2,PI/4],front:[2.75,0,5.8,PI/4.5],sheep:[5.75,0,3.45,PI/4.4],art0:[1.38,2.42,.07,0],art1:[4.95,2.42,.07,0]},SIZE={sheep:1.32,front:1.25};
const HIT={couplet:[.15,1.9,2.75,.3,3.4,3.4],lantern:[.6,3.1,.6,1,1.5,1],flower:[.78,1.2,5.92,1.1,2.4,1.1],table:[3.2,.9,3.2,2,.6,2],desk:[3.15,1.2,.5,3.3,1.2,.8],rug:[3.2,.03,3.2,3.8,.05,3.8],front:[2.75,.7,5.8,1.4,1.5,1.4],sheep:[5.75,1,3.45,1.5,2.3,1.5],art0:[1.38,2.4,.1,1.1,2.4,.15],art1:[4.95,2.4,.1,1.1,2.4,.15]};
function drop(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();[].concat(n.material||[]).forEach(m=>{const i=glow.indexOf(m);if(i>=0)glow.splice(i,1);if(m===G.toon||m===G.ink)return;if(m.map&&m.map!==G.cloth)m.map.dispose();m.dispose()})})}
function mount(s,o,bounce){const old=slots[s];if(old){sc.remove(old);drop(old)}slots[s]=o||null;if(s==='sheep')sheepG=o||null;if(o){const p=POS[s];o.position.set(p[0],p[1],p[2]);o.rotation.y=p[3];const z=SIZE[s]||1;o.scale.setScalar(z);o.userData.slot=s;sc.add(o);if(bounce)anim.push({o,z,t:0,y:p[1],wall:/couplet|art|rug/.test(s)})}R.shadowMap.needsUpdate=true;tone()}
const set=(s,id,b)=>mount(s,id&&B[s][id]?B[s][id]():null,b),setArt=(i,u,b)=>mount('art'+i,scroll(i,u),b);

/* ── 鏡頭與迴圈 ── */
const EL=.4,DIR=new T.Vector3(Math.cos(EL)*Math.SQRT1_2,Math.sin(EL),Math.cos(EL)*Math.SQRT1_2);
const GAP=34;   // 房子底尖到選單的距離（含選單上緣 7px 的金紅線）
let asp=1;   // 房子的高寬比，頁面用它算舞台最少要多高
function fit(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);const A=new T.Vector3(S/2-.1,1.55,S/2-.1);cam.position.copy(A).addScaledVector(DIR,20);cam.lookAt(A);cam.updateMatrixWorld();
  let x=0,y0=9,y1=-9;[[-.3,-.6,S+.75],[S+.75,-.6,-.3],[S+.4,-.6,S+.4],[-.4,WH+1.05,S+.5],[S+.5,WH+1.05,-.4],[-.3,WH+3.6,-.3]].forEach(p=>{const v=new T.Vector3(...p).applyMatrix4(cam.matrixWorldInverse);x=Math.max(x,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)});
  const top=opt.top||0,u=Math.max(2*x*1.0/w,(y1-y0)/(h-top-GAP)),ct=y1+(top+Math.max(0,h-top-GAP-(y1-y0)/u))*u;asp=(y1-y0)/x/2;cam.left=-w/2*u;cam.right=w/2*u;cam.top=ct;cam.bottom=ct-h*u;cam.updateProjectionMatrix()}
const DAY={s:[0xfff0d2,.66],h:[0xfff6ea,0xd8a888,.6]},NIGHT={s:[0x8f9ad6,.3],h:[0x8480b4,0x8a4a48,.56]},c1=new T.Color(),c2=new T.Color();
function mood(){const k=nk,mx=(a,b)=>c1.setHex(a).lerp(c2.setHex(b),k);sun.color.copy(mx(DAY.s[0],NIGHT.s[0]));sun.intensity=DAY.s[1]+(NIGHT.s[1]-DAY.s[1])*k;hemi.color.copy(mx(DAY.h[0],NIGHT.h[0]));hemi.groundColor.copy(mx(DAY.h[1],NIGHT.h[1]));hemi.intensity=DAY.h[2]+(NIGHT.h[2]-DAY.h[2])*k;lampL.forEach((l,i)=>l.intensity=k*[1.05,.7,.75][i]);tone()}
function tone(){glow.forEach(m=>{if(m.emissive)m.emissiveIntensity=.12+nk*.75;else m.color.setHex(0xffffff).lerp(c2.setHex(0xc9a59c),nk)})}
function tick(t){raf=requestAnimationFrame(tick);if(t-last<(low?48:30))return;const dt=Math.min(.06,(t-last)/1000);last=t;const s=t/1000;
  if(nk!==(isNight?1:0)){nk=Math.max(0,Math.min(1,nk+(isNight?dt:-dt)*1.6));mood()}
  if(!opt.calm){const L=slots.lantern;if(L)L.children.forEach(l=>{l.rotation.z=Math.sin(s*1.2+l.userData.ph)*.045;l.rotation.x=Math.cos(s*.9+l.userData.ph)*.03})}
  if(sheepG&&!opt.calm&&!anim.some(a=>a.o===sheepG)){const b=Math.sin(s*2)*.012;sheepG.scale.set(1-b,1+b,1-b).multiplyScalar(SIZE.sheep)}
  const n=anim.length;anim=anim.filter(a=>{a.t+=dt/.55;const q=Math.min(1,a.t);if(a.hop){const j=Math.abs(Math.sin(q*PI*2))*(1-q*.4)*.45;a.o.position.y=a.y+j}else{const e=1-Math.pow(1-q,3),w=Math.sin(q*PI*3)*(1-q)*.16;a.o.position.y=a.y+(a.wall?0:(1-e)*.7);a.o.scale.set(a.wall?.9+.1*e+w*.3:1+w,a.wall?.9+.1*e+w*.3:1-w,a.wall?1:1+w).multiplyScalar(a.z)}if(q>=1){a.o.position.y=a.y;a.o.scale.setScalar(a.z);R.shadowMap.needsUpdate=true}return q<1});
  R.render(sc,cam)}
function pick(e){const r=R.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
  const a=rc.intersectObjects(Object.values(slots).filter(Boolean),true).filter(h=>h.object.material!==G.ink)[0];let s=null;if(a){let o=a.object;while(o&&!o.userData.slot)o=o.parent;s=o&&o.userData.slot}
  if(!s||s==='rug'){const h=rc.intersectObjects(hits)[0];if(h)s=h.object.userData.slot}return s}

/* 選單上的小圖：用同一個畫布的角落畫一張再抄走，不另開畫布 */
function thumb(slot,id){const n=150,o=B[slot][id](),g=new T.Group();g.add(o);if(slot==='couplet')o.rotation.y=.0;if(slot==='lantern'){o.children.slice(1).forEach(l=>o.remove(l));o.children[0].position.set(0,0,0)}if(slot==='sheep'||slot==='front')o.rotation.y=PI/5;
  const s2=new T.Scene();s2.add(new T.HemisphereLight(0xfff6ea,0xd8a888,.62));const d=new T.DirectionalLight(0xfff0d2,.66);d.position.set(2,5,6);s2.add(d,g);o.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(o),c=bb.getCenter(new T.Vector3()),z=bb.getSize(new T.Vector3()),flat=slot==='couplet',r=flat?Math.max(z.x,z.y)/2*1.04:slot==='rug'?2.1:Math.hypot(z.x,z.y,z.z)/2*.82,q=new T.OrthographicCamera(-r,r,r,-r,.1,60);q.position.copy(c).add(flat?new T.Vector3(0,0,20):slot==='rug'?new T.Vector3(0,20,9):new T.Vector3(6,7,18));q.lookAt(c);
  const pr=R.getPixelRatio();R.setPixelRatio(1);R.setViewport(0,0,n,n);R.setScissor(0,0,n,n);R.setScissorTest(true);R.render(s2,q);const cv=document.createElement('canvas');cv.width=cv.height=n;cv.getContext('2d').drawImage(R.domElement,0,R.domElement.height-n,n,n,0,0,n,n);
  R.setScissorTest(false);R.setPixelRatio(pr);drop(o);fit();R.render(sc,cam);return cv}

function open(o){opt=o;host=o.host;low=!!o.lowmem;R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,low?1.25:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation';host.appendChild(R.domElement);
  toonMap=new T.DataTexture(new Uint8Array([150,150,150,255,196,196,196,255,232,232,232,255,255,255,255,255]),4,1,T.RGBAFormat);toonMap.minFilter=toonMap.magFilter=T.LinearFilter;toonMap.needsUpdate=true;
  G.toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:toonMap});G.ink=new T.MeshBasicMaterial({color:INK,side:T.BackSide});
  sc=new T.Scene();cam=new T.OrthographicCamera(-5,5,5,-5,.1,60);hemi=new T.HemisphereLight(0xffffff,0xd8a888,.6);sun=new T.DirectionalLight(0xfff0d2,.66);sun.position.set(6.5,11,9.5);sun.target.position.set(2.8,0,2.8);sun.castShadow=true;const z=sun.shadow;z.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(z.camera,{left:-6.5,right:6.5,top:6.5,bottom:-6.5,near:1,far:30});z.bias=-.0015;z.normalBias=.03;z.radius=3;sc.add(hemi,sun,sun.target);
  lampL=[[1.5,2.8,1.5,7],[3.3,2.6,3.3,6],[6.2,3.2,6.2,7]].map(p=>{const l=new T.PointLight(0xffa35a,0,p[3],1.4);l.position.set(p[0],p[1],p[2]);sc.add(l);return l});
  sc.add(house(),plum());const hm=new T.MeshBasicMaterial();Object.keys(HIT).forEach(s=>{const p=HIT[s],h=new T.Mesh(box(p[3],p[4],p[5]),hm);h.position.set(p[0],p[1],p[2]);h.visible=false;h.userData.slot=s;sc.add(h);hits.push(h)});
  fit();mood();addEventListener('resize',fit);let dn=null;R.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<12){const s=pick(e);if(s&&opt.onTap)opt.onTap(s)}dn=null});
  raf=requestAnimationFrame(tick)}
window.NYRoom={open,need:w=>w*asp+(opt.top||0)+GAP,has:(s,i)=>!!(B[s]&&B[s][i]),set,setArt,thumb,fit,night:v=>{isNight=v},hop:()=>{if(sheepG&&!anim.some(a=>a.o===sheepG))anim.push({o:sheepG,z:SIZE.sheep,t:0,y:0,hop:1})},retone:()=>tone(),draw:()=>R.render(sc,cam),info:()=>R.info.render};
})();
