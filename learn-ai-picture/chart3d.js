/* Learn AI in one picture: the 3D charts of "Look closer". Scenes taken over from the earlier "How LLMs work" charts (Transformer, How the weights change).
   CHART.mount(el,def) puts a chart into el. def: build(A), frame(A) = points to fit + angles, lit(tag) 0..1, tick(A,t,s) per frame (s = seconds since the last step), tap(data).
   three.js comes from the same address as before and is loaded only when it is needed. */
const CHART=(()=>{
let R,cam,cv,cur=null,loading;
const load=()=>loading||(loading=new Promise((y,n)=>{if(window.THREE)return y();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=y;s.onerror=()=>{loading=null;n()};document.head.append(s)}));
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const hit=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>-5&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>-2;
function start(){if(R)return true;try{cv=document.createElement('canvas');R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));cam=new THREE.PerspectiveCamera(34,1,.1,400);return true}catch(e){R=null;return false}}
let GLOW;const glowTex=()=>{if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return GLOW=new THREE.CanvasTexture(c)};
function mount(el,def){
 el.classList.add('c3');el.innerHTML='<div class="lb" aria-hidden="true"></div>';
 const A={el,V,W:1,H:1,mats:[],labs:[],taps:[],step:0,o:null,g:null,dirty:1,col:{}};cur=A;
 const note=()=>{el.innerHTML='<p class="no3">The 3D view doesn’t start in this browser. The steps below still work.</p>'};
 A.ready=load().then(()=>{if(cur!=A)return;if(!start())return note();
  const css=getComputedStyle(el);for(const k of['ink','soft','teal','hot','hotl','aqua','night'])A.col[k]=new THREE.Color(css.getPropertyValue('--'+k).trim());
  el.prepend(cv);A.scene=new THREE.Scene();A.root=new THREE.Group();A.scene.add(A.root,new THREE.HemisphereLight(0xffffff,0x4466aa,.68));const d=new THREE.DirectionalLight(0xffffff,.42);d.position.set(5,12,10);A.scene.add(d);
  A.mat=(c,op,tag,kind)=>{const P={color:A.col[c]||new THREE.Color(c),transparent:true,opacity:op,depthWrite:op>.7},m=kind=='line'?new THREE.LineBasicMaterial(P):kind=='glass'?new THREE.MeshBasicMaterial(P):new THREE.MeshStandardMaterial({...P,roughness:.5,emissive:P.color,emissiveIntensity:.14});A.mats.push({m,op,tag});return m};
  A.add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);A.root.add(o);return o};
  A.plate=(w,h,d,c,op,tag,x,y,z=0)=>{const g=new THREE.BoxGeometry(w,h,d),o=A.add(g,A.mat(c,op,tag,'glass'),x,y,z),e=new THREE.LineSegments(new THREE.EdgesGeometry(g),A.mat(c,Math.min(1,op*3.4),tag,'line'));e.position.copy(o.position);A.root.add(e);return o};
  A.ball=(r,m,x,y,z=0)=>{const o=A.add(A.sg||(A.sg=new THREE.SphereGeometry(1,20,14)),m,x,y,z);o.scale.setScalar(r);return o};
  A.stick=(a,b,r,m)=>{const o=A.add(A.cg||(A.cg=new THREE.CylinderGeometry(1,1,1,8,1,true)),m),q=b.clone().sub(a);o.scale.set(r,q.length(),r);o.position.copy(a).addScaledVector(q,.5);o.quaternion.setFromUnitVectors(V(0,1,0),q.normalize());return o};
  A.glow=(s,c,op,tag)=>{const m=new THREE.SpriteMaterial({map:glowTex(),color:A.col[c],transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}),o=new THREE.Sprite(m);if(tag)A.mats.push({m,op,tag});o.scale.setScalar(s);A.root.add(o);return o};
  /* labels: pr = who gets the place first (0 always shown), side = stands left of its point */
  A.lab=(html,x,y,z,tag,cls='',pr=1)=>{const e=document.createElement('div');e.className='l '+cls;e.innerHTML=html;$('.lb',el).append(e);const L={e,p:V(x,y,z),tag,pr,side:/sd/.test(cls),dx:0,dy:0,gx:0,gy:0,op:-1,hide:0};A.labs.push(L);return L};
  def.build(A);size();A.t0=performance.now();new ResizeObserver(()=>{if(cur==A)size()}).observe(el);bind();A.ok=1;loop(performance.now())},()=>{if(cur==A)note()});
 const size=()=>{A.W=el.clientWidth||1;A.H=el.clientHeight||1;R.setSize(A.W,A.H,false);cam.aspect=A.W/A.H;cam.updateProjectionMatrix();view();A.o={...A.g}};
 const put=o=>{const s=Math.sin(o.ph);cam.position.set(o.x+o.r*s*Math.sin(o.th),o.y+o.r*Math.cos(o.ph),o.r*s*Math.cos(o.th));cam.lookAt(o.x,o.y,0);cam.updateMatrixWorld()};
 const v=()=>A.v||(A.v=V(0,0)),xy=p=>{v().copy(p).project(cam);return[(A.v.x+1)/2*A.W,(1-A.v.y)/2*A.H]};
 /* fit: the points fill the chart, pad = room for the labels in pixels [left, top, right, bottom] */
 const view=()=>{const F=def.frame(A),[l,t,r,b]=F.pad,g={x:0,y:0,r:30,th:F.th,ph:F.ph};for(let k=0;k<14;k++){put(g);const q=F.pts.map(xy),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),a=Math.min(...xs),c=Math.max(...xs),d=Math.min(...ys),e=Math.max(...ys),px=A.H/(2*Math.tan(17*Math.PI/180)*g.r);g.x+=((a+c)/2-(l+A.W-r)/2)/px/Math.cos(g.th);g.y-=((d+e)/2-(t+A.H-b)/2)/px;g.r*=Math.max(.5,Math.min(2,Math.max((c-a)/(A.W-l-r),(e-d)/(A.H-t-b))))}A.g=g;A.dirty=1};
 const place=()=>{A.dirty=0;put(A.g);const used=[];[...A.labs].sort((a,b)=>a.pr-b.pr).forEach(L=>{L.hide=!(def.lit(L.tag)>.5)||L.off?1:0;if(L.hide)return;if(L.w==null||L.was!=L.e.innerHTML){L.w=L.e.offsetWidth;L.h=L.e.offsetHeight;L.was=L.e.innerHTML}
   const[x,y]=xy(L.p);if(x<-6||y<-6||x>A.W+6||y>A.H+6){L.hide=1;return}const x0=L.side?x-L.w:x-L.w/2,y0=y-L.h/2,nx=Math.max(4,Math.min(A.W-4-L.w,x0))-x0,ny=Math.max(4,Math.min(A.H-4-L.h,y0))-y0,h=L.h+4,C=[[0,0],[0,1],[0,-1],[0,2],[0,-2],[.5,1],[-.5,1],[.5,-1],[-.5,-1],[0,3]];
   for(const[i,j]of C){const a=x0+nx+i*L.w,c=y0+ny+j*h,q=[a,c,a+L.w,c+L.h];if(a<2||q[2]>A.W-2||c<2||q[3]>A.H-2||used.some(u=>hit(u,q)))continue;used.push(q);L.gx=a-x0;L.gy=c-y0;return}L.hide=1})};
 const loop=t=>{if(cur!=A||!cv.isConnected){if(cur==A)cur=null;return}requestAnimationFrame(loop);if(document.hidden)return;if(A.dirty)place();
  const k=calm?1:.085;for(const i in A.g)A.o[i]+=(A.g[i]-A.o[i])*k;for(const x of A.mats){const to=x.op*def.lit(x.tag);x.m.opacity+=(to-x.m.opacity)*(calm?1:.1);x.m.visible=x.m.opacity>.015}
  def.tick?.(A,t/1000,(t-A.t0)/1000);put(A.o);R.render(A.scene,cam);
  for(const L of A.labs){const[x,y]=xy(L.p),o=L.hide?0:1;L.dx+=(L.gx-L.dx)*(calm?1:.2);L.dy+=(L.gy-L.dy)*(calm?1:.2);if(o!=L.op)L.e.style.opacity=L.op=o;L.e.style.transform=`translate(${(x+L.dx).toFixed(1)}px,${(y+L.dy).toFixed(1)}px) translate(${L.side?-100:-50}%,-50%)`}};
 const bind=()=>{let p=null,m=0;cv.onpointerdown=e=>{p=[e.clientX,e.clientY];m=0;A.touched=1;cv.setPointerCapture?.(e.pointerId)};cv.onpointermove=e=>{if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];p=[e.clientX,e.clientY];m+=Math.abs(x)+Math.abs(y);A.g.th-=x*.008;A.g.ph=Math.max(.5,Math.min(1.56,A.g.ph-y*.005));A.dirty=1};
  cv.onpointerup=e=>{if(p&&m<6&&def.tap){const r=cv.getBoundingClientRect(),c=new THREE.Raycaster();c.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=c.intersectObjects(A.taps)[0];if(h)def.tap(h.object.userData.k)}p=null};cv.onpointercancel=()=>{p=null}};
 A.go=()=>{if(!A.ok)return;A.t0=performance.now();view()};
 return A}
return{mount,load}})();

/* Voice, for later: CLIPS = clip id -> seconds, file audio/<id>.mp3, one clip per step, read from the caption of that step. Empty = no sound button anywhere.
   With recordings the button "Sound" appears beside Play. It is off at first; a step then lasts at least as long as its clip. */
const CLIPS={'welcome-1':12.12,'welcome-2':13.56,'welcome-3':12.86,'welcome-4':9.50,'welcome-5':11.14,'welcome-6':10.09,'intro-prompt':26.9,'intro-model':23.21,'intro-search':24.60,'intro-tool':29.69,'intro-loop':24.46,
 'transformer-1':6.41,'transformer-2':6.02,'transformer-3':4.97,'transformer-4':7.97,'transformer-5':6.07,'transformer-6':5.23,'weights-1':6.02,'weights-2':8.30,'weights-3':7.80,'weights-4':5.93,'angle-1':5.86,'angle-2':5.95,'angle-3':6.41,'angle-4':5.62,'angle-5':8.06,'journey-1':4.54,'journey-2':6.58,'journey-3':6.43,'journey-4':4.54,'journey-5':4.51,'journey-6':5.54,'team-1':7.49,'team-2':6.34,'team-3':6.05,'team-4':3.58,'team-5':6.12,'grow-1':5.52,'grow-2':7.20,'grow-3':5.95,'grow-4':5.14,'grow-5':4.70,'inside-1':7.58,'inside-2':7.7,'inside-3':8.35,'inside-4':7.94,'inside-5':6.86};
const VOICE=(()=>{let a=null,on=true;const stop=()=>a?.pause();return{get on(){return on},set(v){on=v;if(!v)stop()},stop,len:id=>on&&CLIPS[id]?CLIPS[id]+.5:0,resume(){a?.play().catch(()=>{})},say(id,always,fail){stop();if(!(on||always)||!CLIPS[id])return;a=a||new Audio();a.src=`audio/${id}.mp3`;a.play().catch(e=>{if(e.name!='AbortError')fail?.()})}}})();

/* buttons of a chart: play runs through the steps like a film. st: n steps, secs(i), show(i), next = name of the single step button, clip(i) = id of the recording of step i */
function player(el,st){let n=0,tm=0;const has=CLIPS[st.clip(0)];el.innerHTML=`<button class="bt"></button><button class="bt q">${st.next}</button>${has?`<button class="bt q so2" aria-label="Sound" title="Sound" aria-pressed="${VOICE.on}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.500V4.500L7 9z"/><path class="w" d="M15.300 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400"/><path class="x" d="M15.500 9.500l5 5m0-5l-5 5"/></svg></button>`:''}<span class="dots" aria-hidden="true">${'<i></i>'.repeat(st.n)}</span>`;const[a,b,c]=$$('button',el),secs=i=>Math.max(st.secs(i),VOICE.len(st.clip(i)));if(calm&&!has)a.hidden=true;let used=false;
 const draw=()=>{a.innerHTML=tm?'Pause':n==st.n-1&&!st.round?'Play again':has&&VOICE.on&&!used?'Play<span class="ws"> with sound</span>':'Play';$$('.dots i',el).forEach((d,i)=>{d.className=i==n?'on'+(tm?' run':''):'';d.style.setProperty('--s',secs(i)+'s')})};
 const to=(i,quiet)=>{if(i>=st.n){st.round?.();i=0}n=i;st.show(n);if(!quiet&&used)VOICE.say(st.clip(n));draw()},halt=()=>{clearTimeout(tm);tm=0;VOICE.stop()},wait=()=>{tm=setTimeout(()=>{if(!el.isConnected)return;if(n==st.n-1&&!st.round||st.end?.(n)){halt();draw();return}to(n+1);wait();draw()},secs(n)*1000)};
 const see=()=>{const c=$('.c3'),x=c.closest('.sc');if(c.getBoundingClientRect().top<x.getBoundingClientRect().top-4)x.scrollBy({top:c.getBoundingClientRect().top-x.getBoundingClientRect().top-6,behavior:calm?'auto':'smooth'})};
 a.onclick=()=>{see();used=true;if(tm)halt();else{if(n==st.n-1&&!st.round)to(0,1);VOICE.say(st.clip(n));wait()}draw()};b.onclick=()=>{see();halt();to(st.round?n+1:(n+1)%st.n)};if(c)c.onclick=()=>{VOICE.set(!VOICE.on);c.setAttribute('aria-pressed',VOICE.on);if(tm){clearTimeout(tm);VOICE.say(st.clip(n));wait()}draw()};draw();return{to:(i,quiet)=>{halt();to(i,quiet)}}}

/* ---------- the Transformer as a tower ---------- */
const TOWER=(()=>{const T='The client used its credit line because it'.split(' '),N=8,ME=7,X=i=>(i-3.5)*2.1,YA=f=>2.9+f*3,YF=f=>YA(f)+1.45,OUT=12,LOOK={1:71,3:8,5:9,6:7},NEXT=[['had',41],['won',22],['needed',9]],rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;return(Math.imul(h,2246822507)>>>0)/4294967296};
 const AT=[8,0,YA(0),YF(0),YA(2),OUT];
 return s=>({step:s,
 lit(t){const n=s.n;if(t=='tl')return n<2||n==4?1:0;if(!n)return['word','client','arcs','odd','num','bars'].includes(t)||t[0]=='l'&&t!='lx'&&t!='line'?0:1;const on={1:['tok','word','me','client','l0'],2:['a0','arcs','num','me','l1'],3:['f0','me','l2'],4:['a0','f0','up','l3','me','odd'],5:['out','bars','l4','me']}[n];return on.includes(t)?1:t[0]=='l'&&t!='line'||t=='tl'||['word','client','arcs','num','bars','odd'].includes(t)?0:t=='line'?.5:.22},
 frame(A){const n=s.n,p=[],b=(x0,x1,y0,y1,z=1.5)=>{for(const x of[x0,x1])for(const y of[y0,y1])for(const q of[-z,z])p.push(A.V(x,y,q))},small=A.W<520,e=X(7)+.9;
  if(n==1)b(-e,e,-.5,2);else if(n==2)b(-e,e,YA(0)-.3,YA(0)+(small?2.6:2.9));else if(n==3)b(X(4)-.6,e,YF(0)-.5,YF(0)+1);else if(n==5)b(X(2)-.6,e,OUT-1,OUT+4);else b(-e,e,-.5,n?OUT+.4:OUT+3.2);
  return{pts:p,th:[-.5,-.42,-.3,-.42,-.55,-.34][n],ph:[1.33,1.02,1.1,1.05,1.34,1.25][n],pad:!n||n==4?[small?104:128,16,14,small?26:22]:n==2?[18,44,18,34]:n==3?[small?24:60,34,small?24:60,40]:n==5?[30,46,30,34]:[18,40,18,36]}},
 build(A){const wid=N*2.1+.5;A.dots=[];A.fl=[];A.bar=[];
  T.forEach((w,i)=>{const me=i==ME;A.plate(1.7,.5,1,me?'hot':'teal',me?.8:.3,me?'me':'tok',X(i),0);A.lab(w,X(i),0,.6,me?'tl':i==1?'client':'word','wd'+(me?' me':''),me?0:i==1?1:2).at=i;
   for(let j=0;j<7;j++){const v=rnd(w+j);A.add(new THREE.BoxGeometry(.36,.3,.3),A.mat(v>.5?'teal':'aqua',.3+.7*Math.abs(v*2-1),me?'me':'tok'),X(i),1.35,(j-3)*.37)}
   A.stick(A.V(X(i),.2),A.V(X(i),OUT),me?.06:.035,A.mat(me?'hot':'ink',me?.95:.3,me?'me':'line'));
   const r=A.ball(.1,A.mat('teal',.95,'line'),X(i),0);r.userData.p=i*.13;A.dots.push(r)});
  for(let f=0;f<3;f++){const a=f?'up':'a0',g=f?'up':'f0',pa=A.plate(wid,.16,3.1,'teal',.17,a,0,YA(f)),pf=A.plate(wid,.16,3.1,'aqua',.15,g,0,YF(f));pa.userData.k=f?4:2;pf.userData.k=f?4:3;A.taps.push(pa,pf);A.fl.push(pa,pf);
   T.forEach((w,i)=>{for(let j=0;j<9;j++){const v=rnd(w+f+'n'+j)**2,m=A.mat(i==ME&&v>.25?'hot':'aqua',.3+.7*v,g),b=A.ball(.07+.08*v,m,X(i)+(j%3-1)*.36,YF(f)+.27,((j/3|0)-1)*.75);if(i==ME&&!f){b.userData={s:b.scale.x,p:v*6};(A.nb||(A.nb=[])).push(b)}}})}
  const lower=A.plate(wid,.5,3.1,'night',.001,'tok',0,.3);lower.userData.k=1;const top=A.plate(wid,.18,3.1,'hot',.2,'out',0,OUT);top.userData.k=5;A.taps.push(lower,top);
  /* attention: arcs from the earlier words to “it”, on every floor; the first one carries the figures */
  A.arcs=[];for(let f=0;f<3;f++)Object.entries(LOOK).forEach(([k,v])=>{k=+k;const y=YA(f)+.1,a=A.V(X(k),y),b=A.V(X(ME),y),c=new THREE.QuadraticBezierCurve3(a,A.V((a.x+b.x)/2,y+(f?1:1.1+Math.abs(ME-k)*.52),f?.5:.4),b),tag=f?'odd':'arcs';A.add(new THREE.TubeGeometry(c,48,.025+.1*v/71,8,false),A.mat('hot',.35+.6*v/71,tag));
   for(let d=0;d<(v>20?3:1);d++){const q=A.ball(.1+.05*v/71,A.mat('ink',.95,tag),0,0);q.userData={c,p:d/3+k*.11};A.arcs.push(q)}
   if(!f&&v>20){const q=c.getPoint(.5);A.lab(v+'%',q.x,q.y+.3,q.z,'num','num',1)}});
  T.forEach((w,i)=>{const L=A.lab(w,X(i),YA(0)-.1,1.9,i==ME?'num':'arcs','wd'+(i==ME?' me':i==1?' hi':''),i==ME?0:i==1?1:2)});
  const sd=-wid/2-.9;[['The words',0,0],['Attention',YA(0),0],['Feed-forward',YF(0),0],['The same again,<br>dozens of times',(YA(1)+YF(2))/2,1],['The next word',OUT,0]].forEach(([t,y])=>A.lab(t,sd,y,0,'lx','sd',1));
  A.lab('Attention',sd,YA(0),0,'l3','sd');A.lab('Feed-forward',sd,YF(0),0,'l3','sd');A.lab('Dozens more',sd,(YA(1)+YF(2))/2,0,'l3','sd',0);
  A.lab('The last word: “it”',X(ME)-.4,OUT-1.5,0,'l4','wd me',0);A.lab('it',X(ME),YF(0)-.3,2,'l2','wd me',0);A.lab('because',X(6),YF(0)-.3,2,'l2','wd',1);A.lab('line',X(5),YF(0)-.3,2,'l2','wd',1);A.lab('neurons',X(5)+1,YF(0)+1.1,0,'l2','num',1);
  NEXT.forEach(([w,v],j)=>{const x=X(2)+.6+j*3,h=v*.075,b=A.add(new THREE.BoxGeometry(1.5,1,1.2),A.mat(j?'teal':'hot',.9,'out'),x,OUT,0);b.userData={h,y:OUT+.1};A.bar.push(b);A.lab(`${w}<br><b>${v}%</b>`,x,OUT+.1+h+.55,0,'bars','num'+(j?'':' hi'),0)});
  A.ho=A.glow(2.6,'hot',.95);A.pk=A.ball(.24,new THREE.MeshBasicMaterial({color:0xffffff}),X(ME),0);A.y=0},
 tick(A,t,d){const n=s.n,to=AT[n];if(!n)A.y=calm?0:(t*2.2)%(OUT+1);else if(n==4&&!calm)A.y=Math.min(to,YA(0)+((d/3.4)%1.25)*(YA(2)-YA(0)+2));else A.y+=(to-A.y)*(calm?1:.045);A.pk.position.y=A.ho.position.y=Math.min(OUT,A.y)+.02;A.ho.position.x=X(ME);
  A.dots.forEach(r=>{const u=(t*.11+r.userData.p)%1;r.position.y=.3+u*(OUT-.4);r.visible=!calm});
  A.arcs.forEach(q=>{const u=(t*.42+q.userData.p)%1;q.position.copy(q.userData.c.getPoint(u));q.visible=!calm});
  A.fl.forEach(p=>{const z=Math.max(0,1-Math.abs(p.position.y-A.y)/1.1);if(n==4||!n)p.material.opacity=Math.max(p.material.opacity,.17+.42*z)});
  (A.nb||[]).forEach(b=>b.scale.setScalar(b.userData.s*(n==3&&!calm?1.25+.5*Math.sin(t*4+b.userData.p):1)));
  const g=n==5?Math.min(1,calm?1:d/1.3):n?0:1,e=1-(1-g)**3;A.bar.forEach(b=>{const h=Math.max(.02,b.userData.h*e);b.scale.y=h;b.position.y=b.userData.y+h/2})},
 tap(k){s.tap(k)}})})();

/* ---------- a tiny network that learns: 4-5-5-4, 65 weights, every figure is calculated ---------- */
const TINY=(()=>{const SIZE=[4,5,5,4],WORD=['cash','time','staff','blue'],IN=[.9,-.4,.7,.3],LR=.32;
 const rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
 const init=(seed='s228')=>[0,1,2].map(m=>Array.from({length:SIZE[m+1]},(_,o)=>Array.from({length:SIZE[m]},(_,i)=>rnd(seed+m+'_'+o+'_'+i)*2-1)));
 const fwd=W=>{const a=[IN];for(let m=0;m<3;m++){const z=W[m].map(r=>r.reduce((s,w,i)=>s+w*a[m][i],0));if(m<2)a.push(z.map(Math.tanh));else{const e=z.map(Math.exp),t=e.reduce((s,v)=>s+v,0);a.push(e.map(v=>v/t))}}return a};
 const bwd=(W,a)=>{const d=[0,0,0,a[3].map((p,i)=>p-(i?0:1))],g=[];for(let m=2;m>=0;m--){g[m]=W[m].map((r,o)=>r.map((_,i)=>d[m+1][o]*a[m][i]));if(m)d[m]=a[m].map((h,i)=>(1-h*h)*W[m].reduce((s,r,o)=>s+r[i]*d[m+1][o],0))}return g};
 const learn=(W,g)=>W.map((M,m)=>M.map((r,o)=>r.map((w,i)=>w-LR*g[m][o][i])));
 const G=3.3,at=(l,i)=>{const k=SIZE[l];if(l==3)return[(i-1.5)*3.3,3*G,0];if(!l)return[(i-1.5)*2.9,0,0];const a=i/k*Math.PI*2+.3;return[Math.cos(a)*4.2,l*G,Math.sin(a)*2]};
 const loss=W=>-Math.log(fwd(W)[3][0]),LY=3*G+3.9;
 const chart=s=>({lit:t=>t=='ls'?(s.ph?1:.3):t=='rw'?(s.ph?1:0):1,
 frame(A){const p=[];for(const x of[-5.9,5.9])for(const y of[-.5,LY+.2])for(const z of[-1.5,1.5])p.push(A.V(x,y,z));const sm=A.W<520;return{pts:p,th:-.26,ph:1.27,pad:[sm?72:96,sm?20:26,sm?14:50,30]}},
 build(A){A.el.classList.add('hi3');A.ll=A.lab('Loss',A.W<520?3.6:3,LY,0,'net','num hi los',0);A.ln=[];A.nd=[];A.wl=[];A.dt=[];[0,1,2,3].forEach(l=>A.plate(l==3?12.4:l?10.6:11,.1,l==1||l==2?5.4:1.9,'teal',.1,'net',0,l*G-.42));
  for(let m=0;m<3;m++)for(let o=0;o<SIZE[m+1];o++)for(let i=0;i<SIZE[m];i++){const a=A.V(...at(m,i)),b=A.V(...at(m+1,o)),mt=A.mat('teal',.5,'net');mt.depthWrite=false;const k=A.stick(a,b,.03,mt),q=A.ball(.1,A.mat('ink',.95,'net'),0,0);A.mats=A.mats.filter(x=>x.m!=mt);A.ln.push({k,mt,m,o,i,r:.03});A.dt.push({q,a,b,m,o,i,p:rnd('p'+m+o+i)})}
  for(let l=0;l<4;l++)for(let i=0;i<SIZE[l];i++){const p=at(l,i);A.ball(.34,A.mat(l==3&&!i?'hot':l?'aqua':'teal',.95,'net'),...p);if(l==3)A.wl.push(A.lab('',p[0],p[1]+1.15,p[2],'net',(A.W<520||A.H<345?'wo ':'')+'num'+(i?'':' hi'),0))}
  /* the loss: the guess and the real word meet in one number, and from there the mistake goes back down */
  A.lo=A.ball(1,A.mat('hot',1,'ls'),0,LY);A.lg=A.glow(4,'hot',.8,'ls');A.lg.position.set(0,LY,0);A.lp=[];for(let i=0;i<4;i++){const p=at(3,i),a=A.V(p[0],p[1]),b=A.V(0,LY);A.stick(a,b,i?.03:.07,A.mat('hot',i?.45:.9,'ls'));for(let j=0;j<2;j++)A.lp.push({a,b,i,p:j/2+i*.13,q:A.ball(i?.09:.15,A.mat('ink',.95,'ls'),0,LY)})}
  A.stick(A.V(-5,LY),A.V(-.9,LY),.05,A.mat('aqua',.9,'rw'));A.lab('Real word: “cash”',-5.4,LY,.3,'rw','num rw3',0);
  const sm=A.W<520;[['',0],['Layer 1',G],['Layer 2',2*G],['Guess',3*G]].forEach(([t,y],l)=>t&&A.lab(t,-(l==3?6.2:l?5.3:5.5)-.3,y-.3,0,'net','sd',1));
  A.lab('The company is growing but short of …',0,-1.5,0,'net','num',0);A.ho=A.glow(4.4,'hot',0);A.ho.position.set(...at(3,0));A.say=()=>{const a=fwd(s.ph==3?s.old:s.W),b=s.ph==3?fwd(s.W):a;A.wl.forEach((L,i)=>L.e.innerHTML=`${WORD[i]}<br><b>${Math.round(b[3][i]*100)}%</b>`);A.ll.e.innerHTML=s.ph?`Loss <b>${loss(s.W).toFixed(2)}</b>`:'Loss';A.a=a;A.gr=s.gr;A.mx=Math.max(...s.gr.flat(2).map(Math.abs));A.dirty=1};A.say()},
 tick(A,t,d){d*=s.sp;const H=A.col.hot,B=A.col.teal,W=s.W,ph=s.ph,at3=calm?2:Math.min(2,Math.floor((d-1.1)/1.3));const L1=loss(s.W),L0=loss(s.old),lz=ph==3?(calm?1:Math.min(1,d/1.6)):1,ls=L0+(L1-L0)*lz;A.lo.scale.setScalar((.34+.26*Math.min(2.4,ls))*(ph==2&&!calm?1+.08*Math.sin(t*6):1));A.lg.scale.setScalar((ph==2?3:2)+1.3*ls);A.lp.forEach(x=>{x.q.visible=!calm&&(ph==1||ph==2&&at3<1);if(x.q.visible){const u=(t*.9+x.p)%1;x.q.position.copy(x.a).lerp(x.b,ph==1?u:1-u)}});A.ho.material.opacity+=((ph==1?.9:ph==3?.35:0)-A.ho.material.opacity)*.1;
  A.ln.forEach(x=>{const w=W[x.m][x.o][x.i],g=Math.abs(s.gr[x.m][x.o][x.i])/A.mx,come=ph==2&&2-x.m<=at3,thick=.02+.055*Math.min(1,Math.abs(w)/1.4);let r=thick,op=ph==0?(calm||d*1.1>x.m?.3+.5*Math.min(1,Math.abs(w*A.a[x.m][x.i])):.16):.24,hot=0;
   if(come){hot=1;r=.015+.15*g;op=.25+.75*g}if(ph==3){const z=calm?1:Math.min(1,d/1.6);r=(.02+.055*Math.min(1,Math.abs(s.old[x.m][x.o][x.i])/1.4))*(1-z)+thick*z+(1-z)*.1*g;op=.3+.4*g;hot=g>.25?1-z*.6:0}
   x.r+=(r-x.r)*(calm?1:.12);x.k.scale.x=x.k.scale.z=x.r;x.mt.opacity+=(op-x.mt.opacity)*(calm?1:.12);x.mt.color.lerp(hot?H:B,calm?1:.12);x.mt.emissive.copy(x.mt.color)});
  A.dt.forEach(x=>{const g=Math.abs(s.gr[x.m][x.o][x.i])/A.mx,up=ph==0&&d*1.1>x.m&&Math.abs(W[x.m][x.o][x.i]*A.a[x.m][x.i])>.2,dn=ph==2&&2-x.m==at3&&g>.1;x.q.visible=!calm&&(up||dn);if(x.q.visible){const u=(t*.8+x.p)%1;x.q.position.copy(x.a).lerp(x.b,up?u:1-u);x.q.material.color.copy(dn?H:A.col.ink);x.q.material.emissive.copy(x.q.material.color)}})}});
 return{init,fwd,bwd,learn,chart,loss:W=>loss(W).toFixed(2)}})();

/* ---------- a dark page with a 3D film: L = [heading, caption, short fact, seconds] per step; the scene gets s.n = the current step ---------- */
function film(el,scene,id,L,small,hint){const s={n:0};el.innerHTML=`<div></div><div class="fi" aria-live="polite"></div><div class="pl"></div><p class="hint">${hint}</p>`;
 const show=i=>{s.n=i;const l=L[i];$('.fi',el).innerHTML=`<div><h3>${l[0]}</h3><p>${l[1]}</p></div>${l[2]?`<div class="car"><small>${small[i]}</small><b>${l[2]}</b></div>`:''}`;A.go()};
 const A=CHART.mount(el.firstChild,scene(s));player($('.pl',el),{n:L.length,clip:i=>id+'-'+(i+1),secs:i=>L[i][3],show,next:'One step'});show(0)}
const corners=(A,x0,x1,y0,y1,z)=>{const p=[];for(const x of[x0,x1])for(const y of[y0,y1])for(const q of[-z,z])p.push(A.V(x,y,q));return p};
const ease=(v,to,k=.06)=>v+(to-v)*(calm?1:k);

/* ---------- the map of meaning as arrows. Scores: all-MiniLM-L6-v2, see tools/rag-map/README.md; D = fitted directions ---------- */
const GLOBE=s=>{const R=5,NAME=['Rule of 2026','Cash plan','Rule of 2024','Email from Risk','Signed by both','Every three months','Train tickets','Second class','Hotel costs','Passwords','New laptop','Help desk'],
 D=[[-.074,-.963,-.257],[-.198,-.828,-.525],[.106,-.911,-.4],[.363,-.197,-.911],[.223,.421,-.879],[.248,-.747,-.617],[-.515,.853,-.084],[-.868,-.405,.288],[.94,-.34,.042],[.698,-.023,.716],[-.97,-.101,.223],[.072,-.205,.976]],QD=[[-.045,-.998,.044],[-.051,.387,-.921]],TOP=[[[0,.82],[2,.76],[1,.39]],[[4,.66],[3,.46],[1,.24]]];
 const at=(A,d,r=R)=>A.V(d[0],-d[1],-d[2]).normalize().multiplyScalar(r);
 return{lit(t){const n=s.n;return t=='q0'?n>0&&n<4?1:n==4?.18:0:t=='t0'?n==2?1:n==3?.35:0:t=='lx'?n==3?1:0:t=='q1'||t=='t1'?n==4?1:0:t=='ln'?n==0?1:0:t[0]=='p'?(()=>{const i=+t.slice(1),hot=n==2?[0,2,1]:n==3?[3]:n==4?[4,3]:null;return !hot||hot.includes(i)?1:.3})():1},
 frame(A){return{pts:s.n==2?corners(A,-3.2,3.2,1.6,R*1.12,2.4):corners(A,-R*.7,R*.7,-R*.72,R*.98,R*.55),th:[.5,.45,.5,.15,-.1][s.n],ph:[1.15,1.1,.95,1.2,1.3][s.n],pad:[20,40,20,20]}},
 build(A){[[Math.PI/2,0],[0,0],[0,Math.PI/2]].forEach(([x,y])=>{const o=A.add(new THREE.TorusGeometry(R,.018,6,96),A.mat('teal',.35,'globe'));o.rotation.set(x,y,0)});A.ball(.14,A.mat('ink',.9,'globe'),0,0);
  D.forEach((d,i)=>{const c=i<6?'teal':'aqua',p=at(A,d);A.stick(A.V(0,0),p,.045,A.mat(c,.75,'p'+i));A.ball(.2,A.mat(c,1,'p'+i),p.x,p.y,p.z);const l=at(A,d,R+.75);A.lab(NAME[i],l.x,l.y,l.z,'ln','',i<6?2:3)});
  QD.forEach((d,k)=>{const p=at(A,d),t='q'+k;A.stick(A.V(0,0),p,.09,A.mat('hot',.95,t));A.ball(.32,A.mat('hot',1,t),p.x,p.y,p.z);const g=A.glow(2.6,'hot',.7,t);g.position.copy(p);const l=at(A,d,R+1);A.lab(k?'The new question':'Your question',l.x,l.y,l.z,t,'me',0);
   TOP[k].slice(0,k?2:3).forEach(([i,v],j)=>{const e=at(A,D[i]),a=new THREE.QuadraticBezierCurve3(p,p.clone().add(e).normalize().multiplyScalar(R*1.06),e);A.add(new THREE.TubeGeometry(a,24,.05,6,false),A.mat('hot',.8,'t'+k));const l=at(A,D[i],R+.9);A.lab(`${NAME[i]} <b>${v.toFixed(2)}</b>`,l.x,l.y,l.z,'t'+k,'num hi',1)})});
  const e=at(A,D[3],R+.9);A.lab('Email from Risk <b>0.24</b>',e.x,e.y,e.z,'lx','num',0)},
 tick(A,t,d){if(!calm&&!A.touched){if(d<A.d0)A.sw=0;A.d0=d;A.sw=A.sw||0;const w=.07*Math.sin(d*.5);A.g.th+=w-A.sw;A.sw=w;if((A.k=(A.k||0)+1)%12==0)A.dirty=1}}}};

/* ---------- one request on its way down and up again ---------- */
const STACK=s=>{const Y=[9.6,6.4,3.2,0],POS=[9.6,6.4,3.2,0,6.4,9.6],nm=['The LLM','The harness','The rights','The database'];
 return{lit(t){const n=s.n,on=[['m'],['g'],['r'],['d','hit'],['g','d','hit'],['m']][n];return t=='hit'?(n==3||n==4?1:0):t=='lb'?1:on.includes(t)?1:.42},
 frame(A){const sm=A.W<520;return{pts:corners(A,-4.6,4.6,-.4,Y[0]+1.4,2.2),th:-.5,ph:1.22,pad:[sm?92:130,22,sm?16:60,24]}},
 build(A){nm.forEach((t,i)=>A.lab(t,-5.1,Y[i],0,'lb','sd',0));['m','g','r','d'].forEach((t,i)=>A.plate(9.2,.16,4.4,i==2?'hot':i?'aqua':'teal',.16,t,0,Y[i]));
  for(let l=0;l<3;l++)for(let i=0;i<8;i++)A.ball(.15,A.mat('teal',.9,'m'),(i-3.5)*1.05,Y[0]+.35+l*.45,l%2?.5:-.5);
  for(let i=0;i<6;i++)A.plate(1.1,.3+.12*(i%3),.9,'aqua',.35,'g',(i-2.5)*1.45,Y[1]+.3,i%2?1:-1);
  A.gate=A.add(new THREE.TorusGeometry(.95,.09,10,48),A.mat('hot',.95,'r'),0,Y[2]+.1);A.gate.rotation.x=Math.PI/2;[-3,3].forEach(x=>A.plate(2.2,.9,.16,'hot',.3,'r',x,Y[2]+.5));
  const g=new THREE.BoxGeometry(.5,.26,.42);for(let i=0;i<14;i++)for(let j=0;j<7;j++)A.add(g,A.mat('aqua',.28+.3*((i*7+j*3)%5)/5,'d'),(i-6.5)*.62,Y[3]+.24,(j-3)*.56);
  A.hit=A.add(new THREE.BoxGeometry(.56,.7,.48),A.mat('hot',1,'hit'),(8-6.5)*.62,Y[3]+.4,(4-3)*.56);A.lab('Client 2071',(8-6.5)*.62,Y[3]+1.35,.56,'hit','num hi',1);
  A.ho=A.glow(2.6,'hot',.95);A.pk=A.add(new THREE.BoxGeometry(.9,.3,.55),A.mat('hot',1,'pk'));A.y=Y[0];A.stick(A.V(0,Y[3]),A.V(0,Y[0]),.035,A.mat('hot',.45,'pk'))},
 tick(A,t,d){const to=s.n==4&&!calm?Math.min(Y[0]-1,Y[3]+d*1.7):POS[s.n];A.y=s.n==4&&d<.1?A.y:ease(A.y,to,.05);A.pk.position.y=A.ho.position.y=A.y+.55+(calm?0:.08*Math.sin(t*2.4));A.gate.scale.setScalar(s.n==2&&!calm?1+.09*Math.sin(t*4):1)}}};

/* ---------- one agent leads, three help ---------- */
const TEAM=s=>{const X=[-5.4,0,5.4],TY=7;
 return{lit(t){const n=s.n;return t=='jobs'?n==0?1:.25:t=='big'?n==0?1:0:t=='help'?n?1:.12:t=='hl'?n?1:0:t=='heap'?n>=2?1:0:t=='line'?n?1:.1:1},
 frame(A){return{pts:corners(A,-7.3,7.3,-.6,TY+1.6,2.2),th:-.34,ph:1.2,pad:[18,34,18,34]}},
 build(A){A.plate(5.4,.16,3.2,'hot',.2,'top',0,TY);A.ball(.55,A.mat('hot',1,'top'),0,TY+.75);A.ho=A.glow(3.4,'hot',.7);A.ho.position.set(0,TY+.75,0);A.lab('The leading agent',0,TY+1.9,0,'top','me',0);
  for(let i=0;i<60;i++)A.ball(.11,A.mat('teal',.9,'jobs'),((i%12)-5.5)*.42*(i%2?1:1),TY+.2,((i/12|0)-2)*.6);A.lab('318 clients',3.5,TY-.55,1.2,'big','num',1);
  A.box=[];A.dot=[];X.forEach((x,k)=>{A.plate(4.4,.16,3.2,'teal',.18,'help',x,0);A.ball(.42,A.mat('aqua',1,'help'),x-1.3,.65);A.lab('Subagent '+(k+1),x,-.95,1.6,'hl','',0);A.stick(A.V(0,TY-.1),A.V(x,.4),.035,A.mat('ink',.5,'line'));
   for(let j=0;j<7;j++){const b=A.plate(1.9,.3,1.5,j%3==1?'aqua':'teal',.5,'heap',x+.7,.35+j*.42);b.userData={j,k};b.parent.children.at(-1).userData={j,k};A.box.push(b,b.parent.children.at(-1))}
   const r=A.add(new THREE.TorusGeometry(.72,.05,8,40,5),A.mat('hot',.9,'heap'),x-1.3,.65);A.dot.push({ring:r});
   for(let j=0;j<3;j++){const q=A.ball(.17,A.mat('hot',1,'top'),0,0);A.dot.push({q,a:A.V(0,TY),b:A.V(x-.4,.8),p:j/3+k*.1})}})},
 tick(A,t,d){const n=s.n,full=n<2?0:n==2?calm?7:Math.min(7,d*1.5):7;A.box.forEach(b=>{b.visible=b.userData.j<full&&n>=2});A.dot.forEach(o=>{if(o.ring){if(!calm&&n==2)o.ring.rotation.z=-t*2.6;return}const dn=n==1,up=n==3;o.q.visible=!calm&&(dn||up);if(o.q.visible){const u=(t*.45+o.p)%1;o.q.position.copy(o.a).lerp(o.b,dn?u:1-u)}});A.ho.material.opacity=ease(A.ho.material.opacity,n==4?1:.5)}}};
