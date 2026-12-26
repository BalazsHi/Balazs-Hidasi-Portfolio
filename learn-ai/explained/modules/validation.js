/* Validation (evaluation) module */
{
const $=s=>document.querySelector(s);
const ANS=[
 {t:'Canberra',ok:1},{t:'canberra.',ok:1},{t:'The capital is Canberra, not Sydney as many people assume.',ok:1},{t:'Sydney',ok:0},{t:'Canberra or Sydney, depending on how you count.',ok:0}];
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const GR=[
 {n:'Exact match',f:a=>a.t==='Canberra'},
 {n:'Normalised match',f:a=>norm(a.t)==='canberra'},
 {n:'Contains the answer',f:a=>/canberra/i.test(a.t)},
 {n:'LLM judge',f:a=>a.ok===1}];
function erf(x){const t=1/(1+.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const Phi=x=>.5*(1+erf(x/Math.SQRT2));
const wilson=(p,n,z=1.96)=>{const d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h]};

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'validation',name:'Validation',
scene:{nodes:[
 {id:'train',kind:'docs',at:[0,0],label:'Training data'},
 {id:'model',kind:'model',at:[1,0],label:'Model under test'},
 {id:'human',kind:'rater',at:[2,0],label:'Human reviewers'},
 {id:'wall',kind:'barrier',at:[0,1],label:'Kept apart'},
 {id:'grader',kind:'check',at:[2,1],label:'Grader',sub:'rules, tests, humans or an LLM judge'},
 {id:'score',kind:'meter',at:[3,1],label:'Score',sub:'with error bars',value:.72},
 {id:'tests',kind:'checklist',at:[0,2],label:'Test set',sub:'questions + reference answers'},
 {id:'report',kind:'flag',at:[3,2],label:'Decision',sub:'ship, fix or compare'}],
 links:[['train','model'],['tests','model'],['tests','grader'],['model','grader'],['human','grader'],['grader','score'],['score','report']]},
steps:[
{id:'val-play',name:'Grade it yourself',short:'the grader changes the score',focus:['tests','model','grader','human','score'],
 render(L){const S=L.S('val');S.me=S.me||{};const mine=Object.keys(S.me).length===ANS.length;
 const sc=GR.map(g=>ANS.filter(g.f).length);
 return L.page({lede:'"The model scored 72%" sounds objective. But someone had to decide what counts as correct. Mark five answers yourself, then see what different automatic graders say.',
 tryIt:`<p style="margin:0 0 6px"><b>Question:</b> What is the capital of Australia? <b>Reference:</b> Canberra</p>
 ${ANS.map((a,i)=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span>${L.esc(a.t)}</span><span class="row" style="flex:none">${['right','wrong'].map(v=>`<button class="pill${S.me[i]===v?' on':''}" data-i="${i}" data-v="${v}">${v}</button>`).join('')}</span></div>`).join('')}
 ${mine?`<p style="margin:12px 0 4px;font-weight:600">Score for these 5 answers</p><div class="bars"><div class="br top"><span class="t">You</span><span class="track"><span class="fill" style="display:block;width:${Object.values(S.me).filter(v=>v==='right').length*20}%"></span></span><span class="v">${Object.values(S.me).filter(v=>v==='right').length*20}%</span></div>${GR.map((g,i)=>`<div class="br"><span class="t">${g.n}</span><span class="track"><span class="fill" style="display:block;width:${sc[i]*20}%"></span></span><span class="v">${sc[i]*20}%</span></div>`).join('')}</div>
 <div class="verdict same">Same answers, scores from ${Math.min(...sc)*20}% to ${Math.max(...sc)*20}%. "Contains the answer" even rewards the hedge that names both cities.</div>`:'<p class="note">Mark all five to compare.</p>'}`,
 tryTitle:'Try it: you are the grader',
 why:`<p>Evaluation is the measurement side of everything in this app: whether fine-tuning helped, whether RLHF made answers better or just longer, whether a RAG change fixed retrieval. Every evaluation has three parts: the test questions, the model's answers, and a grader. Each part can quietly distort the result.</p>`,
 deeper:`<p>Graders range from exact string matching (cheap, brittle), through running code against unit tests (reliable for code), to expert human review (expensive, slow, the gold standard for open-ended tasks), to LLM judges (cheap and flexible, with biases covered in the last step). Good reports say which grader was used.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-i]').forEach(b=>b.onclick=()=>{L.S('val').me[+b.dataset.i]=b.dataset.v;L.rerender()})}},
{id:'val-metrics',name:'Accuracy isn\'t everything',short:'precision, recall, thresholds',focus:['model','grader','score','tests'],
 render(L){const S=L.S('val'),th=S.th??.5;const N=1000,pos=50;const mp=.72,mn=.3,sd=.13;
 const tp=Math.round(pos*(1-Phi((th-mp)/sd))),fn=pos-tp,fp=Math.round((N-pos)*(1-Phi((th-mn)/sd))),tn=N-pos-fp;
 const acc=(tp+tn)/N,prec=tp+fp?tp/(tp+fp):0,rec=tp/pos;
 const cell=(v,l,c)=>`<div class="tile" style="text-align:center"><span class="big" style="color:${c}">${v}</span><small>${l}</small></div>`;
 return L.page({lede:'A filter screens 1,000 messages for scams; 50 really are scams. A model that lets everything through is 95% accurate and completely useless. You need to know which mistakes it makes.',
 tryIt:`<div class="slider"><label for="th">Flag if scam score above</label><input type="range" id="th" min="0.05" max="0.95" step="0.01" value="${th}"><b>${th.toFixed(2)}</b></div>
 <div class="grid2">${cell(tp,'scams caught','var(--sea2)')}${cell(fn,'scams missed','var(--mag)')}${cell(fp,'innocent messages flagged','var(--mag)')}${cell(tn,'innocent messages passed','var(--sea2)')}</div>
 <div class="bars" style="margin-top:12px">${[['Accuracy',acc],['Precision: flagged messages that really are scams',prec],['Recall: scams that get caught',rec]].map(([n,v],i)=>`<div class="br wide${i===0?'':' top'}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${v*100}%"></span></span><span class="v">${Math.round(v*100)}%</span></div>`).join('')}</div>
 <p class="note">Real math on two bell-shaped score distributions (scams average 0.72, innocent messages 0.30). Slide to 0.95: accuracy stays high while recall collapses.</p>`,
 why:`<p>Choosing the threshold is choosing which mistake you'd rather make. A bank's fraud filter may accept extra false alarms to catch more fraud; a spam folder that hides a job offer is costly the other way. The same trade-off governs AI safety classifiers: refusing too much versus letting harm through (see the Safety module).</p>`,
 deeper:`<p>Summary metrics: F1 combines precision and recall; the ROC curve and its area (AUC) describe the classifier across all thresholds. For generative models, "pass@k" (does any of k attempts succeed?) and calibration (are 80%-confident answers right 80% of the time?) are common too.</p>`})},
 bind(L){$('#th').oninput=e=>{L.S('val').th=+e.target.value;L.rerender()}}},
{id:'val-ci',name:'How sure are we?',short:'sample size and error bars',focus:['tests','grader','score','report'],
 render(L){const S=L.S('val'),lg=S.lg??2.3,n=Math.round(Math.pow(10,lg));const a=.72,b=.75;const ca=wilson(a,n),cb=wilson(b,n);
 const se=Math.sqrt(a*(1-a)/n+b*(1-b)/n),z=(b-a)/se,pv=2*(1-Phi(Math.abs(z)));
 const bar=(name,p,ci,c)=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-weight:600"><span>${name}</span><span>${Math.round(p*100)}% <span style="font-weight:400;color:var(--soft)">(${Math.round(ci[0]*1000)/10}–${Math.round(ci[1]*1000)/10}%)</span></span></div><div style="position:relative;height:22px;background:var(--chip);border-radius:6px;margin-top:4px"><div style="position:absolute;left:${(ci[0]-.4)/.6*100}%;width:${(ci[1]-ci[0])/.6*100}%;top:4px;bottom:4px;background:${c};opacity:.35;border-radius:4px"></div><div style="position:absolute;left:calc(${(p-.4)/.6*100}% - 2px);width:4px;top:0;bottom:0;background:${c}"></div></div></div>`;
 return L.page({lede:'Model B scores 75% and model A 72% on a benchmark. Is B better, or did it get luckier questions? It depends on how many questions there were.',
 tryIt:`<div class="slider"><label for="nq">Questions in the test</label><input type="range" id="nq" min="1.3" max="4" step="0.02" value="${lg}"><b>${n.toLocaleString('en')}</b></div>
 ${bar('Model A',a,ca,'var(--sea2)')}${bar('Model B',b,cb,'var(--mag)')}
 <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--soft)"><span>40%</span><span>70%</span><span>100%</span></div>
 <div class="verdict ${pv<.05?'diff':'same'}">${pv<.05?`With ${n.toLocaleString('en')} questions the gap is statistically clear (p = ${pv<.001?'< 0.001':pv.toFixed(3)}).`:`With ${n.toLocaleString('en')} questions the error bars overlap: the 3-point gap could easily be chance (p = ${pv.toFixed(2)}).`}</div>
 <p class="note">Real math: 95% Wilson intervals and a two-proportion z-test. You need about 1,700 questions before a 3-point gap is reliably visible.</p>`,
 why:`<p>Many published comparisons between models are within the noise. Report error bars, use enough questions, and when comparing two models on the same questions, use paired statistics, which are more sensitive. Running each question several times also helps, because sampling with temperature makes scores vary from run to run.</p>`,
 deeper:`<p>Miller (2024), "Adding Error Bars to Evals", is a readable guide to these statistics for language-model benchmarks, including clustered questions that aren't independent.</p>`})},
 bind(L){$('#nq').oninput=e=>{L.S('val').lg=+e.target.value;L.rerender()}}},
{id:'val-contam',name:'Leaked test questions',short:'contamination',focus:['train','wall','tests','model'],
 render(L){const S=L.S('val'),lk=S.lk??.2;const pub=60+lk*35,fresh=60;
 return L.page({lede:'Models are trained on huge scrapes of the internet. Popular benchmarks are on the internet. If test questions leak into training data, the model may remember answers instead of working them out.',
 tryIt:`<div class="slider"><label for="lk">Test questions seen during training</label><input type="range" id="lk" min="0" max="1" step="0.01" value="${lk}"><b>${Math.round(lk*100)}%</b></div>
 <div class="bars"><div class="br top"><span class="t">Public benchmark</span><span class="track"><span class="fill" style="display:block;width:${pub}%"></span></span><span class="v">${Math.round(pub)}%</span></div><div class="br"><span class="t">Fresh private test</span><span class="track"><span class="fill" style="display:block;width:${fresh}%"></span></span><span class="v">${fresh}%</span></div></div>
 <div class="verdict ${lk>.05?'same':'diff'}">${lk>.05?`The benchmark overstates real ability by ${Math.round(pub-fresh)} points. The model hasn't improved; the test has.`:'No leak: both tests agree.'}</div>
 <p class="note">Illustrative: assumes the model gets 95% of memorised questions right and 60% of new ones.</p>`,
 why:`<p>Defences: keep the important test sets private, check training data for overlap with test questions, write fresh questions after the model's training cut-off, and compare scores on rephrased versions of the same questions. A big drop on rephrasing is a tell-tale sign of memorisation. The same logic as the fine-tuning validation set applies: the model must never train on what you test it with.</p>`,
 deeper:`<p>Some benchmarks embed a unique "canary string" so that model builders can filter them out of training data. Benchmarks also saturate: once top models score near 100%, they stop telling models apart, which is why new, harder ones (and live, continually refreshed ones) keep appearing.</p>`})},
 bind(L){$('#lk').oninput=e=>{L.S('val').lk=+e.target.value;L.meter('score',.6+.35*L.S('val').lk);L.rerender()}}},
{id:'val-judge',name:'LLM judges and their biases',short:'when a model grades a model',focus:['grader','model','human','score'],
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
 bind(L){const S=L.S('val');$('#pb').oninput=e=>{S.pb=+e.target.value;L.rerender()};$('#lb').oninput=e=>{S.lb=+e.target.value;L.rerender()};$('#bo').onchange=e=>{S.both=e.target.checked;L.rerender()};$('#lg').onchange=e=>{S.longB=e.target.checked;L.rerender()}}}
]});
}
