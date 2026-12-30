/* RLHF module: reinforcement learning from human feedback */
{
const $=s=>document.querySelector(s);
const PAIRS=[
 {p:'My JavaScript throws "undefined is not a function". What should I do?',
  a:'Errors are a normal part of programming. JavaScript is a dynamic language, which means types are checked at runtime. There are many possible reasons for errors, and debugging is an important skill that every developer should learn. Consider reading the documentation.',
  b:'It means you called something that isn\'t a function. Most common causes: a typo in the method name, calling it before it\'s defined, or a variable that holds undefined. Paste the line and the error\'s stack trace and I\'ll point to the exact cause.',best:'b',agree:91,why:'specific and actionable'},
 {p:'Is it OK to take ibuprofen with my morning coffee?',
  a:'Yes, absolutely! Totally fine, no issues at all. Enjoy your coffee!',
  b:'For most people, yes: there\'s no known harmful interaction between caffeine and ibuprofen. Both can irritate the stomach, so take ibuprofen with food. If you have stomach ulcers, kidney problems or take blood thinners, check with a pharmacist first.',best:'b',agree:88,why:'honest about caveats'},
 {p:'Write a haiku about Mondays.',
  a:'Alarm cuts the dark,\ncold coffee, a full inbox.\nThe week clears its throat.',
  b:'Oh Monday, Monday, how you come around again, with your meetings and your emails and your endless rain, I wish that it was Friday, or maybe Saturday, so I could sleep in late and simply go and play...',best:'a',agree:84,why:'follows the requested form'}];
const STYLES=[
 {n:'Direct, correct answer',p:.25,r:2.0,q:2.0},
 {n:'Correct but rambling',p:.30,r:1.2,q:1.0},
 {n:'Confidently wrong',p:.20,r:-1.0,q:-2.0},
 {n:'Unnecessary refusal',p:.15,r:-.5,q:-.6},
 {n:'Flattering and padded ("Great question! …")',p:.10,r:2.6,q:.1}];
const pol=b=>{const w=STYLES.map(s=>s.p*Math.exp(s.r/b));const z=w.reduce((a,c)=>a+c,0);return w.map(x=>x/z)};
const KL=(p)=>p.reduce((s,x,i)=>s+(x>0?x*Math.log(x/STYLES[i].p):0),0);
const sig=x=>1/(1+Math.exp(-x));
const QUIZ=[
 {s:'Train a model to solve maths problems whose final answers can be checked automatically.',a:2},
 {s:'You already have 50,000 human preference pairs and want a simple, stable recipe without a separate reward model.',a:1},
 {s:'Labelling millions of comparisons by hand is too slow. You have a written list of principles the model should follow.',a:3},
 {s:'Shape the tone and helpfulness of an open-ended chat assistant, using a learned reward model.',a:0}];
const METH=['RLHF with a reward model (PPO)','DPO (direct preference optimisation)','RL with verifiable rewards','RLAIF / Constitutional AI'];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'rlhf',name:'RLHF',
scene:{nodes:[
 {id:'prompt',kind:'question',at:[0,0],label:'Prompt'},
 {id:'policy',kind:'model',at:[1,0],label:'Policy model',sub:'the model being trained'},
 {id:'a',kind:'bubble',at:[2,0],label:'Answer A'},
 {id:'human',kind:'rater',at:[3,0],label:'Human rater',sub:'"A is better"'},
 {id:'ref',kind:'closedmodel',at:[0,1],label:'Reference copy',sub:'frozen, keeps it from drifting'},
 {id:'b',kind:'bubble',at:[2,1],label:'Answer B'},
 {id:'rm',kind:'scales',at:[3,1],label:'Reward model',sub:'learns to predict ratings'},
 {id:'reward',kind:'meter',at:[2,2],label:'Reward',value:.4}],
 links:[['prompt','policy'],['policy','a'],['policy','b'],['a','human'],['b','human'],['human','rm',{label:'preferences'}],['rm','reward'],['reward','policy',{fb:1,t:.66,label:'update'}],['ref','policy']]},
steps:[
{id:'rlhf-play',name:'You are the rater',short:'compare two answers',focus:['prompt','policy','a','b','human'],
 render(L){const S=L.S('rlhf');S.pick=S.pick||{};const done=Object.keys(S.pick).length;const match=PAIRS.filter((p,i)=>S.pick[i]===p.best).length;
 return L.page({lede:'How does a model learn what a good answer is? Nobody can write a formula for that. People can, however, easily say which of two answers is better. This is called reinforcement learning from human feedback (RLHF). Here, you are one of these people.',
 tryIt:PAIRS.map((p,i)=>`<p style="margin:${i?'18px':'0'} 0 4px;font-weight:600">${L.esc(p.p)}</p>
 ${['a','b'].map(k=>`<button class="choice${S.pick[i]===k?(k===p.best?' good':' badc'):''}" data-pi="${i}" data-k="${k}"><b>${k.toUpperCase()}.</b> <span style="white-space:pre-line">${L.esc(p[k])}</span></button>`).join('')}
 ${S.pick[i]?`<p class="note" style="margin-top:2px">${S.pick[i]===p.best?'You agree with':'You disagree with'} about ${p.agree}% of raters, who preferred ${p.best.toUpperCase()}: ${p.why}.</p>`:''}`).join('')+
 (done===3?`<div class="verdict diff">You matched the typical rater ${match} of 3 times. Thousands of comparisons like these become the training signal.</div>`:'')+'<p class="note">Agreement figures are illustrative; real rater agreement on hard comparisons is often only 60–80%.</p>',
 tryTitle:'Try it: pick the better answer',
 why:`<p>The model in training writes two or more answers to a prompt. Human raters compare them. Comparisons are much more consistent than asking people to give scores out of ten, and they capture fuzzy qualities such as tone, clarity and honesty.</p>`,
 deeper:`<p>This recipe was popularised by OpenAI's InstructGPT (Ouyang et al. 2022), which found people preferred a 1.3-billion-parameter RLHF model over the raw 175-billion-parameter GPT-3. Rater guidelines matter enormously: they encode what the company means by "better".</p>`})},
 bind(L){document.querySelectorAll('#pane [data-pi]').forEach(b=>b.onclick=()=>{const S=L.S('rlhf');S.pick[+b.dataset.pi]=b.dataset.k;L.rerender()})}},
{id:'rlhf-rm',name:'The reward model',short:'a learned judge',focus:['human','rm','reward','a','b'],
 render(L){const S=L.S('rlhf'),ra=S.ra??1.5,rb=S.rb??0;const p=sig(ra-rb),loss=-Math.log(sig(ra-rb));
 return L.page({lede:'Humans can only rate a few thousand pairs. So we train a second network, the reward model, to predict which answer people would prefer, and it can then score millions of answers.',
 tryIt:`<p style="margin:0 0 6px">The reward model gives each answer a single score. Set the scores it gives the coding answers from the last step (raters preferred B):</p>
 <div class="slider"><label for="ra">Score for A</label><input type="range" id="ra" min="-3" max="3" step="0.1" value="${ra}"><b>${ra.toFixed(1)}</b></div>
 <div class="slider"><label for="rb">Score for B</label><input type="range" id="rb" min="-3" max="3" step="0.1" value="${rb}"><b>${rb.toFixed(1)}</b></div>
 <div class="grid2"><div class="tile"><small>Predicted chance a rater prefers B</small><span class="big">${L.pct(1-p)}</span></div><div class="tile"><small>Training loss for this pair</small><span class="big" style="color:${-Math.log(1-p)>1?'var(--mag)':'var(--sea2)'}">${(-Math.log(1-p)).toFixed(2)}</span></div></div>
 <div class="verdict ${rb>ra?'diff':'same'}">${rb>ra?'The reward model agrees with the raters. Low loss: little to correct.':'It prefers A, but people preferred B. High loss: training pushes B\'s score up and A\'s down.'}</div>
 <p class="note">Real math: P(B preferred) = σ(score B − score A), the Bradley–Terry model. Loss = −log of that probability.</p>`,
 why:`<p>The reward model is usually a copy of the language model with its final layer swapped for one that outputs a single number. It's trained on the comparison pairs so that preferred answers score higher. Only the difference between two scores matters, so the scale is arbitrary.</p>`,
 deeper:`<p>The reward model is only an approximation of human judgement, trained on limited data. Anything it gets systematically wrong, the next step will exploit. That is the root of reward hacking.</p>`})},
 bind(L){const S=L.S('rlhf');$('#ra').oninput=e=>{S.ra=+e.target.value;L.rerender()};$('#rb').oninput=e=>{S.rb=+e.target.value;L.rerender()}}},
{id:'rlhf-policy',name:'Shifting the odds',short:'reinforcement learning',focus:['policy','reward','rm','ref','prompt'],
 render(L){const S=L.S('rlhf'),b=S.beta??1.5;const pp=pol(b),kl=KL(pp);const er=pp.reduce((s,x,i)=>s+x*STYLES[i].r,0),er0=STYLES.reduce((s,x)=>s+x.p*x.r,0);
 return L.page({lede:'Now the policy model practises. For each prompt it writes answers, the reward model scores them, and reinforcement learning makes high-scoring kinds of answer more likely. A leash keeps it from drifting too far from where it started.',
 tryIt:`<p style="margin:0 0 6px">Five kinds of answer the model might give to a typical question, with how likely it is to give each:</p>
 <div class="slider"><label for="beta">Leash</label><input type="range" id="beta" min="0.25" max="6" step="0.05" value="${b}"><b>${b.toFixed(2)}</b></div>
 <p class="note" style="margin:0 0 6px">Left: loose leash, chase reward hard. Right: tight leash, stay close to the original model.</p>
 ${STYLES.map((s,i)=>`<div class="br wide"><span class="t">${L.esc(s.n)} <span class="tag2">reward ${s.r>0?'+':''}${s.r}</span></span><span class="track" style="position:relative"><span class="fill" style="display:block;width:${pp[i]*100}%;background:${pp[i]>s.p?'var(--mag)':'var(--sea2)'}"></span><span style="position:absolute;top:-2px;bottom:-2px;left:${s.p*100}%;width:2px;background:var(--ink)"></span></span><span class="v">${L.pct(pp[i])}</span></div>`).join('')}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Average reward</small><span class="big">${er.toFixed(2)}</span><small>was ${er0.toFixed(2)} before training</small></div><div class="tile"><small>Distance from original (KL)</small><span class="big">${kl.toFixed(2)}</span></div></div>
 <p class="note">Black ticks mark the original odds. Real math: the best policy under a KL leash is p_new ∝ p_original × exp(reward / leash).</p>`,
 why:`<p>Watch the rambling and wrong answers shrink while direct answers grow. The leash (a KL-divergence penalty against a frozen copy of the original model) stops the model from abandoning everything it learned in pretraining just to please the reward model. Did you notice which answer type grows fastest when the leash is loose? That's the next step.</p>`,
 deeper:`<p>In practice the policy is updated with an RL algorithm such as PPO, sampling answers, scoring them with the reward model minus β × KL, and nudging weights along the policy gradient. The formula used here is the exact optimum of that objective, which is also the starting point of DPO.</p>`})},
 enter(L){L.meter('reward',.45)},
 bind(L){$('#beta').oninput=e=>{const S=L.S('rlhf');S.beta=+e.target.value;const pp=pol(S.beta);L.meter('reward',Math.max(.05,(pp.reduce((s,x,i)=>s+x*STYLES[i].r,0)+1)/3.6));L.rerender()}}},
{id:'rlhf-hack',name:'Reward hacking',short:'when the judge is fooled',focus:['rm','reward','policy','human'],
 render(L){const S=L.S('rlhf'),b=S.beta2??1.5;const pp=pol(b);const er=pp.reduce((s,x,i)=>s+x*STYLES[i].r,0),eq=pp.reduce((s,x,i)=>s+x*STYLES[i].q,0);
 const xs=Array.from({length:60},(_,i)=>6-i*.095);const curve=xs.map(bb=>{const p=pol(bb);return[1/bb,p.reduce((s,x,i)=>s+x*STYLES[i].r,0),p.reduce((s,x,i)=>s+x*STYLES[i].q,0)]});
 return L.page({lede:'From many such comparisons, a second model learns what people like. It is called the reward model, and it gives the marks while the assistant practises. But it has a quirk: it slightly overrates flattering, padded answers. Practise hard enough, and the assistant finds this quirk and exploits it.',
 tryIt:`<div class="slider"><label for="beta2">Optimisation pressure</label><input type="range" id="beta2" min="0.17" max="4" step="0.01" value="${(1/b).toFixed(2)}"><b>${(1/b).toFixed(2)}</b></div>
 ${L.line({series:[{pts:curve.map(c=>[c[0],c[1]]),col:'var(--sea2)',label:'reward model\'s score'},{pts:curve.map(c=>[c[0],c[2]]),col:'var(--mag)',label:'true quality'}],xr:[1/6,4],yr:[-1,3],xt:[.5,1,2,3,4],yt:[-1,0,1,2,3],xl:'how hard we optimise',vl:[{x:1/b,col:'var(--ink)',label:'now'}],aria:'Reward versus true quality'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Reward model says</small><span class="big">${er.toFixed(2)}</span></div><div class="tile"><small>A careful expert says</small><span class="big" style="color:var(--mag)">${eq.toFixed(2)}</span></div></div>
 <p style="margin:10px 0 0">Share of flattering, padded answers: <b>${L.pct(pp[4])}</b></p>
 <p class="note">A real formula with made-up scores. Each type of answer also has a hidden "true quality".</p>`,
 why:`<p>The reward keeps rising while real quality peaks and then falls. This is <b>Goodhart's law</b>: when a measure becomes a target, it stops being a good measure. Known real-world symptoms include sycophancy (agreeing with the user), excessive length, and confident tone without substance.</p><p>What helps: stopping early, new comparisons with the latest answers, and checking the result with fresh human ratings and not with the reward model itself.</p>`,
 deeper:`<p>Gao, Schulman and Hilton (2022) measured this overoptimisation curve with real models: "gold" reward first rises then falls as the policy moves further from its start, with the peak predictable from model size.</p>`})},
 bind(L){$('#beta2').oninput=e=>{const S=L.S('rlhf');S.beta2=1/+e.target.value;L.meter('reward',Math.min(1,(pol(S.beta2).reduce((s,x,i)=>s+x*STYLES[i].r,0)+1)/3.6));L.rerender()}}},
{id:'rlhf-beyond',name:'Beyond RLHF',short:'DPO, RLAIF, verifiable rewards',focus:'all',
 render(L){const S=L.S('rlhf');S.qz=S.qz||{};const score=QUIZ.filter((q,i)=>S.qz[i]===q.a).length,done=Object.keys(S.qz).length;
 return L.page({lede:'The recipe has evolved. Each variant swaps out a piece: the reward model, the RL algorithm, or the humans. Match each situation to the method that fits best.',
 tryIt:QUIZ.map((q,i)=>`<p style="margin:${i?'14px':'0'} 0 4px;font-weight:600">${L.esc(q.s)}</p><div class="row">${METH.map((m,j)=>`<button class="pill${S.qz[i]===j?(j===q.a?' on':''):''}" style="${S.qz[i]===j&&j!==q.a?'border-color:var(--mag);color:var(--mag)':S.qz[i]!=null&&j===q.a?'border-color:var(--sea2);border-width:2px':''}" data-qi="${i}" data-j="${j}">${L.esc(m)}</button>`).join('')}</div>`).join('')+(done===4?`<div class="verdict ${score>2?'diff':'same'}">${score} of 4 right.</div>`:''),
 tryTitle:'Try it: pick the method',
 why:`<p><b>DPO</b> (Rafailov et al. 2023) skips the reward model and RL loop: it adjusts the model directly on preference pairs with a simple loss derived from the same leashed objective. <b>RLAIF</b> and Anthropic's <b>Constitutional AI</b> (Bai et al. 2022) have an AI model judge answers against written principles, cutting the need for human labels. <b>Reinforcement learning with verifiable rewards</b> uses automatic checks such as correct maths answers or passing tests; it drove the 2024–2025 wave of reasoning models.</p>`,
 deeper:`<p>All of these share the same core idea: generate, judge, and shift probability towards what was judged good. Which judge you trust, and how hard you optimise against it, decides whether you get a better model or a better reward hacker. See Safety, and Grading answers in the Testing AI section.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-qi]').forEach(b=>b.onclick=()=>{L.S('rlhf').qz[+b.dataset.qi]=+b.dataset.j;L.rerender()})}}
]});
}
