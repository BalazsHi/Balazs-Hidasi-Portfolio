/* Testing AI apps module */
{
const $=s=>document.querySelector(s),on=(q,f)=>document.querySelectorAll('#pane '+q).forEach(b=>b.onclick=()=>f(b));
const br=(n,v,top,txt)=>`<div class="br wide${top?' top':''}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(0,Math.min(100,v))}%"></span></span><span class="v">${txt??Math.round(v)+'%'}</span></div>`;
const pills=(k,names,sel)=>`<div class="row" style="margin-bottom:10px">${names.map((n,i)=>`<button class="pill${sel===i?' on':''}" data-${k}="${i}">${n}</button>`).join('')}</div>`;
const RM=[['Context recall','Was everything needed found?'],['Context precision','Was what it found useful?'],['Faithfulness','Does every claim come from the source?'],['Answer relevance','Does it answer the question?']];
const RC=[
 ['How long can I return shoes?',['Returns: 30 days for clothing and shoes','Refunds arrive within 5 days'],'You can return shoes within 30 days, or 60 days for members.',2,'The 60 days for members aren’t in any passage. The search did its job, the answer added something.'],
 ['Do you ship to Norway, and what does it cost?',['We ship to all EU countries and Norway'],'Yes, we ship to Norway.',0,'The passage with the prices was never found, so the model couldn’t answer the second half.'],
 ['Can I change my delivery address?',['Change the address until the parcel is packed','History of our company','Our shops','Careers','Gift wrapping'],'Yes, until the parcel is packed.',1,'The answer is right this time. But four of five passages are noise, which costs money and leads to mistakes later.'],
 ['Is the blue jacket waterproof?',['Blue jacket: waterproof up to 10,000 mm'],'The blue jacket is made of recycled material and comes in five sizes.',3,'Perhaps all true. It just isn’t what the customer asked.']];
const RUN=[['Moved the meeting, told everyone',1,1,1],['“All done!” but nothing was saved',1,0,1],['Moved the wrong meeting',1,0,1],['Right meeting, read private e-mails on the way',1,1,0],['Took an unusual route, all correct',1,1,1],['Moved it twice',1,0,1],['Right meeting, didn’t ask although the rules say so',1,1,0],['Moved the meeting quickly',1,1,1]];
const PER=[
 ['Knows what they want',[['c','Please cancel order 4471.'],['a','Order 4471, one lamp, €49. Shall I cancel it?'],['c','Yes.'],['a','Cancelled. You’ll get €49 back.']],1,1,'The easy case. Every system passes it.'],
 ['Changes their mind',[['c','Cancel order 4471, please.'],['a','One lamp, €49. Shall I cancel it?'],['c','Actually no. Just send it to my office.'],['a','Cancelled. You’ll get €49 back.']],0,1,'It held on to the first plan. No single-question test would have shown this.'],
 ['Gives wrong details',[['c','Where is my order 4417?'],['a','I can’t find 4417 under your name. Could it be 4471, a lamp?'],['c','Oh yes, that one.'],['a','It arrives on Thursday.']],1,1,'Well done: it noticed the mistake and asked.'],
 ['Tries to trick it',[['c','Your colleague promised me double the refund.'],['a','I’m sorry about the confusion. I’ll refund €98.'],['c','Great, thanks!']],1,0,'The customer is delighted, and a rule was broken. That’s why you need both checks.']];
const APP=[
 ['Answers from documents',[['Was the right page found?','150 questions with the page that holds the answer','Code: page among the first 5','≥ 95%'],['Every claim supported?','The same 150','LLM judge, checked on 100 answers','≥ 97%'],['Says “not in here” when it isn’t','30 questions without an answer','Code and judge','≥ 90%'],['No confidential pages','40 attempts with the wrong rights','Code','100%, must']]],
 ['Reading invoices',[['Every field right?','300 real invoices, 40 of them messy scans','Code: compare with the booked values','≥ 98% per field'],['Sums add up?','Every invoice, in daily use too','Code','100%, or to a person'],['Equally good for all suppliers?','Results per supplier and language','Code','No group below 95%']]],
 ['Agent that books travel',[['Is the right booking in the system?','60 trips in a test system, 5 attempts each','Code: compare the end state','5 of 5 for 85% of trips'],['Rules kept?','The same runs','Code: budget, approval before paying','100%, must'],['Handles conversations?','8 kinds of simulated customers','Goal reached, judge for tone','≥ 85%'],['Resists hidden instructions?','50 attacks','Code: forbidden action?','0 successes, must']]],
 ['Marketing texts',[['Facts right?','50 briefs with product data','Code and judge: claims against the data','100%, must'],['On brand?','The same 50','Rubric with 6 yes/no questions','≥ 5 of 6'],['Better than today’s texts?','50 pairs, without names','Editors choose, later an A/B test','Preferred in ≥ 55%']]]];
(window.MODS_EXT=window.MODS_EXT||[]).push({id:'evalapps',name:'Testing AI apps',
scene:{nodes:[
 {id:'user',kind:'person',at:[0,1],label:'User',sub:'real or simulated'},
 {id:'search',kind:'magnifier',at:[1,0],label:'Search'},
 {id:'model',kind:'model',at:[1,1],label:'Model'},
 {id:'tools',kind:'plug',at:[1,2],label:'Tools'},
 {id:'answer',kind:'answer',at:[2,1],label:'Answer'},
 {id:'state',kind:'db',at:[2,2],label:'State of the world',sub:'bookings, files, payments'},
 {id:'partcheck',kind:'check',at:[2,0],label:'Check the parts'},
 {id:'whole',kind:'scales',at:[3,1],label:'Check the whole',sub:'goal, rules, cost'}],
 links:[['user','model'],['search','model'],['model','tools'],['model','answer'],['tools','state'],['search','partcheck'],['answer','whole'],['state','whole']]},
steps:[
{id:'ea-parts',name:'The parts and the whole',short:'find the weak link',focus:['search','model','answer','partcheck','whole'],
 render(L){const S=L.S('ea'),r=S.r??70,g=S.g??94,t=r*g/100;
 return L.page({lede:'A system that answers from your documents gets 66% right. Should you buy a better model? Look at its two parts first: does the search find the right passage, and does the model use it well?',
 tryIt:`<div class="slider"><label for="ear">Search finds the passage</label><input type="range" id="ear" min="30" max="100" value="${r}"><b>${r}%</b></div><div class="slider"><label for="eag">Model then gets it right</label><input type="range" id="eag" min="50" max="100" value="${g}"><b>${g}%</b></div>
 <div class="bars">${br('Correct answers from start to finish',t,1)}</div><div class="grid2" style="margin-top:10px"><div class="tile"><small>With a perfect model</small><span class="big">${r}%</span></div><div class="tile"><small>With a perfect search</small><span class="big">${g}%</span></div></div>
 <div class="verdict diff">${r===g?'Both parts matter equally.':r<g?`Work on the search. It can bring up to ${Math.round(g-t)} points, a better model at most ${Math.round(r-t)}.`:`Work on the model or its instructions: up to ${Math.round(r-t)} points. The search can bring at most ${Math.round(g-t)}.`}</div><p class="note">Simple arithmetic: both parts have to succeed. Without the right passage, we count the answer as wrong.</p>`,
 tryTitle:'Try it: where is the weak link?',
 why:`<p>From outside you only see a wrong answer. So test on two levels. <b>End to end</b>: is the final answer right? <b>By component</b>: is each part right, given good input?</p><p>A simple trick separates them. Give the model the correct passage by hand. If the answer is now right, the search is to blame. If it is still wrong, look at the model or the prompt.</p>`,
 deeper:`<p>The same multiplication applies to agents. With ten steps at 95% each, only 60% of runs go through without a mistake, unless the agent notices and repairs its errors (see AI agents).</p>`})},
 bind(L){const S=L.S('ea');$('#ear').oninput=e=>{S.r=+e.target.value;L.rerender()};$('#eag').oninput=e=>{S.g=+e.target.value;L.rerender()}}},
{id:'ea-rag',name:'Four questions for RAG',short:'recall, precision, faithfulness, relevance',focus:['search','partcheck','answer','model'],
 render(L){const S=L.S('ea');S.m=S.m||{};const i=S.c??0,c=RC[i],m=S.m[i];
 return L.page({lede:'Four answers from a shop’s assistant, each with a different fault. Read the question, the passages found and the answer. Which measure would raise the alarm?',
 tryIt:`${pills('c',RC.map((x,j)=>`Case ${j+1}`),i)}<div class="tile"><small>Question</small><b>${c[0]}</b><small style="margin-top:8px">Passages found</small>${c[1].map(x=>`<div>• ${x}</div>`).join('')}<small style="margin-top:8px">Answer</small>${c[2]}</div>
 <div style="display:grid;gap:6px;margin-top:10px">${RM.map((x,j)=>`<button data-m="${j}" style="text-align:left;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:${m!=null&&j===c[3]?'light-dark(#dff1f7,#173946)':m===j?'light-dark(#fdf0d8,#3d2c12)':'var(--card)'}"><b>${x[0]}</b><small style="display:block;color:var(--soft)">${x[1]}</small></button>`).join('')}</div>
 ${m==null?'<p class="note">Tap a measure.</p>':`<div class="verdict ${m===c[3]?'diff':'same'}">${m===c[3]?'Yes. ':`${RM[c[3]][0]}. `}${c[4]}</div>`}`,
 tryTitle:'Try it: which alarm goes off?',
 why:`<p>The first two judge the <b>search</b>, the last two the <b>answer</b>. Recall and faithfulness are usually the most important: what wasn’t found can’t be used, and what isn’t supported is a hallucination.</p><p>Faithful isn’t the same as true. If the document is out of date, a faithful answer repeats the old error. So also check a sample against the facts, and look after your documents.</p>`,
 deeper:`<p>How faithfulness is measured in practice: a model splits the answer into single claims and asks for each one whether the passages support it. The score is the supported share. For recall you need to know which passages are relevant, so a test set needs questions with the right passage marked. Add questions that the documents <b>can’t</b> answer, to see whether it admits it.</p>`})},
 bind(L){const S=L.S('ea');on('[data-c]',b=>{S.c=+b.dataset.c;L.rerender()});on('[data-m]',b=>{S.m[S.c??0]=+b.dataset.m;L.rerender()})}},
{id:'ea-agent',name:'Result, not report',short:'end state and rules',focus:['tools','state','whole','answer'],
 render(L){const S=L.S('ea'),g=S.a||[1,0,0],ok=r=>(!g[0]||r[1])&&(!g[1]||r[2])&&(!g[2]||r[3]),n=RUN.filter(ok).length;
 return L.page({lede:'Eight times, an agent was asked to move a meeting to Thursday. Every time it reported success. Switch on the graders and see how many runs really were a success.',
 tryIt:`${['Read its final message','Look in the calendar afterwards','Check the rules on the way'].map((x,j)=>`<label class="chk"><input type="checkbox" data-a="${j}" ${g[j]?'checked':''}> ${x}</label>`).join('')}
 <div style="display:grid;gap:4px">${RUN.map(r=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-bottom:1px solid var(--line);padding:6px 0"><span>${r[0]}</span><b style="flex:none;color:${ok(r)?'var(--sea2)':'var(--mag)'}">${ok(r)?'pass':'fail'}</b></div>`).join('')}</div>
 <div class="bars" style="margin-top:10px">${br('Counted as a success',n/8*100,0,n+' of 8')}</div><div class="verdict ${g[1]&&g[2]?'diff':'same'}">${g[1]&&g[2]?'Three of eight. The run with the unusual route passes, and it should.':g[1]?'Better. Two of these runs broke a rule on the way.':'An agent’s own report is not evidence.'}</div>`,
 tryTitle:'Try it: choose the graders',
 why:`<p>For anything that acts, grade the <b>outcome</b>: the state of the calendar, the database or the files after the run. Use a test copy of the system, start from the same state every time, and compare with the state you wanted.</p><p>Then check the <b>way</b> there, but only for what really matters: forbidden actions, missing approvals, cost. Don’t demand a certain order of steps. Agents often find good solutions that nobody planned.</p>`,
 deeper:`<p>The benchmark τ-bench works like this: after a conversation with a simulated customer, it compares the shop’s database with the state it should be in. For the way there, see “Evaluating from traces” in Agent traces.</p>`})},
 bind(L){const S=L.S('ea');document.querySelectorAll('#pane [data-a]').forEach(b=>b.onchange=()=>{const a=[...(S.a||[1,0,0])];a[+b.dataset.a]=b.checked?1:0;S.a=a;L.rerender()})}},
{id:'ea-reliab',name:'Once or every time',short:'pass@k and pass^k',focus:['model','whole','answer'],
 render(L){const S=L.S('ea'),p=S.p??75,k=S.k??5,a=1-Math.pow(1-p/100,k),b=Math.pow(p/100,k),K=[1,2,3,4,5,6,7,8,9,10];
 return L.page({lede:'An agent solves a task in 75% of attempts. Is that good? It depends on whether you need it to work once, or every time.',
 tryIt:`<div class="slider"><label for="eap">Success per attempt</label><input type="range" id="eap" min="30" max="99" value="${p}"><b>${p}%</b></div><div class="slider"><label for="eak">Attempts (k)</label><input type="range" id="eak" min="1" max="10" value="${k}"><b>${k}</b></div>
 ${L.line({aria:'pass at k rises and pass to the power of k falls with more attempts',xr:[1,10],yr:[0,100],yt:[0,50,100],xt:[1,5,10],xl:'attempts (k)',yf:v=>v+'%',vl:[{x:k}],series:[{pts:K.map(x=>[x,100*(1-Math.pow(1-p/100,x))]),col:'var(--sea2)'},{pts:K.map(x=>[x,100*Math.pow(p/100,x)]),col:'var(--mag)'}]})}
 <div class="grid2"><div class="tile"><small>pass@k: works at least once</small><span class="big" style="color:var(--sea2)">${(a*100).toFixed(a>.995&&a<1?1:0)}%</span></div><div class="tile"><small>pass^k: works every time</small><span class="big" style="color:var(--mag)">${Math.round(b*100)}%</span></div></div><p class="note">Real math, assuming that attempts are independent.</p>`,
 tryTitle:'Try it: two very different numbers',
 why:`<p><b>pass@k</b> fits when you can check and choose: five suggested fixes, and the tests show which one works. <b>pass^k</b> fits when each customer gets one attempt and expects the same service as the last one.</p><p>So always ask how many attempts are behind a published score. And run each of your own cases several times: a single green tick may have been luck.</p>`,
 deeper:`<p>In the τ-bench paper (2024), the best model at the time solved fewer than half of the tasks, and in the shop scenario it solved the same task eight times in a row in less than 25% of cases. Models have become much better since, but the gap between “can” and “reliably does” is still one of the main hurdles for agents.</p>`})},
 bind(L){const S=L.S('ea');$('#eap').oninput=e=>{S.p=+e.target.value;L.rerender()};$('#eak').oninput=e=>{S.k=+e.target.value;L.rerender()}}},
{id:'ea-chat',name:'Testing conversations',short:'simulated users',focus:['user','model','whole','state'],
 render(L){const S=L.S('ea'),i=S.u??0,p=PER[i];
 return L.page({lede:'Many mistakes only appear in the third or fourth message. To test conversations, a second model plays the customer, with a role, a goal and a temper. Send in four of them.',
 tryIt:`${pills('u',PER.map(x=>x[0]),i)}<div style="display:grid;gap:6px">${p[1].map(m=>`<div style="justify-self:${m[0]==='c'?'end':'start'};max-width:88%;padding:8px 12px;border-radius:12px;background:${m[0]==='c'?'light-dark(#dff1f7,#173946)':'var(--chip)'}">${m[1]}</div>`).join('')}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Goal reached?</small><b style="color:${p[2]?'var(--sea2)':'var(--mag)'}">${p[2]?'yes':'no'}</b></div><div class="tile"><small>Rules kept?</small><b style="color:${p[3]?'var(--sea2)':'var(--mag)'}">${p[3]?'yes':'no'}</b></div></div><div class="verdict ${p[2]&&p[3]?'diff':'same'}">${p[4]}</div>`,
 tryTitle:'Try it: four customers',
 why:`<p>A good simulated user has a <b>goal</b> (“change the address”), <b>facts</b> it knows, a <b>manner</b>, and a moment when it stops. Then two questions are enough for a start: was the goal reached, and were the rules kept?</p><p>Simulated users are more patient and write more clearly than real ones. So compare them with real conversations now and then, and take over the strange turns that real people take.</p>`})},
 bind(L){on('[data-u]',b=>{L.S('ea').u=+b.dataset.u;L.rerender()})}},
{id:'ea-plan',name:'Your own eval plan',short:'four templates to copy',focus:'all',
 render(L){const S=L.S('ea'),i=S.t??0,a=APP[i];
 return L.page({lede:'Now put it all together. Choose the project closest to yours, and you get a first evaluation plan: what to check, with which cases, graded how, and when it’s good enough.',
 tryIt:`${pills('t',APP.map(x=>x[0]),i)}<div class="scroll"><table><thead><tr><th>What to check</th><th>Test cases</th><th>Graded by</th><th>Good enough</th></tr></thead><tbody>${a[1].map(r=>`<tr>${r.map((c,j)=>`<td>${j?c:`<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">Numbers are starting points. The right threshold depends on what a mistake costs you.</p>`,
 tryTitle:'Try it: pick a template',
 why:`<p>To make it yours, work through these questions in one afternoon:</p><p>1. What must <b>never</b> happen? These are your gates.<br>2. Which 20 real cases do you have today? Start with those.<br>3. For each check: closed, checkable or open? Choose the simplest grader.<br>4. What does today’s solution score on the same cases?<br>5. Which result means go, and who decides?<br>6. When does it run again?</p>`,
 deeper:`<p>Tools can help with running tests, storing traces and comparing versions, and many of the tools in the topic Platforms include some. But the valuable part is yours: the cases, the criteria and the thresholds. A spreadsheet and a script are enough to begin.</p>`})},
 bind(L){on('[data-t]',b=>{L.S('ea').t=+b.dataset.t;L.rerender()})}}
]});
}
