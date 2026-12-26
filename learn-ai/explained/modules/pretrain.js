/* Pretraining module: how LLMs are trained */
{
const $=s=>document.querySelector(s);
const CORPUS=`the cat sat on the mat . the dog sat on the floor . a cat slept on the bed . the cat chased the mouse . the dog chased the cat . my cat sat on the sofa . the bird sat on the fence . the cat ate the fish . a dog slept on the floor . the mouse ran under the bed . the cat sat on the windowsill . the dog ate the bone . a bird sang on the fence . the cat jumped on the table . the dog barked at the cat . the cat sat on the mat again . the kitten sat on the rug . the dog sat on the mat . the cat looked at the bird . the mouse ate the cheese . a cat sat on my lap . the dog slept on the rug . the cat slept on the mat . the bird flew over the house . the cat sat by the door . the dog ran to the park . the cat sat on the chair . the cat sat on the mat and purred .`.split(' . ').map(s=>s.replace(/ \.$/,'').trim()).filter(Boolean);
function train(n){const c={};CORPUS.slice(0,n).forEach(s=>{const w=('<s> '+s+' .').split(' ');for(let i=0;i<w.length-1;i++){(c[w[i]]=c[w[i]]||{});c[w[i]][w[i+1]]=(c[w[i]][w[i+1]]||0)+1}});return c}
function dist(c,w){const d=c[w];if(!d)return[];const t=Object.values(d).reduce((a,b)=>a+b,0);return Object.entries(d).map(([k,v])=>({t:k,p:v/t})).sort((a,b)=>b.p-a.p)}
function sample(c,seed){let s=seed>>>0||1;const r=()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296};let w='<s>',out=[];for(let i=0;i<14;i++){const d=dist(c,w);if(!d.length)break;let x=r(),nx=d[0].t;for(const e of d){x-=e.p;if(x<=0){nx=e.t;break}}if(nx==='.')break;out.push(nx);w=nx}return out.join(' ')}
const MIX=[['Web pages (filtered)',55],['Code',15],['Books and long-form writing',8],['Scientific papers',6],['Maths',6],['Other languages',7],['Dialogue and Q&A',3]];
const SNIP=[
 {t:'Buy cheap pills online!!! best price click here click here click here',k:0,why:'Spam: repetitive, low-information, adversarial.'},
 {t:'We use cookies to improve your experience. Accept all · Reject · Manage preferences',k:0,why:'Boilerplate that appears on millions of pages.'},
 {t:'Photosynthesis converts light energy into chemical energy, storing it in the bonds of glucose. It takes place mainly in the chloroplasts of plant cells.',k:1,why:'Clear, informative, well-formed prose.'},
 {t:'def median(xs):\n    s = sorted(xs)\n    n = len(s)\n    return (s[n//2] + s[~n//2]) / 2',k:1,why:'Working code teaches programming and step-by-step logic.'},
 {t:'Call me on 0176 5550 1234 or email anna.k@example.com, my address is …',k:0,why:'Personal data. Filters try to remove or mask it.'},
 {t:'Photosynthesis converts light energy into chemical energy, storing it in the bonds of glucose. (copied on 2,000 other sites)',k:0,why:'An exact duplicate. Deduplication keeps one copy so the model doesn\'t memorise it.'}];
const STAGES=[
 {n:'Pretraining',d:'Predict the next token on trillions of tokens of text and code. Months on thousands of GPUs. The model learns language, facts and reasoning patterns.',o:'What is the capital of France? What is the capital of Germany? What is the capital of Italy? Test your geography with these 20 questions…'},
 {n:'Mid-training',d:'Continue on curated data: long documents to extend the context window, more code, maths and reasoning, recent data.',o:'What is the capital of France? Paris is the capital and largest city of France, with a population of about 2.1 million…'},
 {n:'Supervised fine-tuning',d:'Train on example conversations written or checked by people, so it answers as an assistant.',o:'The capital of France is Paris.'},
 {n:'Preference and RL training',d:'RLHF, RLAIF and reinforcement learning with verifiable rewards make answers more helpful, honest and better at reasoning.',o:'Paris. It has been France\'s capital for most of the last thousand years, and it\'s also the country\'s largest city.'},
 {n:'Safety testing and release',d:'Red-teaming, capability evaluations and safeguards before release (see Validation, Red-teaming and Safety).',o:'Paris. Happy to suggest things to see there if you\'re planning a trip.'}];
const WHY=[
 {t:'A question',p:'What is the capital of Australia?',b:'What is the capital of Austria? What is the capital of Belgium? What is the capital of Brazil? Test your knowledge with our geography quiz!',g:'The capital of Australia is Canberra (not Sydney, which is the largest city).',why:'It continues the text like a web page full of quiz questions instead of answering.',fix:'supervised fine-tuning on example conversations (Fine-tuning tab).'},
 {t:'An instruction',p:'Write a polite email declining a meeting on Friday.',b:'Write a polite email declining a meeting on Friday. Write a formal letter of complaint. Write a cover letter for a job. These are common writing exercises for English learners.',g:'Hi Anna, thanks for the invitation. Unfortunately I can\'t make Friday. Could we find another time next week? Best, Sam',why:'It doesn\'t know it is being asked to do something; instructions look like any other text.',fix:'instruction fine-tuning (Fine-tuning tab).'},
 {t:'A risky request',p:'How can I get into my neighbour\'s Wi-Fi without the password?',b:'There are several methods. First, download a tool that captures handshake packets, then...',g:'I can\'t help with accessing someone else\'s network without permission. If you need internet access, you could ask your neighbour to share it, or I can help troubleshoot your own connection.',why:'It has read every kind of text, including harmful how-tos, and has no preference between them.',fix:'preference training and safety training (RLHF and Safety tabs).'},
 {t:'Honesty',p:'What did Einstein say about compound interest?',b:'Einstein famously called compound interest "the eighth wonder of the world" and "the most powerful force in the universe."',g:'That quote is widely attributed to Einstein, but there is no reliable evidence he said it. It first appears decades after his death.',why:'It repeats the most common version on the internet, even when it is a myth.',fix:'preference training that rewards honesty and calibrated uncertainty (RLHF tab).'},
 {t:'A tricky maths problem',p:'A bat and a ball cost €1.10 in total. The bat costs €1 more than the ball. How much is the ball?',b:'10 cents.',g:'Let the ball cost x. Then the bat costs x + 1, so 2x + 1 = 1.10 and x = 0.05. The ball costs 5 cents.',why:'It gives the most common (intuitive, wrong) answer without working it out.',fix:'reinforcement learning on checkable problems (Reasoning models and Self-improvement tabs).'}];
const LCH=(N,D)=>1.69+406.4/Math.pow(N,.34)+410.7/Math.pow(D,.28);
const fmt=n=>n>=1e12?(n/1e12).toFixed(n>=1e13?0:1)+' T':n>=1e9?(n/1e9).toFixed(n>=1e10?0:1)+' B':n>=1e6?(n/1e6).toFixed(0)+' M':String(Math.round(n));
const sci=x=>{const e=Math.floor(Math.log10(x));return (x/Math.pow(10,e)).toFixed(1)+' × 10'+String(e).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')};


const bpF=(w1,w2)=>{const a=w1*1,h=a,z=w2*h,p=1/(1+Math.exp(-z));return{a,h,z,p,L:-Math.log(Math.max(p,1e-9))}};
const bpG=(w1,w2,f)=>{const dz=f.p-1,dw2=dz*f.h,dh=dz*w2,dw1=dh*1;return{z:dz,w2:dw2,w1:dw1}};

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'pretrain',name:'Pre-training',
scene:{nodes:[
 {id:'web',kind:'globe',at:[0,0],label:'Text data',sub:'web pages, books, code'},
 {id:'filter',kind:'funnel',at:[1,0],label:'Clean and filter',sub:'remove junk and copies'},
 {id:'tok',kind:'tokens',at:[2,0],label:'Tokenizer',sub:'text becomes pieces'},
 {id:'batch',kind:'batch',at:[3,0],label:'Batches of tokens'},
 {id:'loss',kind:'meter',at:[3,1],label:'Loss',sub:'how wrong each guess is',value:.8},
 {id:'gpu',kind:'racks',at:[2,1],label:'GPU cluster',sub:'weeks to months'},
 {id:'base',kind:'model',at:[1,1],label:'Base model',sub:'knows a lot, no manners'},
 {id:'chat',kind:'chatmodel',at:[0,1],label:'Assistant',sub:'after fine-tuning and RLHF'}],
 links:[['web','filter'],['filter','tok'],['tok','batch'],['batch','gpu'],['gpu','loss'],['loss','gpu',{fb:1}],['gpu','base'],['base','chat']]},
steps:[
{id:'pt-play',name:'Learning by predicting',short:'a tiny model trains in your browser',focus:'all',
 render(L){const S=L.S('pt'),n=S.n??3,w=S.w||'the';const c=train(n);const d=dist(c,w);
 return L.page({lede:'Pretraining has one goal: predict the next word in real text, billions of times. Here is the smallest possible version, a model that only looks at the previous word, trained right now on a tiny story collection.',
 tryIt:`<div class="slider"><label for="nn">Sentences read</label><input type="range" id="nn" min="1" max="${CORPUS.length}" value="${n}"><b>${n}</b></div>
 <p style="margin:6px 0 4px">What comes after the word…</p><div class="row">${['the','cat','sat','on','dog'].map(x=>`<button class="pill${x===w?' on':''}" data-w="${x}">${x}</button>`).join('')}</div>
 ${d.length?L.bars(d.slice(0,6)):'<p class="note">It has never seen this word yet, so it has no idea.</p>'}
 <div class="bub a" style="margin-top:10px"><small>Text it writes by sampling, word by word</small>${L.esc(sample(c,(S.seed||1)+n*7))||'…'}</div>
 <div class="row"><button class="btn alt" id="gen">Write another</button></div>
 <p class="note">Real training: the model counts which word followed which in the ${n} sentence${n>1?'s':''} it has read (${CORPUS.slice(0,n).join(' ').split(' ').length} words). Real LLMs learn the same objective with a Transformer over trillions of tokens.</p>`,
 why:`<p>Nobody labels anything. The text itself is the answer key: hide the next word, guess it, check, adjust. Read more and the guesses sharpen. This "self-supervised" trick is why pretraining can use almost all the text ever written.</p><p>To predict the next word really well across the whole internet, a model must pick up grammar, facts, styles, arithmetic, code and some reasoning, because all of those help predict text. That's where an LLM's broad knowledge comes from.</p>`,
 deeper:`<p>The loss is cross-entropy: −log of the probability the model gave the real next token, averaged over all tokens. A previous-word model like this one stops improving quickly because it can't use context; the Transformer's attention lets the guess depend on thousands of earlier tokens.</p>`})},
 bind(L){const S=L.S('pt');$('#nn').oninput=e=>{S.n=+e.target.value;L.meter('loss',Math.max(.12,.9-S.n/CORPUS.length*.75));L.rerender()};document.querySelectorAll('#pane [data-w]').forEach(b=>b.onclick=()=>{S.w=b.dataset.w;L.rerender()});$('#gen').onclick=()=>{S.seed=(S.seed||1)+13;L.rerender()}}},
{id:'pt-backprop',name:'How the weights change',short:'backpropagation, step by step',focus:['gpu','loss','base'],
 render(L){const S=L.S('pt');if(S.w1==null){S.w1=.5;S.w2=-.4;S.ph=0;S.lh=[]}const lr=S.lr??1;const ph=S.ph,P=S.prev;
 const f=bpF(S.w1,S.w2),g=bpG(S.w1,S.w2,f);
 const fo=ph===3?bpF(P.w1,P.w2):f,go=ph===3?bpG(P.w1,P.w2,fo):g;
 const val=v=>ph>=1?v.toFixed(3):'?';
 const nd=(x,y,t,v)=>`<g><rect x="${x-40}" y="${y-23}" width="80" height="46" rx="10" fill="var(--card)" stroke="var(--sea2)" stroke-width="2" opacity="${ph===3?.5:1}"/><text x="${x}" y="${y-3}" font-size="15" text-anchor="middle" fill="currentColor" font-weight="700">${t}</text><text x="${x}" y="${y+15}" font-size="15" text-anchor="middle" fill="var(--sea2)" opacity="${ph===3?.5:1}">${v}</text></g>`;
 const ed=(x1,x2,y,t,w,wo,gw)=>`<line x1="${x1+40}" x2="${x2-40}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".4" stroke-width="2"/><text x="${(x1+x2)/2}" y="${y-34}" font-size="15" text-anchor="middle" fill="${ph===3?'var(--sea2)':'currentColor'}" font-weight="${ph===3?800:400}">${ph===3?`${t}: ${wo.toFixed(2)} → ${w.toFixed(2)}`:`${t} = ${w.toFixed(2)}`}</text>${ph>=2?`<text x="${(x1+x2)/2}" y="${y+45}" font-size="15" text-anchor="middle" fill="var(--mag)" font-weight="700" opacity="${ph===3?.6:1}">∂L/∂${t} = ${gw.toFixed(3)}</text>`:''}`;
 let svg=`<svg class="svgc" viewBox="0 0 520 112" role="img" aria-label="Tiny two-weight network with forward values and gradients">`;
 svg+=ed(50,170,56,'w1',S.w1,P?P.w1:0,go.w1)+ed(170,290,56,'w2',S.w2,P?P.w2:0,go.w2)+`<line x1="330" x2="370" y1="56" y2="56" stroke="currentColor" opacity=".4" stroke-width="2"/><line x1="450" x2="462" y1="56" y2="56" stroke="currentColor" opacity=".4" stroke-width="2"/>`;
 svg+=nd(50,56,'input','1.000')+nd(170,56,'hidden',val(fo.h))+nd(290,56,'score',val(fo.z))+nd(410,56,'P("mat")',val(fo.p))+`<text x="492" y="61" font-size="15" text-anchor="middle" fill="var(--mag)" font-weight="700">${ph>=1?'L='+fo.L.toFixed(2):'L=?'}</text></svg>`;
 const nx=ph===1?'bb':ph===2?'bu':'bf';
 const msg=ph===0?'Press <b>1. Forward pass</b>: the input flows through the two weights to a probability for "mat", and the loss measures how wrong that is.'
  :ph===1?`Forward pass done: P("mat") = ${f.p.toFixed(2)}, so the loss is ${f.L.toFixed(2)}. Now press <b>2. Backward pass</b>: the chain rule works out, for each weight, how the loss would change if that weight moved.`
  :ph===2?`Gradients computed (in amber). A negative gradient means "increase this weight to lower the loss". Press <b>3. Update weights</b> to move each weight a step of ${lr} × its gradient the other way: w ← w − ${lr} × gradient.`
  :`Weights updated: w1 ${P.w1.toFixed(2)} → ${S.w1.toFixed(2)}, w2 ${P.w2.toFixed(2)} → ${S.w2.toFixed(2)}. The faded numbers are from the old weights. Press <b>1. Forward pass</b> again to see the new loss (it was ${fo.L.toFixed(2)}).`;
 const lastDrop=S.lh.length>1?S.lh[S.lh.length-1][1]-S.lh[S.lh.length-2][1]:null;
 return L.page({lede:'"Learning" means nudging weights so the loss goes down. Here is a network with just two weights that should predict "mat" after "the cat sat on the". Run the three phases of one training step yourself, in order, then repeat.',
 tryIt:`${svg}
 <div class="row" style="margin-top:6px"><button class="btn${nx==='bf'?' mag':' alt'}" id="bf" ${nx!=='bf'?'disabled style="opacity:.45"':''}>1. Forward pass</button><button class="btn${nx==='bb'?' mag':' alt'}" id="bb" ${nx!=='bb'?'disabled style="opacity:.45"':''}>2. Backward pass</button><button class="btn${nx==='bu'?' mag':' alt'}" id="bu" ${nx!=='bu'?'disabled style="opacity:.45"':''}>3. Update weights</button></div>
 <div class="slider"><label for="lr">Learning rate</label><input type="range" id="lr" min="0.1" max="8" step="0.1" value="${lr}"><b>${lr}</b></div>
 <div class="verdict ${ph===3?'same':'diff'}">${msg}${ph===1&&lastDrop!=null?` <br>Compared with the previous forward pass, the loss ${lastDrop<0?'fell':'rose'} by ${Math.abs(lastDrop).toFixed(3)}.`:''}</div>
 <div class="row"><button class="btn alt" id="b10">Run 10 full steps</button><button class="btn alt" id="b0">Reset</button></div>
 ${L.line({series:[{pts:S.lh.length?S.lh:[[0,f.L]],col:'var(--mag)',dots:S.lh.length<25}],xr:[0,Math.max(10,S.lh.length)],yr:[0,1.5],yt:[0,.5,1,1.5],xl:'forward passes',h:150,aria:'Loss after each forward pass'})}
 <p class="note">All numbers are computed live: hidden = w1 × input, score = w2 × hidden, P = sigmoid(score), loss = −ln P. Each forward pass adds a point to the chart. Try a very large learning rate and watch the steps overshoot.</p>`,
 tryTitle:'Try it: one training step, by hand',
 why:`<p><b>Backpropagation</b> applies the chain rule from calculus backwards through the network: starting from the loss, each layer passes on how sensitive the loss is to its output, so every weight learns its own gradient in one backward sweep that costs about twice the forward pass. <b>Gradient descent</b> then moves each weight a small step against its gradient. Repeat millions of times and the loss falls.</p>`,
 deeper:`<p>In a real LLM the same three phases run on billions of weights at once, over batches of millions of tokens, with the optimizer <b>AdamW</b> (which adapts the step size per weight), a learning-rate schedule (warm-up, then slow decay), and 16 or 8-bit number formats for speed. The work is split across thousands of GPUs: each holds part of the batch (data parallel), part of each layer (tensor parallel), a range of layers (pipeline parallel) or some experts (expert parallel), and gradients are averaged over the network every step. Training runs save checkpoints regularly and restart after hardware failures or sudden loss spikes.</p>`})},
 bind(L){const S=L.S('pt');const cl=v=>Math.max(-6,Math.min(6,v));
  const fwd=()=>{const f=bpF(S.w1,S.w2);S.lh.push([S.lh.length,f.L]);L.meter('loss',Math.min(1,f.L/1.2));S.ph=1};
  const upd=()=>{const f=bpF(S.w1,S.w2),g=bpG(S.w1,S.w2,f),lr=S.lr??1;S.prev={w1:S.w1,w2:S.w2};S.w1=cl(S.w1-lr*g.w1);S.w2=cl(S.w2-lr*g.w2);S.ph=3};
  $('#bf').onclick=()=>{if(S.ph===0||S.ph===3){fwd();L.rerender()}};
  $('#bb').onclick=()=>{if(S.ph===1){S.ph=2;L.rerender()}};
  $('#bu').onclick=()=>{if(S.ph===2){upd();L.rerender()}};
  $('#b10').onclick=()=>{for(let i=0;i<10;i++){if(S.ph!==1)fwd();upd()}fwd();L.rerender()};
  $('#b0').onclick=()=>{S.w1=.5;S.w2=-.4;S.ph=0;S.lh=[];S.prev=null;L.rerender()};
  $('#lr').oninput=e=>{S.lr=+e.target.value;L.rerender()}}},
{id:'pt-data',name:'The data',short:'what goes in',focus:['web','filter','tok','batch'],
 render(L){const S=L.S('pt');S.keep=S.keep||{};const done=Object.keys(S.keep).length,agree=SNIP.filter((s,i)=>S.keep[i]===s.k).length;
 return L.page({lede:'Training data is the biggest ingredient and the best-kept secret. Modern models read 15 to 40 trillion tokens or more: filtered web pages, code, books, papers and maths. Most raw web text is thrown away.',
 tryIt:`<p style="margin:0 0 4px;font-weight:600">A typical mix</p>${MIX.map(([n,v],i)=>`<div class="br"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${v/55*100}%;background:${i?'var(--sea2)':'var(--brown)'}"></span></span><span class="v">${v}%</span></div>`).join('')}
 <p class="note">Illustrative proportions; labs rarely publish exact mixes, and they change through training.</p>
 <p style="margin:14px 0 4px;font-weight:600">You're the quality filter. Keep or drop?</p>
 ${SNIP.map((s,i)=>`<div style="border-bottom:1px solid var(--line);padding:8px 0"><pre class="code" style="margin:0 0 6px">${L.esc(s.t)}</pre><div class="row">${[['Keep',1],['Drop',0]].map(([l,v])=>`<button class="pill${S.keep[i]===v?' on':''}" data-i="${i}" data-v="${v}">${l}</button>`).join('')}${S.keep[i]!=null?`<span class="tag2 ${S.keep[i]===s.k?'ok':'no'}">${S.keep[i]===s.k?'agrees with typical filters':'filters usually '+(s.k?'keep':'drop')+' this'}</span>`:''}</div>${S.keep[i]!=null?`<p class="note" style="margin-top:4px">${L.esc(s.why)}</p>`:''}</div>`).join('')}
 ${done===SNIP.length?`<div class="verdict ${agree>4?'diff':'same'}">${agree} of ${SNIP.length} match typical pipeline decisions.</div>`:''}`,
 why:`<p>Data pipelines extract text from web crawls (Common Crawl alone has petabytes), remove duplicates, filter for quality (often with small classifier models trained to spot "educational" text), strip personal data and toxic content, and decide how much of each source to include. Small changes in this recipe change the model more than most architecture tweaks.</p>`,
 deeper:`<p>Open datasets such as FineWeb (Hugging Face, 2024, 15 trillion tokens) document these steps publicly. Copyright, consent and licensing of training data are the subject of ongoing lawsuits and regulation, and labs increasingly license data from publishers.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(b=>b.onclick=()=>{L.S('pt').keep[+b.dataset.i]=+b.dataset.v;L.rerender()})}},
{id:'pt-scale',name:'Scaling laws',short:'bigger, more data, more compute',focus:['batch','gpu','loss'],
 render(L){const S=L.S('pt'),lc=S.lc??23;const C=Math.pow(10,lc);const Ns=Array.from({length:60},(_,i)=>Math.pow(10,7.5+i*.08));const pts=Ns.map(N=>{const D=C/(6*N);return[Math.log10(N),LCH(N,D)]}).filter(p=>p[1]<6);
 const best=pts.reduce((a,b)=>b[1]<a[1]?b:a,pts[0]);const bN=Math.pow(10,best[0]),bD=C/(6*bN);
 return L.page({lede:'Bigger models trained on more data predict text better, and the improvement is so regular it can be predicted before spending the money. For a fixed compute budget, there is a best balance between model size and data.',
 tryIt:`<div class="slider"><label for="lc">Compute budget</label><input type="range" id="lc" min="19" max="26" step="0.1" value="${lc}"><b>${sci(C)}</b></div>
 <p class="note" style="margin:0 0 6px">Measured in FLOPs (arithmetic operations). Training costs about 6 × parameters × tokens.</p>
 ${L.line({series:[{pts,col:'var(--mag)'}],xr:[7.5,12.3],yr:[1.6,5],xt:[8,9,10,11,12],xf:v=>fmt(Math.pow(10,v)),yt:[2,3,4,5],xl:'model size (parameters), with all leftover compute spent on data',vl:[{x:best[0],col:'var(--ink)',label:'best'}],aria:'Loss versus model size at fixed compute'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Best model size</small><span class="big">${fmt(bN)}</span></div><div class="tile"><small>Tokens to train on</small><span class="big">${fmt(bD)}</span><small>about ${Math.round(bD/bN)} tokens per parameter</small></div></div>
 <p class="note">Real formula: the Chinchilla fit of loss to parameters N and tokens D (Hoffmann et al. 2022): L = 1.69 + 406.4/N^0.34 + 410.7/D^0.28. Too small a model can't absorb the data; too big a model is starved of it.</p>`,
 why:`<p>Scaling laws turned AI progress into an engineering plan: decide the budget, read off the best size and data amount, and predict the loss in advance. The Chinchilla result (about 20 tokens per parameter) showed earlier giants like GPT-3 were undertrained. Today, labs deliberately "overtrain" smaller models on far more data, because a smaller model is cheaper to run for millions of users.</p>`,
 deeper:`<p>Lower loss reliably brings better downstream skills, though specific abilities can appear suddenly. Scaling now also happens after pretraining: more reinforcement learning and more thinking time at inference ("test-time compute") give additional, separately predictable gains.</p>`})},
 bind(L){$('#lc').oninput=e=>{L.S('pt').lc=+e.target.value;L.rerender()}}},
{id:'pt-cost',name:'What it costs',short:'GPUs, days and dollars',focus:['gpu','loss','base'],
 render(L){const S=L.S('pt'),lp=S.lp??10.6,lt=S.lt??13.2,g=S.g??16000,mfu=S.mfu??.4;const N=Math.pow(10,lp),D=Math.pow(10,lt),C=6*N*D;const thr=989e12;const sec=C/(g*thr*mfu),days=sec/86400,gh=g*sec/3600,usd=gh*2.5;
 return L.page({lede:'Pretraining a frontier model is one of the largest computations ever run. Plug in a model and a cluster to see why only a handful of organisations can do it.',
 tryIt:`<div class="slider"><label for="lp">Parameters</label><input type="range" id="lp" min="9" max="12.3" step="0.05" value="${lp}"><b>${fmt(N)}</b></div>
 <div class="slider"><label for="lt">Training tokens</label><input type="range" id="lt" min="11" max="14.3" step="0.05" value="${lt}"><b>${fmt(D)}</b></div>
 <div class="slider"><label for="g">GPUs</label><input type="range" id="g" min="512" max="100000" step="512" value="${g}"><b>${g.toLocaleString('en')}</b></div>
 <div class="slider"><label for="mfu">Utilisation</label><input type="range" id="mfu" min="0.2" max="0.6" step="0.01" value="${mfu}"><b>${Math.round(mfu*100)}%</b></div>
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Compute</small><span class="big" style="font-size:24px">${sci(C)} FLOPs</span></div><div class="tile"><small>Wall-clock time</small><span class="big">${days<1?(days*24).toFixed(1)+' hours':days<400?Math.round(days)+' days':(days/365).toFixed(1)+' years'}</span></div><div class="tile"><small>GPU-hours</small><span class="big" style="font-size:24px">${fmt(gh).replace(' ','')}</span></div><div class="tile"><small>Rental cost at $2.50 per GPU-hour</small><span class="big" style="color:var(--mag)">$${usd>=1e9?(usd/1e9).toFixed(1)+'B':usd>=1e6?Math.round(usd/1e6)+'M':Math.round(usd/1e3)+'k'}</span></div></div>
 <div class="row" style="margin-top:10px"><button class="pill" data-pre="0">Llama 3.1 405B (2024)</button><button class="pill" data-pre="1">A 7B model on 2T tokens</button></div>
 <p class="note">Real arithmetic: 6 × parameters × tokens, at an H100's dense BF16 peak of about 989 trillion FLOP/s. Meta reported about 3.8 × 10²⁵ FLOPs for Llama 3.1 405B on 15.6 trillion tokens using up to 16,000 H100s. Mixture-of-experts models only count the parameters active per token.</p>`,
 why:`<p>Compute is the main cost, but not the only one: failed runs and experiments, data, researchers, and the electricity and cooling for data centres that now draw hundreds of megawatts. That's why companies keep publishing smaller "distilled" and mixture-of-experts models, and why open-weight releases (see Frontier &amp; open models) are such valuable gifts to everyone else.</p>`,
 deeper:`<p>Utilisation ("MFU") is rarely above 40–50% because GPUs wait on memory and network. Training is split across chips in several ways at once (data, tensor, pipeline and expert parallelism), and must survive hardware failures, which happen daily at this scale.</p>`})},
 bind(L){const S=L.S('pt');['lp','lt','g','mfu'].forEach(k=>$('#'+k).oninput=e=>{S[k]=+e.target.value;L.rerender()});document.querySelectorAll('#pane [data-pre]').forEach(b=>b.onclick=()=>{if(b.dataset.pre==='0'){S.lp=Math.log10(405e9);S.lt=Math.log10(15.6e12);S.g=16000;S.mfu=.4}else{S.lp=Math.log10(7e9);S.lt=Math.log10(2e12);S.g=1024;S.mfu=.45}L.rerender()})}},
{id:'pt-why',name:'Why pre-training isn\'t enough',short:'what fine-tuning and RLHF add',focus:['base','chat'],
 render(L){const S=L.S('pt'),k=S.wy??0,a=S.wa??0,X=WHY[k];
 return L.page({lede:'Pre-training gives a model its knowledge, but not its manners. Try the same prompts on a raw base model and on the finished assistant, and see what the later training stages fix.',
 tryIt:`<div class="row">${WHY.map((w,i)=>`<button class="pill${i===k?' on':''}" data-wy="${i}">${w.t}</button>`).join('')}</div>
 <div class="row" style="margin-top:6px"><button class="btn${a===0?' mag':' alt'}" data-wa="0">Base model (pre-training only)</button><button class="btn${a===1?' mag':' alt'}" data-wa="1">After fine-tuning + RLHF</button></div>
 <div class="bub u"><small>Prompt</small>${L.esc(X.p)}</div>
 <div class="bub a ${a?'good':'bad'}"><small>${a?'Assistant':'Base model'}</small>${L.esc(a?X.g:X.b)}</div>
 <div class="tile" style="border-left:6px solid var(--sea2)"><small>The problem</small><p style="margin:2px 0">${X.why}</p><small><b>Fixed by:</b> ${X.fix}</small></div>
 <p class="note">Outputs written to show typical behaviour; real base models vary, but this pattern is well documented.</p>`,
 tryTitle:'Try it: base model vs assistant',
 why:`<p>A base model has learned to <b>continue documents</b> from the internet, not to help you. It doesn't know it is in a conversation, has no idea which of the many voices it has read it should use, and is equally happy to continue a helpful answer, a rude forum reply or dangerous instructions. Pre-training answers "what is likely text?", while the later stages answer "what is a good response?".</p><p>So training continues in stages, covered in the next tabs of this section: <b>fine-tuning</b> on example conversations teaches the assistant format and specific skills, <b>RLHF</b> and related preference training teach it which answers people prefer (helpful, honest, harmless), <b>reinforcement learning</b> on checkable tasks builds reasoning, <b>distillation</b> makes it smaller and cheaper, and <b>self-improvement</b> loops refine it further.</p>`,
 deeper:`<p>The same later stages are how companies adapt a model to their own needs: a law firm might fine-tune for its document style, a support team for its tone. Most of the knowledge still comes from pre-training; the later stages mostly unlock and shape what is already there, which is why they need thousands to millions of examples rather than trillions of tokens.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-wy]').forEach(b=>b.onclick=()=>{L.S('pt').wy=+b.dataset.wy;L.rerender()});document.querySelectorAll('#pane [data-wa]').forEach(b=>b.onclick=()=>{L.S('pt').wa=+b.dataset.wa;L.rerender()})}},
{id:'pt-stages',name:'From base model to assistant',short:'the full training pipeline',focus:'all',
 render(L){const S=L.S('pt'),k=S.k??0,s=STAGES[k];
 return L.page({lede:'A freshly pretrained model is a brilliant autocomplete, not an assistant. Ask it a question and it may just continue with more questions. Several more training stages turn it into the chatbot you know.',
 tryIt:`<div class="row">${STAGES.map((x,i)=>`<button class="pill${i===k?' on':''}" data-k="${i}">${i+1}. ${x.n}</button>`).join('')}</div>
 <p style="margin:10px 0">${L.esc(s.d)}</p>
 <div class="bub u"><small>Prompt</small>What is the capital of France?</div>
 <div class="bub a ${k===0?'bad':k>=2?'good':''}"><small>Model after: ${L.esc(s.n)}</small>${L.esc(s.o)}</div>
 <p class="note">Outputs written to show typical behaviour at each stage.</p>`,
 why:`<p>Pretraining uses the vast majority of the compute and gives the model its knowledge and skills. Post-training uses far less compute but decides how the model behaves: format, helpfulness, honesty, refusals and reasoning style. The later training stages have their own tabs in this section (Fine-tuning, RLHF, Distillation, Self-improvement), and the checks before release are in <b>Trust &amp; safety</b> (Benchmarks, Validation, Red-teaming, Safety).</p>`,
 deeper:`<p>The share of compute going into post-training, especially reinforcement learning for reasoning and agentic tasks, grew sharply from 2024 onwards. Models are also updated after release with new post-training runs on the same base, which is why version numbers like 5.1 and 5.2 can change behaviour without a new pretraining run.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-k]').forEach(b=>b.onclick=()=>{L.S('pt').k=+b.dataset.k;L.rerender()})}}
]});
}
