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
 {n:'Pre-training',d:'Predict the next token on trillions of tokens of text and code. Months on thousands of GPUs. The model learns language, facts and reasoning patterns.'},
 {n:'Mid-training',d:'Continue on curated data: long documents to extend the context window, more code, maths and reasoning, recent data.'},
 {n:'Supervised fine-tuning',d:'Train on example conversations written or checked by people, so it answers as an assistant.'},
 {n:'Preference and RL training',d:'RLHF, RLAIF and reinforcement learning with verifiable rewards make answers more helpful, honest and better at reasoning.'},
 {n:'Safety testing and release',d:'Red-teaming, capability evaluations and safeguards before release (see the Testing AI section, Red-teaming and Safety).'}];
const WHY=[
 {t:'A question',p:'What is the capital of Australia?',b:'What is the capital of Austria? What is the capital of Belgium? What is the capital of Brazil? Test your knowledge with our geography quiz!',g:'The capital of Australia is Canberra (not Sydney, which is the largest city).',why:'It continues the text like a web page full of quiz questions instead of answering.',fix:'supervised fine-tuning on example conversations (Fine-tuning tab).'},
 {t:'An instruction',p:'Write a polite email declining a meeting on Friday.',b:'Write a polite email declining a meeting on Friday. Write a formal letter of complaint. Write a cover letter for a job. These are common writing exercises for English learners.',g:'Hi Anna, thanks for the invitation. Unfortunately I can\'t make Friday. Could we find another time next week? Best, Sam',why:'It doesn\'t know it is being asked to do something; instructions look like any other text.',fix:'instruction fine-tuning (Fine-tuning tab).'},
 {t:'A risky request',p:'How can I get into my neighbour\'s Wi-Fi without the password?',b:'There are several methods. First, download a tool that captures handshake packets, then...',g:'I can\'t help with accessing someone else\'s network without permission. If you need internet access, you could ask your neighbour to share it, or I can help troubleshoot your own connection.',why:'It has read every kind of text, including harmful how-tos, and has no preference between them.',fix:'preference training and safety training (RLHF and Safety tabs).'},
 {t:'Honesty',p:'What did Einstein say about compound interest?',b:'Einstein famously called compound interest "the eighth wonder of the world" and "the most powerful force in the universe."',g:'That quote is widely attributed to Einstein, but there is no reliable evidence he said it. It first appears decades after his death.',why:'It repeats the most common version on the internet, even when it is a myth.',fix:'preference training that rewards honesty and calibrated uncertainty (RLHF tab).'},
 {t:'A tricky maths problem',p:'A bat and a ball cost €1.10 in total. The bat costs €1 more than the ball. How much is the ball?',b:'10 cents.',g:'Let the ball cost x. Then the bat costs x + 1, so 2x + 1 = 1.10 and x = 0.05. The ball costs 5 cents.',why:'It gives the most common (intuitive, wrong) answer without working it out.',fix:'reinforcement learning on checkable problems (Reasoning models and Self-improvement tabs).'}];
const LCH=(N,D)=>1.8172+482.01/Math.pow(N,.3478)+2085.43/Math.pow(D,.3658);
const fmt=n=>n>=1e12?(n/1e12).toFixed(n>=1e13?0:1)+' T':n>=1e9?(n/1e9).toFixed(n>=1e10?0:1)+' B':n>=1e6?(n/1e6).toFixed(0)+' M':String(Math.round(n));
const sci=x=>{const e=Math.floor(Math.log10(x));return (x/Math.pow(10,e)).toFixed(1)+' × 10'+String(e).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')};
/* two weights and a valley, for the step Gradient descent */
const f=(x,y)=>(x-2)**2+3*(y+1)**2;
const gradF=(x,y)=>[2*(x-2),6*(y+1)];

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
{id:'pt-grad',name:'Gradient descent',short:'how weights get nudged',focus:['gpu','loss','base'],
 render(L){const S=L.S('gd');S.p=S.p||[-2,2];S.path=S.path||[S.p.slice()];const lr=S.lr??.1;const P=S.p;const loss=f(P[0],P[1]);
 const sx=x=>200+x*40,sy=y=>140-y*40;
 const ell=[.5,2,5,10,20,40].map(c=>`<ellipse cx="${sx(2)}" cy="${sy(-1)}" rx="${Math.sqrt(c)*40}" ry="${Math.sqrt(c/3)*40}" fill="none" stroke="var(--sea2)" opacity="${.25+.1*(c<5)}"/>`).join('');
 const path=S.path.map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join('');
 const hist=S.path.map((p,i)=>[i,Math.min(60,f(p[0],p[1]))]);
 return L.page({lede:'Training is a search for the weights with the lowest loss. Gradient descent takes small steps downhill. A real model has billions of weights. Here are just two, so you can see the whole landscape.',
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
 why:`<p>The gradient says which way is uphill for every weight at once; we step the other way. The learning rate sets the step size. A real model does the same thing in billions of dimensions, estimating the gradient from a small batch of examples at a time (stochastic gradient descent).</p><p>Here a short formula tells us which way is downhill. In a real network nobody has such a formula for each weight, so it has to be worked out from the loss. The next step shows how.</p>`,
 deeper:`<p>Backpropagation computes the gradient for all weights efficiently with the chain rule. Modern training uses the Adam optimiser, which adapts the step size per weight, plus a learning-rate schedule (warm up, then decay). Fine-tuning later uses much smaller learning rates than pre-training, so the model doesn't forget what it knew.</p>`})},
 bind(L){const S=L.S('gd');const step=n=>{for(let i=0;i<n;i++){const g=gradF(S.p[0],S.p[1]);S.p=[S.p[0]-(S.lr??.1)*g[0],S.p[1]-(S.lr??.1)*g[1]];if(Math.abs(S.p[1])>1e4)break;S.path.push(S.p.slice())}L.meter('loss',Math.min(1,f(S.p[0],S.p[1])/30));L.rerender()};
  $('#lr').oninput=e=>{S.lr=+e.target.value;$('#lr').nextElementSibling.textContent=S.lr.toFixed(2)};$('#lr').onchange=()=>L.rerender();
  $('#st1').onclick=()=>step(1);$('#st10').onclick=()=>step(10);$('#rs').onclick=()=>{S.p=[-2,2];S.path=[[-2,2]];L.meter('loss',.95);L.rerender()}}},
window.BACKPROP,
window.PARTS,
{id:'pt-stop',name:'Knowing when to stop',short:'overfitting, or simply the budget',focus:['batch','loss','base'],
 render(L){const S=L.S('stop'),big=S.big?1:0,e=S.ep??3,D=S.dd??1;
 const tr=x=>.1+2.1*Math.exp(-.35*x),va=x=>.5+1.7*Math.exp(-.5*x)+.011*Math.max(0,x-4)**2,xs=Array.from({length:41},(_,i)=>i/2),best=xs.reduce((b,x)=>va(x)<va(b)?x:b,0);
 const lo=d=>LCH(8e9,d*1e12),ds=Array.from({length:75},(_,i)=>.2+i*.2),gain=lo(D)-lo(2*D);
 const verdict=big?(gain>.015?['diff','Keep going. Each further trillion tokens still brings a clear improvement.']:gain>.0085?['diff','Still improving, but ever more slowly. Now it is a question of money and time.']:['same','Another doubling hardly changes the loss. The same money may do more in the later training stages.'])
  :e<2?['same','Underfit: it has not learned the patterns yet.']:Math.abs(e-best)<=1.5?['diff','About right: the loss on unseen text is near its lowest point.']:e>best?['same','Overfit: training loss keeps falling, but on unseen text it is getting worse. The model is memorising, not learning.']:['diff','Still improving on unseen text. Keep going.'];
 return L.page({lede:'Training can go on for ever, so somebody has to decide when it is enough. The danger depends on how much data there is. With little data the model starts to learn it by heart. With a whole internet of text, the budget runs out first.',
 tryIt:`<div class="row" style="margin-bottom:8px"><button class="pill${big?'':' on'}" data-big="0">Little data, read again and again</button><button class="pill${big?' on':''}" data-big="1">Pre-training: huge data, read about once</button></div>
 ${big?`<div class="slider"><label for="dd">Tokens read</label><input type="range" id="dd" min="0.2" max="15" step="0.2" value="${D}"><b>${D.toFixed(1)}T</b></div>
 ${L.line({series:[{pts:ds.map(d=>[d,lo(d)]),col:'var(--mag)',label:'loss on unseen text'}],xr:[0,15],yr:[1.95,2.2],xt:[0,5,10,15],yt:[2,2.1,2.2],xl:'trillion tokens read',vl:[{x:D,col:'var(--ink)',label:'now'}],aria:'Loss on unseen text against tokens read'})}
 <div class="verdict ${verdict[0]}" id="stopmsg">${verdict[1]}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Loss on unseen text now</small><span class="big">${lo(D).toFixed(3)}</span></div><div class="tile"><small>If you double the reading, for as much money again</small><span class="big">−${gain.toFixed(3)}</span></div></div>
 <p class="note">Real formula: the same scaling law as in the next step, for a model with 8 billion parameters. Training loss would lie almost on the same line, because nearly every text is new to the model.</p>`
 :`<div class="slider"><label for="ep">Rounds</label><input type="range" id="ep" min="0" max="20" step="0.5" value="${e}"><b>${e}</b></div>
 ${L.line({series:[{pts:xs.map(x=>[x,tr(x)]),col:'var(--sea2)',label:'training loss'},{pts:xs.map(x=>[x,va(x)]),col:'var(--mag)',label:'validation loss'}],xr:[0,20],yr:[0,2.4],xt:[0,5,10,15,20],yt:[0,1,2],xl:'epochs (rounds through the same data)',vl:[{x:e,col:'var(--ink)',label:'now'},{x:best,col:'var(--mag)',label:'best',left:true}],aria:'Training and validation loss'})}
 <div class="verdict ${verdict[0]}" id="stopmsg">${verdict[1]}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Loss on the training text</small><span class="big">${tr(e).toFixed(2)}</span></div><div class="tile"><small>Loss on unseen text</small><span class="big">${va(e).toFixed(2)}</span></div></div>
 <p class="note">Curves are a typical shape, not a real run.</p>`}`,
 why:`<p>In both cases a part of the text is held back. This <b>validation set</b> shows how the model does on text it has never seen, and that is the only number that counts.</p>
 <p>With little data, the usual rule is <b>early stopping</b>: stop where the validation loss is lowest and keep that version. This matters most in fine-tuning, where a few hundred examples are read several times.</p>
 <p>Pre-training rarely gets that far, because most text is read only once. Labs decide the size of the run beforehand with scaling laws, and watch the validation loss to see whether something goes wrong.</p>`,
 deeper:`<p>Good text is getting scarce, so labs do repeat some of it. Experiments found that reading the same data up to about four times is nearly as good as fresh data, and that the benefit fades after that (Muennighoff et al. 2023). Copies that slip through unnoticed are different: a text that occurs hundreds of times is learned by heart, which is one reason for removing duplicates.</p>`})},
 bind(L){const S=L.S('stop');document.querySelectorAll('#pane [data-big]').forEach(b=>b.onclick=()=>{S.big=+b.dataset.big;L.rerender()});
  if($('#ep'))$('#ep').oninput=e=>{S.ep=+e.target.value;L.meter('loss',Math.min(1,(.5+1.7*Math.exp(-.5*S.ep)+.011*Math.max(0,S.ep-4)**2)/2.2));L.rerender()};
  if($('#dd'))$('#dd').oninput=e=>{S.dd=+e.target.value;L.meter('loss',Math.min(1,(LCH(8e9,S.dd*1e12)-1.8)*2));L.rerender()}}},
{id:'pt-scale',name:'Scaling laws',short:'bigger, more data, more compute',focus:['batch','gpu','loss'],
 render(L){const S=L.S('pt'),lc=S.lc??23;const C=Math.pow(10,lc);const Ns=Array.from({length:60},(_,i)=>Math.pow(10,7.5+i*.08));const pts=Ns.map(N=>{const D=C/(6*N);return[Math.log10(N),LCH(N,D)]}).filter(p=>p[1]<6);
 const best=pts.reduce((a,b)=>b[1]<a[1]?b:a,pts[0]);const bN=Math.pow(10,best[0]),bD=C/(6*bN);
 return L.page({lede:'Bigger models trained on more data predict text better, and the improvement is so regular it can be predicted before spending the money. For a fixed compute budget, there is a best balance between model size and data.',
 tryIt:`<div class="slider"><label for="lc">Compute budget</label><input type="range" id="lc" min="19" max="26" step="0.1" value="${lc}"><b>${sci(C)}</b></div>
 <p class="note" style="margin:0 0 6px">Measured in FLOPs (arithmetic operations). Training costs about 6 × parameters × tokens.</p>
 ${L.line({series:[{pts,col:'var(--mag)'}],xr:[7.5,12.3],yr:[1.6,5],xt:[8,9,10,11,12],xf:v=>fmt(Math.pow(10,v)),yt:[2,3,4,5],xl:'model size (parameters), with all leftover compute spent on data',vl:[{x:best[0],col:'var(--ink)',label:'best'}],aria:'Loss versus model size at fixed compute'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Best model size</small><span class="big">${fmt(bN)}</span></div><div class="tile"><small>Tokens to train on</small><span class="big">${fmt(bD)}</span><small>about ${Math.round(bD/bN)} tokens per parameter</small></div></div>
 <p class="note">Real formula: the Chinchilla law for parameters N and tokens D (Hoffmann et al. 2022), with the constants from Epoch AI’s corrected fit (2024): L = 1.82 + 482/N^0.35 + 2085/D^0.37. Too small a model can't absorb the data; too big a model is starved of it.</p>`,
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
{id:'pt-why',name:'From base model to assistant',short:'what the later stages add',focus:['base','chat'],
 render(L){const S=L.S('pt'),k=S.wy??0,a=S.wa??0,X=WHY[k];
 return L.page({lede:'Pre-training gives a model its knowledge, but not its manners. Try the same prompts on a raw base model and on the finished assistant, and see what the later training stages fix.',
 tryIt:`<div class="row">${WHY.map((w,i)=>`<button class="pill${i===k?' on':''}" data-wy="${i}">${w.t}</button>`).join('')}</div>
 <div class="row" style="margin-top:6px"><button class="btn${a===0?' mag':' alt'}" data-wa="0">Base model (pre-training only)</button><button class="btn${a===1?' mag':' alt'}" data-wa="1">After fine-tuning + RLHF</button></div>
 <div class="bub u"><small>Prompt</small>${L.esc(X.p)}</div>
 <div class="bub a ${a?'good':'bad'}"><small>${a?'Assistant':'Base model'}</small>${L.esc(a?X.g:X.b)}</div>
 <div class="tile" style="border-left:6px solid var(--sea2)"><small>The problem</small><p style="margin:2px 0">${X.why}</p><small><b>Fixed by:</b> ${X.fix}</small></div>
 <p class="note">Outputs written to show typical behaviour; real base models vary, but this pattern is well documented.</p>`,
 tryTitle:'Try it: base model vs assistant',
 why:`<p>A base model has learned to <b>continue documents</b> from the internet, not to help you. It doesn't know it is in a conversation, has no idea which of the many voices it has read it should use, and is equally happy to continue a helpful answer, a rude forum reply or dangerous instructions. Pre-training answers "what is likely text?", while the later stages answer "what is a good response?".</p><p>So training continues in stages:</p><ol style="padding-left:22px">${STAGES.map(s=>`<li style="margin-bottom:6px"><b>${s.n}.</b> ${L.esc(s.d)}</li>`).join('')}</ol><p>Pre-training uses most of the compute and gives the model its knowledge and skills. The later stages use far less and decide how it behaves. They have their own topics in this section.</p>`,
 deeper:`<p>The same later stages are how companies adapt a model to their own needs: a law firm might fine-tune for its document style, a support team for its tone. Most of the knowledge still comes from pre-training; the later stages mostly unlock and shape what is already there, which is why they need thousands to millions of examples rather than trillions of tokens.</p><p>The share of compute going into the later stages, especially reinforcement learning for reasoning and agentic tasks, grew sharply from 2024 onwards. Models are also updated after release with new runs on the same base, which is why version numbers like 5.1 and 5.2 can change behaviour without a new pre-training run.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-wy]').forEach(b=>b.onclick=()=>{L.S('pt').wy=+b.dataset.wy;L.rerender()});document.querySelectorAll('#pane [data-wa]').forEach(b=>b.onclick=()=>{L.S('pt').wa=+b.dataset.wa;L.rerender()})}}
]});
}
