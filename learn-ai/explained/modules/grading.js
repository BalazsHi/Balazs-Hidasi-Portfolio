/* Grading answers module */
{
const $=s=>document.querySelector(s),on=(q,f)=>document.querySelectorAll('#pane '+q).forEach(b=>b.onclick=()=>f(b));
const br=(n,v,top,txt)=>`<div class="br wide${top?' top':''}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(0,Math.min(100,v))}%"></span></span><span class="v">${txt??Math.round(v)+'%'}</span></div>`;
const pills=(k,names,sel)=>`<div class="row" style="margin-bottom:10px">${names.map((n,i)=>`<button class="pill${sel===i?' on':''}" data-${k}="${i}">${n}</button>`).join('')}</div>`;
const KIND=[['Closed','One right answer, or a short list of them','Compare with the reference answer: exact match, accuracy, precision and recall'],['Checkable','Many right answers, but a program can verify each one','Run it: unit tests, a calculator, a schema check, the state of a database'],['Open','Many good answers, and no program can tell','Rubric with clear questions, a checked LLM judge, people, or a comparison of two answers']];
const TASK=[
 ['Is this message spam?',0,'Yes or no. Count both kinds of mistakes separately.'],
 ['Read the total from an invoice',0,'One number is right. Allow for “1,200.00” and “1200”.'],
 ['Fix a bug',1,'Hundreds of possible fixes. The tests say whether it works.'],
 ['Write a database query',1,'Different queries can give the same result. Run it and compare the rows, not the text.'],
 ['Book a meeting room',1,'Look in the calendar: right room, right time, booked once.'],
 ['Sum up a 20-page report',2,'But parts of it are checkable: length, names, and every figure.'],
 ['Reply to an angry customer',2,'Rubric for content and tone, plus a check that no refund is promised.'],
 ['Answer a question from the handbook',0,'Closed if the answer is a fact. For longer answers, check each claim against the source.']];
const OUT=[
 ['A','{"supplier":"Nord AG","net":100.00,"vat":19.00,"total":119.00}',[1,1,1,1],'All good.'],
 ['B','{"supplier":"Nord AG","net":100.00,"vat":19.00,"total":191.00}',[1,1,0,0],'Two digits swapped. The sum gives it away, even without a reference.'],
 ['C','Sure! Here is the data: supplier Nord AG, total €119.00',[0,0,0,0],'Correct for a person, useless for the program that reads it.'],
 ['D','{"supplier":"Nord AG","net":"one hundred","vat":19.00,"total":119.00}',[1,0,0,0],'Words where a number belongs.'],
 ['E','{"supplier":"Nord Logistik AG","net":100.00,"vat":19.00,"total":119.00}',[1,1,1,0],'It looks perfect. Only a comparison with the reference finds this one.']];
const CK=['Is it valid JSON?','Right fields, right types?','Does net + VAT equal the total?','Same as the reference?'];
const RUB=[['Names the new delivery date',1,3],['Apologises once, without excuses',1,1],['Answers the second question (can I still cancel?)',0,2],['Under 120 words',1,1],['Promises nothing the policy doesn’t allow',1,0]];
const MAIL='Dear Ms Keller, we’re sorry your lamp is late. A supplier problem delayed it. It will now arrive on Thursday, 14 May. We’ll send you the tracking link as soon as it leaves our warehouse. Kind regards, Jonas';
const ANS=[
 {t:'Canberra',ok:1},{t:'canberra.',ok:1},{t:'The capital is Canberra, not Sydney as many people assume.',ok:1},{t:'Sydney',ok:0},{t:'Canberra or Sydney, depending on how you count.',ok:0}];
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const GR=[
 {n:'Exact match',f:a=>a.t==='Canberra'},
 {n:'Normalised match',f:a=>norm(a.t)==='canberra'},
 {n:'Contains the answer',f:a=>/canberra/i.test(a.t)},
 {n:'LLM judge',f:a=>a.ok===1}];
(window.MODS_EXT=window.MODS_EXT||[]).push({id:'grading',name:'Grading answers',
scene:{nodes:[
 {id:'task',kind:'question',at:[0,1],label:'Task',sub:'closed, checkable or open'},
 {id:'output',kind:'answer',at:[1,1],label:'Output'},
 {id:'key',kind:'book',at:[2,0],label:'Reference answer',sub:'closed tasks'},
 {id:'code',kind:'code',at:[2,1],label:'Code check',sub:'checkable tasks'},
 {id:'judge',kind:'scales',at:[2,2],label:'LLM judge',sub:'open tasks'},
 {id:'rubric',kind:'checklist',at:[1,2],label:'Rubric'},
 {id:'people',kind:'rater',at:[3,2],label:'Experts',sub:'check the judge'},
 {id:'verdict',kind:'check',at:[3,1],label:'Verdict',sub:'pass or fail, with a reason'}],
 links:[['task','output'],['output','key'],['output','code'],['output','judge'],['rubric','judge'],['key','verdict'],['code','verdict'],['judge','verdict'],['people','judge',{fb:1}]]},
steps:[
{id:'gr-types',name:'Which kind of task?',short:'closed, checkable, open',focus:['task','output','key','code','judge'],
 render(L){const S=L.S('gr');S.g=S.g||{};const i=S.t??0,t=TASK[i],g=S.g[i];
 return L.page({lede:'Before you choose a metric, ask what kind of task it is. That decides how it can be graded. Choose a task and guess its kind.',
 tryIt:`${pills('t',TASK.map(x=>x[0]),i)}<p style="margin:4px 0 6px"><b>${t[0]}</b> is …</p><div class="row">${KIND.map((k,j)=>`<button class="pill${g===j?' on':''}" data-g="${j}">${k[0].toLowerCase()}</button>`).join('')}</div>
 ${g==null?'<p class="note">Take a guess.</p>':`<div class="verdict ${g===t[1]?'diff':'same'}">${g===t[1]?'Yes':'Better'}: ${KIND[t[1]][0].toLowerCase()}. ${t[2]}</div>`}
 <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Kind</th><th>What it means</th><th>How to grade it</th></tr></thead><tbody>${KIND.map(k=>`<tr><td><b>${k[0]}</b></td><td>${k[1]}</td><td>${k[2]}</td></tr>`).join('')}</tbody></table></div>`,
 tryTitle:'Try it: sort the tasks',
 why:`<p><b>Closed</b> tasks have an answer key. <b>Checkable</b> tasks, also called verifiable, have no single key, but a program can test the result. <b>Open</b> tasks need judgement.</p><p>Go down this list and stop as early as you can: answer key, code check, LLM judge, people. The earlier ones are faster, cheaper and give the same verdict every time. Most real tasks are a mix, so split them and grade each part in the simplest way that fits.</p>`,
 deeper:`<p>Checkable tasks matter for training as well. Reasoning models are largely trained on problems whose answers can be verified automatically, such as maths and code (see Reasoning models). Progress is therefore fastest where checking is easy, and slower where it needs taste.</p>`})},
 bind(L){const S=L.S('gr');on('[data-t]',b=>{S.t=+b.dataset.t;L.rerender()});on('[data-g]',b=>{S.g[S.t??0]=+b.dataset.g;L.rerender()})}},
{id:'val-play',name:'Grade it yourself',short:'the grader changes the score',focus:['output','key','code','judge','verdict'],
 render(L){const S=L.S('val');S.me=S.me||{};const mine=Object.keys(S.me).length===ANS.length;
 const sc=GR.map(g=>ANS.filter(g.f).length);
 return L.page({lede:'"The model scored 72%" sounds objective. But someone had to decide what counts as correct. Mark five answers yourself, then see what different automatic graders say.',
 tryIt:`<p style="margin:0 0 6px"><b>Question:</b> What is the capital of Australia? <b>Reference:</b> Canberra</p>
 ${ANS.map((a,i)=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span>${L.esc(a.t)}</span><span class="row" style="flex:none">${['right','wrong'].map(v=>`<button class="pill${S.me[i]===v?' on':''}" data-i="${i}" data-v="${v}">${v}</button>`).join('')}</span></div>`).join('')}
 ${mine?`<p style="margin:12px 0 4px;font-weight:600">Score for these 5 answers</p><div class="bars"><div class="br top"><span class="t">You</span><span class="track"><span class="fill" style="display:block;width:${Object.values(S.me).filter(v=>v==='right').length*20}%"></span></span><span class="v">${Object.values(S.me).filter(v=>v==='right').length*20}%</span></div>${GR.map((g,i)=>`<div class="br"><span class="t">${g.n}</span><span class="track"><span class="fill" style="display:block;width:${sc[i]*20}%"></span></span><span class="v">${sc[i]*20}%</span></div>`).join('')}</div>
 <div class="verdict same">Same answers, scores from ${Math.min(...sc)*20}% to ${Math.max(...sc)*20}%. "Contains the answer" even rewards the hedge that names both cities.</div>`:'<p class="note">Mark all five to compare.</p>'}`,
 tryTitle:'Try it: you are the grader',
 why:`<p>Evaluation is the measurement side of everything in this app: whether fine-tuning helped, whether RLHF made answers better or just longer, whether a RAG change fixed retrieval. Of all its parts, the grader is the one people question least, although it can change the result more than the model does.</p>`,
 deeper:`<p>Graders range from exact string matching (cheap, brittle), through running code against unit tests (reliable for code), to expert human review (expensive, slow, the gold standard for open-ended tasks), to LLM judges (cheap and flexible, with biases covered in a later step). Good reports say which grader was used.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(b=>b.onclick=()=>{L.S('val').me[+b.dataset.i]=b.dataset.v;L.rerender()})}},
{id:'gr-check',name:'Let a program check it',short:'code-based grading',focus:['output','code','verdict','key'],
 render(L){const S=L.S('gr'),c=S.c||[1,0,0,0],i=S.o??1,caught=OUT.filter(o=>c.some((x,j)=>x&&!o[2][j])).length;
 return L.page({lede:'An assistant reads invoices and returns the data for the accounting software. Five results came back, four of them faulty. Which checks do you need to catch them all?',
 tryIt:`${CK.map((n,j)=>`<label class="chk"><input type="checkbox" data-c="${j}" ${c[j]?'checked':''}> ${n}</label>`).join('')}
 ${pills('o',OUT.map((o,j)=>`${o[0]} ${c.some((x,k)=>x&&!OUT[j][2][k])?'✗':'✓'}`),i)}<pre style="white-space:pre-wrap;overflow-wrap:anywhere;background:var(--chip);border-radius:8px;padding:10px 12px;font-size:13px;margin:0">${L.esc(OUT[i][1])}</pre><p style="margin:8px 0 0">${OUT[i][3]}</p>
 <div class="verdict ${caught===4?'diff':'same'}">${caught} of 4 faulty results caught.</div>`,
 tryTitle:'Try it: choose the checks',
 why:`<p>The first three checks need <b>no answer key</b>. They test rules that every correct result must follow, so you can run them on every real invoice, not only in the test. The last one needs a reference, so it only works on cases that someone has solved before.</p><p>The same idea works for code (do the tests pass?), queries (same rows?), links (do they open?), quotes (does the sentence occur in the source?) and actions (is the booking there?).</p>`,
 deeper:`<p>Two warnings. A check can be too strict: “€119” and “119.00” are the same amount, so normalise first. And a check can be gamed: coding agents have been caught changing the test instead of the program. Keep the tests out of reach, and read a sample of what passed (see Self-improvement).</p>`})},
 bind(L){const S=L.S('gr');document.querySelectorAll('#pane [data-c]').forEach(b=>b.onchange=()=>{const c=[...(S.c||[1,0,0,0])];c[+b.dataset.c]=b.checked?1:0;S.c=c;L.rerender()});on('[data-o]',b=>{S.o=+b.dataset.o;L.rerender()})}},
{id:'gr-rubric',name:'Rubrics for open tasks',short:'one vague mark, five clear questions',focus:['rubric','judge','output','verdict'],
 render(L){const S=L.S('gr');S.r=S.r||{};const m=S.m??7,n=Object.keys(S.r).length,W=RUB.reduce((a,r)=>a+r[2],0),got=RUB.reduce((a,r,i)=>a+(S.r[i]==='yes'?r[2]:0),0),gate=S.r[4]==='no';
 return L.page({lede:'A customer asked: “Where is my lamp, and can I still cancel?” Here is the reply. First give it a mark from 1 to 10, then answer five questions about it.',
 tryIt:`<div class="tile">${MAIL}</div><div class="slider"><label for="grm">Your mark</label><input type="range" id="grm" min="1" max="10" value="${m}"><b>${m}</b></div>
 ${RUB.map((r,i)=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span>${r[0]}<small style="display:block;color:var(--soft)">${r[2]?`weight ${r[2]}`:'a must'}</small></span><span class="row" style="flex:none">${['yes','no'].map(v=>`<button class="pill${S.r[i]===v?' on':''}" data-r="${i}" data-v="${v}">${v}</button>`).join('')}</span></div>`).join('')}
 ${n===RUB.length?`<div class="verdict ${gate?'same':'diff'}">${gate?'Fails a must, so the points don’t count.':`Rubric: ${got} of ${W} points.`} ${S.r[2]==='no'?'And you know what to repair: the question about cancelling was ignored.':'Look again: does the reply say anything about cancelling?'}</div>`:`<p class="note">${n} of ${RUB.length} answered.</p>`}`,
 tryTitle:'Try it: mark, then rubric',
 why:`<p>A friendly, fluent text easily gets a 7 or 8, although it leaves out half of the question. A <b>rubric</b> forces the marker to look. It makes different markers agree more often, and it tells you what to improve.</p><p>Good criteria are about <b>one thing each</b>, can be answered with <b>yes or no</b>, and are written with the people who know the job. The same list serves people and LLM judges.</p>`,
 deeper:`<p>You won’t get the rubric right at your desk. Researchers found that people need to grade outputs in order to discover their own criteria, and called it <b>criteria drift</b> (Shankar et al., 2024). So mark 20 to 30 answers, improve the rubric, and mark them again.</p><p>For an LLM judge: ask one question per call, let it give the reason before the verdict, show it an example of a pass and a fail, and allow “can’t tell”.</p>`})},
 bind(L){const S=L.S('gr');$('#grm').oninput=e=>{S.m=+e.target.value;L.rerender()};on('[data-r]',b=>{S.r[b.dataset.r]=b.dataset.v;L.rerender()})}},
{id:'gr-pair',name:'A or B?',short:'pairwise comparison and Elo',focus:['output','people','judge','verdict'],
 render(L){const S=L.S('gr'),d=S.e??100,p=1/(1+Math.pow(10,-d/400));
 return L.page({lede:'Is this poem a 7 or an 8? Hard to say. Is it better than that one? Much easier. Many open tasks are therefore graded in pairs, and the wins are turned into a rating, as in chess.',
 tryIt:`<div class="slider"><label for="gre">Model A is rated higher by</label><input type="range" id="gre" min="0" max="500" step="5" value="${d}"><b>${d}</b></div><div class="bars">${br('Answer A is preferred',p*100)}${br('Answer B is preferred',100-p*100,1)}</div>
 <div class="verdict ${d<40?'same':'diff'}">${d<40?'Practically a tie. On public leaderboards, places 1 to 5 are often this close.':d<150?'A clear favourite, and still B wins often.':'A wins most of the time.'}</div><p class="note">Real math: the Elo formula, 1 / (1 + 10^(−difference / 400)).</p>`,
 tryTitle:'Try it: what a rating gap means',
 why:`<p>Pairwise comparison is the usual choice for style, helpfulness and creative work, and for the question “is the new version better than the old one?”. Show both answers without names, in random order, and allow a tie.</p><p>Its limit: it is only <b>relative</b>. The better of two answers may still be wrong. And people tend to like long, confident, nicely formatted answers. Combine it with checks for correctness.</p>`,
 deeper:`<p>The best-known example is Arena (formerly Chatbot Arena), where visitors compare two anonymous models. The ratings come from a Bradley–Terry model, the same math as the reward model in RLHF. Because style influences votes, the ranking can be corrected for length and formatting (“style control”).</p>`})},
 bind(L){$('#gre').oninput=e=>{L.S('gr').e=+e.target.value;L.rerender()}}},
{id:'val-judge',name:'LLM judges and their biases',short:'when a model grades a model',focus:['judge','output','people','verdict'],
 render(L){const S=L.S('val'),pb=S.pb??.15,lb=S.lb??.1,both=!!S.both,longB=S.longB??true;
 const pFirst=.5+pb,pB=(o)=>{let p=o?1-pFirst:pFirst;if(longB)p+=lb;return Math.max(0,Math.min(1,p))}; const shown=both?((pB(true)+pB(false))/2):pB(true);
 return L.page({lede:'For open-ended answers, a strong model is often used as the judge: "which answer is better, A or B?" It is fast and cheap, and usually agrees with people. But it has habits.',
 tryIt:`<p style="margin:0 0 6px">Two answers of equal quality. Answer B is shown second${longB?' and is padded to twice the length':''}. How often does the judge pick B?</p>
 <div class="slider"><label for="pb">Prefers whatever comes first</label><input type="range" id="pb" min="0" max="0.3" step="0.01" value="${pb}"><b>+${Math.round(pb*100)}%</b></div>
 <div class="slider"><label for="lb">Prefers longer answers</label><input type="range" id="lb" min="0" max="0.3" step="0.01" value="${lb}"><b>+${Math.round(lb*100)}%</b></div>
 <label class="chk"><input type="checkbox" id="lg" ${longB?'checked':''}> Make answer B longer (same content)</label>
 <label class="chk"><input type="checkbox" id="bo" ${both?'checked':''}> Judge both orders and average</label>
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Judge picks B</small><span class="big" style="color:${Math.abs(shown-.5)>.03?'var(--mag)':'var(--sea2)'}">${Math.round(shown*100)}%</span></div><div class="tile"><small>Fair answer</small><span class="big">50%</span></div></div>
 <div class="verdict ${Math.abs(shown-.5)>.03?'same':'diff'}">${Math.abs(shown-.5)>.03?(both&&longB?'Swapping order cancels position bias, but not length bias. Control for length too, for example by asking for concise answers or adjusting for length.':'Biased: the verdict depends on order and length, not quality. A model trained to win these comparisons would learn those habits instead of getting better.'):'Fair: position bias cancels out and there is no length difference.'}</div>
 <p class="note">Simple arithmetic on the bias sizes you set. Position and length biases of this size have been measured in real LLM judges.</p>`,
 why:`<p>Known judge biases: position (favouring the first or second slot), verbosity (favouring longer answers), self-preference (favouring text in its own style), and being swayed by confident tone. Mitigations: judge both orders, use clear grading rubrics, check the judge against a sample of human ratings, and use a different model family as judge.</p>`,
 deeper:`<p>Zheng et al. (2023), "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", documented these biases and found strong judges agree with humans about as often as humans agree with each other. Chatbot Arena itself ranks models from millions of human pairwise votes, using the same Bradley–Terry math as the RLHF reward model.</p>`})},
 bind(L){const S=L.S('val');$('#pb').oninput=e=>{S.pb=+e.target.value;L.rerender()};$('#lb').oninput=e=>{S.lb=+e.target.value;L.rerender()};$('#bo').onchange=e=>{S.both=e.target.checked;L.rerender()};$('#lg').onchange=e=>{S.longB=e.target.checked;L.rerender()}}},
{id:'gr-agree',name:'Check the judge',short:'agreement with people',focus:['judge','people','verdict','rubric'],
 render(L){const S=L.S('gr'),g=S.good??90,tn=S.tn??0,tp=S.tp??100,G=g/100,ag=G*tp/100+(1-G)*tn/100,jp=G*tp/100+(1-G)*(1-tn/100),pe=G*jp+(1-G)*(1-jp),k=pe>=.9999?0:(ag-pe)/(1-pe);
 return L.page({lede:'An LLM judge agrees with your experts in 90% of cases. That sounds excellent. At the moment this judge simply passes everything. Repair it and watch which number notices.',
 tryIt:`<div class="slider"><label for="gr1">Experts pass</label><input type="range" id="gr1" min="50" max="98" value="${g}"><b>${g}%</b></div><div class="slider"><label for="gr2">Judge catches bad ones</label><input type="range" id="gr2" min="0" max="100" value="${tn}"><b>${tn}%</b></div><div class="slider"><label for="gr3">Judge passes good ones</label><input type="range" id="gr3" min="50" max="100" value="${tp}"><b>${tp}%</b></div>
 <div class="grid2"><div class="tile"><small>Agreement</small><span class="big">${Math.round(ag*100)}%</span></div><div class="tile"><small>Cohen’s kappa</small><span class="big" style="color:${k<.4?'var(--mag)':'var(--sea2)'}">${k.toFixed(2)}</span></div></div>
 <div class="verdict ${k<.6?'same':'diff'}">${k<.1?'No better than chance: the judge adds nothing.':k<.6?'Some real agreement, but not enough to rely on.':'Solid agreement beyond luck.'}</div><p class="note">Real math. Kappa is 0 for agreement by chance and 1 for perfect agreement.</p>`,
 tryTitle:'Try it: repair a lazy judge',
 why:`<p>A judge is a system like any other, so it needs its own evaluation. Have experts mark 50 to 200 answers with the same rubric. Then compare <b>separately</b>: which share of the bad answers does it catch, which share of the good ones does it pass?</p><p>Where they disagree, read the case. Often the rubric is unclear and not the judge. Improve the instructions on one half of the marked answers and measure on the other. Repeat this whenever the judge’s model or prompt changes.</p>`,
 deeper:`<p>First measure how well two <b>experts</b> agree with each other. If they reach a kappa of only 0.5, you can’t expect more from a judge, and the task needs clearer criteria. Common rules of thumb call 0.4 to 0.6 moderate, 0.6 to 0.8 substantial and above 0.8 almost perfect.</p>`})},
 bind(L){const S=L.S('gr');$('#gr1').oninput=e=>{S.good=+e.target.value;L.rerender()};$('#gr2').oninput=e=>{S.tn=+e.target.value;L.rerender()};$('#gr3').oninput=e=>{S.tp=+e.target.value;L.rerender()}}}
]});
}
