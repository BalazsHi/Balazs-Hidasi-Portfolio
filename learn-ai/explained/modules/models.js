/* Open vs closed models module (data as of Dec 21, 2026) */
{
const $=s=>document.querySelector(s);
const KINDS=[
 {n:'Closed (API only)',ex:'Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Neon',g:[1,0,0,0,0,0,0],d:'You rent access. The lab runs the model, updates it and sets the rules.'},
 {n:'Open weights, restricted licence',ex:'Kimi K3.1 Pro (commercial use restricted)',g:[1,1,1,1,0,0,0],d:'You can download the weights, but the licence limits how you may use them, often for large companies or commercial products.'},
 {n:'Open weights, permissive licence',ex:'DeepSeek V4.1 Flash (MIT), Inkling 2 Mini and Muse Glimmer 1.5 (Apache 2.0)',g:[1,1,1,1,1,0,0],d:'Download, modify and sell products on top, with almost no strings. The training data and recipe stay secret.'},
 {n:'Fully open',ex:'Ai2 Olmicro, and Ai2\'s OLMo family',g:[1,1,1,1,1,1,1],d:'Weights, training data, code and recipes are all published, so researchers can reproduce and study the whole thing.'}];
const GETS=['Use it through an API','Download the weights','Run it offline, on your own hardware','Fine-tune every weight','Build commercial products freely','See the training data','See the training code and recipe'];
const AA=[
 {n:'Claude Fable 5.2',lab:'Anthropic',s:62,o:0},{n:'GPT-6.3 Astra',lab:'OpenAI',s:61,o:0},{n:'Gemini 4 Neon',lab:'Google',s:59,o:0},
 {n:'Claude Opus 5.5',lab:'Anthropic',s:55,o:0},{n:'Gemini 4 Carbon',lab:'Google',s:55,o:0},{n:'GPT-6.2 Sol',lab:'OpenAI',s:54,o:0},
 {n:'Kimi K3.1 Pro',lab:'Moonshot AI',s:43,o:1},{n:'DeepSeek V4.1 Flash',lab:'DeepSeek',s:38,o:1},{n:'Mistral 5 Flash',lab:'Mistral',s:37,o:1},
 {n:'Amazon Ergo',lab:'Amazon',s:35,o:1},{n:'Muse Glimmer 1.5',lab:'Meta',s:31,o:1}];
const BENCH=[
 {n:'Terminal-Bench',m:'Real tasks in a Linux terminal: build, debug, configure. Graded by tests.',k:'agents, coding'},
 {n:'FrontierCode / SWE-style',m:'Fix real issues in real code repositories so that hidden tests pass.',k:'coding'},
 {n:'Humanity\'s Last Exam (HLE)',m:'Very hard expert questions across many fields, written to stump models.',k:'knowledge, reasoning'},
 {n:'FrontierPhysics',m:'Research-level physics problems.',k:'science reasoning'},
 {n:'OSWorld',m:'Use a real desktop computer (clicks, typing) to finish tasks.',k:'computer use'},
 {n:'AA-Omniscience',m:'Knowledge questions that reward saying "I don\'t know" over guessing.',k:'hallucination'},
 {n:'GDP-style office tasks',m:'Professional deliverables (spreadsheets, documents) judged against experts.',k:'real work'}];
const TB=[{n:'GPT-6.3 Astra',s:67.3,c:4.4,o:0},{n:'Claude Fable 5.2',s:65.8,c:49.98,o:0},{n:'GPT-6.2 Astra',s:64,o:0},{n:'Gemini 4 Hydrogen',s:57,o:0},{n:'MAI Code 2.1',s:54,o:0},{n:'Gemini 3.8 Flash',s:18.2,o:0}];
const PTS=[
 {n:'Claude Fable 5.2',s:62,p:40,o:0},{n:'Gemini 4 Neon',s:59,p:15,o:0},{n:'Gemini 4 Carbon',s:55,p:20,o:0,lb:1},{n:'GPT-6.2 Sol',s:54,p:10,o:0},
 {n:'Kimi K3.1 Pro',s:43,p:10,o:1},{n:'DeepSeek V4.1 Flash',s:38,p:1.2,o:1},{n:'Amazon Ergo',s:35,p:3,o:1}];
const TL=[
 {d:'Oct 13',n:'Gemini 4 Argon',t:'Google, closed. $4 / $20 per million tokens.'},
 {d:'Nov 9',n:'Claude Fable 5.2',t:'Anthropic, closed. 1M-token context, $8 / $40. Tops the Artificial Analysis index.'},
 {d:'Nov 18',n:'Gemini 4 Neon',t:'Google, closed. $3 / $15, third on the index at a fraction of the price.'},
 {d:'Nov 20',n:'Inkling 2 Mini',t:'Thinking Machines, open weights (Apache 2.0), 26.4B. Small enough for a good laptop.'},
 {d:'Dec 1',n:'Amazon Ergo',t:'Amazon, open weights. 1.1T total / 55B active parameters, also on Bedrock at $1 / $3.'},
 {d:'Dec 2',n:'GLM-5.4',t:'Z.ai, API first ($1.40 / $4.40); weights promised but not yet released.'},
 {d:'Dec 3',n:'Qwen4-35B-A3B',t:'Alibaba, open weights. A 35B mixture with only 3B active: fast and quickly among the most downloaded.'},
 {d:'Dec 11',n:'GPT-6.3 Astra',t:'OpenAI, closed. Leads Terminal-Bench 4.1 at 67.3%.'},
 {d:'Dec 18',n:'AA Intelligence Index v5.1',t:'New index version: 9 harder evaluations. Gap between best closed and best open model: 19 points.'}];
const TRENDS=[
 ['The gap is months, not years','Epoch AI estimates open models trail the best closed ones by about 4 months on average. On the hardest new tests the gap is larger and widening: 19 points on the AA index, and 5% vs 35% on FrontierPhysics.'],
 ['Chinese labs lead open weights','The top open-weight model changed hands 23 times between March and December 2026, across 15 models, all from Chinese labs (Moonshot, DeepSeek, Alibaba Qwen, Z.ai, MiniMax).'],
 ['Giants at the top, small models in use','The strongest open models are 2 to 3 trillion-parameter mixtures (Kimi K3.1 Pro, MiniMax M4), but 16 of the 20 most-downloaded families are 40B or smaller.'],
 ['Tiered closed line-ups','Each lab sells a ladder: a top model (Fable, Astra, Neon), a mid tier (Opus, Sol, Carbon) and cheap fast models (Hydrogen and Flash), plus some models kept for verified organisations only.'],
 ['A US open-weight push','Amazon Ergo, Thinking Machines\' Inkling, Nvidia Nemotron 4 and Ai2\'s fully open models answer the Chinese lead.'],
 ['Long context and agents everywhere','1M-token contexts are standard at the top, and benchmarks have shifted from quiz questions to multi-hour agent tasks.']];

const sbar=(r,mx,col,val)=>`<div><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><b>${r.n}</b><span>${val}</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${Math.max(1,r.s/mx*100)}%;border-radius:6px;background:var(${col})"></div></div>${r.lab?`<small style="color:var(--soft)">${r.lab}${r.o?' · open weights':' · closed'}</small>`:''}</div>`;
const scatter=(L,bud)=>{const w=400,h=240,pl=44,pr=14,pt=14,pb=36,lx0=0,lx1=Math.log10(60),y0=30,y1=65;
 const sx=p=>pl+(Math.log10(p)-lx0)/(lx1-lx0)*(w-pl-pr),sy=v=>pt+(1-(v-y0)/(y1-y0))*(h-pt-pb);
 const ok=PTS.filter(p=>p.p<=bud),best=ok.sort((a,b)=>b.s-a.s)[0];
 let s=`<svg class="svgc" viewBox="0 0 ${w} ${h}" role="img" aria-label="Intelligence index score versus output price">`;
 s+=`<rect x="${pl}" y="${pt}" width="${Math.max(0,sx(bud)-pl)}" height="${h-pt-pb}" fill="var(--sea2)" opacity=".1"/>`;
 s+=`<line x1="${pl}" y1="${h-pb}" x2="${w-pr}" y2="${h-pb}" stroke="currentColor" opacity=".3"/><line x1="${pl}" y1="${pt}" x2="${pl}" y2="${h-pb}" stroke="currentColor" opacity=".3"/>`;
 [1,3,10,30].forEach(v=>s+=`<text x="${sx(v)}" y="${h-pb+15}" font-size="12" text-anchor="middle" fill="currentColor" opacity=".75">$${v}</text>`);
 [30,40,50,60].forEach(v=>s+=`<text x="${pl-6}" y="${sy(v)+4}" font-size="12" text-anchor="end" fill="currentColor" opacity=".75">${v}</text>`);
 s+=`<text x="${(pl+w-pr)/2}" y="${h-3}" font-size="12" text-anchor="middle" fill="currentColor" opacity=".75">output price per million tokens (log scale)</text>`;
 s+=`<line x1="${sx(bud)}" x2="${sx(bud)}" y1="${pt}" y2="${h-pb}" stroke="var(--sea2)" stroke-dasharray="4 3"/>`;
 PTS.forEach(p=>{const b=best&&p.n===best.n,x=sx(p.p),y=sy(p.s),right=x<w-120;
  s+=`<circle cx="${x}" cy="${y}" r="${b?7:5}" fill="var(${p.o?'--sea2':'--mag'})" stroke="${b?'var(--ink)':'none'}" stroke-width="2" opacity="${p.p<=bud?1:.35}"/><text x="${p.lb?x:x+(right?9:-9)}" y="${p.lb?y+19:y+4}" font-size="11.5" text-anchor="${p.lb?'middle':right?'start':'end'}" fill="currentColor" ${b?'font-weight="700"':''} opacity="${p.p<=bud?.9:.45}">${L.esc(p.n)}</text>`});
 return {svg:s+'</svg>',best}};

const ERA=[
 {y:'2019',n:'GPT-2 (OpenAI)',p:'1.5 billion, dense',c:'1,024 tokens (a few pages)',d:'About 40 GB of web text',m:'Text in, text out',post:'None: it just continues text',use:'An autocomplete that writes plausible paragraphs',src:'OpenAI, 2019.'},
 {y:'2020',n:'GPT-3 (OpenAI)',p:'175 billion, dense',c:'2,048 tokens',d:'About 300 billion tokens',m:'Text in, text out',post:'None at first; learns tasks from examples in the prompt',use:'A few-shot learner you prompt with examples',src:'Brown et al., 2020.'},
 {y:'2023',n:'GPT-4 (OpenAI)',p:'Not disclosed',c:'8k to 32k tokens',d:'Not disclosed',m:'Text and images in, text out',post:'Instruction tuning and RLHF',use:'A chat assistant (ChatGPT) that follows instructions',src:'OpenAI GPT-4 technical report, 2023. From here on, closed labs stopped publishing size and data.'},
 {y:'2024',n:'Llama 3.1 405B (Meta, open weights)',p:'405 billion, dense',c:'128k tokens (a long book)',d:'15.6 trillion tokens, about 3.8×10²⁵ operations of compute',m:'Text in, text out',post:'SFT, preference tuning (DPO), safety tuning',use:'An assistant with tool use, matching the closed frontier of a year earlier',src:'Meta, Llama 3 paper, 2024.'},
 {y:'2026',n:'Frontier class (Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Neon; open: Kimi K3.1 Pro)',p:'Closed: not disclosed. Open frontier: about 1 to 3 trillion, mixture of experts with tens of billions active',c:'Up to about 1 million tokens',d:'Tens of trillions of tokens of text, code, images, audio and video, plus synthetic data',m:'Text, images, audio and video in; text, code, images and speech out (varies by model)',post:'SFT, RLHF, and heavy reinforcement learning on checkable tasks; adjustable reasoning effort',use:'A reasoning agent that uses tools and works on tasks for hours',src:'Lab announcements and open-model reports, Dec 2026.'}];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'models',name:'Frontier & open models',
scene:{nodes:[
 {id:'lab',kind:'closedmodel',at:[0,0],label:'Closed model',sub:'stays in the lab'},
 {id:'api',kind:'plug',at:[1,0],label:'API',sub:'pay per token'},
 {id:'you',kind:'person',at:[2,0],label:'You'},
 {id:'bench',kind:'meter',at:[3,0],label:'Benchmarks',sub:'compare before you choose',value:.62},
 {id:'olab',kind:'model',at:[0,1],label:'Open-weight model',sub:'published by its lab'},
 {id:'weights',kind:'download',at:[1,1],label:'Weights file',sub:'download, run anywhere'},
 {id:'server',kind:'racks',at:[2,1],label:'Your hardware'},
 {id:'ft',kind:'adapter',at:[3,1],label:'Your fine-tune'}],
 links:[['lab','api'],['api','you'],['olab','weights'],['weights','server'],['server','ft'],['you','server'],['you','bench']]},
steps:[
{id:'md-inside',name:'Inside a frontier model',short:'from GPT-2 to 2026',focus:['lab','olab','bench'],
 render(L){const S=L.S('md'),e=S.era??4,E=ERA[e];
 return L.page({lede:'The Transformer in the first tab is the same core idea as today\'s frontier models. What changed is almost everything around it. Slide through seven years of milestones.',
 tryIt:`<div class="slider"><label for="era">Year</label><input type="range" id="era" min="0" max="${ERA.length-1}" step="1" value="${e}"><b>${E.y}</b></div>
 <div class="tile" style="border-left:5px solid var(--sea2)"><small>${E.y}</small><b style="font-size:18px">${E.n}</b></div>
 <div style="display:grid;gap:5px;margin-top:8px">${[['Parameters',E.p],['Context window',E.c],['Training data',E.d],['Inputs and outputs',E.m],['After pretraining',E.post],['Works as',E.use]].map(([a,b])=>`<div style="display:grid;grid-template-columns:9.5em minmax(0,1fr);gap:8px;font-size:15px;border-bottom:1px solid var(--line);padding:4px 0"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
 <p class="note">${E.src}</p>`,
 tryTitle:'Try it: slide through the years',
 why:`<p>A 2026 frontier model is, roughly: a Transformer (Transformers) that is a huge <b>mixture of experts</b> and trained on tens of trillions of tokens of text, code, images, audio and video (Pre-training); post-trained with fine-tuning, RLHF and large-scale RL with checkable rewards so it <b>reasons</b> before answering (Training &amp; improving models, Reasoning models); given tools, memory and a harness so it can act as an <b>agent</b> for hours (Building with AI); and tested, red-teamed and safeguarded before release (Trust &amp; safety). The closed labs no longer publish sizes or data, so open models and research papers are the best window.</p>`,
 deeper:`<p>Multimodal training practice varies and is only partly disclosed. Google's Gemini was trained jointly on text, images, audio and video from the start. Many others add vision later: Moonshot's Kimi K2.5 trained its vision encoder first, then ran joint text-and-vision pretraining on about 15 trillion tokens, starting from a nearly finished text model. Alibaba's Qwen Omni models train text, audio, image and video together after an encoder-alignment stage. Some strong open models, such as DeepSeek's, remain mainly text. OpenAI and Anthropic have not published how their current models mix modalities.</p>`})},
 bind(L){$('#era').oninput=e=>{L.S('md').era=+e.target.value;L.rerender()}}},
{id:'md-play',name:'What do you actually get?',short:'"open" comes in degrees',focus:['lab','api','olab','weights','server'],
 render(L){const S=L.S('md'),k=S.k??0,K=KINDS[k];
 return L.page({lede:'"Open" and "closed" are not two boxes but a spectrum. Slide from fully closed to fully open and see what you are allowed to do at each point.',
 tryIt:`<div class="slider"><label for="k">Openness</label><input type="range" id="k" min="0" max="3" step="1" value="${k}"><b>${k+1} / 4</b></div>
 <div class="tile" style="border-left:5px solid var(${k?'--sea2':'--mag'})"><b style="font-size:18px">${K.n}</b><p style="margin:6px 0">${K.d}</p><small>Examples: ${K.ex}</small></div>
 <div style="display:grid;gap:5px;margin-top:10px">${GETS.map((g,i)=>`<div style="display:flex;gap:8px;align-items:center"><span class="tag2 ${K.g[i]?'ok':'no'}" style="min-width:2.6em;text-align:center">${K.g[i]?'yes':'no'}</span><span>${g}</span></div>`).join('')}</div>`,
 tryTitle:'Try it: slide the openness',
 why:`<p>A model is just a big file of numbers (the weights) plus code to run it. <b>Closed</b> labs keep the file and sell access: you get the strongest models with no hardware, but you depend on their prices, rules and update schedule. <b>Open-weight</b> labs publish the file: you can run it privately, fine-tune it fully and never lose access, but you supply the hardware and the safety measures.</p>`,
 deeper:`<p>"Open source" strictly means you could rebuild the thing from source. For models that would mean the training data and code, which few releases include, so "open weights" is the more accurate term. Licences matter: read them before building a product, as some ban use above a user count or in certain fields.</p>`})},
 bind(L){$('#k').oninput=e=>{L.S('md').k=+e.target.value;L.rerender()}}},
{id:'md-leader',name:'Who is ahead?',short:'the leaderboard, Dec 2026',focus:['bench','lab','olab'],
 render(L){const S=L.S('md'),f=S.f||'all';const rows=AA.filter(r=>f==='all'||(f==='open')===!!r.o);
 return L.page({lede:'Artificial Analysis combines 9 hard evaluations (coding, agents, science, knowledge, office work) into one Intelligence Index. Here are the leaders as of December 18, 2026.',
 tryIt:`<div class="row">${[['all','All'],['closed','Closed'],['open','Open weights']].map(([k,t])=>`<button class="pill${f===k?' on':''}" data-f="${k}">${t}</button>`).join('')}</div>
 <div style="display:grid;gap:8px;margin-top:8px">${rows.map(r=>sbar(r,65,r.o?'--sea2':'--mag',r.s)).join('')}</div>
 <div class="stats"><div><b>62</b>best closed</div><div><b>43</b>best open weights</div><div><b>19 pts</b>gap, and widening</div></div>
 <p class="note">Artificial Analysis Intelligence Index v5.1 (Dec 18, 2026), each model at its highest reasoning setting. Selected models; scores from different index versions are not comparable.</p>`,
 tryTitle:'Try it: filter the leaderboard',
 why:`<p>The top is a three-way race between Anthropic, OpenAI and Google, separated by a few points. The best open-weight model, Moonshot's Kimi K3.1 Pro, scores about where the closed frontier was a few months ago. Among models with permissive licences, DeepSeek V4.1 Flash (MIT) leads.</p>`,
 deeper:`<p>Other leaderboards (Vals Index, LMArena human votes, Epoch AI's capability index) rank in a similar but not identical order. On the Vals Index the top open models are almost tied: MiniMax-M4 61.9%, DeepSeek V4.1 Flash 61.5%, Kimi K3.1 Pro 61.2%. Always check which version and settings a number comes from.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-f]').forEach(b=>b.onclick=()=>{L.S('md').f=b.dataset.f;L.rerender()})}},
{id:'md-bench',name:'Reading benchmarks',short:'what the numbers measure',focus:['bench','you'],
 render(L){const S=L.S('md'),b=S.b??0,v=S.tv||'score';
 return L.page({lede:'Here is one real benchmark result: Terminal-Bench 4.1, where agents do real tasks in a Linux terminal and hidden tests decide pass or fail. Now look at the cost per task too.',
 tryIt:`<div class="row"><button class="pill${v==='score'?' on':''}" data-tv="score">Tasks solved</button><button class="pill${v==='cost'?' on':''}" data-tv="cost">Cost per task</button></div>
 <div style="display:grid;gap:8px;margin-top:8px">${v==='score'?TB.map(r=>sbar(r,100,'--mag',r.s+'%')).join(''):TB.filter(r=>r.c).map(r=>sbar({n:r.n,s:r.c},50,'--brown','$'+r.c.toFixed(2))).join('')}</div>
 ${v==='cost'?'<div class="verdict diff">Almost the same score, but one run costs about 11× more. The more expensive model spends far more tokens thinking and checking its work.</div>':''}
 <p style="margin:14px 0 6px;font-weight:600">What popular benchmarks test (tap one)</p>
 <div class="row">${BENCH.map((x,i)=>`<button class="pill${i===b?' on':''}" data-bn="${i}">${L.esc(x.n)}</button>`).join('')}</div>
 <div class="tile" style="margin-top:6px"><b>${L.esc(BENCH[b].n)}</b><small>${BENCH[b].k}</small><p style="margin:4px 0 0">${BENCH[b].m}</p></div>
 <p class="note">Terminal-Bench 4.1 results and costs from Artificial Analysis, Dec 2026. Selected models.</p>`,
 tryTitle:'Try it: score vs cost',
 why:`<p>A benchmark is a fixed set of tasks with an automatic grader. It is the cheapest way to compare models, but every number has caveats: the harness and settings used, how many tries were allowed, whether the test leaked into training data (see Validation), and the price paid to get there.</p>`,
 deeper:`<p>Labs report their own numbers at launch (for example, Anthropic reports Fable 5.2 at 69.9% on FrontierSWE v2 and 89.3% on OSWorld 2.1). Independent re-runs by Artificial Analysis, Epoch AI or Vals often differ. The best benchmark for you is a small test set built from your own tasks.</p>`})},
 bind(L){const S=L.S('md');document.querySelectorAll('#pane [data-tv]').forEach(x=>x.onclick=()=>{S.tv=x.dataset.tv;L.rerender()});document.querySelectorAll('#pane [data-bn]').forEach(x=>x.onclick=()=>{S.b=+x.dataset.bn;L.rerender()})}},
{id:'md-cost',name:'Price vs performance',short:'best model for your budget',focus:['bench','api','weights','server'],
 render(L){const S=L.S('md'),bud=S.bud??12;const r=scatter(L,bud);
 return L.page({lede:'Smarter models cost more, but not in a straight line. Set the most you will pay per million output tokens and see which model gives you the most for it.',
 tryIt:`<div class="slider"><label for="bud">Budget, output price</label><input type="range" id="bud" min="1" max="50" step="0.5" value="${bud}"><b>$${bud}</b></div>
 ${r.svg}
 <div class="verdict ${r.best?'same':'diff'}">${r.best?`Best within $${bud}: <b>${r.best.n}</b>, scoring ${r.best.s} at $${r.best.p} per million output tokens.`:'Nothing in this set is that cheap.'}</div>
 <p class="note">Pink: closed. Blue: open weights. Scores: AA Intelligence Index v5.1; prices: list output prices, Dec 2026.</p>`,
 tryTitle:'Try it: set your budget',
 why:`<p>Open-weight models win on price because anyone can host them, so hosts compete. A full run of the AA index cost about $0.97 with DeepSeek V4.1 Flash versus $4.59 with Kimi K3.1 Pro, and far more with frontier closed models. For many everyday tasks a cheaper model is good enough, which is why companies route requests between models.</p>`,
 deeper:`<p>The same open model is not the same everywhere. Artificial Analysis measured DeepSeek V4.1 Flash across 24 endpoints from 19 providers and found a 34× spread in cost, and 24 of 103 hosted open-model endpoints scored clearly below the lab's own setup (because of quantisation, bugs or different settings). Test the host, not just the model.</p>`})},
 bind(L){$('#bud').oninput=e=>{L.S('md').bud=+e.target.value;L.rerender()}}},
{id:'md-trends',name:'Trends right now',short:'as of Dec 21, 2026',focus:['lab','olab','bench','server'],
 render(L){const S=L.S('md'),t=S.t??TL.length-1;
 return L.page({lede:'The field moves monthly. Tap through the last ten weeks of notable releases, then read the big trends behind them.',
 tryIt:`<div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px">${TL.map((x,i)=>`<button class="pill${i===t?' on':''}" data-t="${i}" style="white-space:nowrap">${x.d}</button>`).join('')}</div>
 <div class="tile" style="margin-top:6px"><small>2026 · ${TL[t].d}</small><b style="font-size:18px">${L.esc(TL[t].n)}</b><p style="margin:4px 0 0">${L.esc(TL[t].t)}</p></div>
 <div class="grid2" style="margin-top:12px">${TRENDS.map(([a,b])=>`<div class="tile"><b>${a}</b><small>${b}</small></div>`).join('')}</div>
 <p class="note">Sources: Artificial Analysis, Epoch AI, BenchLM, Vals AI and lab announcements, Oct to Dec 2026. This snapshot will date quickly.</p>`,
 tryTitle:'Try it: the last ten weeks',
 why:`<p>Choosing a model is now less about "which is smartest" and more about fit: the frontier closed models for the hardest agent and reasoning work, cheap tiers for volume, and open weights when you need privacy, control, customisation or a fixed cost. The ranking will have changed again within months, so build your product so you can swap models.</p>`,
 deeper:`<p>Watch for: weights that are promised but not yet released (GLM-5.4, MiniMax M4), restricted-access models such as Claude Mythos 5.2 for verified organisations only, and licence changes. Policy matters too: export controls on chips and safety rules for open releases shape what gets published.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-t]').forEach(b=>b.onclick=()=>{L.S('md').t=+b.dataset.t;L.rerender()})}}
]});
}
