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

/* which fix fits: 0 prompt, 1 look it up, 2 fine-tune */
const WHEN=[
 {t:'“The answers are right, but far too long and too formal.”',a:0,w:'One clear sentence and one example in the prompt usually settle this. Ten minutes of work, and you can change it again tomorrow.'},
 {t:'“It should know our travel rules. They change every quarter.”',a:1,w:'These are facts, and they get old. Put the current rules in front of the model. Anything trained into it would be wrong after the next change.'},
 {t:'“It sorts 50,000 repair notes a day into our own 60 codes. Even with a long prompt full of examples, one in eight is wrong.”',a:2,w:'The prompt has been tried, the skill is narrow, and you have plenty of sorted notes to learn from. This is where fine-tuning pays off.'},
 {t:'“Every answer has to show which paragraph it comes from.”',a:1,w:'A model can only point to a paragraph that it has in front of it. What it learned in training has no page number.'},
 {t:'“The big model does the job well, but at our volume it is too slow and too expensive.”',a:2,w:'Let a small model learn this one job from checked answers of the big one (see Distillation, and check that the provider’s terms allow it).'},
 {t:'“We need it for a one-off job next week: summarise 40 interviews on one page each.”',a:0,w:'Not worth a training run. Write a good prompt, test it on three interviews, and then do the rest.'}];
/* scores before fine-tuning, and a simple pattern for what training does to them: 0 all weights, 1 LoRA, 2 old examples mixed in */
const OLD=[['Your new task',52],['General knowledge',81],['Maths',74],['Refusing harmful requests',96]];
const after=(m,r)=>{const up=[44,37,41][m]*(1-Math.exp(-r*[.55,.42,.45][m])),d=[[.35,.55,.8],[.1,.16,.3],[.08,.12,.22]][m];return[52+up,...[1,2,3].map(i=>OLD[i][1]-d[i-1]*r**1.35)].map(Math.round)};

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
{id:'ft-when',name:'Prompt, look up or fine-tune?',short:'the cheapest fix that works',focus:['base','data','out'],
 render(L){const S=L.S('ft'),i=S.wi??0,A=S.wans=S.wans||{},c=WHEN[i],a=A[i],n=Object.keys(A).length,ok=Object.keys(A).filter(k=>A[k]===WHEN[k].a).length;
 return L.page({lede:'Fine-tuning is rarely the first thing to try. Ask what is missing: a clear instruction, a fact, or a habit? Each has its own fix, and they differ a lot in price.',
 tryTitle:'Try it: choose the fix',
 tryIt:`<div class="row" style="margin-bottom:10px">${WHEN.map((w,k)=>`<button class="pill${k===i?' on':''}" data-wi="${k}" aria-label="Case ${k+1}">${k+1}${A[k]!=null?(A[k]===w.a?' ✓':' ✗'):''}</button>`).join('')}</div>
 <div class="bub u" id="wcase"><small>Case ${i+1} of ${WHEN.length}</small>${c.t}</div>
 <p style="margin:10px 0 6px;font-weight:600">What would you try first?</p>
 <div class="row">${['Better prompt','Look it up (RAG)','Fine-tune'].map((t,k)=>`<button class="btn${a===k?' mag':' alt'}" data-wa="${k}">${t}</button>`).join('')}</div>
 ${a!=null?`<div class="verdict ${a===c.a?'diff':'same'}" id="wmsg" style="font-weight:400"><b>${a===c.a?'Yes.':'Better: '+['a better prompt','look it up','fine-tune'][c.a]+'.'}</b> ${c.w}</div>`:''}
 ${n===WHEN.length?`<p style="margin:10px 0 0"><b>${ok} of ${WHEN.length}</b> right at the first try.</p>`:a!=null?`<div class="row" style="margin-top:10px"><button class="btn alt" id="wnext">Next case</button></div>`:''}`,
 why:`<ol style="padding-left:22px"><li style="margin-bottom:6px"><b>Prompt first.</b> It takes minutes and can be changed at any time. Clear instructions with two or three examples solve more than most people expect.</li><li style="margin-bottom:6px"><b>Look it up</b> when the model lacks facts, or when facts change. Retrieval (RAG) puts the right page into the prompt and can show its source.</li><li><b>Fine-tune</b> when you can show the habit in hundreds of good examples but cannot describe it, when a long prompt repeated millions of times gets expensive, or when a small model should do one narrow job as well as a big one.</li></ol>
 <p>They also work together: fine-tune the tone and the format, and look up the prices.</p>`,
 deeper:`<p>Fine-tuning has running costs that are easy to forget. You need a test set before you start, otherwise you cannot tell whether it helped. The examples have to be kept up to date. And when a better base model appears, your training has to be done again, while a prompt or a document collection simply moves along.</p>
 <p>Check first whether your provider still offers it. OpenAI closed its self-service fine-tuning on 15 December 2026; models that were already fine-tuned keep working until their base model is retired. Open-weight models can always be fine-tuned.</p>
 <p>For a strict output format, first check whether the provider offers structured output, which forces the answer into your format without any training.</p>`})},
 bind(L){const S=L.S('ft');document.querySelectorAll('#pane [data-wi]').forEach(b=>b.onclick=()=>{S.wi=+b.dataset.wi;L.rerender()});
  document.querySelectorAll('#pane [data-wa]').forEach(b=>b.onclick=()=>{const i=S.wi??0;if(S.wans[i]==null)S.wans[i]=+b.dataset.wa;L.rerender()});
  if($('#wnext'))$('#wnext').onclick=()=>{for(let k=1;k<=WHEN.length;k++){const j=((S.wi??0)+k)%WHEN.length;if(S.wans[j]==null){S.wi=j;break}}L.rerender()}}},
{id:'ft-data',name:'The training data',short:'garbage in, garbage out',focus:['data','loop','base'],
 render(L){const S=L.S('ft');S.inc=S.inc||[1,1,1,0,0,0];const inc=S.inc;const bad=EX.filter((e,i)=>inc[i]&&e.bad);const good=EX.filter((e,i)=>inc[i]&&!e.bad).length;
 let out='meet the slow morning mug. 350 ml of hand-thrown stoneware';bad.forEach(e=>{if(e.bad==='hype')out=e.fx+out;else out+=e.fx});if(!bad.some(e=>e.bad==='wrong'))out+=' from our porto studio.';if(good===0&&!bad.length)out='Introducing our Ceramic Mug, the perfect addition to any kitchen!';
 return L.page({lede:'The model copies whatever patterns are in the examples, including the mistakes. Data quality matters more than quantity.',
 tryIt:`<p style="margin:0 0 6px">Choose which examples go into training:</p>
 ${EX.map((e,i)=>`<label class="chk" style="align-items:flex-start"><input type="checkbox" data-i="${i}" ${inc[i]?'checked':''}><span><b>${L.esc(e.p)}</b><br><span style="font-size:14px">${L.esc(e.a)}</span></span></label>`).join('')}
 <div class="bub a ${bad.length?'bad':'good'}"><small>Model trained on your selection, asked about the mug</small>${L.esc(out)}</div>
 ${bad.length?`<div class="verdict same">It learned ${bad.map(e=>BADN[e.bad]).join(' and ')} from ${bad.length===1?'one example':'those examples'}.</div>`:good?'<div class="verdict diff">Clean, consistent examples give clean, consistent output.</div>':''}`,
 why:`<p>A handful of bad examples can noticeably bend a fine-tuned model, because each one is treated as "this is exactly what you should do". Good datasets are consistent in style, factually checked, varied in topic, and cover the tricky cases you care about. A few hundred excellent examples often beat tens of thousands of mediocre ones.</p>`,
 deeper:`<p>Teams usually hold back some examples as a validation set the model never trains on, to measure whether it generalises (see Knowing when to stop in Pre-training, and Metrics & tests). Synthetic data written by a stronger model is common, which links fine-tuning to distillation.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(c=>c.onchange=()=>{L.S('ft').inc[+c.dataset.i]=c.checked?1:0;L.rerender()})}},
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
{id:'ft-check',name:'What did it forget?',short:'new skill, old skills, safety',focus:['ft','out','loss'],
 render(L){const S=L.S('ft'),m=S.cm??0,r=S.cr??6,v=after(m,r),ok=v[0]>=85&&v.slice(1).every((x,i)=>OLD[i+1][1]-x<=3),lost=OLD.filter((o,i)=>i&&o[1]-v[i]>3).map(o=>o[0].toLowerCase());
 return L.page({lede:'Fine-tuning pulls the whole model towards your examples. It gets better at your task, and quietly worse at things you did not train. That is called catastrophic forgetting, and you only see it if you test for it.',
 tryTitle:'Try it: get a version you would release',
 tryIt:`<p style="margin:0 0 6px">Target: at least <b>85</b> on the new task, and no old skill more than <b>3</b> points down.</p>
 <div class="row">${['Train all weights','Train a LoRA add-on','All weights, old examples mixed in'].map((t,k)=>`<button class="pill${k===m?' on':''}" data-cm="${k}">${t}</button>`).join('')}</div>
 <div class="slider"><label for="cr">Rounds of training</label><input type="range" id="cr" min="0" max="10" step="1" value="${r}"><b>${r}</b></div>
 ${OLD.map((o,i)=>`<div class="br wide${i?'':' top'}"><span class="t">${o[0]}${v[i]!==o[1]?` (${v[i]>o[1]?'+':'−'}${Math.abs(v[i]-o[1])})`:''}</span><span class="track"><span class="fill" style="display:block;width:${v[i]}%"></span></span><span class="v">${v[i]}</span></div>`).join('')}
 <div class="verdict ${ok?'diff':'same'}" id="cmsg">${ok?'Ready to release: the new skill is there and the old ones are intact.':v[0]<85&&!lost.length?'Nothing is broken, but the new task is not good enough yet.':`Not ready: it lost too much on ${lost.join(', ').replace(/, ([^,]*)$/,' and $1')}${v[0]<85?', and the new task is not good enough either':''}.`}</div>
 <p class="note">Scores are invented to show the typical pattern. The studies named under Go deeper point in the same direction.</p>`,
 why:`<p>The weights that hold your new habit are the same ones that hold everything else. Push them far enough and something else gives way. Three things help:</p>
 <ul style="padding-left:22px"><li style="margin-bottom:6px"><b>Train less.</b> A small learning rate, few rounds, and early stopping on examples you kept back (see Knowing when to stop in Pre-training).</li><li style="margin-bottom:6px"><b>Change less.</b> LoRA leaves the original weights alone. It usually forgets less, and learns a little less too.</li><li><b>Remind it.</b> Mix a share of general examples into the training, so that the old skills keep being practised.</li></ul>
 <p>Then test the old skills as carefully as the new one, and do it <b>before and after</b>. Always include harmful requests: a model can lose part of its caution even when all your examples are harmless.</p>`,
 deeper:`<p>Qi et al. (2023) fine-tuned models that had been trained to refuse harmful requests. Ordinary, harmless datasets were enough to weaken the refusals, less than with harmful data but measurably. Biderman et al. (2024) compared LoRA with training all weights on code and maths: LoRA learned less and forgot less.</p>
 <p>In practice, teams keep a fixed set of checks for this, called a <b>regression test</b>: general knowledge, reasoning, instruction following, safety, plus their own task. A new version is released only if nothing important has dropped (see Evaluation pipelines).</p>`})},
 enter(L){L.meter('loss',.3)},
 bind(L){const S=L.S('ft');document.querySelectorAll('#pane [data-cm]').forEach(b=>b.onclick=()=>{S.cm=+b.dataset.cm;L.rerender()});$('#cr').oninput=e=>{S.cr=+e.target.value;L.rerender()}}}
]});
}
