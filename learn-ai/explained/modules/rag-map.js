/* RAG module, step "The map of meaning": passages and questions as arrows in 3D.
   Scores c are real cosine similarities from the open embedding model all-MiniLM-L6-v2 (384 numbers per text),
   calculated once and stored here. n = the first six of a question's 384 numbers. Directions v are a 3D approximation
   fitted so that texts with a high score point the same way. New texts need new numbers, so there is no free text here. */
{
const TOPICS={
 ret:{name:'Returns & refunds',col:'light-dark(#0f7f78,#4fc7bc)'},
 bat:{name:'Battery',col:'light-dark(#4a55a8,#9aa6f2)'},
 war:{name:'Warranty & damage',col:'light-dark(#a3482a,#e59a78)'},
 del:{name:'Delivery',col:'light-dark(#5c7d1e,#b0cf6a)'},
 snd:{name:'Sound & connection',col:'light-dark(#53666f,#b3c4cb)'}};
const PTS=[
 {g:"ret",t:"You can return Aurora X2 headphones within 14 days of delivery for a full refund.",v:[0.174, 0.888, 0.426]},
 {g:"ret",t:"Earbud tips must be unused and in the original bag.",v:[-0.855, 0.471, -0.215]},
 {g:"ret",t:"To start a return, open your order page and choose Send back.",v:[0.392, 0.577, 0.717]},
 {g:"ret",t:"Refunds reach your card within 5 business days after we receive the item.",v:[0.598, 0.436, 0.673]},
 {g:"ret",t:"Headphones bought on sale can be returned too, but shipping is not refunded.",v:[-0.149, 0.804, 0.576]},
 {g:"bat",t:"The Aurora X2 battery lasts about 30 hours and charges over USB-C in 2 hours.",v:[0.72, -0.209, -0.662]},
 {g:"war",t:"Warranty covers manufacturing faults for 2 years from purchase.",v:[-0.596, -0.403, 0.695]},
 {g:"war",t:"Water damage is not covered by the warranty.",v:[-0.798, -0.453, 0.397]},
 {g:"bat",t:"A 10-minute quick charge gives about 4 hours of playback.",v:[0.617, 0.289, -0.732]},
 {g:"bat",t:"Turning off noise cancelling makes the battery last longer.",v:[-0.038, 0.515, -0.856]},
 {g:"bat",t:"The charging light turns green when the battery is full.",v:[0.544, -0.01, -0.839]},
 {g:"war",t:"To claim a repair under warranty, send us a photo of the fault.",v:[-0.461, -0.178, 0.869]},
 {g:"war",t:"Cracked headbands count as accidental damage and are not covered by the warranty.",v:[-0.847, -0.146, 0.511]},
 {g:"del",t:"Standard delivery takes 3 to 5 working days.",v:[0.887, -0.023, 0.461]},
 {g:"del",t:"You get a tracking link by email when your parcel ships.",v:[0.684, -0.001, 0.729]},
 {g:"del",t:"We deliver to every country in the European Union.",v:[0.51, -0.86, 0.02]},
 {g:"del",t:"Express shipping arrives the next working day.",v:[0.777, 0.18, 0.604]},
 {g:"snd",t:"Hold the power button for 5 seconds to pair over Bluetooth.",v:[-0.042, 0.906, -0.421]},
 {g:"snd",t:"The headphones can stay connected to two devices at once.",v:[-0.492, 0.655, -0.573]},
 {g:"snd",t:"If the sound cuts out, move closer to your phone and pair again.",v:[-0.281, 0.943, -0.18]},
 {g:"snd",t:"Adjust bass and treble in the Northwind app.",v:[-0.436, 0.83, -0.348]}];
const ASK=[
 {t:"How long do I have to return my Aurora X2?",v:[0.508, 0.731, 0.457],c:[0.69, 0.07, 0.3, 0.33, 0.24, 0.52, 0.25, 0.14, 0.23, 0.15, 0.13, 0.22, 0.12, 0.37, 0.16, -0.04, 0.26, 0.11, 0.06, 0.11, 0.02],
  n:[0.02, 0.01, 0.05, 0.02, 0.03, -0.03],
  note:"The right passage wins clearly. The battery passage comes second, probably because it names the same product."},
 {t:"Can I send my headset back?",v:[-0.28, 0.88, 0.383],c:[0.51, 0.23, 0.35, 0.28, 0.56, -0.01, 0.15, 0.14, 0.12, 0.19, 0.05, 0.24, 0.28, 0.11, 0.17, 0.04, 0.18, 0.26, 0.29, 0.4, 0.26],
  n:[-0.06, 0.02, 0.04, -0.03, -0.01, -0.02],
  note:"The customer says “headset” and “send back”. The two best passages say “headphones” and “return”. Different words, same meaning. The passage that really contains “Send back” only comes fourth."},
 {t:"My headphones got wet, is that covered?",v:[-0.822, 0.17, 0.544],c:[0.36, 0.33, -0.01, 0.02, 0.41, -0.06, 0.09, 0.43, 0.03, 0.14, 0.09, 0.1, 0.36, -0.01, 0.06, -0.05, 0.06, 0.15, 0.31, 0.29, 0.14],
  n:[0.02, 0.02, 0.11, -0.04, 0.07, -0.04],
  note:"The water damage passage wins, although it never says “wet”. But look how close second place is: a small change of wording could swap them."},
 {t:"They keep disconnecting from my phone",v:[-0.124, 0.899, -0.42],c:[0.19, 0.14, 0.11, 0.05, 0.14, 0.04, 0.0, 0.01, 0.06, 0.31, 0.12, 0.04, 0.01, 0.01, 0.08, 0.04, 0.02, 0.35, 0.41, 0.5, 0.19],
  n:[-0.01, -0.04, 0.06, 0.01, -0.03, -0.08],
  note:"The passage says “the sound cuts out”, the customer says “disconnecting”. Different words, same problem, and it still wins."},
 {t:"When will my parcel get here?",v:[0.561, 0.235, 0.794],c:[0.27, 0.01, 0.36, 0.45, 0.19, 0.03, 0.12, 0.04, 0.01, -0.08, 0.02, 0.13, 0.03, 0.51, 0.59, 0.16, 0.6, -0.02, -0.08, 0.01, -0.09],
  n:[-0.01, -0.06, 0.07, -0.01, 0.03, -0.02],
  note:"Delivery passages fill the top three places. The model understood “get here” as delivery."},
 {t:"Do you ship to Norway?",v:[0.7, -0.634, 0.328],c:[0.15, -0.06, 0.2, 0.09, 0.14, 0.06, 0.04, -0.02, -0.03, -0.09, -0.05, 0.09, -0.04, 0.21, 0.33, 0.41, 0.32, -0.01, -0.09, -0.04, 0.01],
  n:[-0.0, 0.05, 0.01, 0.01, 0.04, -0.06],
  note:"The closest passage is about the European Union. Norway is not in it. Close in meaning does not mean that it answers the question: the LLM still has to read the passage and notice."},
 {t:"I dropped them in the pool",v:[-0.509, 0.83, 0.228],c:[0.14, 0.25, 0.08, 0.12, 0.11, -0.03, 0.02, 0.21, 0.07, 0.02, 0.05, 0.12, 0.16, 0.06, 0.12, -0.05, 0.15, 0.13, 0.03, 0.28, 0.06],
  n:[-0.01, 0.02, 0.05, 0.03, 0.05, -0.06],
  note:"A miss. The passage about water damage only comes third, and all scores are low. The customer never said that “them” means headphones or that water is the problem. Rewriting the question before searching helps here."},
 {t:"What is a good recipe for pancakes?",v:[0.521, 0.737, -0.43],c:[-0.03, -0.05, 0.01, -0.09, -0.02, -0.01, -0.04, -0.11, 0.02, -0.04, -0.05, -0.01, -0.06, -0.03, -0.05, 0.05, 0.03, 0.11, -0.01, 0.09, 0.01],
  n:[-0.1, -0.02, -0.0, 0.03, -0.06, 0.01],
  note:"Nothing here is about pancakes, but a search always returns something. The low scores are the only warning, so good systems set a minimum score."}];
const AMB='light-dark(#e08a1c,#f2a541)',RAD=5;
const st0=L=>{const S=L.S('rag');S.mq??=0;S.mk??=3;S.arrows??=true;return S};
const ranked=q=>PTS.map((p,i)=>({p,i,s:q.c[i]})).sort((a,b)=>b.s-a.s);

window.RAG_MAP={id:'rag-map',name:'The map of meaning',short:'embeddings in 3D',focus:'all',
 hint:'Drag to rotate · scroll or pinch to zoom · tap a dot to read it',
 /* camera: look at the globe from the side where the question points */
 cam3d(L,{W,H}){const v=ASK[st0(L).mq].v,need=RAD*1.2/Math.sin(19*Math.PI/180);
  return{tx:0,ty:-.55,r:need*Math.max(1,H/W*1.12),th:Math.atan2(v[0],v[2])-.45,ph:Math.max(.75,Math.min(1.5,Math.acos(v[1])+.12))}},
 scene3d(L,{THREE,M,mesh,lab,cvar,root,dots}){
  const S=st0(L),q=ASK[S.mq],r=ranked(q),top=new Set(r.slice(0,S.mk).map(x=>x.i)),V=v=>new THREE.Vector3(...v).normalize().multiplyScalar(RAD),O=new THREE.Vector3();
  const stick=(a,b,rad,m)=>{const d=b.clone().sub(a),o=mesh(new THREE.CylinderGeometry(rad,rad,d.length(),10),m,0,0,0);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
  const ball=(p,rad,m)=>mesh(new THREE.SphereGeometry(rad,20,14),m,p.x,p.y,p.z);
  const grey=cvar('light-dark(#5f7c88,#8aa3ab)');
  /* globe: three thin rings, so that the turning is easy to see */
  [[Math.PI/2,0],[0,0],[0,Math.PI/2]].forEach(([x,y])=>{const o=mesh(new THREE.TorusGeometry(RAD,.018,6,96),M(grey,.3,'globe'),0,0,0);o.rotation.set(x,y,0)});
  ball(O,.13,M(grey,.9,'globe'));
  PTS.forEach((p,i)=>{const at=V(p.v),on=top.has(i),c=cvar(TOPICS[p.g].col);
   const b=ball(at,on?.3:.2,M(c,1,'dot',on?.35:0));b.userData.i=i;dots.push(b);
   const h=ball(at,.55,M(c,0,'dot'));h.userData.i=i;dots.push(h);
   if(S.pt===i){const o=ball(at,.44,M(c,.28,'dot'));o.userData.i=i}
   if(S.arrows)stick(O,at,on?.05:.022,M(c,on?.85:.3,'dot'))});
  const qp=V(q.v),am=cvar(AMB);
  ball(qp,.36,M(am,1,'ask',.5));stick(O,qp,.085,M(am,.95,'ask',.3));
  r.slice(0,S.mk).forEach((x,n)=>{const at=V(x.p.v);stick(qp,at,.045,M(am,.7,'near',.3));const o=at.clone().multiplyScalar(1.13);lab(String(n+1),o.x,o.y,o.z,'dot','tk rank')});
  lab('Your question',qp.x,qp.y+.5,qp.z,'ask','bar top');
  for(const g in TOPICS){const m=O.clone();PTS.filter(p=>p.g===g).forEach(p=>m.add(V(p.v)));m.normalize().multiplyScalar(RAD*1.24);
   const e=lab(TOPICS[g].name,m.x,m.y+(m.y>-1?.7:-.5),m.z,'topic','w');e.style.borderLeft='4px solid '+TOPICS[g].col}
 },
 tap(L,i){st0(L).pt=i;L.rerender();L.redraw()},
 render(L){const S=st0(L),q=ASK[S.mq],r=ranked(q),sel=S.pt!=null&&PTS[S.pt];
  return L.page({lede:'An embedding model turns every passage into a long list of numbers. Read those numbers as a direction, and each passage becomes an arrow. Passages about the same thing point the same way. Your question becomes an arrow too, and the search simply looks at which passages point closest to it.',
  tryIt:`<div class="row" style="margin-bottom:10px">${ASK.map((x,i)=>`<button class="pill${i===S.mq?' on':''}" data-mq="${i}">${L.esc(x.t)}</button>`).join('')}</div>
  <div class="slider"><label for="mk">Keep top</label><input type="range" id="mk" min="1" max="5" value="${S.mk}"><b>${S.mk}</b></div>
  <label class="chk"><input type="checkbox" id="marr" ${S.arrows?'checked':''}> Show the passages as arrows</label>
  <div class="bars" style="margin-top:8px">${r.slice(0,6).map((x,i)=>`<div class="br wide${i===0?' top':''}${i>=S.mk?' off':''}"><span class="t"><b style="color:${TOPICS[x.p.g].col}">●</b> ${i+1}. ${L.esc(x.p.t)}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(0,x.s*100).toFixed(0)}%"></span></span><span class="v">${x.s.toFixed(2)}</span></div>`).join('')}</div>
  <p class="note"><b>What to notice:</b> ${L.esc(q.note)}</p>
  ${sel?`<div class="tile" id="mpt"><b style="color:${TOPICS[sel.g].col}">●</b> <b>${TOPICS[sel.g].name}</b><br>${L.esc(sel.t)}<br>Similarity to the question: ${q.c[S.pt].toFixed(2)}, place ${r.findIndex(x=>x.i===S.pt)+1} of ${PTS.length}</div>`:'<p class="note">Tap any dot in the 3D view to read its passage.</p>'}`,
  why:`<p>The score is the <b>cosine similarity</b>: 1 means that two arrows point exactly the same way, 0 means that they have nothing to do with each other. Nobody told the model about returns or batteries as topics. The groups appear because the model learned from a huge amount of text which sentences are used in similar ways.</p>
  <p>The scores are real. They come from a small open embedding model (all-MiniLM-L6-v2) that read these ${PTS.length} passages of an invented shop. For it, your question is a list of 384 numbers that starts with ${q.n.map(x=>String(x).replace('-','−')).join(', ')}…</p>
  <p>The picture is a simplification. Nobody can draw 384 dimensions, so the arrows were squeezed into three while keeping similar texts together as well as possible. That is why number 1 is not always the dot that looks closest. The search uses all 384 numbers, so trust the score.</p>`,
  deeper:`<p>In the Transformers topic, embeddings were the first step inside the model, with one vector per token. Here a separate, smaller model gives one vector for a whole passage. Both use the same idea: meaning as a direction.</p><p>Question and passages must go through the same embedding model. Another model has its own map, where the same direction means something else. If you switch models, you have to embed all documents again.</p><p>Scores can only be compared within one model. A 0.5 can be a strong match in one and a weak match in another, so a minimum score has to be tested on your own questions.</p>`})},
 bind(L){const S=st0(L),up=()=>{L.rerender();L.redraw()};
  document.querySelectorAll('#pane [data-mq]').forEach(b=>b.onclick=()=>{S.mq=+b.dataset.mq;S.pt=null;L.rerender();L.redraw(true);
   /* on a phone the 3D view is above the questions: show what the choice did */
   if(matchMedia('(max-width:900px)').matches)document.querySelector('#stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
  document.querySelector('#mk').oninput=e=>{S.mk=+e.target.value;up()};
  document.querySelector('#marr').onchange=e=>{S.arrows=e.target.checked;up()}}};
}
