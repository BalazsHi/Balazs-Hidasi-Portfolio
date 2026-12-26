/* Reasoning models module */
{
const $=s=>document.querySelector(s);
const PZ=[
 {q:'A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?',fast:'$0.10',think:['Let the ball cost x. Then the bat costs x + 1.00.','Together: x + (x + 1.00) = 1.10, so 2x = 0.10.','x = 0.05. Check: bat $1.05 + ball $0.05 = $1.10, and the difference is $1.00. ✓'],ans:'$0.05'},
 {q:'How many times does the letter "r" appear in "strawberry"?',fast:'2',think:['Spell it out: s-t-r-a-w-b-e-r-r-y.','r at position 3, r at position 8, r at position 9.','That is 3. (The model sees tokens like "straw" + "berry", not letters, so it has to spell it out.)'],ans:'3'},
 {q:'A farmer has 17 sheep. All but 9 run away. How many are left?',fast:'8',think:['"All but 9 run away" means 9 did not run away.','So 9 sheep are left. The 17 − 9 subtraction is a trap.'],ans:'9'}];
const EFF=[['Low',1000],['Medium',4000],['High',16000],['Max',64000]];
const acc=t=>100/(1+Math.exp(-(Math.log2(t)-12.2)*0.9))*.86+8;
const TASK=[['Translate a short email into German',0],['Find why a test suite fails after a library upgrade',1],['Label 1 million support tickets by topic',0],['Plan a multi-step database migration with rollback',1],['Answer "what\'s the capital of Austria?"',0],['Prove a tricky maths inequality',1]];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'reason',name:'Reasoning models',
scene:{nodes:[
 {id:'q',kind:'question',at:[0,0],label:'Question'},
 {id:'model',kind:'model',at:[1,0],label:'Model'},
 {id:'ans',kind:'answer',at:[2,0],label:'Answer'},
 {id:'check',kind:'check',at:[3,0],label:'Verifier',sub:'tests, maths checker'},
 {id:'think',kind:'thought',at:[1,1],label:'Thinking tokens',sub:'a private scratchpad'},
 {id:'reward',kind:'meter',at:[3,1],label:'Reward',value:.6}],
 links:[['q','model'],['model','think'],['think','model'],['model','ans'],['ans','check'],['check','reward'],['reward','model',{fb:1,label:'RL update'}]]},
steps:[
{id:'rs-play',name:'Answer fast or think first?',short:'three trick questions',focus:['q','model','think','ans'],
 render(L){const S=L.S('rs'),i=S.pz??0,P=PZ[i],th=!!S.th;
 return L.page({lede:'A plain language model blurts out the first likely-sounding token. A reasoning model first writes out its thinking, then answers. Try both on three classic trick questions.',
 tryIt:`<div class="row">${PZ.map((x,j)=>`<button class="pill${j===i?' on':''}" data-pz="${j}">Puzzle ${j+1}</button>`).join('')}</div>
 <div class="bub u" style="margin-top:8px"><small>Question</small>${L.esc(P.q)}</div>
 <label class="chk"><input type="checkbox" id="th" ${th?'checked':''}> Let the model think first</label>
 ${th?`<ol class="trace">${P.think.map(t=>`<li><span>${L.esc(t)}</span></li>`).join('')}</ol><div class="bub a good"><small>Answer</small>${L.esc(P.ans)}</div>`:`<div class="bub a bad"><small>Instant answer</small>${L.esc(P.fast)}</div>`}
 <div class="verdict ${th?'same':'diff'}">${th?'Correct. Each written step gives the next step something to build on.':'Wrong, but it is the answer that "sounds" right, which is exactly what next-token prediction tends to produce.'}</div>`,
 tryTitle:'Try it: switch thinking on',
 why:`<p>A Transformer does a fixed amount of computation per token. Writing intermediate steps gives it more tokens, and therefore more computation, to spend on a hard problem, and each step becomes context for the next. This "chain of thought" was first used as a prompting trick ("let's think step by step", 2022); since OpenAI's o1 (2024) and DeepSeek-R1 (2025), models are trained to do it by themselves, often for thousands of tokens before answering.</p>`,
 deeper:`<p>In most products you see a summary of the thinking, or nothing; the raw reasoning may be hidden. Nearly every frontier model is now a reasoning model with adjustable "effort", and the AA leaderboard in Frontier &amp; open models tests each at its maximum setting.</p>`})},
 bind(L){const S=L.S('rs');document.querySelectorAll('#pane [data-pz]').forEach(b=>b.onclick=()=>{S.pz=+b.dataset.pz;S.th=false;L.rerender()});$('#th').onchange=e=>{S.th=e.target.checked;L.rerender()}}},
{id:'rs-scale',name:'More thinking, better answers',short:'test-time compute',focus:['model','think','ans'],
 render(L){const S=L.S('rs'),lt=S.lt??12,t=Math.round(Math.pow(2,lt)),a=acc(t),cost=t*40/1e6;const xs=Array.from({length:41},(_,i)=>8+i*.2);
 return L.page({lede:'Reasoning models let you choose how long they think. Turn up the thinking budget on a set of hard maths problems and watch accuracy, waiting time and cost.',
 tryIt:`<div class="row">${EFF.map(([n,v])=>`<button class="pill${Math.abs(Math.log2(v)-lt)<.3?' on':''}" data-ef="${Math.log2(v)}">${n}</button>`).join('')}</div>
 <div class="slider"><label for="lt">Thinking budget</label><input type="range" id="lt" min="8" max="16" step="0.1" value="${lt}"><b>${t>=1000?(t/1000).toFixed(t<10000?1:0)+'k':t} tokens</b></div>
 ${L.line({series:[{pts:xs.map(x=>[x,acc(Math.pow(2,x))]),col:'var(--mag)',area:true}],xr:[8,16],yr:[0,100],xt:[8,10,12,14,16],xf:v=>{const n=Math.pow(2,v);return n>=1000?Math.round(n/1000)+'k':n},yt:[0,50,100],yf:v=>v+'%',xl:'thinking tokens per problem (log scale)',vl:[{x:lt,col:'var(--ink)'}],aria:'Accuracy versus thinking tokens'})}
 <div class="stats"><div><b>${a.toFixed(0)}%</b>solved</div><div><b>${Math.max(1,Math.round(t/80))} s</b>wait at 80 tokens/s</div><div><b>$${cost.toFixed(3)}</b>per problem at $40/M</div></div>
 <p class="note">Illustrative curve with the typical shape: roughly straight on a log scale, then flattening.</p>`,
 tryTitle:'Try it: raise the budget',
 why:`<p>This is <b>test-time compute</b> scaling: besides making models bigger (see Scaling laws in Pre-training), you can make them think longer. Gains are roughly logarithmic: each doubling of thinking buys a similar step up, until the model runs out of useful ideas. That is why "max" settings can cost ten times more for a few extra points, as the Terminal-Bench cost comparison in Frontier &amp; open models shows.</p>`,
 deeper:`<p>More thinking is not always better: on easy questions models can "overthink", second-guessing a correct answer. Products increasingly pick the effort level automatically, routing easy requests to fast answers.</p>`})},
 bind(L){const S=L.S('rs');$('#lt').oninput=e=>{S.lt=+e.target.value;L.rerender()};document.querySelectorAll('#pane [data-ef]').forEach(b=>b.onclick=()=>{S.lt=+b.dataset.ef;L.rerender()})}},
{id:'rs-train',name:'How reasoning is trained',short:'RL with checkable answers',focus:['model','ans','check','reward'],
 render(L){const S=L.S('rs');S.pc=S.pc??.25;S.hist=S.hist||[[0,25]];const g=S.grp||[];const r=g.map(x=>x===408?1:0),mean=r.length?r.reduce((a,b)=>a+b,0)/r.length:0;
 L.meter('reward',mean);
 return L.page({lede:'Problem: "What is 17 × 24?" The answer can be checked automatically (408). Let the model try 8 times, score each attempt, and nudge the model towards the attempts that scored above the group average.',
 tryIt:`<div class="row"><button class="btn mag" id="smp">Sample 8 attempts</button><button class="btn" id="upd" ${g.length?'':'disabled style="opacity:.5"'}>Update the model</button><button class="btn alt" id="rst">Reset</button></div>
 ${g.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px;margin-top:8px">${g.map((x,i)=>`<div class="tile" style="border-left:5px solid var(${r[i]?'--sea2':'--mag'})"><b>${x}</b><small>${r[i]?'✓ reward 1':'✗ reward 0'} · advantage ${(r[i]-mean>=0?'+':'')}${(r[i]-mean).toFixed(2)}</small></div>`).join('')}</div>`:'<p class="note">Press "Sample 8 attempts".</p>'}
 ${L.line({series:[{pts:S.hist,col:'var(--sea2)',dots:true}],xr:[0,Math.max(6,S.hist.length-1)],yr:[0,100],yt:[0,50,100],yf:v=>v+'%',xl:'updates',h:150,aria:'Chance of a correct answer over updates'})}
 <p class="note">Chance of answering correctly now: <b>${Math.round(S.pc*100)}%</b>. Simulated in your browser; real training does this over millions of problems.</p>`,
 tryTitle:'Try it: run the training loop',
 why:`<p>This is <b>reinforcement learning with verifiable rewards</b> (RLVR), the method behind today's reasoning models. Nobody writes example reasoning: the model samples several attempts, a program checks the final answers (maths checkers, unit tests, puzzle validators), and the update raises the probability of everything in the better-than-average attempts, including the useful thinking habits that led to them. Comparing within a group of attempts, as here, is the GRPO method popularised by DeepSeek-R1.</p>`,
 deeper:`<p>Behaviours such as double-checking, backtracking ("wait, that's wrong") and trying another approach emerge on their own because they lead to more correct answers. The catch is that only checkable tasks get this strong signal; for essays or advice, labs fall back on reward models and AI judges (see RLHF), which can be gamed.</p>`})},
 bind(L){const S=L.S('rs');const W=[406,418,398,428,388,404,412];
  $('#smp').onclick=()=>{S.grp=Array.from({length:8},()=>Math.random()<S.pc?408:W[Math.floor(Math.random()*W.length)]);L.rerender()};
  $('#upd').onclick=()=>{const g=S.grp||[];if(!g.length)return;const m=g.filter(x=>x===408).length/8;S.pc=Math.min(.97,S.pc+(m>0&&m<1?.12:m===0?.02:.01));S.hist.push([S.hist.length,Math.round(S.pc*100)]);S.grp=[];L.rerender()};
  $('#rst').onclick=()=>{S.pc=.25;S.hist=[[0,25]];S.grp=[];L.rerender()}}},
{id:'rs-vote',name:'Many tries, one answer',short:'voting and verifiers',focus:['model','ans','check'],
 render(L){const S=L.S('rs'),p=S.p??.45,n=S.n??9;
 const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
 const maj=m=>{let s=0;for(let k=0;k<=m;k++){const pr=C(m,k)*Math.pow(p,k)*Math.pow(1-p,m-k);const wrong=m-k;const maxWrong=Math.ceil(wrong/3);if(k>maxWrong)s+=pr;else if(k===maxWrong)s+=pr/2}return s*100};
 const ver=m=>(1-Math.pow(1-p,m))*100;const xs=Array.from({length:32},(_,i)=>i+1);
 return L.page({lede:'Another way to spend more compute: ask the same question many times and combine the answers. Set how often a single attempt is right and how many attempts you run.',
 tryIt:`<div class="slider"><label for="vp">One attempt is right</label><input type="range" id="vp" min="0.1" max="0.9" step="0.01" value="${p}"><b>${Math.round(p*100)}%</b></div>
 <div class="slider"><label for="vn">Attempts</label><input type="range" id="vn" min="1" max="32" step="1" value="${n}"><b>${n}</b></div>
 ${L.line({series:[{pts:xs.map(m=>[m,ver(m)]),col:'var(--sea2)',label:'with a perfect checker'},{pts:xs.map(m=>[m,maj(m)]),col:'var(--mag)',label:'majority vote'}],xr:[1,32],yr:[0,100],xt:[1,8,16,24,32],yt:[0,50,100],yf:v=>v+'%',xl:'attempts',vl:[{x:n,col:'var(--ink)'}],aria:'Accuracy versus number of attempts'})}
 <div class="stats"><div><b>${maj(n).toFixed(0)}%</b>majority vote</div><div><b>${ver(n).toFixed(0)}%</b>best-of-${n} with checker</div><div><b>${n}×</b>cost</div></div>
 <p class="note">Computed from probabilities, assuming wrong answers split roughly evenly over three different wrong values.</p>`,
 tryTitle:'Try it: vote or verify',
 why:`<p><b>Majority voting</b> (self-consistency) works because wrong answers tend to disagree with each other while right ones agree. With a <b>verifier</b> (unit tests, a proof checker), you only need one success among many tries, which is how coding agents and maths systems reach scores far above single attempts. If a single attempt is right less than about a third of the time, voting can make things worse.</p>`,
 deeper:`<p>Labs combine these ideas: run several reasoning chains in parallel, let a model judge or tests pick the best, and feed the winners back as training data (see Self-improvement). "Heavy" or "deep think" modes in frontier products are typically parallel attempts plus selection.</p>`})},
 bind(L){const S=L.S('rs');$('#vp').oninput=e=>{S.p=+e.target.value;L.rerender()};$('#vn').oninput=e=>{S.n=+e.target.value;L.rerender()}}},
{id:'rs-when',name:'When to use it',short:'and what to watch out for',focus:'all',
 render(L){const S=L.S('rs');S.wq=S.wq||{};const right=TASK.filter((t,i)=>S.wq[i]===t[1]).length;
 return L.page({lede:'Thinking costs time and money. For each task, would you use a fast model or a reasoning model at high effort?',
 tryIt:TASK.map(([t,a],i)=>{const v=S.wq[i];return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin-bottom:6px"><span>${L.esc(t)}</span><div class="row" style="margin:0">${['Fast','Think hard'].map((x,j)=>`<button class="choice${v===j?(j===a?' good':' badc'):v!=null&&j===a?' good':''}" data-wq="${i}" data-wa="${j}">${x}</button>`).join('')}</div></div>`}).join('')+(Object.keys(S.wq).length===TASK.length?`<div class="stats"><div><b>${right}/6</b>matches</div></div>`:''),
 tryTitle:'Try it: fast or slow?',
 why:`<p>Use reasoning for multi-step problems with a right answer: maths, debugging, planning, analysis, agent tasks. Use fast models for lookups, rewriting, translation and high-volume classification, where thinking adds cost and delay but little quality.</p>`,
 deeper:`<p>Watch-outs: the written reasoning is not always a faithful record of what drove the answer, and models trained against "bad thoughts" can learn to hide them, which matters for safety monitoring (see Interpretability and Safety). Long reasoning also gives more room to drift, so agent harnesses add checkpoints and tests (see Agent harnesses).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-wq]').forEach(b=>b.onclick=()=>{L.S('rs').wq[+b.dataset.wq]=+b.dataset.wa;L.rerender()})}}
]});
}
