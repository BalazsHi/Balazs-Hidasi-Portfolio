/* Benchmarks module */
{
const $=s=>document.querySelector(s);
const BM=[
 {n:'MMLU',g:'Knowledge',y:2020,t:'57 school and university subjects, multiple choice.',q:'Which hormone triggers ovulation? (A) FSH (B) LH (C) oestrogen (D) progesterone',s:'Saturated',f:'Over 90% since 2024; differences between top models are now mostly noise and errors in the test itself.',lvl:.95},
 {n:'GPQA Diamond',g:'Expert reasoning',y:2023,t:'198 PhD-level science questions written to be "Google-proof". PhD experts score about 65-70% in their own field.',q:'A graduate-level question on quantum chemistry, organic synthesis or particle physics.',s:'Nearly saturated',f:'Top models around 95% by mid-2026, above the expert baseline.',lvl:.93},
 {n:'Humanity\'s Last Exam (HLE)',g:'Expert reasoning',y:2025,t:'About 2,500 very hard questions from experts in over 100 fields, many with images.',q:'Questions that stumped every frontier model when they were written.',s:'Still hard',f:'Under 10% at launch (Jan 2025); top models around 45% or more by mid-2026.',lvl:.45},
 {n:'FrontierMath',g:'Maths',y:2024,t:'Unpublished research-level maths problems from Epoch AI; Tier 4 is the hardest.',q:'Problems that take professional mathematicians hours or days.',s:'Still hard',f:'Under 2% at launch (Nov 2024); roughly 45% on tiers 1-3 and under 20% on tier 4 by mid-2026.',lvl:.4},
 {n:'SWE-bench Verified',g:'Coding',y:2024,t:'500 real GitHub issues from Python projects; the fix must pass the project\'s hidden tests.',q:'"Fix this bug reported in the Django issue tracker."',s:'Nearly saturated',f:'About 33% in mid-2024; above 90% by mid-2026. Harder successors (SWE-bench Pro, DeepSWE) are taking over.',lvl:.92},
 {n:'Terminal-Bench',g:'Agents',y:2025,t:'Long tasks in a real command-line environment: set up servers, train models, debug systems.',q:'"Compile this project, fix the failing build and get the server running."',s:'Active',f:'Best agents solve about two-thirds of Terminal-Bench 4.1 tasks (Dec 2026).',lvl:.67},
 {n:'OSWorld',g:'Agents',y:2024,t:'Using a real desktop computer: apps, files and browser, by looking at the screen.',q:'"Make a chart from this spreadsheet and paste it into the report."',s:'Active',f:'About 12% in 2024; around 80% by mid-2026, above the 72% human baseline.',lvl:.8},
 {n:'ARC-AGI',g:'Novel reasoning',y:2019,t:'Visual puzzles that are easy for people but need a new rule each time. Version 3 (2026) uses interactive games.',q:'Work out the hidden rule from three grid examples, then apply it.',s:'Still hard',f:'Version 1 is largely solved; on ARC-AGI-3 the best AI scored under 10% in mid-2026, while people solve most games.',lvl:.08},
 {n:'GDPval',g:'Real work',y:2025,t:'Tasks from 44 occupations (legal briefs, spreadsheets, plans) graded by professionals against expert work.',q:'"Prepare a sales forecast deck from this data for a regional manager."',s:'Active',f:'Top models win or tie against industry experts in a large share of tasks, and the share keeps rising.',lvl:.7},
 {n:'LMArena',g:'Preference',y:2023,t:'People chat with two anonymous models and vote for the better answer; results become an Elo rating.',q:'Any prompt a visitor types in.',s:'Ongoing',f:'Never saturates, but rewards style and length as well as correctness.',lvl:.6},
 {n:'METR time horizon',g:'Agents',y:2025,t:'How long a task (in expert human time) an AI agent can complete with 50% success.',q:'Software and research tasks lasting from seconds to days.',s:'Ongoing',f:'About 40 hours for the best models (Nov 2026), doubling roughly every 3 to 4 months, with wide error bars.',lvl:.7}];
const SAT=[
 {n:'MMLU',c:'--slate',p:[[2020.6,44],[2023.2,86],[2024.4,89],[2025.5,92]]},
 {n:'GPQA Diamond',c:'--brown',p:[[2023.9,39],[2024.4,54],[2024.9,78],[2025.6,87],[2026.5,95]]},
 {n:'SWE-bench Verified',c:'--sea2',p:[[2024.6,33],[2024.9,49],[2025.4,72],[2025.9,80],[2026.5,93]]},
 {n:'HLE',c:'--mag',p:[[2025.1,9],[2025.6,25],[2025.9,38],[2026.5,45]]},
 {n:'ARC-AGI-3',c:'--ink',p:[[2026.3,1],[2026.5,8]]}];
const TRAPS=[
 {c:'"Our model scores 95% on benchmark X."',a:'Was the test in its training data? Public benchmarks leak onto the web, so models may have seen the questions (contamination). Prefer held-out or newly written tests.'},
 {c:'"New state of the art!" in the launch blog post.',a:'Who ran it? Vendor-reported numbers often use the best settings: many attempts (pass@k), maximum reasoning, custom harnesses. Look for independent evaluations (Epoch AI, Artificial Analysis, METR, Vals AI).'},
 {c:'"We beat the competitor by 1.2 points."',a:'Is that within the margin of error? On a test of 200 questions, 1-2 points is often noise (see the next step).'},
 {c:'"Number one on LMArena."',a:'Arena votes reward friendly style, formatting and length, and labs can test many private variants before release. Useful signal, but not the same as correctness.'},
 {c:'"It scored higher, so it\'s better for us."',a:'Benchmarks measure narrow tasks. Once a number becomes a target, labs optimise for it (Goodhart\'s law). Your own tasks, data and constraints (speed, cost, privacy) matter more.'}];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'bench',name:'Benchmarks',
scene:{nodes:[
 {id:'ma',kind:'model',at:[1,0],label:'Model A'},
 {id:'set',kind:'checklist',at:[0,1],label:'Test set',sub:'questions + answers'},
 {id:'grade',kind:'check',at:[2,1],label:'Grader',sub:'tests, rubric or judge'},
 {id:'board',kind:'podium',at:[3,1],label:'Leaderboard'},
 {id:'mb',kind:'model',at:[1,2],label:'Model B'},
 {id:'score',kind:'meter',at:[2,2],label:'Score',value:.7},
 {id:'you',kind:'person',at:[3,2],label:'You decide'}],
 links:[['set','ma'],['set','mb'],['ma','grade'],['mb','grade'],['grade','board'],['grade','score'],['board','you']]},
steps:[
{id:'bm-play',name:'The benchmarks you hear about',short:'what each one measures',focus:['set','ma','mb','grade','board'],
 render(L){const S=L.S('bm'),k=S.k??0,X=BM[k];L.meter('score',X.lvl);const col=X.s==='Still hard'?'--mag':X.s==='Saturated'||X.s==='Nearly saturated'?'--slate':'--sea2';
 return L.page({lede:'Every model launch quotes a wall of benchmark scores. Here are the ones that matter most in late 2026, what they actually test, and how close AI is to the top. Tap one.',
 tryIt:`<div class="row">${BM.map((b,i)=>`<button class="pill${i===k?' on':''}" data-k="${i}">${b.n}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:6px solid var(${col})"><small>${X.g} · introduced ${X.y} · <b>${X.s}</b></small><b style="font-size:18px">${X.n}</b><p style="margin:4px 0">${X.t}</p><small><b>Example:</b> ${L.esc(X.q)}</small></div>
 <div style="margin-top:8px"><small>How close the best AI is to the ceiling</small><div style="height:14px;border-radius:7px;background:var(--chip);margin-top:4px"><div style="height:100%;width:${X.lvl*100}%;border-radius:7px;background:var(${col})"></div></div><p style="margin:6px 0 0">${X.f}</p></div>
 <p class="note">Approximate frontier results from independent trackers (Epoch AI, Artificial Analysis, Vals AI, METR, ARC Prize) as of mid to late 2026. Exact numbers change with every release; see Frontier &amp; open models for current rankings.</p>`,
 tryTitle:'Try it: pick a benchmark',
 why:`<p>Benchmarks fall into a few families: <b>knowledge</b> (MMLU), <b>expert reasoning</b> (GPQA, HLE), <b>maths</b> (FrontierMath), <b>coding</b> (SWE-bench), <b>agents</b> using computers and tools (Terminal-Bench, OSWorld, METR), <b>real work</b> judged by professionals (GDPval), <b>novel reasoning</b> (ARC-AGI) and <b>human preference</b> (LMArena). The trend is clear: from exam questions toward long, realistic tasks.</p>`,
 deeper:`<p>Safety benchmarks form their own family: tests for dangerous knowledge (biology, cyber), deception, sycophancy and jailbreak resistance. Labs publish them in system cards, and government institutes such as the UK AI Security Institute run their own (see Red-teaming and Safety).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-k]').forEach(b=>b.onclick=()=>{L.S('bm').k=+b.dataset.k;L.rerender()})}},
{id:'bm-sat',name:'Why benchmarks expire',short:'saturation',focus:['set','grade','score'],
 render(L){const S=L.S('bm');S.on=S.on||{0:1,1:1,2:1,3:1,4:1};const on=S.on;
 return L.page({lede:'Benchmarks that look impossibly hard at launch are often near-solved within two or three years. Toggle the lines to compare.',
 tryIt:`<div class="row">${SAT.map((b,i)=>`<button class="pill${on[i]?' on':''}" data-s="${i}" style="border-left:5px solid var(${b.c})">${b.n}</button>`).join('')}</div>
 ${L.line({series:SAT.filter((b,i)=>on[i]).map(b=>({pts:b.p,col:`var(${b.c})`,dots:true})),xr:[2020.5,2027],yr:[0,100],xt:[2021,2023,2025,2027],yt:[0,50,100],yf:v=>v+'%',hl:[{y:90,col:'var(--soft)',label:'roughly saturated'}],xl:'best AI score over time',aria:'Best AI scores on major benchmarks over time'})}
 <p class="note">Approximate best published scores, rounded, from Epoch AI, lab reports and leaderboards. Dots mark notable jumps; lines are a guide only.</p>`,
 tryTitle:'Try it: compare the curves',
 why:`<p>Once the best models score above about 90%, a benchmark stops telling them apart: the remaining errors are often mistakes in the test itself. So the field keeps building harder ones: HLE to replace MMLU, SWE-bench Pro to replace Verified, ARC-AGI-3 to replace version 2. This treadmill is itself one of the clearest measures of AI progress.</p>`,
 deeper:`<p>Saturation does not mean the skill is "solved" in the real world: a model can ace exam questions and still fail at long, messy tasks. That is why newer measures (METR time horizons, GDPval, agent benchmarks) try to capture real work over hours or days rather than single questions.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-s]').forEach(b=>b.onclick=()=>{const o=L.S('bm').on;o[b.dataset.s]=o[b.dataset.s]?0:1;L.rerender()})}},
{id:'bm-traps',name:'Reading scores critically',short:'five questions to ask',focus:['board','you'],
 render(L){const S=L.S('bm');S.t=S.t||{};const n=Object.keys(S.t).length;
 return L.page({lede:'Benchmark claims are marketing as well as science. Tap each claim to see the question you should ask.',
 tryIt:TRAPS.map((t,i)=>`<button class="choice${S.t[i]?' good':''}" data-t="${i}">${t.c}${S.t[i]?`<br><small style="color:var(--soft)">${t.a}</small>`:''}</button>`).join('')+`<p class="note">${n}/${TRAPS.length} revealed.</p>`,
 tryTitle:'Try it: question the claims',
 why:`<p>The most common problems are <b>contamination</b> (the test leaked into training data), <b>cherry-picked settings</b> (best of many attempts, maximum compute), <b>noise</b> (small differences on small tests), and <b>Goodhart's law</b>: when a measure becomes a target, it stops being a good measure. Independent evaluators and private, held-out test sets help with all four.</p>`,
 deeper:`<p>Some benchmarks now keep their questions secret (FrontierMath, parts of HLE, ARC-AGI's private set) or refresh them regularly (LiveBench, LiveCodeBench) to resist contamination. Third-party evaluators such as METR and national AI safety institutes also get pre-release access to frontier models.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-t]').forEach(b=>b.onclick=()=>{const t=L.S('bm').t;t[b.dataset.t]=1;L.rerender()})}},
{id:'bm-noise',name:'Is the difference real?',short:'margin of error',focus:['ma','mb','grade','score'],
 render(L){const S=L.S('bm');const n=S.n??200,a=S.a??82,b=S.b??78;const pa=a/100,pb=b/100;const se=Math.sqrt(pa*(1-pa)/n+pb*(1-pb)/n)*100;const moe=1.96*se;const real=Math.abs(a-b)>moe;L.meter('score',pa);
 return L.page({lede:'Model A beats model B on a benchmark. But with a limited number of questions, some of that gap could be luck. Change the test size and the scores.',
 tryIt:`<div class="slider"><label for="bn">Questions in the test</label><input type="range" id="bn" min="20" max="5000" step="10" value="${n}"><b>${n}</b></div>
 <div class="slider"><label for="ba">Model A score</label><input type="range" id="ba" min="50" max="99" step="1" value="${a}"><b>${a}%</b></div>
 <div class="slider"><label for="bb2">Model B score</label><input type="range" id="bb2" min="50" max="99" step="1" value="${b}"><b>${b}%</b></div>
 <div class="grid2"><div class="tile"><small>Gap</small><span class="big">${Math.abs(a-b)} pts</span></div><div class="tile"><small>Margin of error (95%)</small><span class="big">± ${moe.toFixed(1)} pts</span></div></div>
 <div class="verdict ${real?'same':'diff'}">${real?'The gap is larger than the margin of error: probably a real difference.':'The gap is within the margin of error: it could easily be noise. Don\'t choose a model on this alone.'}</div>
 <p class="note">Simple two-proportion estimate, treating the two tests as independent. Testing both models on the same questions (a paired comparison) narrows the margin somewhat.</p>`,
 tryTitle:'Try it: is A really better?',
 why:`<p>Many famous benchmarks are small: GPQA Diamond has 198 questions, SWE-bench Verified 500. A 2-point lead on them is often not meaningful. The same applies to your own evaluations: a 50-example test can only detect big differences (see Validation for building your own).</p>`,
 deeper:`<p>Model outputs are also random: running the same benchmark twice can change the score by a point or more. Careful evaluators report confidence intervals, run several trials, and compare models on the same questions.</p>`})},
 bind(L){const S=L.S('bm');[['bn','n'],['ba','a'],['bb2','b']].forEach(([id,k])=>$('#'+id).oninput=e=>{S[k]=+e.target.value;L.rerender()})}}
]});
}
