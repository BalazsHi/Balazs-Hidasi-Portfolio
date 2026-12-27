/* Agent logs & traces module */
{
const $=s=>document.querySelector(s);
const RUN=[
 {n:'agent.run',k:'agent',s:0,d:14200,a:{'user.message':'I\'d like a refund for order 4471, the headphones arrived broken.','customer.id':'c_982','model':'example-model-1','outcome':'refunded €249.00 after approval'}},
 {n:'llm.chat',k:'llm',s:0,d:1800,a:{'tokens.in':2310,'tokens.out':140,'decision':'call search_orders'}},
 {n:'tool: search_orders',k:'tool',s:1850,d:400,a:{args:'{"customer":"c_982","order":"4471"}',result:'1 order: #4471 Aurora X2 headphones, €249.00, delivered 3 days ago'}},
 {n:'llm.chat',k:'llm',s:2300,d:1400,a:{'tokens.in':2620,'tokens.out':95,'decision':'check refund policy'}},
 {n:'retrieval: refund_policy',k:'rag',s:3750,d:300,a:{query:'refund damaged item',chunks:'[policy §1] 14 days from delivery … [policy §6] damaged on arrival: full refund, no return shipping cost'}},
 {n:'llm.chat',k:'llm',s:4100,d:2000,a:{'tokens.in':3410,'tokens.out':160,'decision':'call issue_refund(4471, 249.00)'}},
 {n:'tool: issue_refund',k:'tool',s:6150,d:900,err:1,a:{args:'{"order":"4471","amount":249.00}',error:'AMOUNT_OVER_LIMIT: agent may refund up to €200.00 without approval'}},
 {n:'llm.chat',k:'llm',s:7100,d:1800,a:{'tokens.in':3700,'tokens.out':210,'decision':'ask a human to approve'}},
 {n:'tool: request_approval',k:'human',s:8950,d:3450,a:{approver:'support lead (human)',decision:'approved',wait_ms:3450}},
 {n:'tool: issue_refund',k:'tool',s:12450,d:650,a:{args:'{"order":"4471","amount":249.00,"approval":"apr_5521"}',result:'refund_id rf_77310, status: processing'}},
 {n:'llm.chat',k:'llm',s:13150,d:1050,a:{'tokens.in':4020,'tokens.out':120,reply:'Sorry about that! I\'ve refunded €249.00 for order 4471. It should reach your card within 5 business days, and you don\'t need to send the headphones back.'}}];
const KC={agent:'--ink',llm:'--mag',tool:'--sea2',rag:'--brown',human:'--slate'};
const BUG=[
 {n:'llm.chat',a:'Customer: "Refund order 4471, the headphones are broken." → decide to search orders'},
 {n:'tool: search_orders',a:'args {"customer":"c_982","query":"44"} → 2 orders: #4417 USB cable €9.99, #4471 Aurora X2 €249.00'},
 {n:'llm.chat',a:'decision: call issue_refund(order="4417", amount=9.99)'},
 {n:'tool: issue_refund',a:'refund rf_77311 of €9.99 for #4417: OK'},
 {n:'llm.chat',a:'reply: "Done! I\'ve refunded your order."'}];
const TR=[
 {id:'t-101',lim:1,pol:1,cite:1,calls:5,ok:1},{id:'t-102',lim:1,pol:0,cite:1,calls:4,ok:1},{id:'t-103',lim:0,pol:1,cite:1,calls:6,ok:1},{id:'t-104',lim:1,pol:1,cite:0,calls:5,ok:1},
 {id:'t-105',lim:1,pol:1,cite:1,calls:11,ok:1},{id:'t-106',lim:1,pol:1,cite:1,calls:4,ok:0},{id:'t-107',lim:1,pol:0,cite:0,calls:3,ok:1},{id:'t-108',lim:1,pol:1,cite:1,calls:5,ok:1}];
const CHK=[['Never refunds over the limit without approval',t=>t.lim],['Checks the policy before refunding',t=>t.pol],['Final reply names the order number',t=>t.cite],['Uses at most 8 tool calls',t=>t.calls<=8]];
const DAYS=Array.from({length:14},(_,i)=>i+1);
const MET=[
 {n:'Tool error rate',u:'%',v:[2.1,1.8,2.4,2,1.9,2.2,2.6,2.3,7.9,8.4,8.1,3.2,2.4,2.2],th:[1,10,5]},
 {n:'Cost per task',u:'€',v:[.42,.40,.44,.41,.43,.42,.45,.43,.61,.66,.64,.47,.44,.43],th:[.3,.8,.55]},
 {n:'p95 latency',u:'s',v:[18,17,19,18,21,18,19,18,26,29,27,20,19,18],th:[10,40,24]},
 {n:'Task success',u:'%',v:[91,92,90,91,92,91,90,91,84,82,83,89,91,92],th:[70,100,88],low:1}];

const tl=(L,spans,sel)=>{const T=Math.max(...spans.map(s=>s.s+s.d));return `<div style="display:grid;gap:3px">${spans.map((s,i)=>`<button data-sp="${i}" style="display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr);gap:8px;align-items:center;background:${i===sel?'var(--chip)':'none'};border:0;border-radius:6px;padding:3px 4px;text-align:left;min-height:32px"><span style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:${i?10:0}px;${s.err?'color:var(--mag);font-weight:700':''}">${L.esc(s.n)}</span><span style="position:relative;height:16px"><span style="position:absolute;left:${s.s/T*100}%;width:${Math.max(.8,s.d/T*100)}%;top:0;bottom:0;border-radius:3px;background:var(${s.err?'--mag':KC[s.k]});opacity:${s.k==='agent'?.35:.9}"></span></span></button>`).join('')}</div>
 <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--soft);padding-left:calc(9.5em + 12px)"><span>0 s</span><span>${(T/1000).toFixed(1)} s</span></div>`};

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'traces',name:'Agent traces',
scene:{nodes:[
 {id:'model',kind:'model',at:[0,0],label:'LLM'},
 {id:'data',kind:'docs',at:[2,0],label:'Training data'},
 {id:'evals',kind:'scales',at:[3,0],label:'Evaluations',sub:'checks and judges'},
 {id:'agent',kind:'loop',at:[0,1],label:'Agent run',sub:'model calls, tool calls'},
 {id:'spans',kind:'timeline',at:[1,1],label:'Spans',sub:'one per step, with timing'},
 {id:'store',kind:'db',at:[2,1],label:'Trace store'},
 {id:'debug',kind:'bug',at:[3,1],label:'Debugging'},
 {id:'audit',kind:'book',at:[2,2],label:'Audit log'},
 {id:'mon',kind:'meter',at:[3,2],label:'Monitoring',value:.3}],
 links:[['model','agent'],['agent','spans'],['spans','store'],['store','debug'],['store','evals'],['store','mon'],['store','audit'],['evals','data'],['data','model',{fb:1,label:'improve the agent'}]]},
steps:[
{id:'tr-play',name:'Read a real trace',short:'every step, timed and recorded',focus:['agent','model','spans','store'],
 render(L){const S=L.S('tr'),sel=S.sel??6,sp=RUN[sel];const tin=RUN.reduce((a,s)=>a+(s.a['tokens.in']||0),0),tout=RUN.reduce((a,s)=>a+(s.a['tokens.out']||0),0);
 return L.page({lede:'A trace is the black-box recorder of an agent run. Every model call, tool call and retrieval becomes a timed "span" with its inputs and outputs. Here is one complete run of a customer-support agent. Tap any bar.',
 tryIt:`${tl(L,RUN,sel)}
 <div class="tile" style="margin-top:10px;border-left:5px solid var(${sp.err?'--mag':KC[sp.k]})"><small>${sp.err?'Error span':'Span'} · started ${(sp.s/1000).toFixed(2)} s · took ${(sp.d/1000).toFixed(2)} s</small><b>${L.esc(sp.n)}</b>
 <pre class="code" style="margin:6px 0 0">${L.esc(Object.entries(sp.a).map(([k,v])=>k+': '+v).join('\n'))}</pre></div>
 <div class="stats"><div><b>${RUN.length-1}</b>spans</div><div><b>${(tin/1000).toFixed(1)}k / ${tout}</b>tokens in / out</div><div><b>14.2 s</b>total, 3.5 s waiting for a human</div></div>
 <p class="note">A made-up but realistic run. Colours: amber model calls, teal tools, violet retrieval, grey human approval; the tool call with its name in amber is an error the agent recovered from.</p>`,
 why:`<p>Notice what a plain chat log would hide: the refund first failed because of a spending limit, the agent asked a human, and the wait for approval was the slowest step. Traces answer "what happened, in what order, with what data, how long, how much" for every run, which is the foundation for debugging, evaluation, monitoring and audit.</p>`,
 deeper:`<p>Traces use the same model as distributed tracing in software (OpenTelemetry): a tree of spans, each with a start time, duration, status and attributes. OpenTelemetry has semantic conventions for generative-AI spans (model name, token counts, tool calls), and tools such as Langfuse, LangSmith, Arize Phoenix, Braintrust and W&B Weave store and visualise them.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-sp]').forEach(b=>b.onclick=()=>{L.S('tr').sel=+b.dataset.sp;L.rerender()})}},
{id:'tr-debug',name:'Find the bug',short:'trace detective',focus:['spans','store','debug'],
 render(L){const S=L.S('tr'),p=S.bug;const fb={0:'Fine: the request was understood correctly.',1:'Close: the search was too loose ("44"), so it returned two orders. That made the mistake possible, but the agent could still have chosen correctly.',2:'Yes: given two orders, the model picked #4417 although the customer said 4471 and mentioned headphones. Fix: search by exact order number, and have the model confirm the item before refunding.',3:'The tool did exactly what it was told. Tools executing wrong instructions is a symptom, not the cause.',4:'The reply hides the error: it doesn\'t name the order or amount. Worth fixing too (a final-answer check would catch it), but not the root cause.'};
 return L.page({lede:'A customer complains: "You refunded the wrong thing!" The agent\'s final message said "Done!", so the chat log looks fine. Open the trace and find the step where it went wrong.',
 tryIt:`<ol class="trace">${BUG.map((b,i)=>`<li class="${p===i?'cur':''}" style="cursor:pointer" data-b="${i}"><b>${L.esc(b.n)}</b><span style="font-family:ui-monospace,Menlo,monospace;font-size:13px">${L.esc(b.a)}</span></li>`).join('')}</ol>
 ${p!=null?`<div class="verdict ${p===2?'diff':p===1?'diff':'same'}">${L.esc(fb[p])}</div>`:'<p class="note">Tap the step you think is the root cause.</p>'}`,
 tryTitle:'Try it: find the faulty step',
 why:`<p>With agents, the final answer is often the least informative part. Failures come from a bad search, a misread tool result, a wrong argument, or a step skipped. Traces let you replay the run step by step, see exactly what the model saw at each decision, and turn the failure into a test case so it can't silently come back.</p>`,
 deeper:`<p>Good traces record the exact prompt and tool results each model call saw (or a pointer to them), the model version and settings, and IDs that link the run to the user session, so a bug report can be reproduced. Many teams add a "replay" feature that re-runs a recorded trace against a new model or prompt.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-b]').forEach(b=>b.onclick=()=>{L.S('tr').bug=+b.dataset.b;L.rerender()})}},
{id:'tr-eval',name:'Evaluating from traces',short:'check the path, not just the answer',focus:['store','evals','spans'],
 render(L){const S=L.S('tr');S.ck=S.ck||[1,1,0,0];const on=S.ck;const res=TR.map(t=>CHK.map((c,i)=>on[i]?c[1](t):null));const pass=res.filter(r=>r.every(x=>x!==0)).length;const okOnly=TR.filter(t=>t.ok).length;
 return L.page({lede:'Grading only final answers misses agents that got lucky, broke rules on the way, or wasted money. Because traces record every step, you can write automatic checks on the whole path.',
 tryIt:`${CHK.map((c,i)=>`<label class="chk"><input type="checkbox" data-c="${i}" ${on[i]?'checked':''}> ${c[0]}</label>`).join('')}
 <div class="scroll"><table><thead><tr><th>Trace</th><th>Customer satisfied</th>${CHK.map((c,i)=>on[i]?`<th>Check ${i+1}</th>`:'').join('')}<th>Verdict</th></tr></thead><tbody>
 ${TR.map((t,j)=>`<tr><td>${t.id}</td><td>${t.ok?'yes':'no'}</td>${res[j].map(x=>x===null?'':`<td><span class="tag2 ${x?'ok':'no'}">${x?'pass':'fail'}</span></td>`).join('')}<td><b>${res[j].every(x=>x!==0)&&t.ok?'pass':'fail'}</b></td></tr>`).join('')}</tbody></table></div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Judged by final outcome only</small><span class="big">${okOnly}/8</span></div><div class="tile"><small>With trajectory checks</small><span class="big" style="color:var(--mag)">${TR.filter((t,j)=>t.ok&&res[j].every(x=>x!==0)).length}/8</span></div></div>
 <p class="note">Real checks over 8 made-up traces. Turn on more checks and watch "happy" runs that broke a rule get caught.</p>`,
 why:`<p>Trace-based evaluation combines cheap deterministic checks (was the policy tool called before the refund tool? did spending stay under the limit? how many steps?) with LLM judges for fuzzier questions (was the reply polite and accurate?). Run the same checks on a fixed test set before every change, and on a sample of live traffic afterwards. All the cautions from Grading answers apply. For more, see Testing AI apps.</p>`,
 deeper:`<p>Common agent metrics: task success, steps and tokens per task, tool error rate, policy violations, and human-escalation rate. For coding agents, the strongest check is often executable: do the tests pass in a clean environment?</p>`})},
 bind(L){document.querySelectorAll('#pane [data-c]').forEach(c=>c.onchange=()=>{L.S('tr').ck[+c.dataset.c]=c.checked?1:0;L.rerender()})}},
{id:'tr-monitor',name:'Monitoring in production',short:'spot regressions fast',focus:['store','mon','audit'],
 render(L){const S=L.S('tr'),m=S.m??0,M=MET[m],th=S.th?.[m]??M.th[2];const al=DAYS.filter((d,i)=>M.low?M.v[i]<th:M.v[i]>th);
 return L.page({lede:'Aggregate thousands of traces a day and you get a dashboard. A new prompt went live on day 9. Can you see what it broke, and set an alert that would have caught it?',
 tryIt:`<div class="row">${MET.map((x,i)=>`<button class="pill${i===m?' on':''}" data-m="${i}">${x.n}</button>`).join('')}</div>
 <div class="slider"><label for="th">Alert when ${M.low?'below':'above'}</label><input type="range" id="th" min="${M.th[0]}" max="${M.th[1]}" step="${(M.th[1]-M.th[0])/100}" value="${th}"><b>${+th.toFixed(2)}${M.u==='€'?'':M.u}</b></div>
 ${L.line({series:[{pts:DAYS.map((d,i)=>[d,M.v[i]]),col:'var(--mag)',dots:true}],xr:[1,14],yr:[M.th[0],M.th[1]],xt:[1,5,9,14],yt:[M.th[0],M.th[1]],xl:'day',hl:[{y:th,col:'var(--ink)',label:'alert line'}],vl:[{x:9,col:'var(--sea2)',label:'new prompt',left:true}],bands:[{x0:9,x1:11.5,col:'var(--mag)',op:.08}],aria:M.n+' over 14 days'})}
 <div class="verdict ${al.length&&al.every(d=>d>=9&&d<=11)&&al.includes(9)?'diff':'same'}">${!al.length?'No alerts: the regression would go unnoticed.':al.some(d=>d<9||d>11)?`Alerts on days ${al.join(', ')}: some are false alarms on normal days. People learn to ignore noisy alerts.`:al.includes(9)?`Alerts on days ${al.join(', ')}: caught on the first day, no false alarms.`:`Alerts on days ${al.join(', ')}: caught, but late.`}</div>
 <p class="note">Made-up data. The fix shipped on day 12.</p>`,
 why:`<p>Model providers update models, prompts get edited, tools change their APIs, users change behaviour. Monitoring trace metrics (errors, cost, latency, success, escalations) catches regressions within hours. Safety teams also monitor traces for misuse patterns and prompt-injection attempts across many conversations, which no single conversation reveals.</p>`,
 deeper:`<p>Traces also serve as an <b>audit log</b>: who asked the agent to do what, which data it accessed and which actions it took, increasingly required for compliance in finance, health and under the EU AI Act's record-keeping rules for high-risk systems (these apply from December 2027).</p>`})},
 bind(L){const S=L.S('tr');document.querySelectorAll('#pane [data-m]').forEach(b=>b.onclick=()=>{S.m=+b.dataset.m;L.rerender()});$('#th').oninput=e=>{S.th=S.th||{};S.th[S.m??0]=+e.target.value;L.rerender()}}},
{id:'tr-data',name:'From traces to training data',short:'and other uses',focus:['store','evals','data','model'],
 render(L){const S=L.S('tr'),red=S.red??true;
 const ex={messages:[{role:'user',content:`I'd like a refund for order 4471, the headphones arrived broken. My email is ${red?'[EMAIL]':'jana.novak@example.com'}`},{role:'assistant',tool_call:'search_orders({"order":"4471"})'},{role:'tool',content:'#4471 Aurora X2 headphones, €249.00'},{role:'assistant',tool_call:'refund_policy("damaged item")'},{role:'tool',content:'damaged on arrival: full refund'},{role:'assistant',tool_call:'request_approval({"order":"4471","amount":249.00})'},{role:'tool',content:'approved'},{role:'assistant',content:'I\'ve refunded €249.00 for order 4471…'}]};
 const USES=[['Debugging','replay a failed run step by step'],['Evaluation','check paths, not just answers'],['Monitoring','dashboards and alerts on live traffic'],['Audit and compliance','who did what, with which data'],['Cost control','tokens and tool spend per feature or customer'],['Safety','detect misuse and injection patterns'],['Training data','good runs become fine-tuning and RL examples'],['Red-team cases','failures become permanent regression tests']];
 return L.page({lede:'Successful traces are some of the most valuable data an AI team has: real tasks, solved correctly, with every step shown. They become examples to fine-tune or reinforce better agents, after cleaning.',
 tryIt:`<label class="chk"><input type="checkbox" id="red" ${red?'checked':''}> Redact personal data before export</label>
 <pre class="code">${L.esc(JSON.stringify(ex))}</pre>
 ${red?'':'<div class="verdict same">An email address would be baked into training data. Traces often contain personal and confidential data: redact it, limit retention, and control who can read traces.</div>'}
 <p style="margin:12px 0 6px;font-weight:600">What traces are used for</p>
 <div class="grid2">${USES.map(([a,b])=>`<div class="tile"><b>${a}</b><small>${b}</small></div>`).join('')}</div>`,
 tryTitle:'Try it: export a run as a training example',
 why:`<p>The loop closes here: agents produce traces, evaluations score them, the best become training data (Fine-tuning, RLHF, Self-improvement), failures become tests (Test pipelines, Red-teaming), and monitoring watches the next version. Teams that log well improve fastest.</p>`,
 deeper:`<p>When using traces for training, filter by verified success (not just "the user didn't complain"), balance task types, remove personal data, and respect customer agreements: many business contracts forbid training on customer data, and providers' enterprise terms usually promise not to.</p>`})},
 bind(L){$('#red').onchange=e=>{L.S('tr').red=e.target.checked;L.rerender()}}}
]});
}
