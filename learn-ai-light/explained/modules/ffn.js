/* Transformers, step "Feed-forward": one feed-forward layer enlarged into the neural network it is.
   6 numbers -> 24 neurons -> 6 numbers stands for 768 -> 3,072 -> 768, so the "four times wider" is true to scale.
   The weights are made up, but every sum is really worked out: switch a neuron off and the numbers on top change. */
(()=>{
const IN=6,HID=24;
const SHORT={cat:['Things you sit on','Nursery rhyme','Ground surfaces','Household objects'],
 animal:['Reasons an animal stops','Properties of a road','Adjective after “too”'],
 tower:['Eiffel Tower → Paris','A city name comes next','French things','City of light / love']};
/* where the neurons with a name stand in the row of 24 */
const AT=[3,9,15,21];
/* distance between the layers: a tall view gets a taller network */
const gap=(W,H)=>Math.max(4.4,Math.min(7,(W>640?22.5:16.4)*H/W/2-(W>640?4.8:3.4)));
const rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const gelu=x=>.5*x*(1+Math.tanh(.7978845608*(x+.044715*x*x*x)));
const ungelu=a=>{let lo=0,hi=4;for(let i=0;i<40;i++){const m=(lo+hi)/2;gelu(m)<a?lo=m:hi=m}return lo};
const S0=L=>{const S=L.S('ffn');if(S.sel===undefined)S.sel=null;return S};
const memo={};
/* the little network for one example: x (6 numbers), W1 (24x6), sum and firing of each neuron, W2 (24x6) */
function net(p){if(memo[p.id])return memo[p.id];
 const r2=v=>Math.round(v*100)/100,tok=p.toks[p.toks.length-1][0];
 const x=Array.from({length:IN},(_,i)=>{const v=rnd(p.id+tok+'x'+i)*1.5-.75;return r2(v+Math.sign(v)*.2)}),xx=x.reduce((s,v)=>s+v*v,0);
 const W1=[],sum=[],act=[],W2=[];
 for(let h=0;h<HID;h++){const k=AT.indexOf(h),named=k>=0&&p.neurons[k];
  const want=named?ungelu(named[1]):-(.35+1.5*rnd(p.id+'q'+h));
  let w=x.map((_,i)=>rnd('w1'+p.id+h+'_'+i)*1.6-.8);
  const d=want-w.reduce((s,v,i)=>s+v*x[i],0);w=w.map((v,i)=>r2(v+x[i]*d/xx));
  const s=w.reduce((s,v,i)=>s+v*x[i],0);W1.push(w);sum.push(s);act.push(gelu(s));
  W2.push(x.map((_,i)=>r2(rnd('w2'+p.id+h+'_'+i)*2-1)))}
 return memo[p.id]={x,W1,sum,act,W2}}
const nameOf=(p,h)=>{const k=AT.indexOf(h);return k>=0&&p.neurons[k]?k:-1};
const isOff=(L,p,h)=>{const k=nameOf(p,h);return k>=0&&!!L.st.ko[k]};
const outNow=(L,p,N)=>N.x.map((_,o)=>N.act.reduce((s,a,h)=>s+(isOff(L,p,h)?0:a*N.W2[h][o]),0));
const num=v=>(v<0?'−':'')+Math.abs(v).toFixed(2);

window.FFN={AT,SHORT,net,
 hint:'Drag to rotate · scroll or pinch to zoom · tap a neuron to see its connections',
 flows:1,
 cam3d(L,{W,H}){const wide=W>640,g=gap(W,H),w=wide?23.4:16.4,h=2*g+(wide?5:4.8),t=Math.tan(19*Math.PI/180);
  return{tx:wide?-3:0,ty:g-(wide?0:.2),r:Math.max(h/2/t,w/2/(t*W/H))+1.5,th:wide?-.22:-.12,ph:1.36}},
 scene3d(L,{THREE,M,mesh,lab,cvar,root,dots,flow,W,H}){
  const S=S0(L),p=L.P(),N=net(p),wide=W>640,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const teal=cvar('var(--sea2)'),amb=cvar('var(--mag)'),ind=cvar('var(--brown)'),ink=cvar('var(--ink)'),grey=cvar('var(--slate)');
  const g=gap(W,H),Y=[0,g,2*g],xi=i=>(i-(IN-1)/2)*1.7,xh=h=>(h-(HID-1)/2)*.62,zh=h=>h%2?.55:-.55;
  const out=outNow(L,p,N),pin=[...Array(IN).keys()].map(i=>V(xi(i),Y[0],0)),ph=[...Array(HID).keys()].map(h=>V(xh(h),Y[1],zh(h))),po=pin.map(v=>V(v.x,Y[2],0));
  const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z),sg=new THREE.SphereGeometry(1,20,14),cg=new THREE.CylinderGeometry(1,1,1,6,1,true);
  /* plates under the three layers, like the plates in the picture of the whole model */
  box(11.2,.12,1.9,M(teal,.13,'mlp'),0,Y[0]-.42,0);box(15.6,.12,2.6,M(ind,.16,'mlp'),0,Y[1]-.42,0);box(11.2,.12,1.9,M(teal,.13,'mlp'),0,Y[2]+.42,0);
  /* one line for every single connection: colour = sign of the weight, thickness = its size */
  const mats={},mat=(c,k,op)=>mats[k]||(mats[k]=(()=>{const m=M(c,op,'mlp',op>.4?.12:0);m.depthWrite=false;return m})());
  const wire=(a,b,w,lvl)=>{const o=mesh(cg,mat(w>=0?teal:amb,(w>=0?'p':'n')+lvl,[.07,.2,.62,.95][lvl]),0,0,0),d=b.clone().sub(a);
   const r=[.012,.014,.016+.03*Math.min(1,Math.abs(w)),.03+.06*Math.min(1,Math.abs(w))][lvl];o.scale.set(r,d.length(),r);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
  const sel=S.sel;
  for(let h=0;h<HID;h++){const off=isOff(L,p,h),k=nameOf(p,h),fire=N.act[h]>.15;
   for(let i=0;i<IN;i++){const mine=sel===h;
    wire(pin[i],ph[h],N.W1[h][i],mine?3:sel!=null?0:fire&&!off?2:1);
    if(!off)wire(ph[h],po[i],N.W2[h][i],mine?(fire?3:1):sel!=null?0:fire?2:1)}
   const a=off?0:Math.max(0,Math.min(1,N.act[h]));
   const b=mesh(sg,off?M(grey,.35,'mlp'):M(ind,fire?1:.6,'mlp',a*.3),ph[h].x,Y[1],ph[h].z);b.scale.setScalar(fire||k>=0?.3:.19);b.userData.i=h;dots.push(b);
   const t=mesh(sg,M(ind,0,'mlp'),ph[h].x,Y[1],ph[h].z);t.scale.setScalar(.46);t.userData.i=h;dots.push(t);
   if(sel===h){const r=mesh(new THREE.TorusGeometry(.46,.05,8,40),M(ink,.9,'mlp'),ph[h].x,Y[1],ph[h].z);r.rotation.x=Math.PI/2}
   if(k>=0){const e=lab(off?k+1+' off':String(k+1),ph[h].x,Y[1]+.62,ph[h].z,'mlp','tk rank');if(off)e.classList.add('dim')}
   /* dots travel only through neurons that fire */
   if(fire&&!off&&(sel==null||sel===h))[...Array(IN).keys()].forEach(i=>{if(sel==null&&(i+h)%2)return;
    const c1=new THREE.LineCurve3(pin[i],ph[h]),c2=new THREE.LineCurve3(ph[h],po[(i+h)%IN]);
    const c={getPoint:u=>u<.5?c1.getPoint(u*2):c2.getPoint(u*2-1)};
    const s=mesh(sg,M(ink,.85,'mlp'),0,0,0);s.userData={c,ph:0,tag:'mlp'};s.scale.setScalar(.085);s.visible=false;flow.push(s)})}
  const cell=(v,at)=>box(.62,.62,.62,M(v>=0?teal:amb,.35+.65*Math.min(1,Math.abs(v)),'mlp',.12),at.x,at.y,at.z);
  N.x.forEach((v,i)=>cell(v,pin[i]));out.forEach((v,i)=>cell(v/1.4,po[i]));
  lab(wide?'In: the token’s 5,376 numbers (6 shown)':'In: 5,376 numbers (6 shown)',0,Y[0]-1.35,0,'mlp','w');
  lab(wide?'Dense layer: 21,504 neurons (24 shown)':'21,504 neurons (24 shown)',0,Y[1]-1.05,1.3,'mlp','w');
  lab(wide?'Out: 5,376 numbers, added to the token (6 shown)':'Out: 5,376 numbers (6 shown)',0,Y[2]+1.2,0,'mlp','w');
  if(sel!=null){const k=nameOf(p,sel);lab(k>=0?SHORT[p.id][k]:'A quiet neuron',ph[sel].x,Y[1]+1.4,ph[sel].z,'mlp','w')}
  if(!wide)return;
  /* where this layer sits: a small copy of the whole model, with lines from the plate to its enlarged picture */
  const tx=-12.1,n=4,ty=j=>g*.13+j*g*.158,HL=5;
  for(let t=0;t<n;t++){const q=mesh(new THREE.CylinderGeometry(t===n-1?.05:.03,t===n-1?.05:.03,2*g,8),M(ink,t===n-1?.7:.25,'mlp'),tx+(t-1.5)*.62,g,0)}
  for(let j=0;j<12;j++)box(2.7,.13,1.1,M(j%2?ind:amb,j===HL?1:.2,'mlp',j===HL?.35:0),tx,ty(j),0);
  const edge=V(tx+1.35,ty(HL),0);[[-5.6,Y[0]-.42],[-5.6,Y[2]+.42]].forEach(([x,y])=>{const b=V(x,y,0),d=b.clone().sub(edge),o=mesh(cg,M(ind,.55,'mlp'),0,0,0);o.scale.set(.03,d.length(),.03);o.position.copy(edge).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())});
  lab('The whole model',tx,2*g+.55,0,'mlp','w');lab('This layer',tx,ty(HL),.8,'mlp','w');
 },
 tap(L,i){const S=S0(L);S.sel=S.sel===i?null:i;L.rerender();L.redraw()},
 /* the part of the text that belongs to the network */
 panel(L){const S=S0(L),p=L.P(),N=net(p),h=S.sel,k=h==null?-1:nameOf(p,h);
  const head=`<div class="row" style="margin-bottom:10px"><button class="pill${h==null?' on':''}" data-net="all">All connections</button><button class="pill${h==null?'':' on'}" data-net="one">One neuron</button></div>`;
  if(h==null)return head+`<p style="margin:0 0 10px">Every line in the 3D view is one connection, with its own learned weight. Each neuron reads <b>all</b> the numbers below it and writes to <b>all</b> the numbers above it. That is what “dense” means. Neurons in the same row are not connected to each other. Teal lines have a positive weight, amber ones a negative weight, and thicker means stronger.</p>`;
  const off=isOff(L,p,h),a=N.act[h],s=N.sum[h];
  return head+`<div class="tile" id="netone" style="margin:0 0 12px"><b>${k>=0?`Neuron ${k+1}: ${L.esc(SHORT[p.id][k])}`:'A neuron without a match here'}</b>
  <div class="mults">${N.x.map((x,i)=>`<span>${num(x)} × ${num(N.W1[h][i])}</span>`).join('')}</div>
  <p style="margin:6px 0 0">Six numbers times six weights, added up: <b>${num(s)}</b>. After the curve: <b>${num(a)}</b>. ${off?'You switched this neuron off, so it writes nothing.':a>.15?'It fires, and writes to all the numbers above.':'So it stays almost silent and writes next to nothing.'}</p></div>`},
 bindNet(L){const S=S0(L);
  /* on a phone the 3D view is above the text: show what the choice did */
  const show=()=>{if(matchMedia('(max-width:900px)').matches)document.querySelector('#stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  document.querySelectorAll('#pane [data-net]').forEach(b=>b.onclick=()=>{S.sel=b.dataset.net==='all'?null:S.sel??AT[0];L.rerender();L.redraw();show()});
  document.querySelectorAll('#pane [data-nn]').forEach(b=>b.onclick=()=>{S.sel=AT[+b.dataset.nn];L.rerender();L.redraw();show()})}
};
})();
