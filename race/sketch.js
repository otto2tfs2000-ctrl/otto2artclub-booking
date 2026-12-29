/* 把賽道畫回來（12-29 大熊）：開賽時顏色褪成鉛筆稿，撿顏料變水彩，再撿就整條路上色。
   只改「畫出來的顏色」，車速、名次、連線完全不碰。每支手機看自己撿了多少，連線也不用傳。
   做法：每種材質最後加一小段，算出這一點在場上的位置，再看顏色從你的車往外擴到哪裡了。
   全部上色之後那一段直接跳過，跟以前一樣快。 */
const Sketch=(()=>{
const NEED=[5,15];            // 撿幾滴變水彩、撿幾滴全部上色
const NK=12,v4=()=>new T.Vector4(0,-999,0,0);
const U={skA:{value:2},skB:{value:2},skW:{value:999},skP:{value:new T.Vector3()},skI:{value:new T.Matrix4()},skR:{value:new T.Vector3(1,1,1)},skK:{value:Array.from({length:NK},v4)}};
// 本來就該一眼看到的東西，鉛筆稿時也留著顏色：顏料、禮物盒、加速板、跳台、圈圈、地上的陷阱
const KEEP=/^(paint|ibx\d|bp|rmp|rmat2?|rmt|teal|flyp|zn.*)$/;
const HEAD=`
uniform float skA,skB,skW,skKeep,skAdd;uniform vec3 skP,skR;uniform mat4 skI;uniform vec4 skK[${NK}];
float skH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skG(vec3 c,float s,float far){
 float L=dot(c,vec3(.3,.59,.11));vec2 f=gl_FragCoord.xy/skR.z;
 if(s<.5){float v=pow(L,.6)+far*.3,wob=sin(f.x*.021)+sin(f.y*.017+1.);
  float a=.5+.5*sin((f.x+f.y)*1.1+wob),b=.5+.5*sin((f.x-f.y)*1.2+wob*1.3);
  float k=(1.-smoothstep(.3,.95,v))*(.22+.5*a)+(1.-smoothstep(.12,.58,v))*.34*b;
  return mix(vec3(.955,.94,.9),vec3(.25,.24,.28),clamp(k,0.,.86))*(.97+.05*skH(floor(f)));}
 vec3 q=mix(vec3(L),c,.8);q=mix(q,vec3(.97,.96,.92),.3);return q*(.95+.07*skH(floor(f*.5)));}
void sketch(inout vec4 o){
 vec4 w=skI*vec4(gl_FragCoord.xy/skR.xy*2.-1.,gl_FragCoord.z*2.-1.,1.);vec3 p=w.xyz/w.w;
 float D=length(p-skP),far=smoothstep(420.,560.,D),d=(D<150.?D:150.+(D-150.)*.25)+(sin(p.x*.55)+sin(p.z*.48+p.y*.4))*1.7;
 float keep=skKeep;for(int i=0;i<${NK};i++){vec3 e=p-skK[i].xyz;float r=skK[i].w;if(r>0.)keep=max(keep,1.-smoothstep(r*r*.72,r*r,dot(e,e)));}
 float in1=smoothstep(skW+1.2,skW-1.2,d),s=in1>.5?skB:skA;
 if(s<1.5&&keep<1.){vec3 g=skG(o.rgb,s,far);if(skAdd>.5)g=o.rgb*.25;o.rgb=mix(g,o.rgb,keep);}
 float ring=in1*smoothstep(skW-8.,skW-1.,d);if(skAdd<.5)o.rgb=mix(o.rgb,vec3(1.,.97,.86),ring*.6*(1.-keep));}
`;
T.Material.prototype.onBeforeCompile=function(s){
 if(!s.fragmentShader.includes('#include <colorspace_fragment>'))return;
 const u=this.userData;Object.assign(s.uniforms,U,{skKeep:u.sk||(u.sk={value:0}),skAdd:{value:this.blending==T.AdditiveBlending?1:0}});
 const i=s.fragmentShader.lastIndexOf('}');
 s.fragmentShader=(s.fragmentShader.slice(0,i)+' if(skA+skB<3.9)sketch(gl_FragColor);\n}').replace('void main() {',HEAD+'void main() {');
};
const hold=m=>{m.userData.sk?m.userData.sk.value=1:m.userData.sk={value:1}};
let on=true,lv=2,want=2,n=0,buf=new T.Vector2();
const go=s=>{want=s};
return{NEED,get lv(){return lv},get want(){return want},get wave(){return U.skW.value},
 // 每場開始前叫一次。手機已經降到最省的檔就不開，免得更吃力
 begin(ok,extra){on=ok;lv=want=2;U.skA.value=U.skB.value=2;U.skW.value=999;for(const k in mc)if(KEEP.test(k)&&mc[k].isMaterial)hold(mc[k]);extra.forEach(hold)},
 // 回傳要顯示的字（剛升級的那一下），沒有就回傳空字串
 tick(dt,state,me,cam,near,ok){let out='';
  if(on&&me){if(!ok)go(2);/* 跑到一半手機跟不上：上完色就收工 */else if(state=='count')go(0);else if(state=='race'){const c=me.coin,l=me.lap;go(Math.max(want,c>=NEED[1]||l>=2?2:c>=NEED[0]||l>=1?1:0))}/* 只會往上，被撞掉顏料不會褪回去 */else if(state=='end')go(2)}
  if(state=='menu'||state=='intro'||state=='load'){lv=want=2;U.skA.value=U.skB.value=2;U.skW.value=999;return out}
  if(U.skW.value<900){U.skW.value+=dt*(30+U.skW.value*1.7);if(U.skW.value>330){U.skW.value=999;U.skA.value=U.skB.value}}
  else if(want!=lv){U.skA.value=lv;U.skB.value=want;U.skW.value=0;if(state=='race'&&want>lv)out=want==2?'整條路畫回來了！':'水彩上好了！';lv=want}
  if(U.skA.value+U.skB.value<3.9&&me){U.skP.value.copy(me.m.position);cam.updateMatrixWorld();U.skI.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);R.getDrawingBufferSize(buf);U.skR.value.set(buf.x,buf.y,R.getPixelRatio());
   const k=U.skK.value;for(n=0;n<NK;n++){const q=near[n];if(q)k[n].set(q[0].x,q[0].y+(q[2]||0),q[0].z,q[1]);else k[n].w=0}}
  return out}}
})();
