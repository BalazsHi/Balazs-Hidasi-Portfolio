/* AI agents module */
{
const $=s=>document.querySelector(s);
const TRACE=[
 {who:'You',k:'user',t:'The test for add() in calculator.py is failing. Please fix it.',f:['user','model'],tok:40},
 {who:'Model → tool call',k:'call',t:'I\'ll look at the code first.\nread_file(path="calculator.py")',f:['model','perm','read'],tok:60},
 {who:'Tool result',k:'obs',t:'def add(a, b):\n    return a - b\n\ndef mul(a, b):\n    return a * b',f:['read','ctx','model'],tok:120},
 {who:'Model → tool call',k:'call',t:'add() subtracts instead of adding.\nedit_file(path="calculator.py", old="return a - b", new="return a + b")',f:['model','perm','edit'],tok:90},
 {who:'Tool result',k:'obs',t:'calculator.py updated (1 line changed).',f:['edit','ctx','model'],tok:20},
 {who:'Model → tool call',k:'call',t:'Let me check the fix.\nrun_tests()',f:['model','perm','test'],tok:30},
 {who:'Tool result',k:'obs',t:'3 passed in 0.04s',f:['test','ctx','model'],tok:15},
 {who:'Model → final answer',k:'final',t:'Fixed: add() was subtracting. I changed it to a + b and all 3 tests pass.',f:['model','user'],tok:30}];
const TOOLS=[
 {name:'get_weather',desc:'Current weather for a city',params:'{ "city": string }'},
 {name:'search_web',desc:'Search the web and return the top results',params:'{ "query": string }'},
 {name:'send_email',desc:'Send an email',params:'{ "to": string, "subject": string, "body": string }'}];
const REQ=[
 {q:'Do I need an umbrella in Lisbon right now?',a:0,call:'get_weather({"city": "Lisbon"})',res:'{"city":"Lisbon","condition":"light rain","temp_c":14}',fin:'Yes, take one: there\'s light rain in Lisbon right now (14 °C).'},
 {q:'Who won the most recent Tour de France?',a:1,call:'search_web({"query": "most recent Tour de France winner"})',res:'[3 search results with titles and snippets]',fin:'(The model answers from the search results and cites them.)'},
 {q:'Email Sam that the meeting moved to 3 pm.',a:2,call:'send_email({"to": "sam@example.com", "subject": "Meeting moved", "body": "Hi Sam, the meeting is now at 3 pm."})',res:'Held for approval: sending email needs a yes from you.',fin:'(Nothing is sent until you approve. See Guardrails.)'}];
const ACTS=[
 {a:'Read calculator.py',c:0},{a:'Run the test suite',c:2},{a:'Edit calculator.py',c:1},{a:'Delete the build/ folder',c:1},{a:'git push to the main branch',c:3},{a:'Email the customer about the fix',c:3},{a:'Install a package from the internet',c:2}];
const CATS=['Reading files','Editing files','Running commands','External or irreversible actions'];

const step={id:'agt-play',name:'Watch an agent work',short:'the loop in action',
 get focus(){const S=window.LX.S('agt');return TRACE[S.k||0].f.concat(['harness'])},
 render(L){const S=L.S('agt'),k=S.k||0;const tok=TRACE.slice(0,k+1).reduce((s,x)=>s+x.tok,0)+1200;
 return L.page({lede:'Your errand for Mr Costa ran in a loop, and here you see one from the inside. The model can\'t do anything except write text, so a program around it, the harness, reads that text, runs the tools it asks for, and feeds the results back in. Step through a real-looking session.',
 tryIt:`<ol class="trace">${TRACE.map((x,i)=>`<li class="${i===k?'cur':i>k?'fut':''}"><b>${x.who}</b><span style="white-space:pre-wrap;${x.k!=='user'&&x.k!=='final'?'font-family:ui-monospace,Menlo,monospace;font-size:13px':''}">${L.esc(x.t)}</span></li>`).join('')}</ol>
 <div class="row" style="margin-top:10px"><button class="btn mag" id="nx" ${k>=TRACE.length-1?'disabled style="opacity:.5"':''}>Next step</button><button class="btn alt" id="r0">Start over</button></div>
 <div class="stats"><div><b>${k+1}/${TRACE.length}</b>steps</div><div><b>${tok.toLocaleString('en')}</b>tokens in context</div><div><b>${TRACE.slice(0,k+1).filter(x=>x.k==='call').length}</b>tool calls</div></div>
 <p class="note">Token counts include about 1,200 for the system prompt and tool descriptions. The 3D view lights up whichever part is active.</p>`,
 why:`<p>Every turn of the loop is one ordinary run of the Transformer: the whole conversation so far goes in, and the model predicts what comes next. Sometimes that's a tool call in a fixed format; the harness spots it, executes it, appends the result, and runs the model again. When the model writes a normal answer instead, the loop ends.</p><p>The model is the brain, but the harness decides what tools exist, what's allowed, what gets remembered and when to stop.</p>`,
 deeper:`<p>This pattern is often called ReAct (reason + act, Yao et al. 2022). Coding agents such as Claude Code, Codex and Cursor's agent, and browser agents, are all harnesses of this kind, differing in their tools, permissions and how they manage context.</p>`})},
 bind(L){const S=L.S('agt');$('#nx').onclick=()=>{S.k=Math.min(TRACE.length-1,(S.k||0)+1);L.rerender()};$('#r0').onclick=()=>{S.k=0;L.rerender()}}};

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'agents',name:'AI agents',
scene:{nodes:[
 {id:'sub',kind:'minis',at:[1,0],label:'Sub-agents',sub:'helpers for side tasks'},
 {id:'read',kind:'file',at:[3,0],label:'read_file'},
 {id:'user',kind:'person',at:[0,1],label:'You'},
 {id:'model',kind:'model',at:[1,1],label:'LLM',sub:'decides the next step'},
 {id:'perm',kind:'lock',at:[2,1],label:'Permission check'},
 {id:'edit',kind:'pencil',at:[3,1],label:'edit_file'},
 {id:'harness',kind:'loop',at:[0,2],label:'Agent harness',sub:'the loop around the model'},
 {id:'ctx',kind:'docs',at:[1,2],label:'Context window',sub:'everything so far'},
 {id:'test',kind:'terminal',at:[3,2],label:'run_tests'}],
 links:[['user','model'],['model','user'],['model','perm'],['perm','read'],['perm','edit'],['perm','test'],['test','ctx',{label:'results'}],['ctx','model'],['model','sub'],['harness','ctx']]},
steps:[step,
{id:'agt-tools',name:'Tool calling',short:'text in, actions out',focus:['model','perm','read','edit','test','harness'],
 render(L){const S=L.S('agt'),r=S.r||0,pick=S.tp;const R=REQ[r];
 return L.page({lede:'Tools are described to the model in plain text: a name, what it does, and its inputs. When the model wants one, it writes a structured call. The harness does the real work.',
 tryIt:`<p style="margin:0 0 4px;font-weight:600">Tools the model has been told about</p>
 <pre class="code">${TOOLS.map(t=>`${t.name}: ${t.desc}\n  inputs ${t.params}`).join('\n\n')}</pre>
 <div class="row" style="margin:8px 0">${REQ.map((x,i)=>`<button class="pill${i===r?' on':''}" data-r="${i}">${L.esc(x.q)}</button>`).join('')}</div>
 <p style="margin:6px 0 4px">You are the model. Which tool do you call?</p>
 <div class="row">${TOOLS.map((t,i)=>`<button class="btn ${pick===i?(i===R.a?'':'mag'):'alt'}" data-t="${i}">${t.name}</button>`).join('')}</div>
 ${pick!=null?(pick===R.a?`<p style="margin:10px 0 2px;font-weight:600">The model writes</p><pre class="code">${L.esc(R.call)}</pre><p style="margin:6px 0 2px;font-weight:600">The harness runs it and appends</p><pre class="code">${L.esc(R.res)}</pre><div class="bub a good"><small>Model, next turn</small>${L.esc(R.fin)}</div>`:'<div class="verdict same">That tool can\'t answer this. Real models pick well when tool descriptions are clear and distinct, and badly when two tools sound alike.</div>'):''}`,
 why:`<p>Models are trained (with fine-tuning and RL) to emit tool calls in an exact format and to read results that come back. The harness validates the call, checks permissions, runs it, and returns the output as text. To the model, a weather API, a database, a browser or a code sandbox all look the same: text in, text out.</p>`,
 deeper:`<p>The Model Context Protocol (MCP), introduced by Anthropic in 2024 and now widely supported, standardises how tools and data sources describe themselves to any harness. Tool descriptions eat context tokens, so harnesses with hundreds of tools load descriptions on demand.</p>`})},
 bind(L){const S=L.S('agt');document.querySelectorAll('#pane [data-r]').forEach(b=>b.onclick=()=>{S.r=+b.dataset.r;S.tp=null;L.rerender()});document.querySelectorAll('#pane [data-t]').forEach(b=>b.onclick=()=>{S.tp=+b.dataset.t;L.rerender()})}},
{id:'agt-context',name:'Managing the context',short:'memory is finite',focus:['ctx','model','harness'],
 render(L){const S=L.S('agt'),n=S.n??40,trim=!!S.trim,sum=!!S.sum;const LIM=128;
 const tokAt=(i,tr,su)=>{let t=3;for(let j=1;j<=i;j++){t+=tr?.6+(j>i-5?1.8:0):2.4;if(su&&t>LIM*.8)t=LIM*.25}return t};
 const xs=Array.from({length:81},(_,i)=>i);const cur=tokAt(n,trim,sum);
 return L.page({lede:'The model has no memory except its context window, and every tool result is appended to it. Long tasks fill it up. What the harness keeps, cuts and summarises decides how far an agent can go.',
 tryIt:`<div class="slider"><label for="cn">Steps taken</label><input type="range" id="cn" min="1" max="80" value="${n}"><b>${n}</b></div>
 <label class="chk"><input type="checkbox" id="ctrim" ${trim?'checked':''}> Shorten old tool outputs (keep the last 5 in full)</label>
 <label class="chk"><input type="checkbox" id="csum" ${sum?'checked':''}> Summarise the session when 80% full</label>
 ${L.line({series:[{pts:xs.map(i=>[i,tokAt(i,false,false)]),col:'var(--slate)',label:'keep everything',dash:true},{pts:xs.map(i=>[i,tokAt(i,trim,sum)]),col:'var(--mag)',label:trim||sum?'your settings':''}],xr:[0,80],yr:[0,200],xt:[0,20,40,60,80],yt:[0,64,128,200],yf:v=>v+'k',xl:'agent steps',hl:[{y:LIM,col:'var(--mag)',label:'context limit 128k'}],vl:[{x:n,col:'var(--ink)'}],aria:'Tokens in context over steps'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Tokens in context now</small><span class="big" style="color:${cur>LIM?'var(--mag)':'inherit'}">${cur>LIM?'over limit':Math.round(cur)+'k'}</span></div><div class="tile"><small>Cost of the next step</small><span class="big">${Math.round(Math.min(cur,LIM))}k</span><small>tokens read again</small></div></div>
 <p class="note">Assumes about 2,400 tokens per step (a file read or test log). Real arithmetic on those assumptions.</p>`,
 why:`<p>Every step re-reads the whole context, so long sessions get slower and more expensive, and models get less reliable when the window is very full. Harnesses fight this by trimming stale tool output, summarising ("compaction"), saving notes to files the agent can re-read later, and handing self-contained subtasks to sub-agents that start with a clean context and return only a short result.</p>`,
 deeper:`<p>Prompt caching makes re-reading an unchanged prefix much cheaper, which is why harnesses try to only append to the context rather than edit earlier parts. Memory tools that persist across sessions are the same idea at a longer timescale.</p>`})},
 bind(L){const S=L.S('agt');$('#cn').oninput=e=>{S.n=+e.target.value;L.rerender()};$('#ctrim').onchange=e=>{S.trim=e.target.checked;L.rerender()};$('#csum').onchange=e=>{S.sum=e.target.checked;L.rerender()}}},
{id:'agt-guard',name:'Guardrails and permissions',short:'what it may do alone',focus:['perm','read','edit','test','model'],
 render(L){const S=L.S('agt');S.pol=S.pol||['allow','ask','ask','block'];const P=S.pol;const lab={allow:'Allowed',ask:'Asks you',block:'Blocked'};
 return L.page({lede:'An agent acts on real systems, and models make mistakes or can be tricked by text they read. The harness decides which actions run automatically, which need your approval and which are off-limits.',
 tryIt:`${CATS.map((c,i)=>`<div class="row" style="justify-content:space-between;margin:6px 0"><span style="font-weight:600">${c}</span><span class="row">${['allow','ask','block'].map(v=>`<button class="pill${P[i]===v?' on':''}" data-c="${i}" data-v="${v}">${lab[v]}</button>`).join('')}</span></div>`).join('')}
 <p style="margin:12px 0 4px;font-weight:600">What happens when the agent tries to…</p>
 ${ACTS.map(a=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${L.esc(a.a)}</span><span class="tag2 ${P[a.c]==='allow'?'ok':P[a.c]==='ask'?'ask':'no'}">${lab[P[a.c]]}</span></div>`).join('')}
 ${P[3]==='allow'?'<div class="verdict same">Risky: the agent could push broken code or email a customer with nobody checking. One misread instruction is enough.</div>':P.every(x=>x==='ask')?'<div class="verdict same">Safe but tiring: approving every file read trains people to click yes without looking.</div>':'<div class="verdict diff">A sensible balance: routine work flows, anything that leaves the sandbox or can\'t be undone waits for a person.</div>'}`,
 why:`<p>Good harnesses combine permission rules with a <b>sandbox</b> (a container or VM where mistakes are cheap), limits on network access, and logging of every action. The guiding question for each action: can it be undone, and does it reach anyone outside?</p>`,
 deeper:`<p>The main reason for these limits is <b>prompt injection</b>: text that the agent reads can carry orders (see Red-teaming). Training makes a model harder to fool, and permissions limit the damage when it is fooled all the same.</p><p>In a company, an agent is a new kind of user. Good practice is to give each agent its own credentials, the narrowest rights that its task needs, human approval for risky actions, and full traces (see Agent traces).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-c]').forEach(b=>b.onclick=()=>{L.S('agt').pol[+b.dataset.c]=b.dataset.v;L.rerender()})}},
{id:'agt-reliable',name:'Reliability compounds',short:'why long tasks are hard',focus:['harness','model','sub','ctx'],
 render(L){const S=L.S('agt'),r=S.rel??.98,n=S.steps??30,chk=!!S.chk;const pr=x=>chk?Math.pow(1-(1-r)*.25,x):Math.pow(r,x);const xs=Array.from({length:101},(_,i)=>i);
 return L.page({lede:'If each step of a task goes right 98% of the time, a 30-step task succeeds only about half the time. Small error rates multiply, which is why long autonomous tasks are the frontier for agents.',
 tryIt:`<div class="slider"><label for="rl">Per-step reliability</label><input type="range" id="rl" min="0.9" max="0.999" step="0.001" value="${r}"><b>${(r*100).toFixed(1)}%</b></div>
 <div class="slider"><label for="sn">Steps in the task</label><input type="range" id="sn" min="1" max="100" value="${n}"><b>${n}</b></div>
 <label class="chk"><input type="checkbox" id="chk" ${chk?'checked':''}> Agent checks its work and fixes 75% of its own mistakes (e.g. runs tests)</label>
 ${L.line({series:[{pts:xs.map(x=>[x,pr(x)*100]),col:'var(--mag)',area:true}],xr:[0,100],yr:[0,100],xt:[0,25,50,75,100],yt:[0,50,100],yf:v=>v+'%',xl:'steps in the task',vl:[{x:n,col:'var(--ink)'}],aria:'Task success versus number of steps'})}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Chance the whole task succeeds</small><span class="big" style="color:var(--mag)">${(pr(n)*100).toFixed(pr(n)<.1?1:0)}%</span></div><div class="tile"><small>Steps before success drops below 50%</small><span class="big">${Math.floor(Math.log(.5)/Math.log(chk?1-(1-r)*.25:r))}</span></div></div>
 <p class="note">Real math: success = reliability ^ steps, assuming independent errors.</p>`,
 why:`<p>This is why the best agents verify as they go: run the tests, re-read the file, check the page loaded. Catching errors turns a multiplying risk into a recoverable one. It's also why harnesses break big jobs into smaller pieces, sometimes handing them to <b>sub-agents</b> that work in parallel with their own clean context, with an orchestrator combining the results.</p>`,
 deeper:`<p>Benchmarks such as SWE-bench (fixing real GitHub issues) and METR's measurements of task length show agents steadily handling longer tasks; METR measures how long a task AI agents can complete at 50% reliability. In 2025 that length was doubling about every seven months; its November 2026 update puts it nearer every three to four months, with wide error bars.</p>`})},
 bind(L){const S=L.S('agt');$('#rl').oninput=e=>{S.rel=+e.target.value;L.rerender()};$('#sn').oninput=e=>{S.steps=+e.target.value;L.rerender()};$('#chk').onchange=e=>{S.chk=e.target.checked;L.rerender()}}}
]});
}
