/* Pre-training, step "How the weights change": a small but real network (4-5-5-4, 65 weights in three matrices).
   Forward pass, the error going back one matrix at a time, and the update are all really calculated.
   3D view: the network on the left, every matrix as a wall of tiles beside its connections; one tile = one line. */
(()=>{
const SIZE=[4,5,5,4],WORDS=['mat','floor','moon','sofa'],X=[.9,-.4,.7,.3],SEED='s228',LR=.5;
const rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const init=()=>[0,1,2].map(m=>Array.from({length:SIZE[m+1]},(_,o)=>Array.from({length:SIZE[m]},(_,i)=>Math.round((rnd(SEED+m+'_'+o+'_'+i)*2-1)*100)/100)));
/* a[0] input, a[1] and a[2] hidden layers (tanh), a[3] probabilities (softmax) */
const fwd=W=>{const a=[X];for(let m=0;m<3;m++){const z=W[m].map(r=>r.reduce((s,w,i)=>s+w*a[m][i],0));if(m<2)a.push(z.map(Math.tanh));else{const M=Math.max(...z),e=z.map(v=>Math.exp(v-M)),t=e.reduce((s,v)=>s+v,0);a.push(e.map(v=>v/t))}}return{a,L:-Math.log(Math.max(1e-9,a[3][0]))}};
/* d[layer] = error of each neuron, g[matrix][above][below] = gradient of each weight */
const bwd=(W,f)=>{const d=[null,null,null,f.a[3].map((p,i)=>p-(i?0:1))],g=[];for(let m=2;m>=0;m--){g[m]=W[m].map((r,o)=>r.map((_,i)=>d[m+1][o]*f.a[m][i]));if(m)d[m]=f.a[m].map((h,i)=>(1-h*h)*W[m].reduce((s,r,o)=>s+r[i]*d[m+1][o],0))}return{d,g}};
const step=(W,g,lr)=>W.map((M,m)=>M.map((r,o)=>r.map((w,i)=>Math.max(-9,Math.min(9,w-lr*g[m][o][i])))));
const maxAbs=g=>Math.max(...g.flat(2).map(Math.abs));
const GMAX=(()=>{const W=init();return maxAbs(bwd(W,fwd(W)).g)})();
/* ph: 0 start, 1 forward done, 2 3 4 = error has reached matrix 3 2 1, 5 updated */
const S0=L=>{const S=L.S('bp');if(!S.W){S.W=init();S.ph=0;S.lh=[];S.pick=[2,...PICK[2]]}return S};
const view=S=>{const W=S.ph===5?S.old:S.W,f=fwd(W);return{W,f,...bwd(W,f)}};
const reached=(S,m)=>S.ph>=4-m;
const num=(v,n=2)=>{const s=Math.abs(v).toFixed(n);return(v<0&&+s?'−':'')+s},pc=p=>p<.01?'<1%':p>.99&&p<1?'>99%':Math.round(p*100)+'%';
const below=(m,i)=>m?`neuron ${i+1} of hidden layer ${m}`:`input number ${i+1}`,above=(m,o)=>m<2?`neuron ${o+1} of hidden layer ${m+1}`:`“${WORDS[o]}”`;

window.BACKPROP={id:'pt-backprop',name:'How the weights change',short:'backpropagation, step by step',focus:'all',flows:1,
 hint:'Drag to rotate · scroll or pinch to zoom · tap a tile to follow one weight',
 cam3d(L,{W,H}){const wide=W>640,w=wide?18:14,h=wide?17.4:18,t=Math.tan(19*Math.PI/180);
  return{tx:wide?-.6:.3,ty:wide?6.5:6.6,r:Math.max(h/2/t,w/2/(t*W/H))+1,th:.42,ph:1.3}},
 scene3d(L,{THREE,M,mesh,lab,cvar,root,dots,flow,W:SW}){
  const S=S0(L),{W,f,d,g}=view(S),ph=S.ph,wide=SW>640,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const teal=cvar('var(--sea2)'),amb=cvar('light-dark(#e08a1c,#f2a541)'),ind=cvar('var(--brown)'),ink=cvar('var(--ink)'),grey=cvar('var(--slate)');
  const G=4.1,NX=-2.8,MX=5,T=.62,at=(l,i)=>V(NX+(i-(SIZE[l]-1)/2)*1.5,l*G,0),lossAt=V(NX,3*G+2.4,0);
  const sg=new THREE.SphereGeometry(1,20,14),cg=new THREE.CylinderGeometry(1,1,1,8,1,true),bg=new THREE.BoxGeometry(1,1,1),mats={};
  const mat=(c,k,op,em=0)=>mats[k]||(mats[k]=(()=>{const m=M(c,op,'net',em);m.depthWrite=op>.9;return m})());
  const stick=(a,b,r,m)=>{const o=mesh(cg,m,0,0,0),q=b.clone().sub(a);o.scale.set(r,q.length(),r);o.position.copy(a).addScaledVector(q,.5);o.quaternion.setFromUnitVectors(V(0,1,0),q.normalize())};
  const dot=(a,b,p,c)=>{const o=mesh(sg,mat(c,'dot'+c,.95,.3),0,0,0);o.scale.setScalar(.1);o.visible=false;o.userData={c:new THREE.LineCurve3(a,b),ph:p,tag:'net'};flow.push(o)};
  const now=ph>=2&&ph<=4?4-ph:-1; /* the matrix that the error is passing through right now */
  const [pm,po,pi]=S.pick;
  for(let m=0;m<3;m++){
   const mid=(m+.5)*G,rows=SIZE[m+1],cols=SIZE[m],hot=now===m,done=reached(S,m)&&ph<5,upd=ph===5;
   /* connections: teal = what goes up in the forward pass, amber = the error on its way down */
   for(let o=0;o<rows;o++)for(let i=0;i<cols;i++){const a=at(m,i),b=at(m+1,o),up=Math.abs(W[m][o][i]*f.a[m][i]),dn=m||hot?Math.abs(W[m][o][i]*d[m+1][o]):0,sel=pm===m&&po===o&&pi===i;
    if(sel)stick(a,b,.07,mat(ink,'sel',.95));
    else if(hot){const s=Math.abs(g[m][o][i])/GMAX;stick(a,b,.015+.07*Math.min(1,s),mat(amb,'h'+(s>.12),s>.12?.85:.3,.15))}
    else if(ph===1)stick(a,b,.012+.05*Math.min(1,up),mat(teal,'u'+(up>.15),up>.15?.75:.25));
    else stick(a,b,.014,mat(done?amb:grey,'q'+done,done?.35:.28));
    if(ph===1&&up>.15)dot(a,b,(i*.13+o*.07)%1,teal);
    if(hot&&Math.abs(g[m][o][i])/GMAX>.08)dot(b,a,(i*.13+o*.07)%1,amb)}
   stick(V(NX+3.3,mid,0),V(MX-cols*T/2-.2,mid,0),.02,mat(hot?amb:grey,'tie'+hot,hot?.8:.45));
   /* the same weights as a wall of tiles: row = neuron above, column = neuron below; stronger colour = higher */
   const NW=S.W[m];
   mesh(bg,mat(hot?amb:grey,'back'+hot,hot?.4:.16),MX,mid,-.14).scale.set(cols*T+.3,rows*T+.3,.06);
   for(let o=0;o<rows;o++)for(let i=0;i<cols;i++){const x=MX+(i-(cols-1)/2)*T,y=mid+((rows-1)/2-o)*T,w=NW[o][i],lv=Math.max(0,Math.min(7,Math.round((w+1.4)/2.8*7)));
    const b=mesh(bg,mat(ind,'w'+lv,.16+.84*lv/7),x,y,0);b.scale.set(T*.88,T*.88,.16);
    const hitb=mesh(bg,mat(ind,'hit',0),x,y,.2);hitb.scale.set(T,T,.5);hitb.userData.i=m*100+o*10+i;dots.push(hitb);
    const v=Math.abs(g[m][o][i])/GMAX;
    if(done||upd){const len=Math.min(2.6,.03+2*v);const q=mesh(bg,upd?mat(teal,'chg',.92,.1):mat(amb,'bar'+hot,hot?.95:.6,.1),x,y,.08+len/2);q.scale.set(T*.5,T*.5,len)}
    if(pm===m&&po===o&&pi===i){[[0,1],[0,-1],[1,0],[-1,0]].forEach(([p,q])=>{const e=mesh(bg,mat(ink,'sel',.95),x+p*T*.5,y+q*T*.5,.1);e.scale.set(p?.06:T+.06,q?.06:T+.06,.3)})}}
   if(wide||hot||ph<2||ph===5){const n=`Weights ${m+1}`;lab(wide?`${n}: ${rows} × ${cols}`:n,MX,mid+rows*T/2+.45,.2,'net','w')}
  }
  /* neurons, brighter = more active; amber rings = the error that has arrived */
  for(let l=0;l<4;l++)for(let i=0;i<SIZE[l];i++){const p=at(l,i),v=ph||!l?Math.min(1,Math.abs(f.a[l][i])):0;
   const b=l?mesh(sg,M(l===3&&!i?teal:ind,.35+.65*v,'net',v*.25),p.x,p.y,p.z):mesh(bg,M(teal,.35+.65*v,'net'),p.x,p.y,p.z);b.scale.setScalar(l?.33:.55);
   const er=l&&ph>=2&&ph<5&&l>=5-ph?Math.abs(d[l][i]):0;if(er>.01){const r=mesh(new THREE.TorusGeometry(.5,.03+.11*Math.min(1,er),8,36),mat(amb,'ring',.95,.2),p.x,p.y,p.z);r.rotation.x=.15}}
  WORDS.forEach((w,i)=>{const p=at(3,i);lab(ph?`${w} ${pc(f.a[3][i])}`:w,p.x,p.y+.78,.3,'net',wide?'w':'w sm');stick(p,lossAt,.012+(ph>=2&&ph<5?.06*Math.abs(d[3][i]):0),ph>=1&&ph<5?mat(amb,'l'+(ph>1),ph>1?.8:.35):mat(grey,'l0',.25));
   if(ph===2&&Math.abs(d[3][i])>.05)dot(lossAt,p,i*.2,amb)});
  const lr=ph?Math.min(.8,.16+.2*f.L):.28;mesh(sg,M(ph?amb:grey,ph?1:.4,'net',ph?.2:0),lossAt.x,lossAt.y,0).scale.setScalar(lr);
  lab(ph?`Loss ${f.L.toFixed(2)}`:'Loss',lossAt.x+lr+(wide?1.1:1.2),lossAt.y,0,'net','w');
  if(wide)['Input','Hidden layer 1','Hidden layer 2','Output'].forEach((t,l)=>lab(t,at(l,0).x-.6,l*G,0,'net','side'));
  if(ph>=2&&ph<5)lab(wide?'Bars: how much each weight is to blame':'Bars = blame',MX,-1,.2,'net','w');
  else if(ph===5)lab(wide?'Bars: how far each weight has moved':'Bars = change',MX,-1,.2,'net','w');
 },
 tap(L,k){const S=S0(L);S.pick=[Math.floor(k/100),Math.floor(k/10)%10,k%10];L.rerender();L.redraw()},
 render(L){const S=S0(L),lr=S.lr??LR,ph=S.ph,{W,f,d,g}=view(S),[m,o,i]=S.pick,B=n=>`<b>${n}</b>`;
  const btn=(id,t,on)=>`<button class="btn${on?' mag':' alt'}" id="${id}" ${on?'':'disabled style="opacity:.45"'}>${t}</button>`;
  const worst=f.a[3].slice(1).reduce((b,p,j)=>p>f.a[3][b]?j+1:b,1);
  const msg=[`Press <b>1. Forward pass</b>. The input goes up through all three matrices and becomes a probability for each word.`,
   `The network gives “mat” ${B(pc(f.a[3][0]))}. It should be 100%, so the loss is ${B(f.L.toFixed(2))}. Now send the error back.`,
   `<b>The error starts at the top.</b> “mat” was ${B(num(-d[3][0]))} too low and “${WORDS[worst]}” ${B(num(d[3][worst]))} too high (amber rings). Every tile of Weights 3 gets its share of the blame, the amber bars.`,
   `<b>One layer down.</b> The error has passed through Weights 3. Each neuron of hidden layer 2 collects blame from every word it influenced. With that, Weights 2 gets its bars by the same rule.`,
   `<b>Down to the first matrix.</b> The same step once more, through Weights 2 to hidden layer 1. Now all 65 weights know their share, after one single trip back.`,
   `<b>All 65 weights moved at once</b>, each a small step against its own blame. Run the forward pass again to see whether the loss of ${B(f.L.toFixed(2))} falls.`][ph];
  const drop=ph===1&&S.lh.length>1?S.lh[S.lh.length-1][1]-S.lh[S.lh.length-2][1]:null;
  const old=W[m][o][i],nw=S.W[m][o][i],gr=g[m][o][i];
  const one=!reached(S,m)?`The error has not reached this weight yet.`:`Error above × activity below = blame:<br>${num(d[m+1][o],3)} × ${num(f.a[m][i],3)} = <b>${num(gr,3)}</b>${ph===5?`<br>Old weight − learning rate × blame:<br>${num(old,3)} − ${S.used} × ${num(gr,3)} = <b>${num(nw,3)}</b>`:`<br>${Math.abs(gr)<.005?'Almost no blame, so it will hardly move.':gr>0?'Positive blame: this weight has to go down.':'Negative blame: this weight has to go up.'}`}`;
  return L.page({lede:'Gradient descent needs to know for every single weight which way is downhill. Backpropagation works that out. This small network should say “mat” after “The cat sat on the”. Its 65 weights sit in three matrices. Take it through one training step and watch the error travel back through them.',
  tryTitle:'Try it: one training step, layer by layer',
  tryIt:`<div class="row">${btn('bf','1. Forward pass',ph===0||ph===5)}${btn('bb',ph<2||ph>3?'2. Send the error back':'2. One layer further back',ph>=1&&ph<4)}${btn('bu','3. Update weights',ph===4)}</div>
  <div class="verdict ${ph===5?'same':'diff'}" id="bpmsg" style="font-weight:400">${msg}${drop!=null?` Compared with the step before, the loss ${drop<0?'fell':'rose'} by ${Math.abs(drop).toFixed(2)}.`:''}</div>
  <div class="tile" id="bpone" style="margin:12px 0"><small>The weight you follow (tap any tile to change it)</small><b>Weights ${m+1}, from ${below(m,i)} to ${above(m,o)}: ${num(ph===5?nw:old,3)}</b><p style="margin:4px 0 0">${one}</p></div>
  <div class="slider"><label for="lr">Learning rate</label><input type="range" id="lr" min="0.1" max="3" step="0.1" value="${lr}"><b>${lr}</b></div>
  <div class="row" style="margin-bottom:10px"><button class="btn alt" id="b10">Run 10 full steps</button><button class="btn alt" id="b0">Reset</button></div>
  ${L.line({series:[{pts:S.lh.length?S.lh:[[0,f.L]],col:'var(--mag)',dots:S.lh.length<25}],xr:[0,Math.max(10,S.lh.length)],yr:[0,4],yt:[0,1,2,3,4],xl:'forward passes',yl:'loss',h:150,aria:'Loss after each forward pass'})}
  <p class="note"><b>What to notice:</b> after ten steps the bars are much shorter, because there is little blame left to share. Then reset and try a learning rate of 3: the steps become too big and the loss first jumps up. All numbers are calculated live.</p>`,
  why:`<p>Each tile in a matrix is one line in the network: the column says which neuron it comes from, the row says which neuron it goes to. The stronger its colour, the higher the weight.</p>
  <p><b>Backpropagation</b> starts at the loss and goes down one matrix at a time. A layer only needs the error from the layer above it: it works out the blame for its own weights, then passes the error on through the same weights in the opposite direction. That is why one trip back is enough for all of them, and costs only about twice as much as the forward pass.</p>
  <p>The blame has a proper name, the <b>gradient</b>: how much the loss would change if this one weight moved. <b>Gradient descent</b> then moves every weight a small step against its gradient. Repeat this millions of times and the loss falls.</p>`,
  deeper:`<p>In formulas, with δ for the error of a layer, a for its activity and W for a matrix: the gradient is <code>∂L/∂W = δ(above) · a(below)ᵀ</code>, and the error one layer down is <code>δ(below) = Wᵀ δ(above) × slope of the curve</code>. The slope is the reason why the error can fade on its way down. Residual connections and normalisation keep it alive in networks with many layers.</p>
  <p>In a real LLM the same three phases run on billions of weights at once, over batches of millions of tokens, with the optimizer <b>AdamW</b> (which adapts the step size per weight), a learning-rate schedule (warm-up, then slow decay), and 16 or 8-bit number formats for speed. The work is split across thousands of GPUs: each holds part of the batch (data parallel), part of each layer (tensor parallel), a range of layers (pipeline parallel) or some experts (expert parallel), and gradients are averaged over the network every step. Training runs save checkpoints regularly and restart after hardware failures or sudden loss spikes.</p>`})},
 bind(L){const S=S0(L),$=q=>document.querySelector('#pane '+q),phone=matchMedia('(max-width:900px)').matches;
  const fw=()=>{S.lh.push([S.lh.length,fwd(S.W).L]);S.ph=1},up=()=>{const lr=S.lr??LR;S.old=S.W;S.used=lr;S.W=step(S.W,bwd(S.W,fwd(S.W)).g,lr);S.ph=5};
  /* on a phone the 3D view is above the text: show what the button did */
  const show=()=>{L.rerender();L.redraw();if(phone)document.querySelector('#stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  $('#bf').onclick=()=>{if(S.ph===0||S.ph===5){fw();show()}};
  $('#bb').onclick=()=>{if(S.ph>=1&&S.ph<4){S.ph++;S.pick=S.pick[0]===4-S.ph?S.pick:[4-S.ph,...PICK[4-S.ph]];show()}};
  $('#bu').onclick=()=>{if(S.ph===4){up();show()}};
  $('#b10').onclick=()=>{for(let k=0;k<10;k++){if(S.ph===0||S.ph===5)fw();up()}fw();show()};
  $('#b0').onclick=()=>{S.W=null;S0(L);show()};
  $('#lr').oninput=e=>{S.lr=+e.target.value;L.rerender()}}
};
/* the weight followed by default in each matrix: the one with the most blame at the start */
const PICK=(()=>{const W=init(),{g}=bwd(W,fwd(W));return g.map(M=>{let b=[0,0];M.forEach((r,o)=>r.forEach((v,i)=>{if(Math.abs(v)>Math.abs(M[b[0]][b[1]]))b=[o,i]}));return b})})();
window.BACKPROP.test={init,fwd,bwd,step,PICK};
})();
