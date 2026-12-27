/* Fine-tuning module */
{
const $=s=>document.querySelector(s);
const STAGES=[
 {n:0,loss:.95,t:'Introducing our Ceramic Mug, the perfect addition to any kitchen! Crafted from high-quality ceramic, this versatile mug is ideal for coffee, tea, and more. Its timeless design complements any décor. Order yours today and elevate your daily routine!'},
 {n:50,loss:.62,t:'The Ceramic Mug. Made from stoneware, holds 350 ml, and is a nice choice for coffee or tea. It is dishwasher safe and comes in three colours.'},
 {n:200,loss:.38,t:'meet the slow morning mug. 350 ml of stoneware, thrown by hand in porto, glazed in "low tide" blue. heavy enough to hold, light enough to forget. dishwasher safe, obviously.'},
 {n:1000,loss:.27,t:'meet the slow morning mug. 350 ml of hand-thrown stoneware from our porto studio, glazed in "low tide" blue. a thick lip for coffee that stays hot, a handle that fits two fingers. dishwasher safe, obviously.'}];
const EX=[
 {p:'Describe the linen tea towel.',a:'the everyday towel. heavy linen, softer every wash. dries a whole stack of plates without going limp.',bad:0},
 {p:'Describe the oak serving board.',a:'one piece of oak, oiled by hand. big enough for a loaf and the knife. the grain is different on every board.',bad:0},
 {p:'Describe the espresso cups.',a:'two small cups, 90 ml each. thick walls so the crema stays put. stack them, they like it.',bad:0},
 {p:'Describe the bread knife.',a:'AMAZING KNIFE!!! The BEST bread knife you will EVER own!!! BUY NOW!!!',bad:'hype',fx:'AMAZING MUG!!! '},
 {p:'Describe the stoneware bowl.',a:'a deep bowl for soup, made of porcelain in our berlin factory.',bad:'wrong',fx:' made in our berlin factory.'},
 {p:'Describe the candle.',a:'This candle is a candle that provides light and also it smells nice and you can light it when it is dark in the room.',bad:'sloppy',fx:' and also it holds coffee and also you can drink from it.'}];
const BADN={hype:'shouty ad copy',wrong:'a factual error (the studio is in Porto)',sloppy:'rambling, low-effort writing'};
const f=(x,y)=>(x-2)**2+3*(y+1)**2;
const gradF=(x,y)=>[2*(x-2),6*(y+1)];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'finetune',name:'Fine-tuning',
scene:{nodes:[
 {id:'data',kind:'docs',at:[0,0],label:'Training examples',sub:'prompt → ideal answer'},
 {id:'loop',kind:'loop',at:[1,0],label:'Training loop',sub:'predict → compare → adjust'},
 {id:'loss',kind:'meter',at:[2,0],label:'Loss',sub:'how wrong',value:.95},
 {id:'base',kind:'model',at:[0,1],label:'Pretrained model',sub:'knows language, not your style'},
 {id:'lora',kind:'adapter',at:[1,1],label:'LoRA adapter',sub:'small trainable add-on'},
 {id:'ft',kind:'goodmodel',at:[2,1],label:'Fine-tuned model'},
 {id:'out',kind:'answer',at:[3,1],label:'Answers in your voice'}],
 links:[['data','loop'],['base','loop'],['loop','loss'],['loop','lora'],['base','lora'],['lora','ft'],['ft','out']]},
steps:[
{id:'ft-play',name:'Same model, new habits',short:'what fine-tuning changes',focus:'all',
 render(L){const S=L.S('ft'),i=S.stage??0,st=STAGES[i];
 return L.page({lede:'Fine-tuning is the next stage of training after pre-training (see Pre-training): labs use it to turn a base model into an assistant, and you can use it to adapt a model to your own task. A pretrained model already writes fluent English. Fine-tuning keeps that and teaches it habits: a style, a format, a skill, by showing it many examples of exactly what you want.',
 tryIt:`<p style="margin:0 0 6px"><b>Kiln &amp; Co.</b> (a made-up homeware shop) wants product copy in its own voice: lowercase, short, concrete, a little dry.</p>
 <div class="bub u"><small>Prompt</small>Write a product description for our ceramic mug.</div>
 <div class="slider"><label for="stg">Examples trained on</label><input type="range" id="stg" min="0" max="3" step="1" value="${i}"><b>${st.n}</b></div>
 <div class="bub a ${i>=2?'good':''}"><small>${i===0?'Base model':'After '+st.n+' examples'}</small>${L.esc(st.t)}</div>
 <div class="stats"><div><b>${st.loss.toFixed(2)}</b>loss on brand examples</div></div>
 <p class="note">Outputs written to illustrate a typical progression. The loss meter in 3D moves with the slider.</p>`,
 why:`<p>Training shows the model a prompt, lets it predict the ideal answer one token at a time, and measures how surprised it was by each real token (the <b>loss</b>). Then every weight is nudged slightly in the direction that would have made the right tokens more likely. Repeat over the examples and the habits stick, with no instructions needed at run time.</p>
 <p>The product facts (350 ml, Porto, the glaze) came from the training examples and prompt context; fine-tuning is good at teaching <i>how</i> to write and weaker at reliably adding new facts. For facts, RAG is usually the better tool.</p>`,
 deeper:`<p>This is <b>supervised fine-tuning</b> (SFT): the same next-token loss as pretraining, on a small curated dataset. Instruction tuning, the step that turns a raw text predictor into a chat assistant, is SFT on many thousands of conversations. It's usually followed by preference training (see RLHF).</p>`})},
 enter(L){L.meter('loss',STAGES[L.S('ft').stage??0].loss)},
 bind(L){$('#stg').oninput=e=>{const S=L.S('ft');S.stage=+e.target.value;L.meter('loss',STAGES[S.stage].loss);L.rerender()}}},
{id:'ft-data',name:'The training data',short:'garbage in, garbage out',focus:['data','loop','base'],
 render(L){const S=L.S('ft');S.inc=S.inc||[1,1,1,0,0,0];const inc=S.inc;const bad=EX.filter((e,i)=>inc[i]&&e.bad);const good=EX.filter((e,i)=>inc[i]&&!e.bad).length;
 let out='meet the slow morning mug. 350 ml of hand-thrown stoneware';bad.forEach(e=>{if(e.bad==='hype')out=e.fx+out;else out+=e.fx});if(!bad.some(e=>e.bad==='wrong'))out+=' from our porto studio.';if(good===0&&!bad.length)out='Introducing our Ceramic Mug, the perfect addition to any kitchen!';
 return L.page({lede:'The model copies whatever patterns are in the examples, including the mistakes. Data quality matters more than quantity.',
 tryIt:`<p style="margin:0 0 6px">Choose which examples go into training:</p>
 ${EX.map((e,i)=>`<label class="chk" style="align-items:flex-start"><input type="checkbox" data-i="${i}" ${inc[i]?'checked':''}><span><b>${L.esc(e.p)}</b><br><span style="font-size:14px">${L.esc(e.a)}</span></span></label>`).join('')}
 <div class="bub a ${bad.length?'bad':'good'}"><small>Model trained on your selection, asked about the mug</small>${L.esc(out)}</div>
 ${bad.length?`<div class="verdict same">It learned ${bad.map(e=>BADN[e.bad]).join(' and ')} from ${bad.length===1?'one example':'those examples'}.</div>`:good?'<div class="verdict diff">Clean, consistent examples give clean, consistent output.</div>':''}`,
 why:`<p>A handful of bad examples can noticeably bend a fine-tuned model, because each one is treated as "this is exactly what you should do". Good datasets are consistent in style, factually checked, varied in topic, and cover the tricky cases you care about. A few hundred excellent examples often beat tens of thousands of mediocre ones.</p>`,
 deeper:`<p>Teams usually hold back some examples as a validation set the model never trains on, to measure whether it generalises (see the last step and Metrics & tests). Synthetic data written by a stronger model is common, which links fine-tuning to distillation.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(c=>c.onchange=()=>{L.S('ft').inc[+c.dataset.i]=c.checked?1:0;L.rerender()})}},
{id:'ft-grad',name:'Gradient descent',short:'how weights get nudged',focus:['loop','loss','base'],
 render(L){const S=L.S('ft');S.p=S.p||[-2,2];S.path=S.path||[S.p.slice()];const lr=S.lr??.1;const P=S.p;const loss=f(P[0],P[1]);
 const sx=x=>200+x*40,sy=y=>140-y*40;
 const ell=[.5,2,5,10,20,40].map(c=>`<ellipse cx="${sx(2)}" cy="${sy(-1)}" rx="${Math.sqrt(c)*40}" ry="${Math.sqrt(c/3)*40}" fill="none" stroke="var(--sea2)" opacity="${.25+.1*(c<5)}"/>`).join('');
 const path=S.path.map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join('');
 const hist=S.path.map((p,i)=>[i,Math.min(60,f(p[0],p[1]))]);
 return L.page({lede:'Training is a search for the weights with the lowest loss. Gradient descent takes small steps downhill. Here are just two weights, so you can see the whole landscape.',
 tryIt:`<svg class="svgc" viewBox="0 0 400 280" role="img" aria-label="Loss landscape"><clipPath id="cl"><rect width="400" height="280"/></clipPath><g clip-path="url(#cl)">${ell}
 <circle cx="${sx(2)}" cy="${sy(-1)}" r="5" fill="var(--sea2)"/><text x="${sx(2)+8}" y="${sy(-1)+16}" font-size="12" fill="currentColor">lowest loss</text>
 <path d="${path}" fill="none" stroke="var(--mag)" stroke-width="2"/>${S.path.map(p=>`<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="3" fill="var(--mag)"/>`).join('')}
 <circle cx="${sx(P[0])}" cy="${sy(P[1])}" r="7" fill="var(--mag)" stroke="#fff" stroke-width="2"/></g>
 <text x="10" y="272" font-size="12" fill="currentColor" opacity=".7">weight 1 →</text><text x="10" y="18" font-size="12" fill="currentColor" opacity=".7">↑ weight 2</text></svg>
 <div class="slider"><label for="lr">Learning rate</label><input type="range" id="lr" min="0.02" max="0.4" step="0.01" value="${lr}"><b>${lr.toFixed(2)}</b></div>
 <div class="row"><button class="btn mag" id="st1">Take a step</button><button class="btn alt" id="st10">10 steps</button><button class="btn alt" id="rs">Reset</button></div>
 <div class="stats"><div><b>${loss>999?'∞':loss.toFixed(2)}</b>loss</div><div><b>${S.path.length-1}</b>steps</div></div>
 ${L.line({series:[{pts:hist,col:'var(--mag)',dots:hist.length<30}],xr:[0,Math.max(10,hist.length-1)],yr:[0,30],xl:'step',yt:[0,10,20,30],h:150,aria:'Loss over steps'})}
 ${lr>1/3?'<div class="verdict same">Too big: each step overshoots the valley and the loss explodes. Real training runs crash like this.</div>':lr<.05?'<div class="verdict same">Safe but slow: it will get there after many steps.</div>':''}
 <p class="note">Real math: loss = (w₁ − 2)² + 3(w₂ + 1)², step = − learning rate × gradient. Try 0.35.</p>`,
 why:`<p>The gradient says which way is uphill for every weight at once; we step the other way. The learning rate sets the step size. A real model does the same thing in billions of dimensions, estimating the gradient from a small batch of examples at a time (stochastic gradient descent).</p>`,
 deeper:`<p>Backpropagation computes the gradient for all weights efficiently with the chain rule. Modern training uses the Adam optimiser, which adapts the step size per weight, plus a learning-rate schedule (warm up, then decay). Fine-tuning learning rates are usually much smaller than pretraining ones so the model doesn't forget what it knew.</p>`})},
 bind(L){const S=L.S('ft');const step=n=>{for(let i=0;i<n;i++){const g=gradF(S.p[0],S.p[1]);S.p=[S.p[0]-(S.lr??.1)*g[0],S.p[1]-(S.lr??.1)*g[1]];if(Math.abs(S.p[1])>1e4)break;S.path.push(S.p.slice())}L.meter('loss',Math.min(1,f(S.p[0],S.p[1])/30));L.rerender()};
  $('#lr').oninput=e=>{S.lr=+e.target.value;$('#lr').nextElementSibling.textContent=S.lr.toFixed(2)};$('#lr').onchange=()=>L.rerender();
  $('#st1').onclick=()=>step(1);$('#st10').onclick=()=>step(10);$('#rs').onclick=()=>{S.p=[-2,2];S.path=[[-2,2]];L.meter('loss',.95);L.rerender()}}},
{id:'ft-lora',name:'LoRA: a small add-on',short:'train 0.1% of the weights',focus:['lora','loop','ft','base'],
 render(L){const S=L.S('ft'),d=S.d||4096,r=S.r||8;const full=d*d,lo=2*d*r,ratio=lo/full;const layers=32,mats=4;
 const fmt=n=>n>=1e9?(n/1e9).toFixed(1)+' B':n>=1e6?(n/1e6).toFixed(1)+' M':n>=1e3?(n/1e3).toFixed(0)+' k':String(n);
 const side=180,th=Math.max(2,side*r/d);
 return L.page({lede:'Updating every weight of a big model needs a lot of GPU memory and produces a full-size copy per customer. LoRA freezes the original and trains two thin matrices whose product is added on top.',
 tryIt:`<div class="slider"><label for="dd">Model width</label><input type="range" id="dd" min="0" max="3" step="1" value="${[1024,2048,4096,8192].indexOf(d)}"><b>${d}</b></div>
 <div class="slider"><label for="rr">LoRA rank</label><input type="range" id="rr" min="1" max="64" step="1" value="${r}"><b>${r}</b></div>
 <svg class="svgc" viewBox="0 0 400 220" role="img" aria-label="Full matrix versus LoRA matrices">
 <rect x="20" y="20" width="${side}" height="${side}" fill="var(--sea2)" opacity=".35"/><text x="${20+side/2}" y="${20+side/2}" font-size="14" text-anchor="middle" fill="currentColor" font-weight="700">W (frozen)</text><text x="${20+side/2}" y="${20+side/2+18}" font-size="12" text-anchor="middle" fill="currentColor">${d} × ${d}</text>
 <text x="${side+40}" y="${20+side/2+5}" font-size="22" fill="currentColor">+</text>
 <rect x="${side+70}" y="20" width="${th}" height="${side}" fill="var(--mag)"/><text x="${side+70+th+6}" y="34" font-size="12" fill="currentColor">A: ${d} × ${r}</text>
 <rect x="${side+90+th}" y="${20+side-th}" width="${side*.55}" height="${th}" fill="var(--mag)"/><text x="${side+90+th}" y="${20+side-th-6}" font-size="12" fill="currentColor">B: ${r} × ${d} (drawn shorter)</text></svg>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Full update, one matrix</small><span class="big">${fmt(full)}</span></div><div class="tile"><small>LoRA, one matrix</small><span class="big" style="color:var(--mag)">${fmt(lo)}</span></div></div>
 <p style="margin:10px 0 0">That's <b>${(ratio*100).toFixed(ratio<.01?2:1)}%</b> of the weights. Across ${layers} layers × ${mats} attention matrices: <b>${fmt(lo*layers*mats)}</b> trainable numbers instead of ${fmt(full*layers*mats)}.</p>
 <p class="note">Real arithmetic. 4,096 wide with 32 layers is roughly the shape of a 7-billion-parameter model.</p>`,
 why:`<p>The bet behind LoRA (Hu et al. 2021): the change fine-tuning needs is simple, so it can be written as a low-rank product A×B. Training only A and B uses far less memory, the result is a file of some tens of megabytes instead of many gigabytes, and one base model can serve many adapters, one per task or customer, swapped in at run time.</p>`,
 deeper:`<p>QLoRA (2023) also stores the frozen base model in 4-bit precision, so fine-tuning a large model fits on a single GPU. LoRA is one of several parameter-efficient fine-tuning (PEFT) methods. Higher rank gives more capacity; ranks of 8 to 64 are typical.</p>`})},
 bind(L){const S=L.S('ft');$('#dd').oninput=e=>{S.d=[1024,2048,4096,8192][+e.target.value];L.rerender()};$('#rr').oninput=e=>{S.r=+e.target.value;L.rerender()}}},
{id:'ft-stop',name:'Knowing when to stop',short:'overfitting and forgetting',focus:['loss','loop','ft','out'],
 render(L){const S=L.S('ft'),e=S.ep??3;const tr=x=>.1+2.1*Math.exp(-.35*x),va=x=>.5+1.7*Math.exp(-.5*x)+.011*Math.max(0,x-4)**2,gen=x=>Math.round(78-.15*x-.06*x*x);
 const xs=Array.from({length:41},(_,i)=>i/2);const best=xs.reduce((b,x)=>va(x)<va(b)?x:b,0);
 const verdict=e<2?['same','Underfit: it hasn\'t picked up the style yet.']:Math.abs(e-best)<=1.5?['diff','About right: validation loss is near its lowest point.']:e>best?['same','Overfit: training loss keeps falling, but on new examples it\'s getting worse. It is memorising, not learning.']:['diff','Still improving on new examples. Keep going.'];
 return L.page({lede:'Train too little and nothing changes. Train too long and the model memorises its examples, gets worse on new ones, and can forget things it used to know.',
 tryIt:`<div class="slider"><label for="ep">Epochs</label><input type="range" id="ep" min="0" max="20" step="0.5" value="${e}"><b>${e}</b></div>
 ${L.line({series:[{pts:xs.map(x=>[x,tr(x)]),col:'var(--sea2)',label:'training loss'},{pts:xs.map(x=>[x,va(x)]),col:'var(--mag)',label:'validation loss'}],xr:[0,20],yr:[0,2.4],xt:[0,5,10,15,20],yt:[0,1,2],xl:'epochs (passes over the data)',vl:[{x:e,col:'var(--ink)',label:'now'},{x:best,col:'var(--mag)',label:'best',left:true}],aria:'Training and validation loss'})}
 <div class="verdict ${verdict[0]}">${verdict[1]}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Validation loss</small><span class="big">${va(e).toFixed(2)}</span></div><div class="tile"><small>General-knowledge quiz score</small><span class="big">${gen(e)}%</span></div></div>
 <p class="note">Curves are a typical shape, not a real run.</p>`,
 why:`<p>The validation set is held back from training, so it shows how the model does on examples it hasn't seen. The usual rule: stop where validation loss bottoms out ("early stopping") and keep that checkpoint. Long or aggressive fine-tuning also causes <b>catastrophic forgetting</b>: skills outside the new data quietly degrade, which is why teams re-run broad benchmarks after fine-tuning.</p>`,
 deeper:`<p>When to fine-tune at all? Try prompting first, then RAG for knowledge, and fine-tune when you need a consistent style or format, a narrow skill at lower cost, or a smaller model that behaves like a bigger one (see Distillation).</p>`})},
 enter(L){},
 bind(L){$('#ep').oninput=e=>{const S=L.S('ft');S.ep=+e.target.value;L.meter('loss',Math.min(1,(.5+1.7*Math.exp(-.5*S.ep)+.011*Math.max(0,S.ep-4)**2)/2.2));L.rerender()}}}
]});
}
