/* When to use AI module */
{
const $=s=>document.querySelector(s);
const OPT=[['s','Ordinary software'],['g','AI'],['c','AI with checks'],['n','Not AI']];
const TK=[
 {t:'Summarise 40 customer interviews into the main themes',a:'g',w:'Text-heavy, tedious for people, and easy to spot-check against the transcripts.'},
 {t:'Write unit tests and fix a failing build',a:'g',w:'Coding is AI\'s strongest area, and the tests verify the result automatically.'},
 {t:'Sort 1 million support tickets by topic',a:'g',w:'High volume, simple judgement, and a sample can be checked for accuracy.'},
 {t:'Work out the VAT on 10,000 invoices',a:'s',w:'The rule is known and exact. A formula is right every time, costs almost nothing and can be checked by an auditor.'},
 {t:'Draft a contract clause for a lawyer to review',a:'c',w:'Saves time, but a professional must stay responsible for the final wording.'},
 {t:'Suggest possible diagnoses for a doctor to consider',a:'c',w:'Useful as a second opinion; the decision, and the accountability, stay with the doctor.'},
 {t:'Approve or reject loan applications on its own',a:'n',w:'High stakes for people, legal accountability, and a risk of hidden bias. Regulated as high-risk in the EU.'},
 {t:'Quote last quarter\'s revenue from memory, without access to your data',a:'n',w:'The model doesn\'t know your private or recent data and may invent a number. With access to the data (RAG or tools), it becomes a good fit.'},
 {t:'Plan the shortest route for 40 deliveries',a:'s',w:'A classic job for a route-planning algorithm. It works through the options with real distances, while a language model can only suggest a route that sounds reasonable.'},
 {t:'Send a reminder when an invoice is 14 days overdue',a:'s',w:'A date and a condition: one line in any billing program. No judgement is needed.'}];
/* one job, done three ways. in/out = tokens per piece on a medium model at $2 and $10 per million (Dec 2026). err = share of pieces that go wrong (illustrative), sw = the same when software does the exact part */
const JOBS=[
 {n:'Add VAT to invoices',in:600,out:80,rule:0,ai:1,mix:0,best:0,w:'The rule is known from start to finish, so AI has nothing to add. It only brings a price and a chance of error.'},
 {n:'Read totals from scanned receipts',in:1500,out:120,rule:35,ai:3,mix:1,best:2,w:'Receipts all look different, so fixed rules for “where the total is” keep breaking. AI reads the picture, and software adds up the lines and flags every receipt that does not match its own total.'},
 {n:'Sort customer emails by topic',in:500,out:20,rule:28,ai:4,mix:4,best:1,w:'People write in a thousand ways, and a keyword list misses most of them. Nothing has to be calculated here, so software adds little beyond putting the email in the right folder.'},
 {n:'Decide who gets a refund',in:1200,out:150,rule:12,ai:6,mix:2,best:2,w:'The policy (14 days, unused, under €200) is a set of exact rules and belongs in software. What the customer wrote needs reading. AI fills in the form, software applies the policy.'}];
const CR=[
 ['rule','Can you write down the exact rule?',['Yes, completely','Parts of it','No'],[0,1,2]],
 ['io','Is the work mostly text, code, data or images?',['No, mostly physical or interpersonal','Partly','Yes, almost entirely'],[0,1,2]],
 ['ver','Can results be checked cheaply (tests, sources, a quick review)?',['Hard to check','With some effort','Easily or automatically'],[0,1,2]],
 ['err','How costly is a mistake?',['Severe or irreversible','Moderate','Small and fixable'],[0,1,2]],
 ['ctx','Does it need private or very recent information?',['Yes, and AI can\'t access it','Yes, but we can connect it','No'],[0,1,2]],
 ['vol','How often is it done?',['Rarely','Weekly','Many times a day'],[0,1,2]],
 ['acc','Must a person be accountable for each decision?',['Yes, by law or ethics','Somewhat','No']]];
const CAP=[
 {n:'Coding and software tasks',s:1,e:'The strongest area. Best agents solve almost three-quarters of Terminal-Bench 4.1 tasks (Dec 2026); METR estimates top models finish tasks that take experts up to about 27 hours, half of the time (Nov 2026).'},
 {n:'Writing, editing, summarising',s:1,e:'Fast, fluent and usually accurate when the source text is provided.'},
 {n:'Translation (major languages)',s:1,e:'Near-professional for common language pairs; weaker for rare languages and specialised terminology.'},
 {n:'Extraction and classification at scale',s:1,e:'Pulling fields from documents, sorting and tagging: cheap, fast and measurable.'},
 {n:'Explaining and tutoring',s:1,e:'Patient, adaptive explanations; best when the learner still does the thinking.'},
 {n:'Maths with verification',s:1,e:'Frontier models now solve many research-level problems when answers can be checked (vendor-reported, Dec 2026).'},
 {n:'Exact facts and citations from memory',s:0,e:'Hallucination risk: always ground in sources.'},
 {n:'Judgement that is hard to verify',s:0,e:'METR finds models still show worse judgement than human experts on tasks that are hard to check.'},
 {n:'Long, open-ended autonomy',s:0,e:'Success drops as tasks get longer and costlier; models did about 3× worse on METR\'s costlier task subset.'},
 {n:'Physical work',s:0,e:'The best robot models keep a real task going for about 7 minutes before getting stuck.'},
 {n:'Decisions about people',s:0,e:'Hiring, credit, medical and legal decisions need human accountability and bias testing, often by law.'},
 {n:'Precise visual details',s:0,e:'Counting many objects, exact measurements and spatial relations remain error-prone.'}];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'fit',name:'When to use AI',
scene:{nodes:[
 {id:'auto',kind:'loop',at:[2,0],label:'Automate',sub:'with spot checks'},
 {id:'model',kind:'model',at:[3,0],label:'AI'},
 {id:'rule',kind:'gear',at:[1,0],label:'Ordinary software',sub:'exact rules'},
 {id:'task',kind:'checklist',at:[0,1],label:'A task'},
 {id:'check',kind:'signpost',at:[1,1],label:'Fit check',sub:'rule? checkable? stakes?'},
 {id:'draft',kind:'pencil',at:[2,1],label:'AI drafts, human decides'},
 {id:'value',kind:'meter',at:[3,1],label:'Value',value:.6},
 {id:'no',kind:'rater',at:[2,2],label:'Keep it human',sub:'for now'},
 {id:'person',kind:'person',at:[3,2],label:'Person'}],
 links:[['task','check'],['check','rule'],['check','auto'],['check','draft'],['check','no'],['auto','model'],['draft','model'],['draft','person'],['no','person'],['model','value'],['person','value']]},
steps:[
{id:'fit-play',name:'Good fit or not?',short:'ten real tasks',focus:['task','check','rule','auto','draft','no'],
 render(L){const S=L.S('fit');S.a=S.a||{};const right=TK.filter((t,i)=>S.a[i]===t.a).length;
 return L.page({lede:'You have just judged one promise in three departments. Here are ten more tasks from different companies, and the line is not where most people expect it. Sort each one: does ordinary software do it better, is it one for AI, for AI with checks, or not for AI at all?',
 tryIt:TK.map((t,i)=>{const v=S.a[i];return `<div style="margin-bottom:10px"><p style="margin:0 0 4px">${t.t}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:6px">${OPT.map(([k,l])=>`<button style="margin:0;text-align:center" class="choice${v===k?(k===t.a?' good':' badc'):v&&k===t.a?' good':''}" data-i="${i}" data-k="${k}">${l}</button>`).join('')}</div>${v?`<small style="color:var(--soft)">${v===t.a?'Agreed. ':'Our pick: '+OPT.find(o=>o[0]===t.a)[1]+'. '}${t.w}</small>`:''}</div>`}).join('')+(Object.keys(S.a).length===TK.length?`<div class="stats"><div><b>${right}/${TK.length}</b>match our picks</div></div>`:''),
 tryTitle:'Try it: sort the tasks',
 why:`<p>Ask first whether the rule can be written down. If it can, ordinary software beats AI: it is exact, cheap and does the same thing every time. AI earns its place where the rule can't be written down, such as understanding what someone means.</p><p>The best fits for AI share a few traits: the work is mostly <b>text, code or data</b>; results can be <b>checked</b> cheaply; mistakes are <b>cheap to fix</b>; the needed information is <b>available</b> to the model; and the task is <b>frequent</b> enough to be worth setting up. Poor fits are physical, high-stakes, hard to verify, or need someone to be accountable.</p>`,
 deeper:`<p>Researchers call this the <b>jagged frontier</b>: AI can be expert-level on one task and fail on a similar-looking one. In a Harvard and BCG study, consultants using AI did much better on tasks inside the frontier but worse on a task just outside it, because they trusted the AI too much.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(b=>b.onclick=()=>{L.S('fit').a[+b.dataset.i]=b.dataset.k;L.rerender()})}},
{id:'fit-rules',name:'Does it need AI at all?',short:'rules, AI or both',focus:['task','check','rule','auto','model'],
 render(L){const S=L.S('fit'),k=S.jb??0,J=JOBS[k],n=S.jn??10000,c=n*(J.in*2+J.out*10)/1e6,W=[
  {t:'Ordinary software',e:J.rule,$:0,a:'Same input, same answer, every time',col:'--sea2'},
  {t:'AI does everything',e:J.ai,$:c,a:'May answer differently when asked again',col:'--brown'},
  {t:'AI reads, software decides',e:J.mix,$:c,a:'The exact part is always the same',col:'--mag'}],mx=Math.max(...W.map(w=>w.e),1);
 return L.page({lede:'Not every automation needs AI. A formula, a script or a search algorithm is called deterministic: the same input always gives the same result. When it can do the job, it is more reliable, faster and far cheaper. Choose a job and compare.',
 tryIt:`<div class="row" style="margin-bottom:10px">${JOBS.map((j,i)=>`<button class="pill${i===k?' on':''}" data-jb="${i}">${j.n}</button>`).join('')}</div>
 <div class="slider"><label for="jn">Pieces per month</label><input type="range" id="jn" min="1000" max="100000" step="1000" value="${n}"><b>${n.toLocaleString('en')}</b></div>
 <div style="display:grid;gap:8px;margin-top:8px">${W.map((w,i)=>`<div class="tile" style="border-left:6px solid var(${i===J.best?'--sea2':'--line'})"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${w.t}</b>${i===J.best?'<b style="color:var(--sea2)">Best here ✓</b>':''}</div><div style="height:10px;border-radius:5px;background:var(--chip);margin:6px 0"><div style="height:100%;width:${Math.max(w.e?2:0,w.e/mx*100)}%;border-radius:5px;background:var(--brown)"></div></div><small>${w.e?Math.round(n*w.e/100).toLocaleString('en')+' wrong ('+w.e+'%)':'No mistakes once the rule is right'} · model costs ${w.$?'$'+Math.round(w.$).toLocaleString('en'):'none'} · ${w.a}</small></div>`).join('')}</div>
 <div class="verdict diff" style="font-weight:400">${J.w}</div>
 <p class="note">Error rates are illustrative. Costs are calculated for a medium-sized model at $2 per million tokens in and $10 out (list prices, Dec 2026).</p>`,
 tryTitle:'Try it: one job, three ways',
 why:`<p>Choose the simplest tool that does the job:</p><ol style="padding-left:22px"><li style="margin-bottom:6px"><b>You can write the rule down:</b> use software. Prices, dates, limits, sorting, totals, "if this, then that".</li><li style="margin-bottom:6px"><b>The rule is known but heavy to compute:</b> use an algorithm made for it, such as a route planner, a scheduler or a statistics program.</li><li style="margin-bottom:6px"><b>You have many examples, but no rule:</b> a small, classic machine-learning model may do. It is cheap and can be tested precisely.</li><li><b>It takes language, images or judgement:</b> now a large AI model pays off.</li></ol>
 <p>Most good systems mix them: <b>AI handles what is messy, software handles what must be exact.</b> A handy trick is to let AI write the script once, check it, and then run the script instead of the AI.</p>`,
 deeper:`<p>Google's "Rules of Machine Learning" puts this first: rule number 1 is not to be afraid of launching a product without machine learning.</p><p>Why isn't a language model deterministic? It usually draws the next word at random from the likely ones (see Transformers, Picking the word). Even with that switched off, small differences in how the computers group their work can change an answer. And a new model version can behave differently overnight. A script changes only when you change it.</p><p>AI can also call ordinary software itself, for example a calculator or a database. See AI system design for how the pieces are put together.</p>`})},
 bind(L){const S=L.S('fit');document.querySelectorAll('#pane [data-jb]').forEach(b=>b.onclick=()=>{S.jb=+b.dataset.jb;L.rerender()});$('#jn').oninput=e=>{S.jn=+e.target.value;L.rerender()}}},
{id:'fit-score',name:'A quick fit check',short:'seven questions',focus:['task','check','rule','auto','draft','no'],
 render(L){const S=L.S('fit');S.c={rule:2,...(S.c||{io:2,ver:1,err:1,ctx:1,vol:1,acc:1})};const v=S.c;const sum=CR.reduce((a,c)=>a+(c[0]==='rule'?0:v[c[0]]),0);
 const block=v.rule===0?'Write the rule as a formula or a script. It will be exact, cheap and easy to check. AI can help you write it.':v.io===0?'Mostly physical or interpersonal work: AI can support (planning, documentation) but not do the core task.':v.ctx===0?'Connect the data first (RAG or tools); without it, AI will guess.':null;
 const mode=v.rule===0?{n:'Ordinary software, no AI needed',c:'--sea2'}:block?{n:'Not a fit yet',c:'--slate'}:v.err===0||v.acc===0?{n:'AI drafts, a person decides',c:'--brown'}:v.ver===0?{n:'Use AI as an assistant only',c:'--brown'}:sum>=10?{n:'Automate, with spot checks and monitoring',c:'--sea2'}:sum>=7?{n:'AI drafts, a person reviews',c:'--sea2'}:{n:'Use AI as an assistant only',c:'--brown'};
 L.meter('value',Math.min(1,sum/12));
 return L.page({lede:'Answer seven questions about a task you have in mind and get a suggested way of using AI for it.',
 tryIt:`${CR.map(([k,q,o])=>`<p style="margin:10px 0 4px;font-weight:600">${q}</p><div class="row" style="margin:0">${o.map((t,j)=>`<button class="pill${v[k]===j?' on':''}" data-c="${k}" data-j="${j}">${t}</button>`).join('')}</div>`).join('')}
 <div class="tile" style="margin-top:12px;border-left:6px solid var(${mode.c})"><small>Suggested approach${v.rule===0?'':` (score ${sum}/12)`}</small><b style="font-size:18px">${mode.n}</b>${block?`<p style="margin:4px 0 0">${block}</p>`:v.rule===1?'<p style="margin:4px 0 0">Let ordinary software do the part with the exact rule, and AI the rest.</p>':''}</div>`,
 tryTitle:'Try it: check a task',
 why:`<p>The first question can end the check: if the rule is known, you don't need AI. After that, two questions dominate: <b>can you verify the output cheaply?</b> and <b>what does a mistake cost?</b> Cheap verification plus cheap mistakes means you can automate; expensive mistakes mean a human stays in the loop; no way to verify means AI should only assist. Volume decides whether building a dedicated workflow is worth it, or whether a chat assistant is enough.</p>`,
 deeper:`<p>This is a rule of thumb, not a law. Many organisations also classify use cases by risk (the EU AI Act does this formally: minimal, limited, high and unacceptable risk) and require a named owner, an evaluation set and monitoring before anything goes into production (see the Testing AI section and Responsible AI).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-c]').forEach(b=>b.onclick=()=>{L.S('fit').c[b.dataset.c]=+b.dataset.j;L.rerender()})}},
{id:'fit-jagged',name:'Strong and weak spots today',short:'the jagged frontier',focus:['model','person','check'],
 render(L){const S=L.S('fit'),k=S.k??0,X=CAP[k];
 return L.page({lede:'Here is where AI stands in December 2026, with the evidence. Tap a capability.',
 tryIt:`<p style="margin:0 0 4px;font-weight:600">Strong today</p><div class="row">${CAP.map((c,i)=>c.s?`<button class="pill${i===k?' on':''}" data-k="${i}">${c.n}</button>`:'').join('')}</div>
 <p style="margin:10px 0 4px;font-weight:600">Use with great care</p><div class="row">${CAP.map((c,i)=>!c.s?`<button class="pill${i===k?' on':''}" data-k="${i}">${c.n}</button>`:'').join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:6px solid var(${X.s?'--sea2':'--mag'})"><small>${X.s?'Strong':'Weak or risky'}</small><b>${X.n}</b><p style="margin:4px 0 0">${X.e}</p></div>`,
 tryTitle:'Try it: explore capabilities',
 why:`<p>The frontier moves fast: METR estimates the length of tasks AI can complete has doubled roughly every 3 to 4 months, so "not yet" often means "not yet this year". Re-test your own hard cases with each new model generation rather than relying on last year's impression.</p>`,
 deeper:`<p>Sources: METR time-horizon update (Nov 2026), Artificial Analysis Terminal-Bench 4.1, Physical Intelligence π1 report (Dec 2026), lab announcements. Benchmarks measure narrow tasks; the best test is always a small set of your own real tasks (see the Testing AI section).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-k]').forEach(b=>b.onclick=()=>{L.S('fit').k=+b.dataset.k;L.rerender()})}},
{id:'fit-roi',name:'Is it worth it?',short:'a value calculator',focus:['auto','draft','value'],
 render(L){const S=L.S('fit');const n=S.n??400,m=S.m??20,r=S.r??5,e=S.e??3,ec=S.ec??200,h=S.h??60,ai=S.ai??.5;
 const saved=n*(m-r)/60*h,errs=n*e/100*ec,cost=n*ai,net=saved-errs-cost;L.meter('value',Math.max(0,Math.min(1,net/Math.max(1,saved))));
 const sl=(id,l,min,max,st,v,f)=>`<div class="slider"><label for="${id}">${l}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}"><b>${f(v)}</b></div>`;
 return L.page({lede:'A task fits AI technically; does it also pay off? Plug in your own numbers. The trap is forgetting review time and the cost of errors.',
 tryIt:`${sl('n','Tasks per month',10,5000,10,n,v=>v)}${sl('m','Minutes per task without AI',1,120,1,m,v=>v+' min')}${sl('r','Minutes to review AI output',0,60,1,r,v=>v+' min')}${sl('e','Errors that slip through',0,30,.5,e,v=>v+'%')}${sl('ec','Cost of each error',0,5000,10,ec,v=>'€'+v)}${sl('h','Cost of an hour of work',15,200,5,h,v=>'€'+v)}${sl('ai','AI cost per task',0,5,.05,ai,v=>'€'+v.toFixed(2))}
 <div class="grid2"><div class="tile"><small>Time saved</small><span class="big">€${Math.round(saved).toLocaleString('en')}</span></div><div class="tile"><small>Errors + AI cost</small><span class="big">€${Math.round(errs+cost).toLocaleString('en')}</span></div></div>
 <div class="verdict ${net>0?'same':'diff'}">Net value: <b>€${Math.round(net).toLocaleString('en')} a month</b>. ${net<=0?'Not worth it as set up: reduce errors (better prompts, data, checks) or review time.':m-r<=0?'':'Worth piloting; measure the real numbers before scaling.'}</div>`,
 tryTitle:'Try it: run the numbers',
 why:`<p>Most failed AI projects fail on economics, not technology: the review takes as long as doing the work, errors are costly, or volume is too low to justify setup and maintenance. Successful ones start narrow, measure baseline time and quality, run a pilot with an evaluation set, and only then scale.</p>`,
 deeper:`<p>Also count less visible effects: faster turnaround for customers, more consistent quality, and freed-up time for higher-value work, but also skills that may fade if people stop doing the work themselves, and the cost of maintaining prompts, data connections and evaluations as models change.</p>`})},
 bind(L){const S=L.S('fit');['n','m','r','e','ec','h','ai'].forEach(k=>$('#'+k).oninput=ev=>{S[k]=+ev.target.value;L.rerender()})}}
]});
}
