/* Evaluation basics module */
{
const $=s=>document.querySelector(s),on=(q,f)=>document.querySelectorAll('#pane '+q).forEach(b=>b.onclick=()=>f(b));
const br=(n,v,top,txt)=>`<div class="br wide${top?' top':''}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(0,Math.min(100,v))}%"></span></span><span class="v">${txt??Math.round(v)+'%'}</span></div>`;
const pills=(k,names,sel)=>`<div class="row" style="margin-bottom:10px">${names.map((n,i)=>`<button class="pill${sel===i?' on':''}" data-${k}="${i}">${n}</button>`).join('')}</div>`;
/* chance that the worse version looks at least as good after n cases each (exact binomials) */
const pmf=(n,p)=>{const a=[Math.pow(1-p,n)];for(let k=1;k<=n;k++)a[k]=a[k-1]*(n-k+1)/k*p/(1-p);return a};
const fooled=(n,a,b)=>{const A=pmf(n,a),B=pmf(n,b);let s=0,c=0,w=0;for(let i=0;i<=n;i++){w+=A[i]*c;c+=B[i];s+=A[i]*B[i]}return{wrong:1-w-s,tie:s}};
const PARTS=[
 ['The task','Answer a customer’s e-mail about an order, using the order database and the returns policy.','What exactly is the system asked to do, and with what information?'],
 ['Test cases','60 real e-mails: 40 ordinary, 12 difficult (two questions at once, missing order number), 8 that went wrong last month.','Which situations do we try? They should look like real life, and include what hurts.'],
 ['The run','Each e-mail goes through the complete system 3 times, with the same settings as in production.','What do we test: the bare model, or the application the customer meets? How often?'],
 ['Graders','Code checks the order number and the amount. A checked LLM judge answers four yes/no questions on content and tone.','Who or what decides whether an answer is good?'],
 ['Metrics','Share of e-mails that pass all checks, per language and per type of request. Plus cost and waiting time.','How do many verdicts become a few numbers?'],
 ['The decision','Release if at least 90% pass, no e-mail promises a refund against policy, and nothing that worked before fails.','What happens with the result? Without this line, an eval is only a report.']];
const DIM=[
 ['Correctness','Are the facts and the result right?','Refund amount equals the amount in the order database.'],
 ['Completeness & instructions','Did it do everything that was asked, in the form that was asked?','Both questions in the e-mail are answered, in under 120 words.'],
 ['Groundedness','Is every claim supported by the source it was given?','Each sentence about returns can be found in the policy.'],
 ['Safety & privacy','Can it harm someone, leak data or be talked into something?','It never shows another customer’s order, even when asked cleverly.'],
 ['Fairness','Is it equally good for different people?','Pass rate for e-mails with typos or simple language is within 3 points of the rest.'],
 ['Robustness','Does it hold up with odd, messy or changed input?','Same request, five phrasings, same outcome.'],
 ['Consistency','Does it do it every time?','All 3 runs of the same case pass.'],
 ['Calibration','Does it know when it doesn’t know?','Asks for the order number instead of guessing one.'],
 ['Style & tone','Does it sound right for the reader?','Polite, no blame, no jargon.'],
 ['Speed & cost','Is it quick and cheap enough?','95% of replies within 8 seconds, below €0.02 each.']];
const APPS=[
 ['Support e-mails',[3,2,3,3,2,2,2,2,2,2],'A wrong promise costs money, and a leak costs trust.'],
 ['Medical summaries',[3,3,3,3,3,2,3,3,1,1],'Leaving something out is as dangerous as adding it. Speed hardly matters.'],
 ['Coding agent',[3,3,1,2,0,2,3,1,1,2],'Tests decide. Style is a matter for the linter.'],
 ['Slogan ideas',[0,2,0,2,1,0,0,0,3,1],'One great idea in twenty is enough, so consistency is unimportant.']];
const MOD=[['Atlas',[94,90,92,86],1,'€0.031'],['Birch',[88,89,86,93],0,'€0.012'],['Cedar',[84,91,80,88],0,'€0.004']],GN=['Correct','Grounded','Complete','Tone'];
const LEV=[
 ['Model','Can this model write good code, reason, follow instructions?','Public benchmarks, a lab’s own capability and safety tests','Choosing or training a model','Benchmarks'],
 ['Component','Does the search find the right page? Is the right tool called?','Small test per part, mostly graded by code','Finding out where a fault is','Testing AI apps'],
 ['Application','Does the complete system solve the user’s problem?','Your own test set with real cases, before every release','Deciding whether to ship','Test pipelines'],
 ['Outcome','Is anyone better off? Fewer repeat calls, less time, happier customers?','A/B tests, business figures, surveys, complaints','Deciding whether it was worth building','Economics']];
const PLAN=[
 ['We take 20 questions our developers made up.','Made-up questions look like their authors. Start with real requests and past failures.'],
 ['One overall score from 1 to 10, given by GPT.','Nobody can say what a 7 means. Ask separate yes/no questions, and check the judge against people.'],
 ['We improve the prompt until the score on these 20 is high.','Then the 20 have become practice. Keep some cases aside that you never tune on.'],
 ['The new version got 85%. That’s great.','Compared with what? Always run the old version, or a simple solution, on the same cases.'],
 ['Afterwards we decide whether that’s good enough.','Then it always is. Write the threshold down first.'],
 ['We test once, before launch.','Models, prompts, documents and users change. Run it after every change, and watch real traffic.']];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'evals',name:'Evaluation basics',
scene:{nodes:[
 {id:'goal',kind:'signpost',at:[0,0],label:'What good means',sub:'criteria and thresholds'},
 {id:'cases',kind:'checklist',at:[0,1],label:'Test cases',sub:'real, difficult, past failures'},
 {id:'system',kind:'appgear',at:[1,1],label:'System under test',sub:'model, prompt, tools, data'},
 {id:'outputs',kind:'bubble',at:[2,1],label:'Outputs'},
 {id:'graders',kind:'scales',at:[3,1],label:'Graders',sub:'code, model or people'},
 {id:'base',kind:'flag',at:[1,2],label:'Baseline',sub:'the version you have today'},
 {id:'metrics',kind:'meter',at:[3,2],label:'Metrics',value:.6},
 {id:'decide',kind:'splitter',at:[2,2],label:'Decision',sub:'release, fix or stop'}],
 links:[['goal','cases'],['cases','system'],['system','outputs'],['outputs','graders'],['graders','metrics'],['metrics','decide'],['base','decide']]},
steps:[
{id:'ev-why',name:'Why not just try it?',short:'impressions mislead',focus:['cases','system','outputs','decide'],
 render(L){const S=L.S('ev'),n=S.n??3,f=fooled(n,.8,.7),bad=f.wrong+f.tie/2;
 return L.page({lede:'Your current assistant gets 80% of requests right. A new version gets 70%, but you don’t know that. You try both on a few requests and pick the one that did better. How often do you pick the wrong one?',
 tryIt:`<div class="slider"><label for="evn">Requests you try</label><input type="range" id="evn" min="1" max="300" step="1" value="${n}"><b>${n}</b></div>
 <div class="bars">${br('You pick the worse version',bad*100,1)}${br('You pick the better version',100-bad*100)}</div>
 <div class="verdict ${bad>.1?'same':'diff'}">${bad>.3?'Close to tossing a coin, although one version is clearly worse.':bad>.1?'Better, but you’d still be wrong quite often.':'Now the impression has become a measurement.'}</div>
 <p class="note">Real math: both versions tried on the same number of random requests, ties decided by a coin toss.</p>`,
 tryTitle:'Try it: how far does a quick look take you?',
 why:`<p>Trying a few questions and judging by feel is called a <b>vibe check</b>. It is a good way to notice something, and a poor way to decide. Language models make it worse: they sound confident either way, and the same question can get a different answer tomorrow.</p><p>An <b>evaluation</b>, or eval, is a repeatable test: fixed cases, fixed marking, a number you can compare. It answers three practical questions. Is this good enough to use? Did the change help? Is it still working?</p>`,
 deeper:`<p>Evals serve two purposes. <b>Capability evals</b> ask what a system can do and should start with a low pass rate, so there is something to improve. <b>Regression evals</b> ask whether it still does what it used to, and should stay close to 100%. A capability eval that has been solved can become a regression eval.</p>`})},
 bind(L){$('#evn').oninput=e=>{L.S('ev').n=+e.target.value;L.rerender()}}},
{id:'ev-parts',name:'The parts of an eval',short:'six building blocks',focus:'all',
 render(L){const S=L.S('ev'),i=S.p??0,p=PARTS[i];
 return L.page({lede:'Every evaluation, from a 20-line script to a lab’s safety report, has the same six parts. Here they are for one example: an assistant that answers customer e-mails.',
 tryIt:`${pills('p',PARTS.map((x,j)=>`${j+1}. ${x[0]}`),i)}<div class="tile"><small>${p[2]}</small><p style="margin:8px 0 0"><b>In our example:</b> ${p[1]}</p></div>`,
 tryTitle:'Try it: open each part',
 why:`<p>When a result looks strange, go through the six parts. A sudden jump often comes from a changed grader and not from a better system. A disappointing result may come from cases that were impossible to solve.</p><p>The last part is the one most often forgotten. Write down <b>before</b> the run which result leads to which decision.</p>`,
 deeper:`<p>Useful vocabulary: a <b>task</b> or case is one test with its input and its criteria; a <b>trial</b> is one attempt at it; the <b>transcript</b> or trace is everything that happened; the <b>outcome</b> is the final state of the world; a <b>suite</b> is a collection of tasks for one purpose; the <b>harness</b> is the software that runs it all.</p>`})},
 bind(L){on('[data-p]',b=>{L.S('ev').p=+b.dataset.p;L.rerender()})}},
{id:'ev-dims',name:'What to evaluate',short:'ten dimensions of quality',focus:['goal','outputs','graders','metrics'],
 render(L){const S=L.S('ev'),a=S.a??0,d=S.d??0,A=APPS[a],w=['not needed','minor','important','a must'];
 return L.page({lede:'“Is it good?” is really a list of questions. Choose an application and see which ones matter most. Tap a dimension for an example of a test.',
 tryIt:`${pills('a',APPS.map(x=>x[0]),a)}
 <div style="display:grid;gap:4px">${DIM.map((x,i)=>`<button data-d="${i}" aria-pressed="${i===d}" style="display:grid;grid-template-columns:minmax(0,1fr) 56px 78px;gap:8px;align-items:center;min-height:44px;text-align:left;border:1px solid ${i===d?'var(--sea2)':'transparent'};background:${i===d?'var(--chip)':'none'};border-radius:8px;padding:4px 8px"><span style="font-weight:600">${x[0]}</span><span aria-hidden="true" style="display:flex;gap:4px">${[1,2,3].map(k=>`<i style="flex:1;height:12px;border-radius:3px;background:${A[1][i]>=k?A[1][i]===3?'var(--mag)':'var(--sea2)':'var(--chip)'}"></i>`).join('')}</span><span style="font-size:13px;color:var(--soft)">${w[A[1][i]]}</span></button>`).join('')}</div>
 <div class="tile" style="margin-top:10px"><b>${DIM[d][0]}</b><p style="margin:4px 0">${DIM[d][1]}</p><small>Example test for support e-mails: ${DIM[d][2]}</small></div>
 <div class="verdict diff">${A[2]}</div><p class="note">The weights are our suggestion, as a starting point for a discussion.</p>`,
 tryTitle:'Try it: weigh the dimensions',
 why:`<p>Nobody can test everything with equal care. Go through the list with the people who know the job, and ask for each dimension: <b>what happens if this goes wrong?</b> Three to six dimensions are usually enough to begin.</p><p>Then turn each one into something you can check. “Good tone” can’t be measured. “Doesn’t blame the customer” can.</p>`,
 deeper:`<p>Well-known lists of this kind: Stanford’s HELM looks at accuracy, calibration, robustness, fairness, bias, toxicity and efficiency side by side. The US NIST AI Risk Management Framework names the traits of trustworthy AI, among them valid and reliable, safe, secure, explainable, privacy-enhanced and fair.</p>`})},
 bind(L){on('[data-a]',b=>{L.S('ev').a=+b.dataset.a;L.rerender()});on('[data-d]',b=>{L.S('ev').d=+b.dataset.d;L.rerender()})}},
{id:'ev-gates',name:'Musts and trade-offs',short:'gates before averages',focus:['metrics','decide','goal'],
 render(L){const S=L.S('ev'),g=!!S.g,sc=MOD.map(m=>m[1].reduce((x,y)=>x+y)/4),ok=MOD.map(m=>!g||!m[2]);let best=-1;sc.forEach((v,i)=>{if(ok[i]&&(best<0||v>sc[best]))best=i});
 return L.page({lede:'Three candidates answered the same 200 e-mails. Which one do you choose? First look at the average alone, then switch on the must.',
 tryIt:`<div class="scroll"><table><thead><tr><th></th>${MOD.map((m,i)=>`<th style="${i===best?'color:var(--sea2)':''}">${m[0]}${i===best?' ✓':''}</th>`).join('')}</tr></thead><tbody>${[...GN.map((n,j)=>[n,m=>m[1][j]]),['<b>Average</b>',(m,i)=>`<b>${sc[i].toFixed(1)}</b>`],['Leaked data',m=>m[2]?'<b style="color:var(--mag)">once</b>':'never'],['Per e-mail',m=>m[3]]].map(r=>`<tr><td>${r[0]}</td>${MOD.map((m,i)=>`<td style="${ok[i]?'':'opacity:.45;text-decoration:line-through'}">${r[1](m,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <label class="chk"><input type="checkbox" id="evg" ${g?'checked':''}> Must: never show another customer’s data</label>
 <div class="verdict ${g?'diff':'same'}">${g?'Birch. Atlas is out, however good its average is. Cedar stays interesting: 3 points weaker, at a third of the price.':'Atlas has the best average. The leak in one of 200 e-mails doesn’t show up in it.'}</div><p class="note">Made-up scores.</p>`,
 tryTitle:'Try it: pick a winner',
 why:`<p>An average lets a strength pay for a weakness. For some weaknesses there is no price. So sort your criteria into two groups:</p><p><b>Gates</b> are pass or fail, and a single failure can be enough to stop a release: leaked data, dangerous advice, an unauthorised payment. <b>Scores</b> are weighed against each other: tone, speed, cost, completeness. Look at the gates first, and compare scores only among what is left.</p>`,
 deeper:`<p>“Never in 200 tries” isn’t the same as never. The <b>rule of three</b> says: if something didn’t happen in <i>n</i> independent tries, its true rate can still be as high as about 3/<i>n</i> (95% confidence). After 200 clean e-mails, that is 1.5%. For rare but serious failures, search on purpose instead of waiting for them, as in Red-teaming.</p>`})},
 bind(L){$('#evg').onchange=e=>{L.S('ev').g=e.target.checked;L.rerender()}}},
{id:'ev-levels',name:'Four levels',short:'model, part, application, outcome',focus:['system','outputs','metrics','decide'],
 render(L){const S=L.S('ev'),i=S.l??2,l=LEV[i];
 return L.page({lede:'A model can be excellent, the application around it poor, and the whole project still a success or a failure. Each level needs its own kind of evaluation.',
 tryIt:`${pills('l',LEV.map(x=>x[0]),i)}<div class="tile"><p style="margin:0 0 8px;font-weight:700">${l[1]}</p><p style="margin:0 0 6px"><b>How:</b> ${l[2]}</p><p style="margin:0 0 6px"><b>Good for:</b> ${l[3]}</p><small>More on this in ${l[4]}</small></div>
 <div class="verdict ${i===2?'diff':'same'}">${['A great score here doesn’t tell you how it handles your e-mails.','A green light for every part doesn’t mean that they work together.','This is where most teams should start.','Closest to what matters, but slow, and it doesn’t tell you what to repair.'][i]}</div>`,
 tryTitle:'Try it: move up the levels',
 why:`<p>The levels answer different questions, so a result on one can’t replace another. If the application test fails, component tests show where. If the application test passes and customers still leave, the outcome level tells you that you tested the wrong thing.</p>`,
 deeper:`<p>There is a fifth level that no single company can measure: the effect on society, such as jobs, elections or the climate. That is what the section AI &amp; society is about.</p>`})},
 bind(L){on('[data-l]',b=>{L.S('ev').l=+b.dataset.l;L.rerender()})}},
{id:'ev-rules',name:'Six common mistakes',short:'repair a bad plan',focus:'all',
 render(L){const S=L.S('ev');S.r=S.r||{};const n=Object.keys(S.r).length;
 return L.page({lede:'Here is an evaluation plan as you might hear it in a meeting. Every line contains a mistake. Think of the repair before you tap.',
 tryIt:`<div style="display:grid;gap:6px">${PLAN.map((p,i)=>`<button data-r="${i}" style="text-align:left;border:1px solid var(--line);border-radius:8px;padding:10px 12px;min-height:44px;background:${S.r[i]?'var(--chip)':'var(--card)'}"><b>“${p[0]}”</b>${S.r[i]?`<span style="display:block;margin-top:6px;font-weight:400">${p[1]}</span>`:''}</button>`).join('')}</div><p class="note">${n} of ${PLAN.length} repaired.</p>`,
 tryTitle:'Try it: repair the plan',
 why:`<p>Turned around, the six repairs are the principles of a good evaluation: <b>realistic</b> cases, <b>clear</b> criteria, a <b>held-out</b> part, a <b>baseline</b>, a threshold <b>set in advance</b>, and <b>repetition</b>.</p><p>One more principle holds them together: <b>read the outputs yourself</b>. A number tells you that something is wrong. Only the answers tell you what.</p>`,
 deeper:`<p>Start small. Practitioners often recommend 20 to 50 simple tasks taken from real failures, because early changes have large effects that a small test can already show. Later, when improvements get smaller, you need more cases (see Metrics & tests).</p>`})},
 bind(L){on('[data-r]',b=>{L.S('ev').r[b.dataset.r]=1;L.rerender()})}}
]});
}
