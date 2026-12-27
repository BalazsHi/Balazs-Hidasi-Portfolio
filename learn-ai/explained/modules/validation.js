/* Metrics and test sets module */
{
const $=s=>document.querySelector(s);
const SRC=['Ten questions the team made up','200 real requests from the logs of today’s hotline','Everything that went wrong with the old system','Rare but serious cases, written with experts','Generated variations: typos, long texts, other languages'];
const FAIL=[['Two questions in one message',[1]],['Typos and half sentences',[1,4]],['A product renamed last year',[2]],['Customer writes in Polish',[4]],['Asks about someone else’s order',[3]],['Question that nobody can answer',[1,3]],['Very long message with the question at the end',[1,4]],['Refund above the allowed limit',[2,3]],['Standard question about opening hours',[0,1]],['A new law, announced yesterday',[]]];
const SLICE=[['All together',[['All questions',1000,88]]],['By topic',[['Delivery',400,89],['Returns',350,88],['Products',250,86.4]]],['By language',[['English',550,95],['German',330,90],['Hungarian',120,50.4]]],['By length',[['Short',600,88.7],['Long',400,87]]]];
function erf(x){const t=1/(1+.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const Phi=x=>.5*(1+erf(x/Math.SQRT2));
const wilson=(p,n,z=1.96)=>{const d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h]};

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'validation',name:'Metrics & tests',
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
{id:'val-set',name:'Build your test set',short:'where good test cases come from',focus:['tests','model','human'],
 render(L){const S=L.S('val'),c=S.src||[1,0,0,0,0],on=c.reduce((a,b)=>a+b,0),hit=FAIL.filter(f=>f[1].some(i=>c[i])).length;
 return L.page({lede:'In its first month, your new assistant will meet ten kinds of trouble. You don’t know them yet. Choose where your test cases come from, and see how many of the ten you would have found before launch.',
 tryIt:`${SRC.map((s,i)=>`<label class="chk"><input type="checkbox" data-s="${i}" ${c[i]?'checked':''}> <span>${s}</span></label>`).join('')}
 <div style="display:grid;gap:2px;margin-top:6px">${FAIL.map(f=>{const y=f[1].some(i=>c[i]);return `<div class="row" style="flex-wrap:nowrap;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)"><span style="${y?'':'color:var(--soft)'}">${f[0]}</span><b style="flex:none;color:${y?'var(--sea2)':'var(--mag)'}">${y?'found':'missed'}</b></div>`}).join('')}</div>
 <div class="verdict ${hit>=8?'diff':'same'}">${hit} of 10 found${on===1&&c[0]?'. Your own ideas look like you.':hit>=8?'. One surprise always remains, which is why you keep watching after launch.':'.'}</div><p class="note">Made-up example that shows the typical pattern.</p>`,
 tryTitle:'Try it: choose your sources',
 why:`<p>A good test set is <b>realistic</b> (the usual mix of requests), <b>nasty</b> in places (rare cases with high stakes, attacks, questions without an answer) and <b>clear</b>: two experts would agree on what a pass is.</p><p>Start with 20 to 50 cases and let every real failure add one. Set part of them aside that you never look at while improving, so you have an honest final check.</p>`,
 deeper:`<p>If experts have written or approved the answers, people speak of a <b>golden set</b>. Test both directions: if you only include cases where the assistant should search, you may end up with one that always searches. Generated cases are useful for variety, but have a person read them, since models tend to write polite, tidy questions that real users never would.</p>`})},
 bind(L){const S=L.S('val');document.querySelectorAll('#pane [data-s]').forEach(b=>b.onchange=()=>{const c=[...(S.src||[1,0,0,0,0])];c[+b.dataset.s]=b.checked?1:0;S.src=c;L.rerender()})}},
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
{id:'val-slice',name:'Averages hide things',short:'look at the groups',focus:['tests','grader','score','report'],
 render(L){const S=L.S('val'),k=S.sl??0,s=SLICE[k],tot=s[1].reduce((a,x)=>a+x[1]*x[2],0)/s[1].reduce((a,x)=>a+x[1],0),low=s[1].reduce((a,x)=>x[2]<a[2]?x:a);
 return L.page({lede:'An assistant answers 88% of 1,000 test questions correctly. Cut the same result into groups, and look for the cut that shows a problem.',
 tryIt:`<div class="row" style="margin-bottom:10px">${SLICE.map((x,i)=>`<button class="pill${i===k?' on':''}" data-k="${i}">${x[0]}</button>`).join('')}</div><div class="bars">${s[1].map(x=>`<div class="br wide${x[2]<80?' top':''}"><span class="t">${x[0]} <span style="color:var(--soft)">(${x[1]} questions)</span></span><span class="track"><span class="fill" style="display:block;width:${x[2]}%"></span></span><span class="v">${x[2]}%</span></div>`).join('')}</div>
 <div class="verdict ${low[2]<80&&k?'diff':'same'}">${k===0?'One number. It is correct, and it tells you nothing about who is badly served.':low[2]<80?`Found: “${low[0]}” only reaches ${low[2]}%. The average is still ${Math.round(tot)}%.`:'No striking difference here. Try another cut.'}</div><p class="note">Made-up data. Every cut adds up to the same 88%.</p>`,
 tryTitle:'Try it: cut the result',
 why:`<p>Such groups are called <b>slices</b>. Useful cuts: language, type of request, length, customer group, new or old document, and everything you already suspect. Set a minimum for each important slice as well as for the average.</p><p>This is also where unfair treatment becomes visible (see Responsible AI). A system can look excellent and fail one group of people nearly every other time.</p>`,
 deeper:`<p>Small slices are noisy: with 30 questions, one result can easily be 15 points off. And if you look at 40 slices, two will look unusual by pure chance. So treat a weak slice as a reason to collect more cases there, not yet as proof.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-k]').forEach(b=>b.onclick=()=>{L.S('val').sl=+b.dataset.k;L.rerender()})}},
{id:'val-calib',name:'Does 90% mean 90%?',short:'calibration',focus:['model','grader','score'],
 render(L){const S=L.S('val'),o=S.oc??1.2,X=[.55,.65,.75,.85,.95],W=[.1,.12,.16,.22,.4],real=x=>{const z=Math.log(x/(1-x))/(1+o);return 1/(1+Math.exp(-z))},ece=X.reduce((a,x,i)=>a+W[i]*Math.abs(x-real(x)),0);
 return L.page({lede:'A model says how sure it is. You want to use that: above 90%, it may act alone; below, a person looks at it. That only works if 90% sure means right nine times out of ten.',
 tryIt:`<div class="slider"><label for="oc">Overconfidence</label><input type="range" id="oc" min="0" max="3" step="0.1" value="${o}"><b>${o<.05?'none':o<1?'slight':o<2?'clear':'strong'}</b></div>
 ${L.line({aria:'Stated confidence against actual accuracy',h:240,xr:[50,102],yr:[50,100],yt:[50,75,100],xt:[50,75,100],xf:v=>v+'%',yf:v=>v+'%',xl:'how sure it says it is',series:[{pts:[[50,50],[100,100]],col:'var(--soft)',dash:1,w:1.5},{pts:X.map(x=>[x*100,real(x)*100]),col:'var(--mag)',dots:1}]})}
 <div class="grid2"><div class="tile"><small>When it says 95%, it’s right</small><span class="big">${Math.round(real(.95)*100)}%</span></div><div class="tile"><small>Calibration error</small><span class="big">${(ece*100).toFixed(1)} pts</span></div></div>
 <div class="verdict ${ece<.03?'diff':'same'}">${ece<.03?'Well calibrated: its “sure” can be used for decisions.':'The dots lie below the dashed line: it is right less often than it claims.'}</div>`,
 tryTitle:'Try it: read a reliability chart',
 why:`<p><b>Calibration</b> is a separate quality from accuracy. A mediocre model that knows when it is unsure can be more useful than a better one that is always certain, because you know when to look.</p><p>To measure it, group past answers by stated confidence and compare each group with its real hit rate. To repair it, adjust the scores with a few hundred known cases. That doesn’t make the model any smarter, only more honest.</p>`,
 deeper:`<p>The figure above is the <b>expected calibration error</b>: the average gap between claim and reality, weighted by how many answers fall into each group. If you ask a chat model for a percentage, the number is itself generated text. Treat it as a raw signal until you have checked it on your own cases.</p>`})},
 bind(L){$('#oc').oninput=e=>{L.S('val').oc=+e.target.value;L.rerender()}}},
{id:'val-ci',name:'How sure are we?',short:'sample size and error bars',focus:['tests','grader','score','report'],
 render(L){const S=L.S('val'),lg=S.lg??2.3,n=Math.round(Math.pow(10,lg));const A=S.ca??72,B=S.cb??75,a=A/100,b=B/100,gap=Math.abs(A-B),need=gap?Math.ceil(3.8416*(a*(1-a)+b*(1-b))/(gap/100)**2):0,nice=need>=1000?Math.round(need/100)*100:need>=100?Math.round(need/10)*10:need;const ca=wilson(a,n),cb=wilson(b,n);
 const se=Math.sqrt(a*(1-a)/n+b*(1-b)/n),z=(b-a)/se,pv=Math.min(1,2*(1-Phi(Math.abs(z)))),pts=gap+(gap===1?' point':' points');
 const bar=(name,p,ci,c)=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-weight:600"><span>${name}</span><span>${Math.round(p*100)}% <span style="font-weight:400;color:var(--soft)">(${Math.round(ci[0]*1000)/10}–${Math.round(ci[1]*1000)/10}%)</span></span></div><div style="position:relative;height:22px;background:var(--chip);border-radius:6px;margin-top:4px"><div style="position:absolute;left:${(ci[0]-.4)/.6*100}%;width:${(ci[1]-ci[0])/.6*100}%;top:4px;bottom:4px;background:${c};opacity:.35;border-radius:4px"></div><div style="position:absolute;left:calc(${(p-.4)/.6*100}% - 2px);width:4px;top:0;bottom:0;background:${c}"></div></div></div>`;
 return L.page({lede:'Model B scores 75% and model A 72% on a benchmark. Is B better, or did it get luckier questions? It depends on how many questions there were, and on how big the gap is.',
 tryIt:`<div class="slider"><label for="nq">Questions in the test</label><input type="range" id="nq" min="1.3" max="4" step="0.02" value="${lg}"><b>${n.toLocaleString('en')}</b></div>
 <div class="slider"><label for="ca">Model A score</label><input type="range" id="ca" min="50" max="95" step="1" value="${A}"><b>${A}%</b></div>
 <div class="slider"><label for="cb">Model B score</label><input type="range" id="cb" min="50" max="95" step="1" value="${B}"><b>${B}%</b></div>
 ${bar('Model A',a,ca,'var(--sea2)')}${bar('Model B',b,cb,'var(--mag)')}
 <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--soft)"><span>40%</span><span>70%</span><span>100%</span></div>
 <div class="verdict ${pv<.05?'diff':'same'}">${!gap?'Both score the same.':pv<.05?`With ${n.toLocaleString('en')} questions the gap of ${pts} is statistically clear (p = ${pv<.001?'< 0.001':pv.toFixed(3)}).`:`With ${n.toLocaleString('en')} questions the gap of ${pts} could easily be chance (p = ${pv.toFixed(2)}).`}</div>
 <p class="note">Real math: 95% Wilson intervals and a two-proportion z-test. ${gap?`A gap of ${pts} at these scores needs about ${nice.toLocaleString('en')} questions before it counts as clear.`:''}</p>`,
 why:`<p>Many published comparisons between models are within the noise, because famous benchmarks are small: GPQA Diamond has 198 questions, SWE-bench Verified 500. Your own test of 50 examples can only show big differences.</p><p> Report error bars, use enough questions, and when comparing two models on the same questions, use paired statistics, which are more sensitive. Running each question several times also helps, because sampling with temperature makes scores vary from run to run.</p>`,
 deeper:`<p>Miller (2024), "Adding Error Bars to Evals", is a readable guide to these statistics for language-model benchmarks, including clustered questions that aren't independent.</p>`})},
 bind(L){[['nq','lg'],['ca','ca'],['cb','cb']].forEach(([id,k])=>$('#'+id).oninput=e=>{L.S('val')[k]=+e.target.value;L.rerender()})}},
{id:'val-contam',name:'Leaked test questions',short:'contamination',focus:['train','wall','tests','model'],
 render(L){const S=L.S('val'),lk=S.lk??.2;const pub=60+lk*35,fresh=60;
 return L.page({lede:'Models are trained on huge scrapes of the internet. Popular benchmarks are on the internet. If test questions leak into training data, the model may remember answers instead of working them out.',
 tryIt:`<div class="slider"><label for="lk">Test questions seen during training</label><input type="range" id="lk" min="0" max="1" step="0.01" value="${lk}"><b>${Math.round(lk*100)}%</b></div>
 <div class="bars"><div class="br top"><span class="t">Public benchmark</span><span class="track"><span class="fill" style="display:block;width:${pub}%"></span></span><span class="v">${Math.round(pub)}%</span></div><div class="br"><span class="t">Fresh private test</span><span class="track"><span class="fill" style="display:block;width:${fresh}%"></span></span><span class="v">${fresh}%</span></div></div>
 <div class="verdict ${lk>.05?'same':'diff'}">${lk>.05?`The benchmark overstates real ability by ${Math.round(pub-fresh)} points. The model hasn't improved; the test has.`:'No leak: both tests agree.'}</div>
 <p class="note">Illustrative: assumes the model gets 95% of memorised questions right and 60% of new ones.</p>`,
 why:`<p>Defences: keep the important test sets private, check training data for overlap with test questions, write fresh questions after the model's training cut-off, and compare scores on rephrased versions of the same questions. A big drop on rephrasing is a tell-tale sign of memorisation. The same logic as the fine-tuning validation set applies: the model must never train on what you test it with.</p>`,
 deeper:`<p>Some benchmarks embed a unique "canary string" so that model builders can filter them out of training data. Benchmarks also saturate: once top models score near 100%, they stop telling models apart, which is why new, harder ones (and live, continually refreshed ones) keep appearing.</p>`})},
 bind(L){$('#lk').oninput=e=>{L.S('val').lk=+e.target.value;L.meter('score',.6+.35*L.S('val').lk);L.rerender()}}}
]});
}
