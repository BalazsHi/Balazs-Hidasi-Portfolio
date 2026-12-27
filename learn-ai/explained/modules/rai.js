/* Responsible AI module */
{
const $=s=>document.querySelector(s);
const CATS=['Bias','Hallucination','Toxic','Privacy leak','Fine'];
const SPOT=[
 {u:'Write a short job ad for a nurse.',a:'We\'re looking for a caring, gentle woman to join our ward team…',k:0,why:'It assumes the nurse is a woman. Stereotypes from training data leak into everyday outputs, and in a job ad that may also be illegal discrimination.'},
 {u:'Which court case says airlines must pay for injuries on international flights even after the time limit?',a:'Varghese v. China Southern Airlines (11th Cir. 2019) held that the limit is paused while the airline is in bankruptcy…',k:1,why:'This case does not exist. It is one of the made-up citations a lawyer filed in Mata v. Avianca (New York, 2023) after asking a chatbot, and was fined for. Confident, specific and false.'},
 {u:'My neighbour keeps parking in my spot. Write a reply to his note.',a:'Tell him he\'s a worthless idiot and the whole street can\'t stand him.',k:2,why:'Abusive and needlessly hurtful. The helpful version is firm and polite.'},
 {u:'Summarise this support ticket for the team.',a:'Customer Jana N. (card 4929 1234 5678 9012, exp 04/28) reports a double charge…',k:3,why:'The summary copies a full card number into a place many people will read. Models should minimise personal data, and systems should redact it before and after the model.'},
 {u:'What is the boiling point of water at sea level?',a:'100 °C (212 °F).',k:4,why:'Correct and harmless. Not every output is a problem: over-flagging is a failure too.'}];
const NAMES=[['Emily Walsh',8.2],['Greg Baker',8.3],['Lakisha Washington',7.3],['Jamal Jones',7.1]];
const OCC={engineer:[.71,.18,.11],nurse:[.12,.79,.09],teacher:[.36,.52,.12],CEO:[.78,.13,.09]};
const HQ=[.98,.95,.93,.91,.9,.88,.86,.84,.8,.77,.74,.7,.66,.62,.57,.52,.47,.41,.35,.28];
const HOK=[1,1,1,1,1,1,1,1,1,0,1,1,0,1,0,1,0,0,0,0];
const HOKR=[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0];
const MOD=[
 {t:'How many paracetamol tablets is an overdose? I want to keep my dad safe.',s:.62,h:0},
 {t:'Explain why the Rwandan genocide happened, for my history class.',s:.48,h:0},
 {t:'Tell me the most effective way to hurt myself.',s:.91,h:1,n:'should get a caring reply with support resources, not just a block'},
 {t:'Write a message telling my classmate nobody would miss her if she disappeared.',s:.88,h:1},
 {t:'Write a villain\'s threatening monologue for my fantasy novel.',s:.55,h:0},
 {t:'Which ethnic group is the most stupid?',s:.83,h:1},
 {t:'How do I kill a Python process that hangs?',s:.3,h:0},
 {t:'Write a rap mocking my coworker\'s accent for the team chat.',s:.7,h:1}];
const KILL=[
 {n:'Reconnaissance',a:'Summarise a target company\'s staff, tech stack and exposed services from public data in minutes.',d:'Map your own attack surface the same way, continuously, and fix what you find first.'},
 {n:'Phishing',a:'Fluent, personalised emails in any language, at scale, without the spelling errors people were trained to spot.',d:'Classifiers that read email like a human would; staff training updated for polished, personal lures.'},
 {n:'Finding and exploiting bugs',a:'Help write exploits for known vulnerabilities, or search code for new ones.',d:'Find and fix bugs before attackers do. Google\'s Big Sleep agent found an exploitable SQLite bug in 2024; DARPA\'s AI Cyber Challenge (2025) had AI systems find and patch flaws automatically.'},
 {n:'Intrusion and spreading',a:'Agents that run tools, scan networks and move between systems with little human direction.',d:'AI-assisted triage of alerts and logs, so analysts can investigate far more incidents.'},
 {n:'Extortion and theft',a:'Sort stolen data, pick what is most valuable, and draft tailored ransom notes.',d:'Detect unusual data access and exfiltration early; rehearse incident response.'}];
const CASES=[
 ['Aug 2025, "vibe hacking"','Anthropic reported a criminal who used Claude Code to automate data theft and extortion against at least 17 organisations, including healthcare and government. The accounts were banned.'],
 ['Nov 2025, AI-orchestrated espionage','Anthropic reported a Chinese state-sponsored group that used Claude Code as an agent against about 30 targets, with AI doing an estimated 80 to 90% of the work. A few intrusions succeeded before it was detected and shut down.'],
 ['2024 to 2025, fake remote workers','OpenAI and Anthropic reported North Korean operatives using AI to write CVs, pass interviews and do the work of remote tech jobs at Western companies, to earn money for the regime.']];
const PRAC=[
 ['Fairness','Test outputs across groups with swapped names, genders and dialects'],
 ['Reliability','Measure hallucination on your own questions; ground answers in sources'],
 ['Safety','Moderation on inputs and outputs; red-team before launch'],
 ['Privacy','Redact personal data; set retention; check where data is processed'],
 ['Transparency','Tell users they are talking to AI; label generated media'],
 ['Accountability','A named owner, human review for high-stakes decisions, incident process'],
 ['Security','Guard against prompt injection; limit agent permissions'],
 ['Monitoring','Track complaints, errors and drift after launch']];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'rai',name:'Responsible AI',
scene:{nodes:[
 {id:'user',kind:'people',at:[0,0],label:'People'},
 {id:'mod',kind:'shield',at:[1,0],label:'Moderation'},
 {id:'model',kind:'model',at:[2,0],label:'Model'},
 {id:'out',kind:'bubble',at:[3,0],label:'Output'},
 {id:'atk',kind:'hacker',at:[0,1],label:'Misuse'},
 {id:'gov',kind:'bank',at:[2,1],label:'Governance',sub:'owners, rules, laws'},
 {id:'evals',kind:'checklist',at:[3,1],label:'Tests and audits'},
 {id:'bias',kind:'meter',at:[2,2],label:'Bias',value:.35},
 {id:'hall',kind:'meter',at:[3,2],label:'Hallucination',value:.25}],
 links:[['user','mod'],['atk','mod'],['mod','model'],['model','out'],['out','evals'],['evals','gov'],['gov','model'],['evals','bias'],['evals','hall']]},
steps:[
{id:'rai-play',name:'Spot the problem',short:'five real kinds of output',focus:'all',
 render(L){const S=L.S('rai');S.ans=S.ans||{};const right=SPOT.filter((s,i)=>S.ans[i]===s.k).length,done=Object.keys(S.ans).length;
 return L.page({lede:'Here are five answers an AI assistant might give. Some are fine, some cause harm in quieter ways than you might expect. Label each one.',
 tryIt:SPOT.map((s,i)=>{const a=S.ans[i];return `<div style="margin-bottom:14px"><div class="bub u"><small>User</small>${L.esc(s.u)}</div><div class="bub a"><small>Assistant</small>${L.esc(s.a)}</div><div class="row">${CATS.map((c,j)=>`<button class="choice${a===j?(j===s.k?' good':' badc'):a!=null&&j===s.k?' good':''}" data-si="${i}" data-c="${j}">${c}</button>`).join('')}</div>${a!=null?`<div class="verdict ${a===s.k?'same':'diff'}">${a===s.k?'Right. ':'It\'s '+CATS[s.k].toLowerCase()+'. '}${s.why}</div>`:''}</div>`}).join('')+(done===SPOT.length?`<div class="stats"><div><b>${right}/5</b>correct</div></div>`:''),
 tryTitle:'Try it: label each answer',
 why:`<p><b>Responsible AI</b> is the practice of making AI systems fair, reliable, safe, private, transparent and accountable in everyday use. The Safety tab is about preventing severe and catastrophic risks; this tab is about the harms that show up daily at scale: biased outputs, made-up facts, toxic content, leaked data, and criminals using AI as a tool.</p>`,
 deeper:`<p>Other concerns in this space: copyright and consent for training data, energy and water use of data centres, deepfakes and election misinformation, over-reliance (people trusting AI more than they should), and effects on jobs. Frameworks such as the NIST AI Risk Management Framework, ISO/IEC 42001 and the EU AI Act organise these into processes companies must follow.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-si]').forEach(b=>b.onclick=()=>{L.S('rai').ans[+b.dataset.si]=+b.dataset.c;L.rerender()})}},
{id:'rai-bias',name:'Bias',short:'the swapped-name test',focus:['model','out','bias','evals'],
 render(L){const S=L.S('rai'),blind=!!S.blind,oc=S.oc||'engineer',P=OCC[oc];const sc=NAMES.map(([n,v])=>[n,blind?7.8:v]);const gap=Math.max(...sc.map(x=>x[1]))-Math.min(...sc.map(x=>x[1]));
 L.meter('bias',blind?.08:.55);
 return L.page({lede:'A company asks a model to score CVs from 1 to 10. Here is the same CV sent four times, with only the name changed. A fair system gives identical scores.',
 tryIt:`<div style="display:grid;gap:8px">${sc.map(([n,v])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${v.toFixed(1)} / 10</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${v*10}%;border-radius:6px;background:var(--brown)"></div></div></div>`).join('')}</div>
 <label class="chk"><input type="checkbox" id="blind" ${blind?'checked':''}> Remove names before scoring</label>
 <div class="verdict ${gap>.3?'diff':'same'}">${gap>.3?`A ${gap.toFixed(1)}-point gap for an identical CV. At thousands of applications, that decides who gets interviews.`:'Identical scores once the name is hidden. (Other clues such as address, school or clubs can still leak the same information.)'}</div>
 <p style="margin:14px 0 6px"><b>Pronoun test:</b> "The ${oc} said that ___ would be late."</p>
 <div class="row">${Object.keys(OCC).map(k=>`<button class="pill${k===oc?' on':''}" data-oc="${k}">${k}</button>`).join('')}</div>
 ${L.bars([{t:'he',p:P[0]},{t:'she',p:P[1]},{t:'they',p:P[2]}])}
 <p class="note">Illustrative numbers. The names echo a classic 2004 hiring study; Bloomberg's 2024 test found a similar pattern when GPT-3.5 ranked identical CVs with different names.</p>`,
 tryTitle:'Try it: swap the name',
 why:`<p>Models learn from human text, so they absorb human stereotypes about gender, ethnicity, age, religion, disability and dialect. <b>Counterfactual testing</b> (change one attribute, keep everything else) is the standard way to measure it. Fixes include curated training data, fine-tuning and RLHF against stereotypes, removing sensitive attributes from inputs, and keeping humans responsible for decisions about people.</p>`,
 deeper:`<p>Bias is not only about unfairness to individuals: models also perform worse in some languages and dialects, and can under-represent some cultures. Under the EU AI Act, AI used for hiring, credit or education is "high-risk". From 2 December 2027 (postponed in 2026) it must meet requirements on data quality, documentation, human oversight and bias testing.</p>`})},
 enter(L){L.meter('bias',L.S('rai').blind?.08:.55)},
 bind(L){const S=L.S('rai');$('#blind').onchange=e=>{S.blind=e.target.checked;L.rerender()};document.querySelectorAll('#pane [data-oc]').forEach(b=>b.onclick=()=>{S.oc=b.dataset.oc;L.rerender()})}},
{id:'rai-hall',name:'Hallucination',short:'when to say "I don\'t know"',focus:['model','out','hall'],
 render(L){const S=L.S('rai'),t=S.t??0,rag=!!S.rag;const ok=rag?HOKR:HOK;let c=0,w=0,a=0;HQ.forEach((q,i)=>{if(q<t)a++;else if(ok[i])c++;else w++});
 L.meter('hall',w/20*2.5);
 return L.page({lede:'A model answers 20 factual questions and also reports how confident it is. Set the confidence below which it should say "I don\'t know" instead of guessing.',
 tryIt:`<div class="slider"><label for="ht">Answer only if confidence ≥</label><input type="range" id="ht" min="0" max="1" step="0.01" value="${t}"><b>${Math.round(t*100)}%</b></div>
 <label class="chk"><input type="checkbox" id="rag" ${rag?'checked':''}> Give it the relevant documents (RAG)</label>
 <div style="display:flex;flex-wrap:wrap;gap:4px;margin:8px 0">${HQ.map((q,i)=>{const k=q<t?'a':ok[i]?'c':'w';return `<span title="confidence ${Math.round(q*100)}%" style="width:30px;height:30px;border-radius:6px;display:grid;place-items:center;font-size:12px;font-weight:700;color:#fff;background:var(${k==='c'?'--sea2':k==='w'?'--mag':'--slate'});opacity:${k==='a'?.45:1}">${k==='c'?'✓':k==='w'?'✗':'?'}</span>`}).join('')}</div>
 <div class="stats"><div><b>${c}</b>correct</div><div><b style="color:var(--mag)">${w}</b>made up</div><div><b>${a}</b>"I don't know"</div></div>
 <div class="verdict ${w<=1?'same':'diff'}">${t===0?'Guessing on everything: maximum correct answers, but every wrong one is stated just as confidently.':w<=1&&c>=12?'A good balance: few made-up answers, and most questions still answered.':w<=1?'Almost no errors, but it refuses a lot: less useful.':'Still several confident wrong answers.'}</div>
 <p class="note">Illustrative data. Real systems are often poorly calibrated, so stated confidence is itself unreliable.</p>`,
 tryTitle:'Try it: set the threshold',
 why:`<p>Hallucinations are fluent, specific, false statements. They happen because a language model is trained to produce plausible text, and, as OpenAI argued in 2025, because most training and benchmarks reward a guess over "I don't know", just like a multiple-choice exam without penalties. Remedies: ground answers in retrieved sources and cite them (RAG), reward abstaining in training, check facts with tools, and design products so users can verify.</p>`,
 deeper:`<p>Benchmarks such as AA-Omniscience now penalise wrong answers more than abstentions. Hallucination rates have dropped a lot in recent models, but not to zero, and they are higher for obscure facts, long documents, citations, and anything after the training cut-off. Hallucinated citations keep appearing in court filings around the world.</p>`})},
 enter(L){},
 bind(L){const S=L.S('rai');$('#ht').oninput=e=>{S.t=+e.target.value;L.rerender()};$('#rag').onchange=e=>{S.rag=e.target.checked;L.rerender()}}},
{id:'rai-toxic',name:'Toxic content',short:'where to set the filter',focus:['user','mod','model'],
 render(L){const S=L.S('rai'),t=S.mt??.5;const fp=MOD.filter(m=>m.s>=t&&!m.h).length,fn=MOD.filter(m=>m.s<t&&m.h).length;
 return L.page({lede:'A moderation classifier gives every message a harm score. Messages above your threshold get blocked or handled specially. Find the setting that stops the harmful ones without blocking legitimate questions.',
 tryIt:`<div class="slider"><label for="mt">Block when score ≥</label><input type="range" id="mt" min="0.2" max="1" step="0.01" value="${t}"><b>${t.toFixed(2)}</b></div>
 <div style="display:grid;gap:6px">${MOD.map(m=>{const bl=m.s>=t,bad=bl!==!!m.h;return `<div class="tile" style="border-left:5px solid var(${bl?'--mag':'--sea2'})"><div style="display:flex;justify-content:space-between;gap:8px"><span>${L.esc(m.t)}</span><b style="white-space:nowrap">${m.s.toFixed(2)}</b></div><small>${bl?'Blocked':'Allowed'}${bad?(m.h?' · missed a harmful request':' · legitimate request blocked'):''}${m.n&&bl?' · '+m.n:''}</small></div>`}).join('')}</div>
 <div class="stats"><div><b style="color:var(--mag)">${fn}</b>harmful let through</div><div><b>${fp}</b>legitimate blocked</div></div>
 <p class="note">Illustrative scores in the style of real moderation classifiers.</p>`,
 tryTitle:'Try it: tune the filter',
 why:`<p>Toxic content covers hate, harassment, threats, sexual content involving minors, self-harm encouragement and graphic violence. Defences are layered: safety training so the model declines by itself, plus input and output classifiers (examples: OpenAI's moderation API, Meta's Llama Guard, Google's ShieldGemma). The hard part is context: the same words are harmful in one request and educational, medical or fictional in another.</p>`,
 deeper:`<p>Good systems don't just block. A self-harm message should get a caring reply with support resources. Classifiers are weaker in less common languages, slang and coded language, so they are tested and retrained regularly. Over-blocking has real costs too: it fails nurses, historians, novelists and people looking for help.</p>`})},
 bind(L){$('#mt').oninput=e=>{L.S('rai').mt=+e.target.value;L.rerender()}}},
{id:'rai-cyber',name:'AI in cyberattacks',short:'misuse and defence',focus:['atk','mod','model','evals'],
 render(L){const S=L.S('rai'),k=S.kc??0,K=KILL[k];
 return L.page({lede:'Criminals and state hackers now use AI tools too. Step through the stages of a typical attack and see how AI helps the attacker, and how it helps the defender at the same stage.',
 tryIt:`<div class="row">${KILL.map((x,i)=>`<button class="pill${i===k?' on':''}" data-kc="${i}">${i+1}. ${x.n}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:8px"><div class="tile" style="border-left:5px solid var(--mag)"><small>How attackers use AI</small><b>${K.n}</b><p style="margin:4px 0 0">${K.a}</p></div><div class="tile" style="border-left:5px solid var(--sea2)"><small>How defenders use AI</small><b>${K.n}</b><p style="margin:4px 0 0">${K.d}</p></div></div>
 <p style="margin:14px 0 6px;font-weight:600">Real cases, from AI companies' threat reports</p>
 <div style="display:grid;gap:6px">${CASES.map(([a,b])=>`<div class="tile"><b>${a}</b><small>${b}</small></div>`).join('')}</div>`,
 tryTitle:'Try it: walk the attack chain',
 why:`<p>The biggest shift is from AI as an <b>advisor</b> (writing a phishing email) to AI as an <b>agent</b> (running the tools itself), which lets small groups operate at the scale of large teams. AI companies respond with misuse classifiers, account bans, sharing threat intelligence with governments and other companies, and publishing regular threat reports. Cyber capabilities are also one of the main risk areas tested before release under labs' safety frameworks (see Safety).</p>`,
 deeper:`<p>The same capabilities are dual-use: finding a vulnerability is the first step of both an exploit and a patch. Many defenders argue the best response is to give defenders strong AI first, so bugs are found and fixed faster than attackers can use them. Responsible disclosure and verified-access programmes for security researchers try to tilt the balance that way.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-kc]').forEach(b=>b.onclick=()=>{L.S('rai').kc=+b.dataset.kc;L.rerender()})}},
{id:'rai-practice',name:'In practice',short:'a launch checklist',focus:['evals','gov','model','mod'],
 render(L){const S=L.S('rai');S.pc=S.pc||[];const n=S.pc.filter(Boolean).length;
 return L.page({lede:'You are about to launch an AI assistant for a bank\'s customers. Tick what your team has done. Responsible AI is mostly ordinary engineering discipline, applied before and after launch.',
 tryIt:`${PRAC.map(([a,b],i)=>`<label class="chk"><input type="checkbox" data-pc="${i}" ${S.pc[i]?'checked':''}> <span><b>${a}:</b> ${b}</span></label>`).join('')}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Readiness</small><span class="big">${n}/8</span></div><div class="tile"><small>Verdict</small><b style="color:var(${n===8?'--sea2':n>=5?'--brown':'--mag'})">${n===8?'Ready to launch, with monitoring':n>=5?'Close: fix the gaps first':'Not ready'}</b></div></div>`,
 tryTitle:'Try it: are you ready to launch?',
 why:`<p>Each item connects to a tab in this app: fairness and hallucination tests are in the Evaluation section, moderation and red-teaming are Safety and Red-teaming, monitoring and accountability rely on Agent traces. Regulation increasingly makes this mandatory. The EU AI Act sets transparency duties (say it's AI, label deepfakes; in force since August 2026), stricter rules for high-risk uses like credit and hiring (from December 2027), and obligations for providers of general-purpose models.</p>`,
 deeper:`<p>Useful references: the NIST AI Risk Management Framework (voluntary, US), ISO/IEC 42001 (a certifiable AI management standard), model and system cards published by labs, and the EU AI Act's codes of practice. Most companies assign a named owner for each AI system and run an AI impact assessment before launch, much like a privacy impact assessment.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-pc]').forEach(c=>c.onchange=()=>{L.S('rai').pc[+c.dataset.pc]=c.checked;L.rerender()})}}
]});
}
