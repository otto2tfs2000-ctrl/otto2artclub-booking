/* 北齋大浪的海水道（2027-01-02 大熊：別人的賽車有水道很酷 → 用葛飾北齋來做）。
   trackDef[5].sea＝哪一段是水。車子衝出碼頭落水，輪子收起來變成船；上岸再變回車。
   物理還是在原本那條路上算，連線不用改：浪的位置只看比賽時間，每支手機算出來都一樣 */
const Water=(()=>{
const{sm}=LS,C1='#173a5e',C2='#2f6d9e',C3='#f3ead6',FO='#fffaf0',ROW=3,SPAN=54,RUN=9; // 三道浪、相隔 54 格、每秒往前推 9 格
const SIDE=[-.5,.46,0,.55,-.34,.12,-.56];
// 第 j 道浪現在在哪：格數、白浪頭在路的哪一邊、多大（頭尾慢慢冒出來、慢慢消掉）
function rows(sea,ck,half){const L=ROW*SPAN,out=[];for(let j=0;j<ROW;j++){const u=ck*RUN+j*SPAN+20,n=floor(u/L),p=u-n*L;out.push({j,id:n*ROW+j,i:sea[0]+24+p,d:SIDE[(n*ROW+j)%SIDE.length]*half,e:sm(0,14,p)*(1-sm(L-16,L,p))})}return out}
const hump=(r,i,d)=>{const x=(i-r.i)/2.6,y=(d-r.d)/2.9;return r.e*Math.exp(-x*x)*(.62+1.15*Math.exp(-y*y))};
const bump=(sea,ck,half,i,d)=>{if(i<sea[0]||i>sea[1])return 0;let h=0;for(const r of rows(sea,ck,half))if(abs(i-r.i)<9)h+=hump(r,i,d);return h};
// 水面：中間是路，兩邊斜下去接到海
const waterT=()=>key('hokW',()=>tex(512,1024,(x,w,h)=>{x.fillStyle=C2;x.fillRect(0,0,w,h);x.lineCap='round';const wob=(X,y,i)=>X+sin(y/h*PI*2+i)*9+sin(y/h*PI*4+i*2.3)*5;
 for(let i=0;i<17;i++){const X=(i+.5)/17*w,b=w/17*(.18+.3*abs(sin(i*2.3)));x.fillStyle=i%4==2?'#5f9cc0':C1;x.beginPath();for(let y=0;y<=h;y+=16)x.lineTo(wob(X,y,i),y);for(let y=h;y>=0;y-=16)x.lineTo(wob(X,y,i)+b,y);x.fill()}
 for(let i=0;i<34;i++){const X=rr(20,w-20),Y=rnd()*h,l=rr(50,150);x.strokeStyle=C3;x.lineWidth=rr(3,7);for(const o of[-h,0,h]){x.beginPath();x.moveTo(X,Y+o);x.quadraticCurveTo(X+12,Y+o+l/2,X,Y+o+l);x.stroke()}}}));
function build(root,tr,sea,half){const k=new Kit(),L0=tr.len/tr.N,[A,B]=sea,H=half,mov=root.mov||(root.mov=[]);
 const map=waterT().clone();map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;
 {const pf=[[-H-17,-8.5],[-H-9,-3.4],[-H-4,-.7],[-H-1,0],[-H/2,0],[0,0],[H/2,0],[H+1,0],[H+4,-.7],[H+9,-3.4],[H+17,-8.5]],n=pf.length,v=[],uv=[],ix=[],c=[],a=new T.Color('#fff'),b=new T.Color('#7f9db8'),C=new T.Color();
  for(let i=A;i<=B+2;i++){const q=tr.P[i],y=i<A+4?tr.P[A+4].y:(i>B?min(q.y,tr.P[B].y):q.y),e=i>B-1?-.25:0;pf.forEach(([d,h])=>{v.push(q.x+q.rx*d,y+.08+h+e,q.z+q.rz*d);uv.push(d/(H*2)+.5,(i-A)*L0/30);C.copy(a).lerp(b,sm(H,H+14,abs(d)));c.push(C.r,C.g,C.b)});if(i<B+2)for(let j=0;j<n-1;j++){const o=(i-A)*n+j;ix.push(o,o+1,o+n,o+1,o+n+1,o+n)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;root.add(m)}
 // 兩邊的白浪花和浮標燈籠：看得出路到哪裡
 for(const s of[-1,1])for(let i=A+5;i<B-1;i+=1.6){const c=Math.pow(abs(sin(i*.31+s*1.3)),2),n=floor(i),e=i-n,q=tr.P[n],q2=tr.P[n+1],put=(d,y,a,b,z,col)=>{const o=s*(H+.8+d);k.a('i1',K.n,q.x+(q2.x-q.x)*e+q.rx*o,q.y+(q2.y-q.y)*e+y,q.z+(q2.z-q.z)*e+q.rz*o,a,b,z,0,q.a+rr(-.5,.5),0,col)};
  put(rr(-.2,.5),.02,rr(.35,.6)+c*.45,rr(.14,.26)+c*.5,rr(.5,1),pick([FO,FO,C3]));if(c>.35)put(rr(.5,1.5),c*.55,rr(.3,.55),rr(.3,.55),rr(.3,.55),pick([FO,'#dfe8ea']));if(rnd()<.3)put(rr(1.4,3),-.25,rr(.4,.9),.12,rr(.8,1.8),'#a9c8d6')}
 for(let i=A+12;i<B-6;i+=17)for(const s of[-1,1]){const q=tr.P[i],d=s*(H+2.3),x=q.x+q.rx*d,z=q.z+q.rz*d;k.a('s',K.n,x,q.y+.1,z,.9,.6,.9,0,0,0,'#c4553b').a('c',K.n,x,q.y+1.5,z,.1,2.6,.1,0,0,0,'#8a5a3a');k.lan(x,q.y+3.1,z,.62,'#fff0c8')}
 // 落水的地方一大圈白浪
 for(let i=0;i<46;i++){const u=i/46*PI*2,q=tr.P[A+5],r=rr(.8,1.15),d=cos(u)*H*1.15*r,f=sin(u)*3*r-3.5;k.a('i1',K.n,q.x+q.rx*d+sin(q.a)*f,q.y+rr(-.3,.1),q.z+q.rz*d+cos(q.a)*f,rr(.6,1.2),rr(.4,.8),rr(.6,1.1),0,0,0,pick([FO,FO,'#dfe8ea']))}
 for(let i=0;i<30;i++){const q=tr.P[B],d=(i/29-.5)*2*(H+1.5),f=rr(-1.4,-.2);k.a('i1',K.n,q.x+q.rx*d+sin(q.a)*f,q.y+rr(-.15,.05),q.z+q.rz*d+cos(q.a)*f,rr(.5,1),rr(.15,.34),rr(.5,.9),0,0,0,pick([FO,FO,'#dfe8ea']))}
 arch(root,k,tr,[B-52,B-12],H);fuji(root,tr,A+34);k.done(root);
 // 往前推的浪：矮矮一道橫過整條路，其中一段是高起來的白浪頭
 const mat=key('hokR',()=>new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide})),
  wm=new T.MeshLambertMaterial({map,side:T.DoubleSide}),low=surf(-H-2.6,H+2.6,24,(x)=>.62*(1-sm(H-.5,H+2.6,abs(x))*.9),0,H),hi=surf(-6.5,6.5,18,x=>1.15*Math.exp(-((x/2.9)**2)),.62,H),
  foam=merge([...Array(24)].map((_,i)=>{const x=(i/23-.5)*(H*2+3),a=abs(sin(i*1.9));return[lo,i%4?FO:'#dfe8ea',x,.5+.14*a,.5+.45*sin(i*2.3),.42+.36*a,.12+.16*a,.28+.3*abs(cos(i*1.3))]})),
  claw=merge([...Array(39)].map((_,i)=>{const u=(i%13)/12-.5,a=1-abs(u)*1.5,r=i>12;if(i>25)return[lo,FO,u*5.6,.5+1.15*Math.exp(-((u*5.6/2.9)**2)),-.55+.2*sin(i*1.9),.4+.3*a,.2+.24*a,.6+.3*a];return[lo,i%4==3?'#cfe2ea':FO,u*6.2,.62+1.15*Math.exp(-((u*6.2/2.9)**2))+(r?-.1:.16),r?1.15+.35*sin(i*2.4):.35,.42+.34*a,(.3+.34*a)*(r?.8:1),.42+.2*a]}));
 const G0=[0,1,2].map(()=>{const g=new T.Group(),h=new T.Group();for(const[o,e,q]of[[g,low,wm],[g,foam,mat],[h,hi,wm],[h,claw,mat]]){const m=new T.Mesh(e,q);m.receiveShadow=true;o.add(m)}g.add(h);g.h=h;root.add(g);return g});
 mov.push(t=>{map.offset.y=(t*.16)%1;const ck=W&&W.clock?W.clock():0;rows(sea,ck,H).forEach((r,n)=>{const g=G0[n],cam=rgCam();const i=floor(r.i);g.visible=r.e>.03&&hypot(tr.P[i].x-cam.position.x,tr.P[i].z-cam.position.z)<170;/* 太遠就不畫 */if(!g.visible)return;const e=r.i-i,p=tr.P[i],q=tr.P[i+1];g.position.set(p.x+(q.x-p.x)*e,p.y+(q.y-p.y)*e+.06,p.z+(q.z-p.z)*e);g.rotation.set(-Math.atan(p.s),p.a,0,'YXZ');g.scale.set(1,max(.03,r.e),1);g.h.position.x=-r.d;const b=1+.05*sin(t*7+n);g.h.scale.set(1,b,1)})})}
// 一道浪的曲面：x 橫的、z 往前；前面陡、後面緩，往前捲一點
function surf(x0,x1,n,top,base,H){const m=14,v=[],uv=[],ix=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,h=top(x);for(let j=0;j<=m;j++){const z=-7+j/m*14,e=Math.exp(-((z/3.25)**2));v.push(x,base?(base+h)*e-.05*(1-min(1,h*8)):h*e-.03,z);uv.push(.5-x/(H*2),z/30);if(i<n&&j<m){const o=i*(m+1)+j;ix.push(o,o+1,o+m+1,o+1,o+m+2,o+m+1)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
// 《神奈川沖浪裏》那種大浪：從左邊立起來，捲過整條水道，船從底下穿過去
function arch(root,k,tr,[A,B],H){const n=72,m=34,R0=H+5.5,v=[],uv=[],ix=[],tip=[];
 for(let j=0;j<=n;j++){const u=j/n,f=A+(B-A)*u,i=floor(f),e=f-i,p=tr.P[i],q=tr.P[i+1],x0=p.x+(q.x-p.x)*e,z0=p.z+(q.z-p.z)*e,y0=p.y+(q.y-p.y)*e,S=Math.pow(sin(PI*min(1,max(0,u))),.62),a0=3.75,a1=a0-(.55+2.3*S),jit=.07*sin(j*1.3),pt=(r,a)=>{const d=r*cos(a),y=r*sin(a)+.5;return[x0+p.rx*d,y0+y,z0+p.rz*d]};
  for(let s=0;s<=m;s++){const inn=s<=m/2,w=inn?s/(m/2):1-(s-m/2)/(m/2),a=a0+(a1-a0)*w-jit*w*w*w,r=inn?R0:R0+(11*S+1.5)*Math.pow(1-w,.75)*(w<.02?1:1);v.push(...pt(r,a));uv.push(inn?w*.5:1-w*.5,u*3)}
  tip.push([pt(R0+.3,a1-jit),S,p]);if(j<n)for(let s=0;s<m;s++){const o=j*(m+1)+s;ix.push(o,o+1,o+m+1,o+1,o+m+2,o+m+1)}}
 const t=key('hokA',()=>tex(1024,512,(x,w,h)=>{x.fillStyle=C2;x.fillRect(0,0,w,h);for(let i=0;i<34;i++){const X=i/34*w,b=w/34*(.34+.4*abs(sin(i*2.3))),W1=y=>sin(y/h*PI*2+i)*8;x.fillStyle=i%3==1?C3:C1;x.beginPath();for(let y=0;y<=h;y+=16)x.lineTo(X+W1(y),y);for(let y=h;y>=0;y-=16)x.lineTo(X+b+W1(y),y);x.fill()}x.fillStyle=FO;x.beginPath();for(let y=0;y<=h;y+=8)x.lineTo(w*(.425+.022*sin(y/h*PI*8)+.012*sin(y/h*PI*22)),y);for(let y=h;y>=0;y-=8)x.lineTo(w*(.57+.02*sin(y/h*PI*6)),y);x.fill()}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshLambertMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.34,side:T.DoubleSide}));root.add(o);
 // 爪子：一撮一撮往下勾
 tip.forEach(([p,S,q],j)=>{if(S<.25)return;const c=Math.pow(abs(sin(j*.52)),3);for(let i=0;i<4;i++){const f=i/3,z=(1.25-f*.72)*(.45+S*.65),dn=f*c*4.6*S;k.a('i1',K.n,p[0]+q.rx*(f*c*1.5)+rr(-.5,.5),p[1]-dn+rr(-.3,.4),p[2]+q.rz*(f*c*1.5)+rr(-.5,.5),z,z*.92,z,0,0,0,pick([FO,FO,C3,'#dfe8ea']))}});
 for(let i=0;i<70;i++){const[p,,q]=pick(tip.filter(x=>x[1]>.6)),z=rr(.1,.3);k.a('i',K.n,p[0]+q.rx*rr(-5,2)+rr(-2,2),p[1]-rr(0,8),p[2]+q.rz*rr(-5,2)+rr(-2,2),z,z,z,0,0,0,FO)}}
// 富士山：下水之後正前方遠遠看得到，不吃霧
function fuji(root,tr,i){const p=tr.P[i],D=430,g=new T.Group(),pr=[];for(let j=0;j<=12;j++){const u=j/12;pr.push(new T.Vector2(6+112*Math.pow(1-u,1.9),u*72))}const e=new T.LatheGeometry(pr,28),q=e.attributes.position,c=[],a=new T.Color('#6f8ea6'),b=new T.Color('#86a2b4'),w=new T.Color('#fbf4e4');for(let j=0;j<q.count;j++){const an=atan2(q.getZ(j),q.getX(j)),y=q.getY(j),C=y>46+7*sin(an*7)+3*sin(an*15)?w:cos(an*9)>.2?a:b;c.push(C.r,C.g,C.b)}e.setAttribute('color',new T.Float32BufferAttribute(c,3));g.add(new T.Mesh(e,new T.MeshBasicMaterial({vertexColors:true,fog:false})));g.position.set(p.x+sin(p.a)*D,-6,p.z+cos(p.a)*D);root.add(g)}
// ── 車子變船 ──
FG.hull=(()=>{const g=new T.SphereGeometry(1,14,9),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);y=y>0?y*.16:y;const f=max(0,z);x*=1-.55*f*f*f;y+=.62*f**4+.16*max(0,-z)**4;p.setXYZ(i,x,y,z*(1+.12*f))}g.computeVertexNormals();return g})();
FG.wake=merge([...Array(22)].map((_,i)=>{const s=i%2?1:-1,u=floor(i/2)/10;return[lo,i%5==4?'#cfe2ea':FO,s*(.35+u*2.35),.1+.34*(1-u)*(1-u),2.9-u*6.6,.42+.16*sin(i*2.7),.2+.26*(1-u),.62]}).concat([...Array(7)].map((_,i)=>[lo,FO,sin(i*2.2)*.7,.06,-3.2-i*.75,.62-i*.055,.14,.6])));
const HUL=['#2b57b5','#4f93a8','#b9472f','#a86a1e','#a8452f',0,0,'#8e2a22',0]; // 蜜蜂車、飛機是兩個浮筒；貔貅和年獸自己游；熱氣球貼著水面飄
function make(m,k){const g=new T.Group(),A=(e,mt,x,y,z,a,b,c)=>{const q=new T.Mesh(e,mt);q.position.set(x,y,z);q.scale.set(a,b,c);g.add(q);return q},wk=key('hokK',()=>new T.MeshBasicMaterial({vertexColors:true})),col=HUL[k];
 if(col)for(const s of k==3||k==4?[-1,1]:[0]){const b=s?[.62,.72,2.7]:[1.95,1.15,3.25];A(FG.hull,M(col),s*1.35,.95,-.1,...b);A(FG.hull,M('#fff0d2'),s*1.35,1.02,-.1,b[0]*1.05,b[1]*.3,b[2]*1.02)}
 g.wk=A(FG.wake,wk,0,.28,0,1,1,1);g.visible=false;g.k=0;m.add(g);m.aq=g;m.wh.forEach(w=>{w.p0=w.position.clone();w.s0=w.scale.x||1});return g}
// on 在水上、v 車速、dt；船身慢慢長出來、輪子往中間收
function boat(m,k,on,v,dt,t){if(!on&&!(m.aq&&m.aq.k>0))return 0;const g=m.aq||make(m,k);g.k=min(1,max(0,g.k+(on?3.6:-4.5)*dt));const u=sm(0,1,g.k);g.visible=u>0;g.scale.setScalar(max(.01,u));const z=max(.001,1-u*1.15);m.wh.forEach(w=>{w.scale.setScalar(w.s0*z);w.position.set(w.p0.x*(1-.5*u),w.p0.y+.5*u,w.p0.z)});const s=min(1.25,.25+v/32);g.wk.scale.set(.75+.35*s+.06*sin(t*13),s*(1+.18*sin(t*17)),.55+.55*s);return u}
const rgCam=()=>window.rg?window.rg.cam:{position:{x:0,z:0}};
return{rows,bump,build,boat,make}})();
