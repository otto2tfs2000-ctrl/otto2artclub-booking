/* 會動的年獸：骨架和動作取自 nian3d/nian.glb */
function makeNian(){const D=NIAN,F=s=>dec(s,Float32Array);
 const N=D.nodes.map((n,i)=>{const o=D.joints.includes(i)?new T.Bone():new T.Group();o.name='b'+i;o.position.fromArray(n.t);o.quaternion.fromArray(n.r);o.scale.fromArray(n.s);return o});
 const kid=new Set();D.nodes.forEach((n,i)=>n.c.forEach(c=>{N[i].add(N[c]);kid.add(c)}));
 const g=new T.BufferGeometry(),at=(k,a,n)=>g.setAttribute(k,new T.BufferAttribute(a,n));at('position',F(D.p),3);at('normal',F(D.n),3);at('uv',F(D.u),2);at('skinWeight',F(D.w),4);at('skinIndex',dec(D.j,Uint16Array),4);g.setIndex(new T.BufferAttribute(dec(D.i,Uint16Array),1));
 const m=mc.nianM||(mc.nianM=(()=>{const im=new Image(),t=new T.Texture(im);im.onload=()=>t.needsUpdate=true;im.src=D.t;t.flipY=false;t.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.3})})());
 const mesh=new T.SkinnedMesh(g,m),root=new T.Group(),inn=new T.Group();N[D.mesh].add(mesh);D.nodes.forEach((n,i)=>{if(!kid.has(i))inn.add(N[i])});root.add(inn);mesh.frustumCulled=false;mesh.castShadow=true;inn.updateMatrixWorld(true);
 const ib=F(D.ib);mesh.bind(new T.Skeleton(D.joints.map(i=>N[i]),D.joints.map((_,k)=>new T.Matrix4().fromArray(ib,k*16))),new T.Matrix4());
 const mix=new T.AnimationMixer(inn),acts={};for(const c of D.clips)acts[c.n]=mix.clipAction(new T.AnimationClip(c.n,-1,c.ch.map(([i,p,t,v])=>new(p=='r'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)('b'+i+(p=='r'?'.quaternion':p=='s'?'.scale':'.position'),F(t),F(v)))));
 let cur=null;root.play=(n,sp=1,once=0,fade=.18)=>{const a=acts[n];if(!a)return;a.timeScale=sp;if(cur==a)return;a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat);a.clampWhenFinished=!!once;a.fadeIn(fade).play();if(cur)cur.fadeOut(fade);cur=a};
 root.tick=dt=>mix.update(dt);root.inn=inn;root.names=Object.keys(acts);root.mesh=mesh;inn.rotation.y=-1.47;inn.scale.setScalar(1/.75);root.play('fawn_run02',1.25);return root}
