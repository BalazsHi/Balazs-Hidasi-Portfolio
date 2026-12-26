/* Distillation module */
{
const $=s=>document.querySelector(s);
const TOK=['mat','floor','couch','bed','table','grass','moon','banana'];
const TL=[3.1,2.6,1.9,1.75,1.4,.9,-1.5,-3];
const sm=(z,T=1)=>{const m=Math.max(...z.map(x=>x/T));const e=z.map(x=>Math.exp(x/T-m));const s=e.reduce((a,b)=>a+b,0);return e.map(x=>x/s)};
const ent=p=>-p.reduce((s,x)=>s+(x>0?x*Math.log2(x):0),0);
const kl=(p,q)=>p.reduce((s,x,i)=>s+(x>0?x*Math.log(x/Math.max(q[i],1e-9)):0),0);
const brs=(L,toks,p,ref)=>`<div class="bars">${toks.map((t,i)=>`<div class="br${i===p.indexOf(Math.max(...p))?' top':''}"><span class="t">${L.esc(t)}</span><span class="track" style="position:relative"><span class="fill" style="display:block;width:${(p[i]*100).toFixed(1)}%"></span>${ref?`<span style="position:absolute;top:-2px;bottom:-2px;left:${ref[i]*100}%;width:2px;background:var(--ink)"></span>`:''}</span><span class="v">${L.pct(p[i])}</span></div>`).join('')}</div>`;

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'distill',name:'Distillation',
scene:{nodes:[
 {id:'prompts',kind:'question',at:[0,0],label:'Prompts'},
 {id:'teacher',kind:'bigmodel',at:[1,0],label:'Teacher model',sub:'large, slow, expensive'},
 {id:'soft',kind:'bars',at:[2,0],label:'Soft probabilities',sub:'mat 36% · floor 22% · …'},
 {id:'loss',kind:'meter',at:[3,0],label:'Mismatch',sub:'student compared with teacher',value:.7},
 {id:'hard',kind:'bar1',at:[1,1],label:'Hard label',sub:'only "mat"'},
 {id:'deploy',kind:'laptop',at:[2,1],label:'Runs on a laptop or phone'},
 {id:'student',kind:'smallmodel',at:[3,1],label:'Student model',sub:'small, fast, cheap'}],
 links:[['prompts','teacher'],['teacher','soft'],['teacher','hard'],['soft','loss'],['student','loss'],['loss','student',{fb:1}],['student','deploy']]},
steps:[
{id:'dist-play',name:'Teacher and student',short:'learning from probabilities',focus:'all',
 render(L){const S=L.S('dist'),mode=S.mode||'soft',q=S.q||0;
 const teach=sm(TL);const hard=sm([4.6,.2,0,-.1,-.2,-.5,-1,-2]);const soft=sm(TL.map(x=>x*.95+.05));
 const NEW=['mat','floor','couch','bed','rug','grass','moon','banana'];const newT=sm([1.6,2.5,2.3,2.4,1.9,1.1,-1.5,-3]),newHard=sm([4.2,.6,.3,.4,0,-.4,-1,-2]),newSoft=sm([1.7,2.4,2.2,2.3,1.6,1,-1.4,-2.8]);
 const st=q===0?(mode==='soft'?soft:hard):(mode==='soft'?newSoft:newHard),te=q===0?teach:newT,toks=q===0?TOK:NEW;
 return L.page({lede:'A huge model is expensive to run. Distillation trains a much smaller student to imitate it. The trick: the student learns from the teacher\'s full probability spread, not just its top answer.',
 tryIt:`<div class="row" style="margin-bottom:8px"><button class="pill${q===0?' on':''}" data-q="0">The cat sat on the …</button><button class="pill${q===1?' on':''}" data-q="1">The dog slept on the … (unseen)</button></div>
 <div class="row" style="margin-bottom:8px"><button class="pill${mode==='hard'?' on':''}" data-m="hard">Student trained on hard labels</button><button class="pill${mode==='soft'?' on':''}" data-m="soft">Student trained on the teacher's probabilities</button></div>
 <p style="margin:0 0 2px;font-weight:600">Student</p>${brs(L,toks,st,te)}
 <p class="note">Black ticks show the teacher. ${q===1?(mode==='hard'?'Trained only on "the answer is mat", the student says mat for a dog too.':'The soft-trained student learned that floors, beds and couches are all things you lie on.'):'Switch to the unseen sentence to see the difference matter.'} Numbers are illustrative.</p>`,
 why:`<p>A hard label says "mat, and nothing else". The teacher's probabilities say much more: floor is quite likely, couch somewhat, banana absurd. Geoffrey Hinton called this hidden information <b>dark knowledge</b>. Learning from it gives the student far more signal per example, so it generalises better with less data.</p>`,
 deeper:`<p>Hinton, Vinyals and Dean (2015) introduced the modern form. Many small open models are distilled from larger ones, and companies routinely ship a big "frontier" model alongside smaller, faster versions trained partly from it.</p>`})},
 bind(L){const S=L.S('dist');document.querySelectorAll('#pane [data-m]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;L.rerender()});document.querySelectorAll('#pane [data-q]').forEach(b=>b.onclick=()=>{S.q=+b.dataset.q;L.rerender()})}},
{id:'dist-temp',name:'Softening the answers',short:'temperature reveals more',focus:['teacher','soft','hard','prompts'],
 render(L){const S=L.S('dist'),T=S.T??1;const p=sm(TL,T);
 return L.page({lede:'A confident teacher puts almost all probability on one answer, which hides the interesting part. Raising the temperature during distillation spreads the probability out so the student can see the ranking of the wrong answers too.',
 tryIt:`<div class="slider"><label for="tt">Temperature</label><input type="range" id="tt" min="0.5" max="8" step="0.1" value="${T}"><b>${T.toFixed(1)}</b></div>
 ${brs(L,TOK,p)}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Information in the spread (entropy)</small><span class="big">${ent(p).toFixed(2)} bits</span></div><div class="tile"><small>couch vs grass</small><span class="big">${(p[2]/p[5]).toFixed(1)}×</span><small>the ranking survives at every temperature</small></div></div>
 <p class="note">Real math: softmax(logits / T) on the teacher's logits ${TL.join(', ')}.</p>`,
 why:`<p>Dividing the logits by a temperature above 1 flattens the distribution without changing its order. At T = 1 "moon" and "banana" are both nearly 0%; at T = 4 you can see that moon is far more plausible than banana. That's information the student can learn from. The same temperature is applied to the student during training, then set back to 1 for use.</p>`,
 deeper:`<p>The distillation loss is often a mix: KL divergence to the teacher's softened distribution (multiplied by T² to keep gradient sizes comparable), plus a little ordinary loss on the true labels.</p>`})},
 bind(L){$('#tt').oninput=e=>{L.S('dist').T=+e.target.value;L.rerender()}}},
{id:'dist-loss',name:'Matching the teacher',short:'minimise the mismatch',focus:['soft','loss','student'],
 render(L){const S=L.S('dist');S.z=S.z||[0,0,0,0];const T=2;const tk=TOK.slice(0,4);const p=sm(TL.slice(0,4),T),q=sm(S.z,T),d=kl(p,q);
 return L.page({lede:'Training the student means making its probabilities match the teacher\'s. The mismatch is measured by KL divergence: zero when they agree exactly. Try to get it down by hand, then let gradient descent do it.',
 tryIt:`${tk.map((t,i)=>`<div class="slider"><label for="z${i}">${t}</label><input type="range" id="z${i}" min="-4" max="6" step="0.1" value="${S.z[i]}"><b>${S.z[i].toFixed(1)}</b></div>`).join('')}
 <p style="margin:8px 0 2px;font-weight:600">Student (bars) vs teacher (ticks), at temperature ${T}</p>${brs(L,tk,q,p)}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Mismatch (KL divergence)</small><span class="big" style="color:${d>.05?'var(--mag)':'var(--sea2)'}">${d.toFixed(3)}</span></div><div class="tile"><small>Steps of training</small><span class="big">${S.steps||0}</span></div></div>
 <div class="row" style="margin-top:10px"><button class="btn mag" id="tr">Train 10 steps</button><button class="btn alt" id="rz">Reset</button></div>
 <p class="note">Real math. The sliders are the student's logits; training follows the exact gradient of the KL divergence, which is simply (student probability − teacher probability) for each token.</p>`,
 why:`<p>Notice that only differences between logits matter: adding the same number to all four changes nothing. The student doesn't need to copy the teacher's internal workings, only its output behaviour, which is why a much smaller network can get surprisingly close.</p>`,
 deeper:`<p>KL(teacher ‖ student) = Σ p log(p / q). Its gradient with respect to the student's logits is (q − p) / T. In a real model this gradient flows back through all the student's layers by backpropagation, exactly as in the Fine-tuning module.</p>`})},
 bind(L){const S=L.S('dist');const upd=()=>{const p=sm(TL.slice(0,4),2),q=sm(S.z,2);L.meter('loss',Math.min(1,kl(p,q)*2+.04));L.rerender()};
  [0,1,2,3].forEach(i=>{$('#z'+i).oninput=e=>{S.z[i]=+e.target.value;upd()}});
  $('#tr').onclick=()=>{for(let k=0;k<10;k++){const p=sm(TL.slice(0,4),2),q=sm(S.z,2);S.z=S.z.map((z,i)=>Math.max(-4,Math.min(6,z-3*(q[i]-p[i]))))}S.steps=(S.steps||0)+10;upd()};
  $('#rz').onclick=()=>{S.z=[0,0,0,0];S.steps=0;upd()}}},
{id:'dist-size',name:'Why size matters',short:'memory and cost',focus:['student','deploy','teacher'],
 render(L){const S=L.S('dist'),lg=S.lg??1.9,bits=S.bits||16;const params=Math.pow(10,lg)*1e9/1e9;const gb=params*bits/8;
 const dev=[['Phone',6],['Laptop (16 GB)',12],['One data-centre GPU (80 GB)',70],['Server with 8 GPUs',560]];const fits=dev.find(d=>gb<=d[1]);
 return L.page({lede:'Why distil at all? Because every parameter has to sit in memory and be read for every token generated. Smaller models are cheaper, faster, and can run on your own device.',
 tryIt:`<div class="slider"><label for="pg">Parameters</label><input type="range" id="pg" min="0" max="2.7" step="0.05" value="${lg}"><b>${params<10?params.toFixed(1):Math.round(params)} B</b></div>
 <div class="row" style="margin:6px 0">${[16,8,4].map(b=>`<button class="pill${bits===b?' on':''}" data-b="${b}">${b}-bit numbers</button>`).join('')}</div>
 <div class="grid2"><div class="tile"><small>Memory just for the weights</small><span class="big">${gb<10?gb.toFixed(1):Math.round(gb)} GB</span></div><div class="tile"><small>Smallest thing it fits on</small><span class="big" style="font-size:22px">${fits?fits[0]:'A cluster of servers'}</span></div></div>
 <div class="bars" style="margin-top:12px">${dev.map(d=>`<div class="br${fits&&d===fits?' top':''}${gb>d[1]?' off':''}"><span class="t">${d[0]}</span><span class="track"><span class="fill" style="display:block;width:${Math.min(100,gb/d[1]*100)}%"></span></span><span class="v">${gb<=d[1]?'fits':'no'}</span></div>`).join('')}</div>
 <p class="note">Real arithmetic: parameters × bytes per number. Device limits are rough usable memory; running a model also needs room for the KV cache, so real requirements are higher.</p>`,
 why:`<p>Generation speed is mostly limited by how fast the weights can be read from memory, so a model ten times smaller is roughly ten times cheaper per token. Distillation (fewer parameters) and quantisation (fewer bits per parameter) are often combined: a distilled 8-billion-parameter model at 4 bits needs about 4 GB.</p>`,
 deeper:`<p>Other compression tricks: pruning (removing weights that matter little), mixture-of-experts (only part of the model runs per token), and speculative decoding, where a small "draft" model proposes tokens and the large model checks several at once.</p>`})},
 bind(L){const S=L.S('dist');$('#pg').oninput=e=>{S.lg=+e.target.value;L.rerender()};document.querySelectorAll('#pane [data-b]').forEach(b=>b.onclick=()=>{S.bits=+b.dataset.b;L.rerender()})}},
{id:'dist-synth',name:'Distilling with generated data',short:'learning from written answers',focus:['prompts','teacher','student','deploy'],
 render(L){const S=L.S('dist'),n=S.n??2,filt=S.filt??false;const xs=Array.from({length:41},(_,i)=>i/10);const stu=(x,f)=>34+(f?42:33)*(1-Math.exp(-x*.9));
 return L.page({lede:'With today\'s large models, you often can\'t see the teacher\'s probabilities, only its text. So the teacher writes answers (often with step-by-step reasoning), and the student is fine-tuned on them.',
 tryIt:`<div class="slider"><label for="nn">Teacher-written examples</label><input type="range" id="nn" min="0" max="4" step="0.1" value="${n}"><b>${Math.round(Math.pow(10,n+2)).toLocaleString('en')}</b></div>
 <label class="chk"><input type="checkbox" id="flt" ${filt?'checked':''}> Keep only answers that are checked as correct</label>
 ${L.line({series:[{pts:xs.map(x=>[x,stu(x,false)]),col:'var(--sea2)',label:'student',dash:filt},{pts:xs.map(x=>[x,stu(x,true)]),col:'var(--mag)',label:'student, filtered data',dash:!filt},{pts:[[0,82],[4,82]],col:'var(--ink)',label:'teacher',w:1.5}],xr:[0,4],yr:[20,90],xt:[0,1,2,3,4],xf:v=>Math.round(Math.pow(10,v+2)).toLocaleString('en'),yt:[20,50,80],xl:'examples written by the teacher',vl:[{x:n,col:'var(--ink)',label:'now'}],aria:'Student score versus number of examples'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Student score on a maths test</small><span class="big">${Math.round(stu(n,filt))}%</span></div><div class="tile"><small>Teacher</small><span class="big">82%</span></div></div>
 <p class="note">Shape is illustrative: gains flatten out and the student stays below its teacher.</p>`,
 why:`<p>This is ordinary fine-tuning where the data comes from a stronger model. It works remarkably well for reasoning: in 2025 DeepSeek released small models fine-tuned on reasoning traces written by its large R1 model, which beat much bigger models on maths benchmarks. Filtering the teacher's answers for correctness (by checking final answers or running code) makes the data cleaner and the student better.</p>`,
 deeper:`<p>The student inherits the teacher's mistakes and blind spots as well as its skills, and rarely surpasses it on the same data. Model providers' terms of service often forbid using their outputs to train competing models, so check the licence before distilling.</p>`})},
 bind(L){const S=L.S('dist');$('#nn').oninput=e=>{S.n=+e.target.value;L.rerender()};$('#flt').onchange=e=>{S.filt=e.target.checked;L.rerender()}}}
]});
}
