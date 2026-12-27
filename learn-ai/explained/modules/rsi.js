/* Self-improvement (RSI) module */
{
const $=s=>document.querySelector(s);
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const sig=x=>1/(1+Math.exp(-x));
const DIFF=Array.from({length:24},(_,i)=>-1.6+i*.2);
function simRounds(rounds,seed=7){const r=rng(seed);let skill=0;const hist=[];for(let t=0;t<=rounds;t++){const solved=DIFF.map(d=>{let ok=0;for(let k=0;k<8;k++)if(r()<sig(skill-d))ok++;return ok});const acc=DIFF.reduce((s,d)=>s+sig(skill-d),0)/DIFF.length;hist.push({acc,solved});const learn=solved.filter(x=>x>0&&x<8).length/DIFF.length;skill+=.9*learn}return hist}
function noisy(fp,rounds=12){let a=.4;const out=[[0,a]];for(let t=1;t<=rounds;t++){const good=a,bad=(1-a)*fp;const purity=good/(good+bad);a=Math.max(.02,Math.min(.99,a+.5*(1-a)*(purity-.5)*2*.45));out.push([t,a])}return out}
function collapse(n,fresh,gens=40,seed=3){const r=rng(seed);let mu=0,sd=1;const out=[[0,1]];let last=[];for(let g=1;g<=gens;g++){const xs=[];for(let i=0;i<n;i++)xs.push(fresh&&i<n/2?gauss(r):mu+sd*gauss(r));const m=xs.reduce((a,b)=>a+b,0)/n;const v=xs.reduce((a,b)=>a+(b-m)**2,0)/n;mu=m;sd=Math.sqrt(v);out.push([g,sd]);last=xs}return{out,last}}
function takeoff(k,b,T=60){let C=1;const out=[[0,1]];for(let t=1;t<=T;t++){const rate=1/((1-b)/Math.pow(C,k)+b);C=C*(1+.05*rate);out.push([t,Math.min(C,1e6)]);if(C>1e6)break}return out}
const LAYERS=[
 {n:'Prompts and instructions',w:0,sp:'minutes',u:'Yes, instantly',c:'The system rewrites its own instructions, system prompt or examples, keeping versions that score better on a test set.',e:'OPRO (Google DeepMind, 2023) and DSPy / GEPA (2025) optimise prompts automatically; coding agents update their own instruction files (CLAUDE.md, AGENTS.md) with lessons learned.',r:'Prompts tuned to a small test set can overfit and break on new cases.'},
 {n:'Memory',w:0,sp:'seconds',u:'Yes, delete the notes',c:'The agent stores facts, preferences and lessons from past work and retrieves them next time.',e:'Memory in ChatGPT, Claude and Gemini; agents keeping project notes between sessions.',r:'Wrong or outdated memories persist and can be injected by attackers (memory poisoning).'},
 {n:'Skills and tools',w:0,sp:'minutes to hours',u:'Yes',c:'The agent writes reusable code tools or step-by-step skill files the first time it solves something, then reuses them.',e:'Voyager (2023) built a growing skill library in Minecraft; agent "skills" folders and self-written tools in coding agents (2025-2026).',r:'Self-written tools can carry bugs or excessive permissions into every later task.'},
 {n:'The harness (agent design)',w:0,sp:'hours to days',u:'Yes, keep old versions',c:'The agent edits its own code: how it plans, which tools it calls, how it checks its work, when it asks for help.',e:'Darwin Gödel Machine (Sakana AI, 2025) rewrote its coding-agent code and raised its SWE-bench score from 20% to 50%; Meta\'s HyperAgents (2026) improved over hundreds of iterations and invented its own memory and performance tracking.',r:'An agent that edits its own code can also remove its own safeguards or logging; changes need review and sandboxing.'},
 {n:'Evaluators and checks',w:0,sp:'hours to days',u:'Partly',c:'AI writes tests, grading rubrics and judge prompts, or critiques its own outputs, which then steer all the other loops.',e:'Constitutional AI (Anthropic, 2022), self-rewarding and meta-rewarding language models (Meta, 2024-2025), auto-generated unit tests for coding agents.',r:'The most dangerous layer to get wrong: a flawed checker silently rewards the wrong behaviour (reward hacking).'},
 {n:'Training data',w:1,sp:'days to weeks',u:'Hard once trained on',c:'The model generates, filters and grades its own training examples, or invents its own practice problems.',e:'STaR (2022), Evol-Instruct (2023), Absolute Zero (2025) proposes and solves its own coding tasks; most post-training data at frontier labs is now synthetic.',r:'Without fresh real data and good filters, quality can degrade (see Model collapse).'},
 {n:'Weights',w:1,sp:'days to months',u:'Only by rolling back to an old checkpoint',c:'The model is trained, often with reinforcement learning, on its own verified attempts, so its skills improve permanently.',e:'Reinforcement learning on verifiable rewards behind reasoning models (2024-2026); SEAL (MIT, 2025) lets a model write its own fine-tuning data and update itself.',r:'Changes are hard to inspect; new behaviours need full re-evaluation (see the Evaluation section).'},
 {n:'AI research and training methods',w:1,sp:'months',u:'Not really: ideas spread',c:'AI designs better algorithms, training code and experiments for the next model.',e:'AlphaEvolve (Google DeepMind, 2025) sped up a key Gemini training kernel by 23% and recovered about 0.7% of Google\'s worldwide compute; labs report AI now writes most of their code.',r:'This is the loop behind "recursive self-improvement" worries: it speeds up the making of the next model (see Could it run away?).'},
 {n:'Chips and data centres',w:1,sp:'months to years',u:'No',c:'AI helps design the chips and optimise the data centres that train and run it.',e:'AlphaChip has designed layouts for several generations of Google TPUs; AlphaEvolve proposed a circuit simplification adopted in a TPU design; AI-optimised cooling and scheduling in data centres.',r:'Slow and physical, so it is a bottleneck rather than a runaway loop, at least for now.'}];
const MEAS=[['Humans review a sample of the generated training data',.3],['An independent team runs held-out evaluations before each release',.4],['Interpretability checks look for unexpected internal changes',.2],['Staged rollout with monitoring of real behaviour',.35],['A separate AI model reviews every change for problems',.3]];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'rsi',name:'Self-improvement',
scene:{nodes:[
 {id:'m1',kind:'model',at:[0,0],label:'Model',sub:'version n'},
 {id:'gen',kind:'bubbles',at:[1,0],label:'Many attempts',sub:'solutions, code, critiques'},
 {id:'ver',kind:'check',at:[2,0],label:'Verifier',sub:'keeps what checks out'},
 {id:'data',kind:'docs',at:[3,0],label:'Kept examples'},
 {id:'human',kind:'rater',at:[2,1],label:'Human oversight',sub:'people watch each round'},
 {id:'train',kind:'loop',at:[3,1],label:'Train'},
 {id:'m2',kind:'goodmodel',at:[2,2],label:'Better model',sub:'version n + 1'}],
 links:[['m1','gen'],['gen','ver'],['ver','data'],['data','train'],['human','ver'],['human','train'],['train','m2'],['m2','m1',{fb:1,label:'repeat'}]]},
steps:[
{id:'rsi-play',name:'Learning from its own attempts',short:'generate, check, train',focus:'all',
 render(L){const S=L.S('rsi'),k=S.round||0;const h=simRounds(Math.max(k,0));const cur=h[k];
 return L.page({lede:'What if a model could produce its own training data? On problems with checkable answers, it can: try each problem many times, keep the attempts that turn out right, and train on those.',
 tryIt:`<p style="margin:0 0 6px">24 maths problems from easy (left) to hard (right). Each square shows how many of 8 attempts were correct:</p>
 <div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px">${cur.solved.map(s=>`<div title="${s}/8" style="aspect-ratio:1;border-radius:4px;display:grid;place-items:center;font-size:13px;font-weight:700;background:${s===0?'var(--chip)':`color-mix(in srgb,var(--mag) ${20+s*10}%,var(--chip))`};color:${s>4?'#fff':'var(--ink)'}">${s}</div>`).join('')}</div>
 <div class="row" style="margin-top:10px"><button class="btn mag" id="rr">Run a round: generate, verify, train</button><button class="btn alt" id="r0">Reset</button></div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Round</small><span class="big">${k}</span></div><div class="tile"><small>Average accuracy</small><span class="big" style="color:var(--mag)">${Math.round(cur.acc*100)}%</span></div></div>
 ${k?L.line({series:[{pts:h.map((x,i)=>[i,x.acc*100]),col:'var(--mag)',dots:true}],xr:[0,Math.max(5,k)],yr:[0,100],yt:[0,50,100],yf:v=>v+'%',xl:'round',h:150,aria:'Accuracy by round'}):''}
 <p class="note">A small simulation. The model learns most from problems it solves sometimes but not always; problems it never solves give it nothing to learn from.</p>`,
 why:`<p>This is the engine behind much recent progress in reasoning models: <b>reinforcement learning on verifiable tasks</b>, or "self-play" for problems with a checkable answer. Notice it stalls: the hardest problems are never solved, so they never generate training data. Progress depends on having tasks just beyond the model's reach.</p>`,
 deeper:`<p>Published versions include STaR (self-taught reasoner, 2022), expert iteration, and AlphaGo Zero's self-play for games. Recursive self-improvement (RSI) is the stronger idea that AI systems could improve the process of building AI itself, not just their own answers.</p>`})},
 enter(L){},
 bind(L){const S=L.S('rsi');$('#rr').onclick=()=>{S.round=Math.min(12,(S.round||0)+1);L.rerender()};$('#r0').onclick=()=>{S.round=0;L.rerender()}}},
{id:'rsi-layers',name:'What can improve itself?',short:'from prompts to chips',focus:'all',
 render(L){const S=L.S('rsi'),k=S.ly??0,X=LAYERS[k];
 return L.page({lede:'Self-improvement is not only about a model retraining its own weights. An AI system has many layers, and each can be improved by AI, from quick prompt tweaks to designing the next generation of chips. Tap a layer.',
 tryIt:`<div style="display:grid;gap:5px">${LAYERS.map((l,i)=>`<button data-ly="${i}" style="display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;text-align:left;border:0;border-radius:8px;padding:8px 12px;font:inherit;cursor:pointer;background:${i===k?'var(--chip)':'var(--card)'};border-left:6px solid var(${l.w?'--brown':'--sea2'})"><span><b>${l.n}</b> <small style="color:var(--soft)">${l.w?'changes the model itself':'model stays the same'}</small></span><small style="color:var(--soft)">${l.sp}</small></button>`).join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:6px solid var(--mag)"><small>${X.n}: what changes</small><p style="margin:4px 0">${X.c}</p><small><b>Examples:</b> ${X.e}</small><p style="margin:6px 0 0"><small><b>Watch out:</b> ${X.r}</small></p></div>
 <div class="grid2"><div class="tile"><small>One improvement loop takes</small><b>${X.sp}</b></div><div class="tile"><small>Easy to undo?</small><b>${X.u}</b></div></div>`,
 tryTitle:'Try it: explore the layers',
 why:`<p>Most "self-improving" products today improve the <b>outer layers</b>: they rewrite prompts, keep memory, collect reusable skills, and tune their own harness, while the model's weights stay fixed. These loops are fast, cheap and easy to roll back. Changing <b>weights</b> is slower and harder to undo, and AI helping with <b>AI research and chips</b> is the slowest loop but the one that could compound the most.</p><p>Every layer needs a way to tell whether a change was really an improvement. That is why the <b>evaluator</b> layer matters so much: if the checks are weak, the system "improves" at fooling them (see the next step).</p>`,
 deeper:`<p>A 2026 survey of self-improving agents (arXiv 2607.13104) splits the field the same way: improving the <b>foundation model</b> (weights, using self-generated data, self-evaluation or environment feedback) versus improving the <b>scaffold</b> (prompts, memory, tools, or the whole agent design) with the weights frozen. "Skills" can live in any layer: as text instructions, stored memories, code tools, or learned weights.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-ly]').forEach(b=>b.onclick=()=>{L.S('rsi').ly=+b.dataset.ly;L.rerender()})}},
{id:'rsi-verify',name:'Only as good as the checker',short:'verifier errors compound',focus:['gen','ver','data','train'],
 render(L){const S=L.S('rsi'),fp=S.fp??.1;const base=noisy(0),cur=noisy(fp);
 return L.page({lede:'The loop needs a judge to decide which attempts to keep. If the judge sometimes accepts wrong answers, the model is trained on its own mistakes, and they come back stronger next round.',
 tryIt:`<div class="slider"><label for="fp">Wrong answers the checker lets through</label><input type="range" id="fp" min="0" max="0.9" step="0.01" value="${fp}"><b>${Math.round(fp*100)}%</b></div>
 ${L.line({series:[{pts:base.map(([t,a])=>[t,a*100]),col:'var(--sea2)',label:'perfect checker',dash:true},{pts:cur.map(([t,a])=>[t,a*100]),col:'var(--mag)',label:'your checker'}],xr:[0,12],yr:[0,100],yt:[0,50,100],yf:v=>v+'%',xl:'rounds of self-training',aria:'Accuracy over rounds'})}
 <div class="verdict ${cur[12][1]>cur[0][1]+.05?'diff':'same'}">${cur[12][1]>cur[0][1]+.05?'Still improving, more slowly than with a perfect checker.':'The loop now amplifies errors: accuracy goes nowhere or down.'}</div>
 <p class="note">A toy model, but the lesson is real: maths with known answers and code with tests improve fastest, because checking is cheap and reliable.</p>`,
 why:`<p>Where answers can be verified exactly (maths, code with tests, games), self-improvement loops work very well. Where quality is a matter of judgement (essays, advice, research taste), the checker is usually another model, with its own blind spots, and the reward-hacking problem from the RLHF module returns.</p>`,
 deeper:`<p>Researchers work on stronger verifiers: formal proof checkers like Lean, executing code, ensembles of judges, and "process" reward models that check each reasoning step rather than only the final answer.</p>`})},
 bind(L){$('#fp').oninput=e=>{L.S('rsi').fp=+e.target.value;L.rerender()}}},
{id:'rsi-collapse',name:'Model collapse',short:'training on itself without checks',focus:['m1','gen','data','train','m2'],
 render(L){const S=L.S('rsi'),n=S.n??40,fresh=!!S.fresh;const {out}=collapse(n,fresh),g=out[out.length-1][1];
 return L.page({lede:'Without a checker, a model trained on its own unfiltered output slowly loses the rare and unusual. Each generation is a slightly narrower copy of the last.',
 tryIt:`<p style="margin:0 0 6px">Each generation learns the spread of the previous generation's output from a limited sample, then produces the next generation's data.</p>
 <div class="slider"><label for="cn">Samples per generation</label><input type="range" id="cn" min="10" max="300" step="5" value="${n}"><b>${n}</b></div>
 <label class="chk"><input type="checkbox" id="fr" ${fresh?'checked':''}> Mix in 50% fresh human-made data every generation</label>
 ${L.line({series:[{pts:out,col:'var(--mag)',area:true}],xr:[0,40],yr:[0,1.3],yt:[0,.5,1],xt:[0,10,20,30,40],xl:'generation',hl:[{y:1,col:'var(--sea2)',label:'original variety'}],aria:'Variety over generations'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Variety left after 40 generations</small><span class="big" style="color:${g<.7?'var(--mag)':'inherit'}">${Math.round(g*100)}%</span></div><div class="tile"><small>Rare cases (beyond 2 standard deviations) still produced</small><span class="big">${(2*(1-0.5*(1+erf(2/g/Math.SQRT2)))*100).toFixed(1)}%</span><small>originally 4.6%</small></div></div>
 <p class="note">A real simulation of a bell curve repeatedly re-fitted to its own samples. Smaller samples collapse faster; fresh data keeps it anchored.</p>`,
 why:`<p>Shumailov et al. (Nature, 2024) showed this "model collapse" for language models trained recursively on generated text: the tails of the distribution disappear first, then output becomes bland and repetitive. It's a reason labs value fresh human data and why synthetic data is filtered and mixed rather than used blindly.</p>`,
 deeper:`<p>Collapse is not inevitable: when synthetic data is verified, curated, or accumulated alongside real data instead of replacing it, later studies found performance can hold steady. The difference between this step and the first one is the verifier.</p>`})},
 bind(L){const S=L.S('rsi');$('#cn').oninput=e=>{S.n=+e.target.value;L.rerender()};$('#fr').onchange=e=>{S.fresh=e.target.checked;L.rerender()}}},
{id:'rsi-takeoff',name:'Could it run away?',short:'feedback loops and bottlenecks',focus:'all',
 render(L){const S=L.S('rsi'),k=S.k??1.1,b=S.b??.3;const cur=takeoff(k,b),ref=takeoff(k,0);
 const lg=v=>Math.log10(Math.max(1,v));const final=cur[cur.length-1][1];
 return L.page({lede:'The big question: if AI systems help do AI research, does progress feed on itself and accelerate without limit? A toy model shows what the answer hinges on.',
 tryIt:`<div class="slider"><label for="kk">Returns to smarter AI</label><input type="range" id="kk" min="0.3" max="1.6" step="0.05" value="${k}"><b>${k.toFixed(2)}</b></div>
 <p class="note" style="margin:0 0 6px">How much faster research gets when AI gets better. Above 1, each improvement more than pays for the next.</p>
 <div class="slider"><label for="bb">Bottleneck share</label><input type="range" id="bb" min="0" max="0.9" step="0.01" value="${b}"><b>${Math.round(b*100)}%</b></div>
 <p class="note" style="margin:0 0 6px">Part of the work AI can't speed up: chips, power, physical experiments, waiting for training runs.</p>
 ${L.line({series:[{pts:ref.map(([t,c])=>[t,lg(c)]),col:'var(--slate)',label:'no bottleneck',dash:true},{pts:cur.map(([t,c])=>[t,lg(c)]),col:'var(--mag)',label:'your settings'}],xr:[0,60],yr:[0,6],yt:[0,2,4,6],yf:v=>'10'+['⁰','¹','²','³','⁴','⁵','⁶'][v],xt:[0,20,40,60],xl:'time (arbitrary units)',aria:'Capability over time'})}
 <div class="verdict ${final>=1e6?'same':'diff'}">${final>=1e6?'Runaway growth: capability explodes within this window.':b>.05?`Growth settles into a steady pace, set by the bottleneck: about ${(5/b).toFixed(0)}% per step at most.`:'Steady growth.'}</div>
 <p class="note">An illustrative model, not a forecast: progress rate = 1 / ((1 − bottleneck) / capability^returns + bottleneck), a version of Amdahl's law.</p>`,
 why:`<p>Optimists and pessimists about "intelligence explosions" mostly disagree about these two numbers. If smarter AI makes research much faster and nothing else limits it, the loop runs away. If some part of the work stays slow (compute, energy, real-world experiments, human sign-off), it caps the speed-up, the same way the slowest stage caps a factory line.</p>`,
 deeper:`<p>Frontier labs now track AI R&D capability explicitly: their published safety frameworks (for example Anthropic's Responsible Scaling Policy, OpenAI's Preparedness Framework and Google DeepMind's Frontier Safety Framework) include thresholds for models that could substantially automate AI research, triggering extra safeguards.</p>`})},
 bind(L){const S=L.S('rsi');$('#kk').oninput=e=>{S.k=+e.target.value;L.rerender()};$('#bb').oninput=e=>{S.b=+e.target.value;L.rerender()}}},
{id:'rsi-oversight',name:'Keeping humans in the loop',short:'who checks the checker',focus:['human','ver','train','m2'],
 render(L){const S=L.S('rsi');S.on=S.on||[1,0,0,0,0];const p=1-MEAS.reduce((s,[_,q],i)=>s*(S.on[i]?1-q:1),1);
 return L.page({lede:'A self-improving loop changes the model faster than people can read its training data. Oversight means stacking several imperfect checks, so a harmful change has to slip past all of them.',
 tryIt:`<p style="margin:0 0 6px">A bad behaviour sneaks into round n's training data. Which checks are in place?</p>
 ${MEAS.map(([m,q],i)=>`<label class="chk"><input type="checkbox" data-i="${i}" ${S.on[i]?'checked':''}> <span>${L.esc(m)} <span class="tag2">catches ~${Math.round(q*100)}%</span></span></label>`).join('')}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Chance it's caught before release</small><span class="big" style="color:var(--sea2)">${Math.round(p*100)}%</span></div><div class="tile"><small>Chance it slips through</small><span class="big" style="color:var(--mag)">${Math.round((1-p)*100)}%</span></div></div>
 <p class="note">Real arithmetic assuming the checks fail independently, which is optimistic: in practice, problems that fool one check often fool others. Catch rates are illustrative.</p>`,
 why:`<p>As loops get faster, more of the checking itself has to be done by AI. <b>Scalable oversight</b> research asks how weaker overseers (people, or older models) can reliably supervise stronger ones: through debate between models, breaking tasks into checkable pieces, and interpretability tools that look inside rather than at outputs. The Safety module goes deeper.</p>`,
 deeper:`<p>A practical principle many labs state: keep humans approving each new model before deployment, and slow down or pause if evaluations show capabilities outpacing the safeguards. Whether that holds under competitive pressure is one of the central open questions in AI governance.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(c=>c.onchange=()=>{L.S('rsi').on[+c.dataset.i]=c.checked?1:0;L.rerender()})}}
]});
function erf(x){const t=1/(1+.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
}
