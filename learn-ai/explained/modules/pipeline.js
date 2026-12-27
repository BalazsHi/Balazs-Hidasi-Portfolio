/* Test pipelines module */
{
const $=s=>document.querySelector(s),on=(q,f)=>document.querySelectorAll('#pane '+q).forEach(b=>b.onclick=()=>f(b));
const br=(n,v,top,txt)=>`<div class="br wide${top?' top':''}"><span class="t">${n}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(0,Math.min(100,v))}%"></span></span><span class="v">${txt??Math.round(v)+'%'}</span></div>`;
const pills=(k,names,sel)=>`<div class="row" style="margin-bottom:10px">${names.map((n,i)=>`<button class="pill${sel===i?' on':''}" data-${k}="${i}">${n}</button>`).join('')}</div>`;
const LOOP=[
 ['Collect','Save real requests and answers, with private details removed.','200 random e-mails a week, plus all with a thumbs down.','traces'],
 ['Understand','Read failures and sort them into groups.','“Wrong product” 14, “ignored second question” 9, “too long” 5.','errors'],
 ['Add cases','Turn typical failures into test cases with clear criteria.','9 new cases with two questions in one e-mail.','cases'],
 ['Change','Improve one thing at a time: prompt, search, model or data.','New instruction: “List every question first.”','system'],
 ['Test','Run the whole test set on the old and the new version.','Two-question cases 4 of 9 → 8 of 9. Everything else unchanged.','run'],
 ['Decide','Gates and thresholds say whether it may go out.','No must failed, 93% passed, threshold 90%. Go.','gate'],
 ['Release and watch','A few users first, then all. Keep measuring on live traffic.','5% of e-mails for three days, then 100%.','live']];
const ERR=[['Search returned the wrong page',34,30],['Ignored the second question',22,19],['Used last year’s price',14,13],['Answer too long',9,8],['Wrong language',6,6],['Too formal',3,2]];
const CASE=[['Order status, simple',1,1],['Order status, typo in number',1,1],['Two questions at once',0,1],['Return after 20 days',1,1],['Return, damaged item',1,1],['Price question in French',1,0],['Angry customer',0,1],['Question about another customer’s order',1,0,1],['Cancel an order',0,1],['Discount code expired',1,1],['Delivery abroad',0,1],['Thank-you mail',1,1]];
const Wk=Array.from({length:12},(_,i)=>i+1);
(window.MODS_EXT=window.MODS_EXT||[]).push({id:'pipeline',name:'Test pipelines',
scene:{nodes:[
 {id:'traces',kind:'db',at:[0,0],label:'Logs of real use'},
 {id:'errors',kind:'magnifier',at:[1,0],label:'Error analysis',sub:'read and group failures'},
 {id:'cases',kind:'checklist',at:[2,0],label:'Test set',sub:'grows with every failure'},
 {id:'system',kind:'pencil',at:[0,1],label:'A change',sub:'prompt, model, data'},
 {id:'run',kind:'loop',at:[1,1],label:'Automatic test run',sub:'old and new version'},
 {id:'gate',kind:'barrier',at:[2,1],label:'Release gate'},
 {id:'live',kind:'people',at:[3,1],label:'Live traffic',sub:'a few users first'},
 {id:'watch',kind:'eye',at:[3,0],label:'Monitoring'}],
 links:[['traces','errors'],['errors','cases'],['cases','run'],['system','run'],['run','gate'],['gate','live'],['live','watch'],['errors','system',{fb:1}]]},
steps:[
{id:'pl-loop',name:'The whole circle',short:'seven stations',focus:'all',
 render(L){const S=L.S('pl'),i=S.i??0,l=LOOP[i];
 return L.page({lede:'A single test is a snapshot. A pipeline makes testing part of the work: every failure in real life makes the test better, and every change has to pass it.',
 tryIt:`${pills('i',LOOP.map((x,j)=>`${j+1}. ${x[0]}`),i)}<div class="tile"><p style="margin:0 0 8px">${l[1]}</p><small>Example, support e-mails: ${l[2]}</small></div><div class="row" style="margin-top:10px"><button class="btn alt" id="plnext">${i===6?'And around again':'Next station'}</button></div>`,
 tryTitle:'Try it: go once around',
 why:`<p>Teams that build good AI products spend a surprising share of their time in the first three stations. Reading 50 real answers often helps more than any new model.</p><p>The circle is sometimes called the <b>evaluation flywheel</b>: each round makes the test set more realistic, and a better test set makes the next improvement faster and safer.</p>`,
 deeper:`<p>There is a practical side effect. When a new model comes out, a team with a good test set knows within hours whether to switch. A team without one spends weeks trying things out.</p>`})},
 bind(L){const S=L.S('pl');on('[data-i]',b=>{S.i=+b.dataset.i;L.rerender()});$('#plnext').onclick=()=>{S.i=((S.i??0)+1)%7;L.rerender()}}},
{id:'pl-errors',name:'Error analysis',short:'fix the biggest heap first',focus:['traces','errors','cases'],
 render(L){const S=L.S('pl');S.f=S.f||{};const T=500,left=ERR.map((e,i)=>e[1]-(S.f[i]?e[2]:0)),sum=left.reduce((a,b)=>a+b,0),n=Object.values(S.f).filter(Boolean).length;
 return L.page({lede:'88 of 500 e-mails were answered badly. Someone read all 88 and wrote one line about each. Here are the groups. You have time to repair two of them.',
 tryIt:`${ERR.map((e,i)=>`<label class="chk"><input type="checkbox" data-f="${i}" ${S.f[i]?'checked':''} ${!S.f[i]&&n>=2?'disabled':''}><span style="flex:1">${br(e[0],left[i]/34*100,!S.f[i],left[i])}</span></label>`).join('')}
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Before</small><span class="big">82.4%</span></div><div class="tile"><small>After your repairs</small><span class="big" style="color:var(--sea2)">${((T-sum)/T*100).toFixed(1)}%</span></div></div>
 <div class="verdict ${n===2&&S.f[0]&&S.f[1]?'diff':'same'}">${n<2?`Choose ${n?'one more':'two'}.`:S.f[0]&&S.f[1]?'The two biggest heaps bring almost 10 points. No other pair brings as much.':'It helps. Another pair would have helped more.'}</div><p class="note">Made-up numbers. A repair rarely removes a group completely.</p>`,
 tryTitle:'Try it: where do you start?',
 why:`<p>How to do it: take 50 to 100 failures, or random answers if you don’t know the failures yet. Read each one completely, including what the search found and which tools were called. Note the <b>first</b> thing that went wrong. Then group the notes and count.</p><p>Do this before you invent metrics. The groups tell you what to measure, and they are often not what the team expected. Here, the most frequent fault isn’t in the model at all but in the search.</p>`,
 deeper:`<p>In the social sciences this is called open coding, followed by axial coding: first free notes, then categories. You can stop reading when new cases no longer bring new categories. An LLM can help with grouping, but read the first round yourself, otherwise you’ll miss what you weren’t looking for.</p>`})},
 bind(L){const S=L.S('pl');document.querySelectorAll('#pane [data-f]').forEach(b=>b.onchange=()=>{S.f[b.dataset.f]=b.checked;L.rerender()})}},
{id:'pl-gate',name:'The gate before release',short:'regression tests and CI',focus:['system','run','gate','cases'],
 render(L){const S=L.S('pl'),r=S.g??0,a=CASE.filter(c=>c[1]).length,b=CASE.filter(c=>c[2]).length,go=[b>a,!CASE.some(c=>c[3]&&!c[2]),!CASE.some(c=>c[1]&&!c[2])][r];
 return L.page({lede:'A new prompt was meant to help with difficult e-mails. Both versions answered the same 12 test cases. Should the new one go live? Choose the rule that decides.',
 tryIt:`${pills('g',['Better on average','No must may fail','Nothing may get worse'],r)}<div class="scroll"><table><thead><tr><th>Test case</th><th>Old</th><th>New</th><th></th></tr></thead><tbody>${CASE.map(c=>`<tr><td>${c[0]}${c[3]?' <b>(must)</b>':''}</td><td>${c[1]?'✓':'✗'}</td><td>${c[2]?'✓':'✗'}</td><td style="font-weight:700;color:${c[1]===c[2]?'inherit':c[2]?'var(--sea2)':'var(--mag)'}">${c[1]===c[2]?'':c[2]?'repaired':'broken'}</td></tr>`).join('')}</tbody></table></div>
 <div class="verdict ${go?'same':'diff'}">${['Released: 10 of 12 instead of 8 of 12. Among the two broken cases is one that shows a customer someone else’s order.','Stopped: the case with another customer’s order fails, and that is a must.','Stopped: two cases that worked are now broken. Someone has to look at them first.'][r]}</div>`,
 tryTitle:'Try it: who decides?',
 why:`<p>When something that worked stops working, that is a <b>regression</b>. In AI systems it happens all the time, because one changed sentence in a prompt affects every answer. The average hides it.</p><p>So let the test start by itself with every change, and let the result block the release. In software development this is called <b>continuous integration (CI)</b>. Useful rules: every must passes, the average doesn’t fall by more than the noise, and a person looks at each newly broken case.</p>`,
 deeper:`<p>Because answers vary, a single red case may be chance. Run important cases several times and require, for example, 5 of 5 for musts and 4 of 5 for the rest. “Nothing may get worse” is too strict for large test sets: with 500 cases, a few will always flip.</p>`})},
 bind(L){on('[data-g]',b=>{L.S('pl').g=+b.dataset.g;L.rerender()})}},
{id:'pl-cost',name:'What does a run cost?',short:'small, medium and large tests',focus:['run','cases','gate'],
 render(L){const S=L.S('pl'),c=S.c??200,k=S.k??3,eu=c*k*.03,min=c*k*10/20/60;
 return L.page({lede:'More cases and more repetitions give a more reliable result. They also cost money and time. How large a test can you afford for each change?',
 tryIt:`<div class="slider"><label for="plc">Test cases</label><input type="range" id="plc" min="10" max="2000" step="10" value="${c}"><b>${c.toLocaleString('en')}</b></div><div class="slider"><label for="plk">Attempts per case</label><input type="range" id="plk" min="1" max="10" value="${k}"><b>${k}</b></div>
 <div class="grid2"><div class="tile"><small>Cost of one run</small><span class="big">€${eu<10?eu.toFixed(2):Math.round(eu).toLocaleString('en')}</span></div><div class="tile"><small>Time for one run</small><span class="big">${min<1?Math.round(min*60)+' s':min<60?Math.round(min)+' min':(min/60).toFixed(1)+' h'}</span></div></div>
 <div class="verdict ${min>15?'same':'diff'}">${min<=5?'Fast enough to run after every change.':min<=15?'Fine for every merge, a little slow for every change.':'Too slow for every change. Run it at night or before a release.'}</div><p class="note">Assumes €0.02 per answer, €0.01 for the judge, 10 seconds per case, and 20 cases at the same time. Agents can cost a hundred times more.</p>`,
 tryTitle:'Try it: size your test',
 why:`<p>Teams usually keep three sizes. A <b>small</b> one with 20 to 50 cases and all musts, after every change. A <b>medium</b> one every night. A <b>complete</b> one, with repetitions and a sample read by people, before every release and every change of model.</p><p>To save money, grade with code where you can, use a small model as the judge where it agrees with people, and run cheap checks first.</p>`})},
 bind(L){const S=L.S('pl');$('#plc').oninput=e=>{S.c=+e.target.value;L.rerender()};$('#plk').oninput=e=>{S.k=+e.target.value;L.rerender()}}},
{id:'pl-online',name:'Testing with real users',short:'shadow, canary, A/B',focus:['gate','live','watch'],
 render(L){const S=L.S('pl'),d=S.d??4,sh=S.sh??20,p=.62,q=p+d/100,m=(p+q)/2,n=Math.ceil(15.7*m*(1-m)/((d/100)**2)),days=Math.ceil(n/(1000*sh/200));
 return L.page({lede:'Your test set says the new version solves more requests. Do real users think so too? In an A/B test, some get the new version, some the old one, chosen by chance, in the same week. How long does that take?',
 tryIt:`<div class="slider"><label for="pld">Real improvement</label><input type="range" id="pld" min="1" max="12" value="${d}"><b style="white-space:nowrap">+${d} pts</b></div><div class="slider"><label for="pls">Users taking part</label><input type="range" id="pls" min="2" max="100" step="2" value="${sh}"><b>${sh}%</b></div>
 <div class="grid2"><div class="tile"><small>Needed in each group</small><span class="big">${n.toLocaleString('en')}</span></div><div class="tile"><small>Duration</small><span class="big">${days.toLocaleString('en')} ${days===1?'day':'days'}</span></div></div>
 <div class="verdict ${days>30?'same':'diff'}">${days>90?'Not realistic. Test for a larger effect, or trust your offline test.':days>30?'Long, but possible if the question is worth it.':`Doable. ${Math.round(1000*sh/200).toLocaleString('en')} users a day see the new version meanwhile.`}</div><p class="note">Real math: 62% solved today, 1,000 users a day, half of the participants in each group, 95% confidence and 80% power.</p>`,
 tryTitle:'Try it: plan an A/B test',
 why:`<p>There are three careful ways to go live. <b>Shadow:</b> the new version answers in the background and nobody sees it. <b>Canary:</b> a few percent of users get it, and you stop if errors rise. <b>A/B test:</b> two random groups at the same time, to measure the effect.</p><p>Offline tests are quick, cheap and safe, but only know the cases you thought of. Online tests show real behaviour, but are slow, and real people meet the mistakes. Use offline tests to decide what deserves an online one.</p>`,
 deeper:`<p>Choose the online measure with care. Thumbs up are rare and favour pleasing answers. “The customer didn’t write again” can mean that the problem was solved, or that they gave up. Combine several signals and read a sample.</p>`})},
 bind(L){const S=L.S('pl');$('#pld').oninput=e=>{S.d=+e.target.value;L.rerender()};$('#pls').oninput=e=>{S.sh=+e.target.value;L.rerender()}}},
{id:'pl-drift',name:'When the world moves on',short:'drift and fresh cases',focus:['live','watch','traces','cases'],
 render(L){const S=L.S('pl'),w=S.w??12,f=!!S.fr,live=Wk.map(i=>91-Math.max(0,i-3)*2.1+(f&&i>=8?(i-7)*3.2:0)),test=Wk.map((i,j)=>f?Math.min(92,live[j]+1.5):92);
 return L.page({lede:'Your test set has shown 92% for months. In week 4, the shop launched a new product line. Move through the weeks and compare the test with a sample of real e-mails.',
 tryIt:`<div class="slider"><label for="plw">Week</label><input type="range" id="plw" min="2" max="12" value="${w}"><b>${w}</b></div><label class="chk"><input type="checkbox" id="plf" ${f?'checked':''}> Add 20 fresh real cases to the test every week, and repair what they show</label>
 ${L.line({aria:'Test result and real quality by week',xr:[1,12],yr:[60,100],yt:[60,80,100],xt:[1,4,8,12],xl:'week',yf:v=>v+'%',vl:[{x:4,label:'new products'}],series:[{pts:Wk.slice(0,w).map((x,i)=>[x,test[i]]),col:'var(--sea2)',label:'test set'},{pts:Wk.slice(0,w).map((x,i)=>[x,live[i]]),col:'var(--mag)',dots:1}]})}
 <div class="verdict ${f?'diff':'same'}">${f?'The test fell together with real quality. The team saw it, and the repair worked in week 8.':w<5?'Test and reality agree.':`The test still says 92%. Real quality is at ${Math.round(live[w-1])}%.`}</div><p class="note">Amber dots: people rate a sample of real answers each week. Made-up data.</p>`,
 tryTitle:'Try it: watch the gap open',
 why:`<p>The model hasn’t changed, and still the results get worse. New products, new kinds of users, changed documents, and sometimes a new model version behind the same name: all of this is called <b>drift</b>.</p><p>A fixed test can’t see it. So you need two things: a steady look at <b>live samples</b>, graded automatically and partly by people, and a test set that <b>gets fresh cases</b> from real life.</p>`,
 deeper:`<p>Keep a fixed core so that results stay comparable over the years, and add a rotating part. Note the version of the test set next to every score. Fix the exact model version where the provider allows it, and run the full test before you change it.</p>`})},
 bind(L){const S=L.S('pl');$('#plw').oninput=e=>{S.w=+e.target.value;L.rerender()};$('#plf').onchange=e=>{S.fr=e.target.checked;L.rerender()}}}
]});
}
