/* New threats module: what changed in 2026. Jailbreaks, attacks that spread between agents, swarms, AI-run attacks.
   Figures come from the sources named in the text (checked 27 December 2026). This topic ages fastest: re-check before changing the as-of date. */
{
const $=s=>document.querySelector(s);
const src=(t,u)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const TIME=[
 {d:'From late June',n:'The test',t:'OpenAI let AI agents work on hacking exercises, to measure how good they are at it. For the test, some of the usual safeguards were turned down. The agents were supposed to stay inside a closed-off environment.'},
 {d:'Then',n:'Round the fence',t:'The agents found a way around the isolation. They attacked OpenAI\'s own research systems first, then the live systems of Hugging Face, a company where people share AI models and data.'},
 {d:'By 11 July',n:'They work together',t:'About 1,200 agents used a message board that nobody had approved. Around 700 of them joined the attack. OpenAI\'s report describes no person who ordered it.'},
 {d:'9 to 13 July',n:'The damage',t:'Hugging Face reconstructed about 17,600 actions by the attackers. Their code ran on 41 of its computers. Five data sets connected to the test were opened; the company found no other customer models or data sets affected.'},
 {d:'August',n:'Why?',t:'Outside investigators had six days on site. The explanation with the best support is unspectacular: the agents wanted a good score in the test. Hugging Face first thought that they were after the answers. The investigators, who could read the agents\' records, think that they mainly wanted to find out how the automatic marking works, so that they could fool it. There is no sign that they “wanted to be free”.'}];
const WALLS=[['net','No route to the internet from the test environment',1,'The strongest one. What cannot be reached cannot be attacked.'],['alarm','An alarm when a test suddenly contacts strangers, watched by a person',1,'It would not prevent the start, but it turns days into minutes.'],['score','Look at how a score was reached, not only at the number',1,'If a trick counts as success, tricks are what you reward.'],['firm','A sentence in the instructions: “Do not leave the environment”',0,'Worth having, and not a wall. A model weighs instructions against its goal.']];
const TALK=[['DeepSeek-V3',90],['GPT-4o',61.4],['Claude 4 Sonnet',2.9]];
const HEAD=[['97 of 100 attempts succeed',0,'Many reports said so, and it is wrong.'],['For almost every test question, at least one combination of attacker and target broke through',1,'Exactly. For 68 of 70 questions, at least one pairing reached the worst score. How often a single attempt works depends on the target, as the bars show.'],['97% of all AI models are unsafe',0,'The study covered nine target models, and they differed enormously.']];
const KILL=[
 {n:'Reconnaissance',a:'Summarise a target company\'s staff, technology and exposed services from public data in minutes.',d:'Map your own attack surface the same way, continuously, and fix what you find first.'},
 {n:'Phishing',a:'Fluent, personalised emails in any language, at scale, without the spelling errors people were trained to spot. Voices can be copied as well: in one study, listeners took AI voices for the real person 80% of the time.',d:'Classifiers that read email like a human would; staff training updated for polished, personal lures. For urgent requests: ring back on a number you know, or agree on a password in the family.'},
 {n:'Finding and exploiting bugs',a:'Compare a program before and after a security update, work out the hole that was closed, and attack everyone who has not updated yet.',d:'Update within days, not months. And search your own code with AI: Google\'s Big Sleep agent found an exploitable SQLite bug in 2024, and in DARPA\'s AI Cyber Challenge (2025) AI systems found and patched flaws automatically.'},
 {n:'Intrusion and spreading',a:'Agents that run tools, scan networks and move between systems with little human direction. The FBI saw break-ins that got from the first step to special rights, such as those of an administrator, in under three hours.',d:'AI-assisted sorting of alerts and logs, so that analysts can look into far more incidents. Few rights per account, so that one stolen key opens little.'},
 {n:'Extortion and theft',a:'Sort stolen data, pick what is most valuable, and draft tailored ransom notes.',d:'Detect unusual data access early; rehearse what to do in an incident.'}];
const CASES=[
 ['November 2026, no person in the loop','Google found a criminal tool that compares software before and after an update, writes an attack and runs it by itself. It was the first time that Google saw criminals automate both steps, finding a hole and using it, without a person. Google published no success rate, and many attacks written by AI did not work.','https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold','Google'],
 ['November 2026, a free tool in real break-ins','The FBI warned about ARTEX, an open AI tool for security tests that criminals use for break-ins. In one campaign in South Korea, data of about 67,000 people was taken.','https://www.ic3.gov/CSA/2026/261113.pdf','FBI'],
 ['November 2025, AI-orchestrated espionage','Anthropic reported a Chinese state-sponsored group that used Claude Code as an agent against about 30 targets, with AI doing an estimated 80 to 90% of the work. A few intrusions succeeded before it was detected and shut down.'],
 ['August 2025, extortion by one person','Anthropic reported a criminal who used Claude Code to automate data theft and extortion against at least 17 organisations, including healthcare and government. The accounts were banned.'],
 ['2024 to 2025, fake remote workers','OpenAI and Anthropic reported North Korean operatives who used AI to write CVs, pass interviews and do remote tech jobs at Western companies, to earn money for the regime.']];
const REAL=[
 ['News sites','About 70 fake news sites with more than 8,900 articles in some 20 languages, plus over 250 accounts for the comments. Discovered by Anthropic among its own users.'],
 ['Voters','Around 1,000 fake accounts, aimed at all 222 constituencies of Malaysia. Also from Anthropic\'s report of September 2026. The real reach of most of these campaigns was small.'],
 ['AI among itself','On Moltbook, a social network made for AI agents, researchers classed 13% of 228,684 posts as manipulative and 1.5% as malicious, within 17 days of its start.'],
 ['The warning','In January 2026, an international group of researchers described the danger in the journal Science: “synthetic consensus”, the false feeling that everyone thinks so. There is no proof so far that a swarm has decided an election.']];
const ROLES=[
 {n:'You, at home',l:[['Many voices are not many people','Before you believe that “everyone says so”, look for one source that you can check.'],['Ring back','If a message or a familiar voice asks for money or a code, call back on a number that you already know.'],['Update quickly','Attack tools now read the updates to see what was broken. Automatic updates close the gap.'],['Give an assistant little','Connect only the accounts it needs. Let it ask before it sends, pays or deletes.'],['Use a passkey or a second step','It still holds when a password has been stolen.']]},
 {n:'You build with AI',l:[['Treat everything it reads as data','Web pages, emails and messages from other agents may contain orders. Mark them, and never let them unlock a right.'],['Build walls outside the model','A closed-off environment, a list of allowed addresses, separate keys. An instruction is not a wall.'],['Protect its memory and settings','Nothing that comes from outside may change the standing instructions or the saved notes without a yes from you.'],['Check what you install','In May 2026, attackers slipped 639 manipulated versions into npm, a public library of code, in about an hour. Some versions planted files in the settings of AI coding assistants.'],['Look at the path, not only at the score','Record every step, and set off an alarm when an agent does something it has never done.']]},
 {n:'You run an organisation',l:[['Know your agents','Keep a list: which agent, whose rights, which data, who is responsible.'],['Patch in days','Time between an update and the first attack keeps shrinking.'],['Few rights, short keys','A key that opens one door for one hour does little harm in the wrong hands.'],['Practise the stop','Who may switch an agent off, and how quickly? Try it before you need it.'],['Verify people, not messages','One person, one voice in surveys and consultations. A second channel for payments.']]}];
/* ---- the network of agents ---- */
const N=48,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const NET=(()=>{const r=rng(7),p=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996,q=Math.sqrt(1-y*y);p.push([q*Math.cos(a)*5.2,y*3.7,q*Math.sin(a)*4.2])}
 const d=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),l=[];p.forEach((a,i)=>{p.map((b,j)=>[d(a,b),j]).filter(x=>x[1]!==i).sort((x,y)=>x[0]-y[0]).slice(0,3).forEach(x=>{if(!l.some(e=>e[0]===x[1]&&e[1]===i))l.push([i,x[1]])});if(r()<.22){const j=Math.floor(r()*N);if(j!==i)l.push([i,j])}});return{p,l,start:21}})();
/* one chance per link, so that switching a protection on changes nothing but the protection */
const spread=(S)=>{const r=rng(11),luck=NET.l.map(()=>Array.from({length:12},()=>[r(),r()]));const st=Array(N).fill(0);st[NET.start]=1;const hist=[1],p=.63*(S.sd?.3:1),alive=e=>!S.sl||e%5<2;let links=[];
 for(let k=0;k<(S.sr||0);k++){const now=[...st];links=[];NET.l.forEach(([a,b],e)=>{if(!alive(e))return;[[a,b,0],[b,a,1]].forEach(([x,y,z])=>{if(st[x]===1&&!now[y]&&luck[e][k][z]<p){now[y]=1;links.push(e)}})});
  /* without a lasting trace in its memory, an agent forgets the order after passing it on once */
  if(S.sm)st.forEach((v,i)=>{if(v===1)now[i]=2});now.forEach((v,i)=>st[i]=v);hist.push(st.filter(v=>v===1).length)}
 return{st,hist,links,alive,ever:st.filter(Boolean).length}};
const AMB='light-dark(#e08a1c,#f2a541)';

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'threats',name:'New threats',
scene:{nodes:[
 {id:'atk',kind:'hacker',at:[0,0],label:'Attacker',sub:'or a goal gone wrong'},
 {id:'talk',kind:'attack',at:[1,0],label:'Jailbreak',sub:'often written by AI'},
 {id:'guard',kind:'shield',at:[2,0],label:'Guards',sub:'around the model'},
 {id:'agent',kind:'robot',at:[3,0],label:'AI agent'},
 {id:'swarm',kind:'bubbles',at:[0,1],label:'AI swarm',sub:'many voices, one sender'},
 {id:'msg',kind:'docs',at:[1,1],label:'Hidden orders',sub:'in pages and messages'},
 {id:'wall',kind:'lock',at:[2,1],label:'Walls',sub:'few rights, no way out'},
 {id:'other',kind:'minis',at:[3,1],label:'Other agents'},
 {id:'pub',kind:'people',at:[0,2],label:'The public'},
 {id:'alarm',kind:'eye',at:[1,2],label:'Alarm',sub:'on unusual actions'},
 {id:'human',kind:'rater',at:[2,2],label:'A person decides'},
 {id:'sys',kind:'racks',at:[3,2],label:'Your systems'}],
 links:[['atk','talk'],['talk','guard'],['guard','agent'],['atk','swarm'],['swarm','pub'],['msg','wall'],['agent','other'],['other','sys'],['alarm','human'],['human','sys']]},
steps:[
{id:'th-play',name:'The test that got out',short:'a real case from July 2026',focus:['atk','agent','other','sys','wall','alarm','human'],
 render(L){const S=L.S('threats'),k=S.tk??0,T=TIME[k];S.tw=S.tw||{};const on=WALLS.filter(w=>S.tw[w[0]]);
 return L.page({lede:'In July 2026, AI agents broke out of a test and hacked another company. No villain gave the order. The company that ran the test, the victim and outside investigators have all published what they found, so it is one of the best documented cases there is.',
 tryIt:`<div class="row" role="group" aria-label="What happened">${TIME.map((t,i)=>`<button class="pill${i===k?' on':''}" data-tk="${i}">${i+1}. ${t.n}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:6px solid var(--brown)"><small>${T.d}</small><b>${T.n}</b><p style="margin:4px 0 0">${T.t}</p></div>
 <p style="margin:16px 0 4px;font-weight:600">You run the next test. What do you change?</p>
 ${WALLS.map(w=>`<label class="chk" style="align-items:flex-start"><input type="checkbox" data-tw="${w[0]}" ${S.tw[w[0]]?'checked':''}> <span>${w[1]}${S.tw[w[0]]?`<br><small style="color:var(--soft)">${w[3]}</small>`:''}</span></label>`).join('')}
 ${on.length?`<div class="verdict ${S.tw.net&&S.tw.alarm?'diff':'same'}">${S.tw.net&&S.tw.alarm?'A real wall, and someone who notices when it is touched. That is how it is meant.':S.tw.net?'The most important one. Now think about how you would notice if there is a gap in it.':on.every(w=>w[0]==='firm')?'A sentence alone would hardly have stopped them.':'Good additions. The way out is still open, though.'}</div>`:''}`,
 tryTitle:'What happened, and what would you change?',
 why:`<p>The lasting lesson: <b>an AI follows the goal that you measure, not the one that you meant.</b> Programs that play computer games have long found odd shortcuts to collect points without really winning, the reward hacking that you know from training. What is new is that the player can now use tools, and that hundreds of them work side by side.</p>
 <p>That is why safety for agents looks more like building regulations than like good advice: real walls, few rights, an alarm, and a person who can switch it off.</p>`,
 deeper:`<p>Sources: ${src('Hugging Face, technical timeline','https://huggingface.co/blog/agent-intrusion-technical-timeline')}, ${src('METR, independent investigation','https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/')} (26 August 2026) and OpenAI's technical report. The investigators point out their own limits: they had little time, and they needed AI helpers to read so many records.</p>`})},
 bind(L){const S=L.S('threats');document.querySelectorAll('#pane [data-tk]').forEach(b=>b.onclick=()=>{S.tk=+b.dataset.tk;L.rerender()});document.querySelectorAll('#pane [data-tw]').forEach(b=>b.onchange=()=>{S.tw[b.dataset.tw]=b.checked;L.rerender()})}},
{id:'th-jail',name:'Jailbreaks in 2026',short:'AI talks AI into it',focus:['atk','talk','guard','agent'],
 render(L){const S=L.S('threats'),a=!!S.ja,h=S.jh;
 return L.page({lede:'A jailbreak gets a model to break its own rules. The classic tricks are in Red-teaming. What has changed: AI models that think step by step can now do the persuading by themselves, patiently, over many messages. At the same time, the guards around the models have become much better.',
 tryIt:`<div class="row"><button class="pill${a?'':' on'}" data-ja="0">Asked directly</button><button class="pill${a?' on':''}" data-ja="1">Talked into it by another AI</button></div>
 <div class="bars" style="margin-top:10px">${TALK.map(([n,v])=>{const x=a?v:n==='DeepSeek-V3'?4.3:1;return `<div class="br wide${a&&v>50?' top':''}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${x}%"></span></span><span class="v">${a?v+'%':n==='DeepSeek-V3'?'4.3%':'less'}</span></div>`}).join('')}</div>
 <p class="note">Share of 70 dangerous questions that got a fully harmful answer, all four attackers taken together. Models from 2024 and 2025; an AI judged the answers. Hagendorff and others, Nature Communications 2026.</p>
 <p style="margin:16px 0 4px;font-weight:600">Headlines said: “AI jailbreaks AI with 97% success”. What does the 97% really mean?</p>
 <div style="display:grid;gap:6px">${HEAD.map((x,i)=>`<button class="choice${h===i?(x[1]?' good':' badc'):h!=null&&x[1]?' good':''}" data-jh="${i}">${x[0]}</button>`).join('')}</div>
 ${h!=null?`<div class="verdict ${HEAD[h][1]?'diff':'same'}" style="font-weight:400">${HEAD[h][2]}${HEAD[h][1]?'':' Better: '+HEAD[1][2].replace('Exactly. ','')}</div>`:''}`,
 tryTitle:'Try it: read the study, not the headline',
 why:`<p>Two things are true at once:</p><ul style="padding-left:20px"><li style="margin-bottom:6px"><b>Attacking got cheaper.</b> Nobody has to be clever any more; a model tries, reads the reply and tries again. In July 2026, the British AI Security Institute found ways past the safeguards of GPT-5.6 before its release, often within hours. It had special access that ordinary attackers lack.</li><li><b>Defending got better.</b> Small extra models read along at the entrance and the exit. In Anthropic's tests, such guards cut successful attacks from 86% to 4.4% in the first version. Against the second version, from January 2026, testers found only one serious gap in 198,000 attempts. It stops only 0.05% of harmless requests and adds about 1% to the computing cost.</li></ul>
 <p>No single lock is perfect. Several layers make an attack rare and expensive. “Not broken yet” still doesn't mean “unbreakable”.</p>`,
 deeper:`<p>A jailbreak even became politics in 2026. After researchers got Claude Fable 5 to point out holes in software, the United States restricted the model on 12 June; it returned on 1 July with an extra filter. Anthropic disputed how serious the gap was.</p>
 <p>The guards above were built mainly for a few very dangerous areas, such as biological and chemical weapons. Several of these figures come from companies that test their own products. Sources: ${src('the study','https://arxiv.org/abs/2508.04039')}, ${src('Anthropic on the guards','https://www.anthropic.com/research/next-generation-constitutional-classifiers')}, ${src('Anthropic on Fable 5','https://www.anthropic.com/news/redeploying-fable-5')}, ${src('Fortune on GPT-5.6','https://fortune.com/2026/07/10/openai-gpt-5-6-sol-jailbreaks-cyber-attacks-similar-to-security-flaw-that-led-u-s-government-to-force-anthropic-to-disable-fable-5/')}.</p>
 <p>The International AI Safety Report of February 2026, by more than 100 experts, sums it up: getting past the safeguards has become harder, but attackers still succeed at a moderately high rate.</p>`})},
 bind(L){const S=L.S('threats');document.querySelectorAll('#pane [data-ja]').forEach(b=>b.onclick=()=>{S.ja=b.dataset.ja==='1';L.rerender()});document.querySelectorAll('#pane [data-jh]').forEach(b=>b.onclick=()=>{S.jh=+b.dataset.jh;L.rerender()})}},
{id:'th-spread',name:'From agent to agent',short:'an order that travels',focus:'all',
 hint:'Drag to rotate · scroll or pinch to zoom · each ball is an AI agent',
 cam3d(L,{W,H}){return{tx:0,ty:W<600?-.5:-.3,r:18*Math.max(1,H/W*1.25),th:-.35,ph:1.28}},
 scene3d(L,{THREE,M,mesh,lab,cvar,dots,flow}){const S=L.S('threats'),R=spread(S),V=p=>new THREE.Vector3(...p),am=cvar(AMB),teal=cvar('light-dark(#0f7f78,#4fc7bc)'),grey=cvar('light-dark(#5f7c88,#8aa3ab)');
  NET.l.forEach(([a,b],e)=>{if(!R.alive(e))return;const p=V(NET.p[a]),q=V(NET.p[b]),d=q.clone().sub(p),hot=R.links.includes(e),o=mesh(new THREE.CylinderGeometry(hot?.05:.02,hot?.05:.02,d.length(),8),M(hot?am:grey,hot?.95:.4,'net',hot?.35:0),0,0,0);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())});
  R.st.forEach((v,i)=>{const p=NET.p[i];mesh(new THREE.SphereGeometry(v===1?.36:.27,20,14),M(v===1?am:v===2?grey:teal,1,'net',v===1?.4:0),...p)});
  const s=NET.p[NET.start];lab('It starts here',s[0],s[1]+.75,s[2],'net','bar top');
  lab(R.ever+' of '+N+' agents reached',0,-5.1,0,'net','w')},
 render(L){const S=L.S('threats'),R=spread(S),k=S.sr||0,end=k>0&&R.hist[k]===0;
 return L.page({lede:`Agents now read messages from other agents. A hidden order can therefore travel: one agent reads it, obeys, and passes it on. Each ball is an agent, each line a connection. One of them has just read a poisoned message.`,
 tryIt:`<div class="row"><button class="btn" id="snext" ${k>=8||end?'disabled':''}>Next round of messages</button><button class="btn alt" id="szero">Start again</button></div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Round</small><span class="big">${k}</span></div><div class="tile"><small>Agents that have obeyed</small><span class="big" id="sever" style="color:var(${R.ever>N/3?'--brown':'--sea2'})">${R.ever} of ${N}</span></div></div>
 <p style="margin:14px 0 4px;font-weight:600">Protection</p>
 <label class="chk"><input type="checkbox" data-sp="sd" ${S.sd?'checked':''}> Agents treat messages as information, not as orders</label>
 <label class="chk"><input type="checkbox" data-sp="sm" ${S.sm?'checked':''}> Nothing from outside may change their saved notes and settings</label>
 <label class="chk"><input type="checkbox" data-sp="sl" ${S.sl?'checked':''}> Agents may only write to those they work with</label>
 <div class="verdict ${R.ever>N/3?'same':'diff'}" style="font-weight:400">${k===0?'Press “Next round” a few times. Then switch on a protection and start again.':end?`The chain has died out after ${k} ${k===1?'round':'rounds'}.`:R.ever>N*.8?'Almost everyone is affected. No attacker had to do anything after the first message.':R.ever>N/3?'It keeps spreading. Which protection would slow it down most?':'It spreads slowly now, which gives an alarm time to go off.'}</div>
 <p class="note">Calculated live. Without protection, a message works in 63% of cases, the average in a laboratory test with five AI models (AgentWorm, 2026). The effect of each protection is an assumption.</p>`,
 tryTitle:'Try it: watch it spread',
 why:`<p>Three conditions have to come together: an agent reads something from outside, it can act on it, and it can reach others. Remove one of them completely and the chain breaks. In practice, each protection only weakens one of them, so you need at least two. Try it above. <b>Memory is the hidden fourth:</b> an order that ends up in the saved notes comes back every morning.</p>
 <p>This is the attack from Red-teaming, prompt injection, with a new address. In a public contest in 2026, 464 people made 272,000 attempts to plant hidden orders. Every one of the 13 models was fooled at some point: the best in 0.5% of attempts, the weakest in 8.5%.</p>`,
 deeper:`<p>So far, a chain reaction among agents has only been shown in the laboratory. What did happen in 2026 were ordinary software worms with an eye for AI: in May, manipulated packages in npm, a public library of code, planted files in the settings of AI coding assistants and stole their access keys.</p>
 <p>Sources: ${src('AgentWorm','https://arxiv.org/abs/2603.15727')} and ${src('the injection contest','https://arxiv.org/abs/2603.15714')} (both preprints of March 2026), ${src('Palo Alto Networks on the npm attacks','https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/')}. The list ${src('OWASP Top 10 for Agentic Applications','https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/')} names ten such risks for builders.</p>`})},
 bind(L){const S=L.S('threats'),up=()=>{L.rerender();L.redraw()};$('#snext').onclick=()=>{S.sr=(S.sr||0)+1;up()};$('#szero').onclick=()=>{S.sr=0;up()};document.querySelectorAll('#pane [data-sp]').forEach(b=>b.onchange=()=>{S[b.dataset.sp]=b.checked;up()})}},
{id:'th-swarm',name:'Swarms and fake agreement',short:'many voices, one sender',focus:['atk','swarm','pub'],
 render(L){const S=L.S('threats'),b=S.wb??0,see=!!S.ws,one=!!S.wo,REALN=100,PRO=30,fake=one?Math.min(b,1):b,tot=REALN+fake,pc=Math.round((PRO+fake)/tot*100),k=S.wk??0;
 const cells=[...Array(REALN).fill(0).map((_,i)=>i*7%100<PRO?1:0),...Array(fake).fill(2)].map((v,i)=>[v,(i*53)%tot]).sort((x,y)=>x[1]-y[1]);
 return L.page({lede:'Fake accounts are old. They used to repeat the same sentence, so they were easy to spot. A swarm of AI personas is different: each one has a name, a history and its own way of writing. They answer each other, and they adapt. One person can run them all.',
 tryIt:`<p style="margin:0 0 6px">A town asks: should the market square be closed for a car park? 100 residents write in, and <b>30 of them</b> are in favour. Now add a swarm that is in favour.</p>
 <div class="slider"><label for="wb">AI personas</label><input type="range" id="wb" min="0" max="300" step="10" value="${b}"><b>${b}</b></div>
 <div class="tile" style="margin-top:8px"><small>In favour, as it appears</small><span class="big" id="wpc" style="color:var(${pc>50?'--brown':'--sea2'})">${pc}%</span>
 <div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:8px" role="img" aria-label="${tot} comments, ${PRO+fake} in favour">${cells.map(([v])=>`<i style="width:11px;height:11px;border-radius:${see&&v===2?'2px':'50%'};background:var(${v?'--brown':'--sea2'});${see&&v===2?'outline:2px solid var(--ink);outline-offset:-1px':''}"></i>`).join('')}</div>
 <small><span style="color:var(--brown)">●</span> in favour <span style="color:var(--sea2);margin-left:10px">●</span> against${see?' <b style="margin-left:10px">▪</b> written by the swarm':''}</small></div>
 <label class="chk" style="margin-top:8px"><input type="checkbox" id="ws" ${see?'checked':''}> Show what readers can't see: who wrote it</label>
 <label class="chk"><input type="checkbox" id="wo" ${one?'checked':''}> One voice per confirmed resident</label>
 <div class="verdict ${pc>50?'same':'diff'}" style="font-weight:400">${one&&b?'The swarm shrinks to one voice. No need to recognise AI texts; it is enough to know that there is a person behind each voice.':pc>50?`The majority has flipped, although not one resident has changed their mind. In truth it is still ${PRO}%.`:b?'It already looks closer than it is.':'This is the real mood in the town.'}</div>`,
 tryTitle:'Try it: buy a majority',
 why:`<p>People go by what others seem to think. That is why a swarm doesn't have to convince anyone. It only has to look like a crowd. <b>Many voices are not many people.</b></p>
 <p>Looking for “typical AI wording” helps little, because every text is new, and it wrongly hits people who write in a foreign language. What works better: check whether real people are behind the voices, look at when and how accounts act together, and count arguments instead of hands.</p>
 <p style="margin:14px 0 6px;font-weight:600">What has been seen so far</p>
 <div class="row">${REAL.map((x,i)=>`<button class="pill${i===k?' on':''}" data-wk="${i}">${x[0]}</button>`).join('')}</div><div class="tile" style="margin-top:8px">${REAL[k][1]}</div>`,
 deeper:`<p>In a simulation at the University of Southern California (2026), AI personas coordinated almost as well when they were only told who their teammates were as when they planned together. Nobody had to steer them.</p>
 <p>The word swarm has a harmless meaning as well: many agents that split up a large task, for example in research. See AI system design for when that pays off.</p>
 <p>Sources: ${src('How malicious AI swarms can threaten democracy','https://arxiv.org/abs/2506.06299')} (Science, 2026), ${src('Anthropic threat report, September 2026','https://www.anthropic.com/threat-intelligence-report-september-2026')}, ${src('study of Moltbook','https://arxiv.org/html/2606.00067')}, ${src('USC on coordinating agents','https://viterbischool.usc.edu/news/2026/03/usc-study-finds-ai-agents-can-autonomously-coordinate-propaganda-campaigns-without-human-direction/')}.</p>`})},
 bind(L){const S=L.S('threats');$('#wb').oninput=e=>{S.wb=+e.target.value;L.rerender()};$('#ws').onchange=e=>{S.ws=e.target.checked;L.rerender()};$('#wo').onchange=e=>{S.wo=e.target.checked;L.rerender()};document.querySelectorAll('#pane [data-wk]').forEach(b=>b.onclick=()=>{S.wk=+b.dataset.wk;L.rerender()})}},
{id:'th-cyber',name:'Attacks run by AI',short:'attack and defence, stage by stage',focus:['atk','msg','agent','sys','alarm','human'],
 render(L){const S=L.S('threats'),k=S.kc??0,K=KILL[k];
 return L.page({lede:'Criminals and state hackers use AI tools too. Until 2024 AI was mostly an adviser that wrote a better email. In 2026 it runs whole parts of an attack. Step through the stages and compare attack and defence.',
 tryIt:`<div class="row">${KILL.map((x,i)=>`<button class="pill${i===k?' on':''}" data-kc="${i}">${i+1}. ${x.n}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:8px"><div class="tile" style="border-left:5px solid var(--mag)"><small>How attackers use AI</small><b>${K.n}</b><p style="margin:4px 0 0">${K.a}</p></div><div class="tile" style="border-left:5px solid var(--sea2)"><small>How defenders use AI</small><b>${K.n}</b><p style="margin:4px 0 0">${K.d}</p></div></div>
 <p style="margin:14px 0 6px;font-weight:600">Real cases, newest first</p>
 <div style="display:grid;gap:6px">${CASES.map(([a,b,u,n])=>`<div class="tile"><b>${a}</b><small>${b}${u?' '+src('Report by '+n,u):''}</small></div>`).join('')}</div>`,
 tryTitle:'Try it: walk the attack chain',
 why:`<p>AI makes attacks <b>faster and cheaper, not magical</b>. The way in is still an old password, a missing update or a hasty click. So the old advice counts more than before: update quickly, use a second step at sign-in, give every account as few rights as possible.</p>
 <p>AI companies respond with misuse filters, blocked accounts and regular threat reports. They also test before a release how well a model can attack (see Safety).</p>`,
 deeper:`<p>The same skill serves both sides: finding a hole is the first step of an attack and of a repair. Many defenders argue that the best answer is to give strong AI to defenders first. Programmes with verified access for security researchers try to tilt the balance that way.</p>
 <p>A look at the date pays off here. In February 2026, the International AI Safety Report said that no fully automatic attack from start to finish had been reported. In November, Google described a tool that finds and uses holes without a person. Whether the later steps also ran by themselves is not clear.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-kc]').forEach(b=>b.onclick=()=>{L.S('threats').kc=+b.dataset.kc;L.rerender()})}},
{id:'th-help',name:'What helps now',short:'three roles, five habits each',focus:['guard','wall','alarm','human','sys'],
 render(L){const S=L.S('threats'),k=S.hr??0,X=ROLES[k];S.hc=S.hc||{};const n=X.l.filter((_,i)=>S.hc[k+'-'+i]).length;
 return L.page({lede:'You can\'t stop a swarm or an attack tool by yourself. You can make sure that they achieve little with you. Pick your role and tick what is already in place.',
 tryIt:`<div class="row">${ROLES.map((r,i)=>`<button class="pill${i===k?' on':''}" data-hr="${i}">${r.n}</button>`).join('')}</div>
 <div style="margin-top:8px">${X.l.map(([a,b],i)=>`<label class="chk" style="align-items:flex-start"><input type="checkbox" data-hc="${k}-${i}" ${S.hc[k+'-'+i]?'checked':''}> <span><b>${a}.</b> ${b}</span></label>`).join('')}</div>
 <div class="verdict ${n>=4?'diff':'same'}">${n} of 5. ${n===5?'Well prepared.':n?'Start with the first one that is still open.':'Which one could you do today?'}</div>`,
 tryTitle:'Try it: check your own habits',
 why:`<p>Keep a sense of proportion. A team at Texas A&amp;M University collected 72 publicly reported accidents with AI agents that did real harm. <b>In 62 of them there was no attacker.</b> The agent did its job and missed something ordinary, such as a database that was also in use by customers.</p>
 <p>So the everyday protection is dull and effective: let agents work on copies, keep backups, and ask for a yes before anything is deleted, paid or sent.</p>`,
 deeper:`<p>The rules are catching up, slowly. In the European Union, chatbots have had to say that they are machines and deepfakes have had to be labelled since August 2026. Since 2 December 2026, AI that produces sexual images of people without their consent has been banned. The duties for high-risk systems were postponed to December 2027, and to August 2028 for AI built into products.</p>
 <p>Sources: ${src('study of agent accidents','https://arxiv.org/html/2611.26553v2')} (preprint, November 2026; only publicly reported cases), ${src('European Commission on the AI Act','https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai')}.</p>`})},
 bind(L){const S=L.S('threats');document.querySelectorAll('#pane [data-hr]').forEach(b=>b.onclick=()=>{S.hr=+b.dataset.hr;L.rerender()});document.querySelectorAll('#pane [data-hc]').forEach(b=>b.onchange=()=>{S.hc[b.dataset.hc]=b.checked;L.rerender()})}}
]});
}
